// Chống lệch hợp đồng RPC: đọc migration SQL của backend và kiểm mọi lời gọi trong src/data/api.ts
// (tên hàm, tên tham số, tham số bắt buộc, quyền EXECUTE cho authenticated, tên trường kết quả, chuỗi nhận diện lỗi).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { TABLE_READS, createSupabaseApi } from '../src/data/api.ts';
import { PLAN_RULES } from '../src/data/plan.ts';
import { PIN_EXISTS_HINT, PIN_REQUIRED_HINT, PIN_REQUIRED_RULE } from '../src/data/validate.ts';

const here = dirname(fileURLToPath(import.meta.url));
const MIGRATIONS = join(here, '../../../backend/supabase/migrations');
const API_TS = join(here, '../src/data/api.ts');
const PAL_HANDLER = join(here, '../../../backend/supabase/functions/pal-chat/handler.ts');
const EDGE_API = join(here, '../../../backend/supabase/functions/_shared/api.ts');

type Param = { name: string; hasDefault: boolean };
type Fn = { params: Param[]; body: string };

/** Gộp mọi migration theo thứ tự tên; `create or replace` sau ghi đè bản trước. */
function loadSql(): string {
  const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
  assert.ok(files.length > 0, `không thấy migration ở ${MIGRATIONS}`);
  return files.map((f) => readFileSync(join(MIGRATIONS, f), 'utf8')).join('\n');
}

/** Bỏ chú thích -- để chuỗi trong chú thích không đánh lừa test. */
function stripComments(sql: string): string {
  return sql.replace(/--[^\n]*/g, '');
}

function parseFunctions(sql: string): Map<string, Fn> {
  const out = new Map<string, Fn>();
  const re = /create\s+(?:or\s+replace\s+)?function\s+app\.(\w+)\s*\(/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(sql))) {
    const name = m[1];
    // cắt danh sách tham số theo ngoặc cân bằng
    let depth = 1;
    let i = re.lastIndex;
    while (i < sql.length && depth > 0) {
      if (sql[i] === '(') depth++;
      else if (sql[i] === ')') depth--;
      i++;
    }
    const list = sql.slice(re.lastIndex, i - 1);
    const params: Param[] = [];
    let cur = '';
    let d = 0;
    for (const ch of list + ',') {
      if (ch === '(') d++;
      if (ch === ')') d--;
      if (ch === ',' && d === 0) {
        const t = cur.trim();
        if (t) params.push({ name: t.split(/\s+/)[0], hasDefault: /\bdefault\b/i.test(t) });
        cur = '';
      } else cur += ch;
    }
    // thân hàm: tới `$$;` kế tiếp
    const start = sql.indexOf('$$', i);
    const end = start >= 0 ? sql.indexOf('$$', start + 2) : -1;
    out.set(name, { params, body: start >= 0 && end > start ? sql.slice(start, end) : '' });
  }
  return out;
}

/** Tên hàm app.* được `grant execute ... to authenticated` (và không bị thu hồi sau đó). */
function grantedToAuthenticated(sql: string): Set<string> {
  const granted = new Set<string>();
  const re = /(grant|revoke)\s+(?:execute|all)\s+on\s+(?:all\s+)?function(?:s)?\s+([\s\S]*?)\s+(?:to|from)\s+([\w,\s]+?);/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(sql))) {
    const toAuth = /\bauthenticated\b/.test(m[3]);
    if (!toAuth) continue;
    for (const f of m[2].matchAll(/\bapp\.(\w+)\s*\(/g)) {
      if (m[1].toLowerCase() === 'grant') granted.add(f[1]);
      else granted.delete(f[1]);
    }
  }
  return granted;
}

const sql = stripComments(loadSql());
const fns = parseFunctions(sql);
const granted = grantedToAuthenticated(sql);

let paInvokes: { name: string; body: Record<string, unknown> }[] = [];
type Call = { fn: string; args: Record<string, unknown> | undefined };
type Read = { table: string; columns: string[] };

/** Cột của mọi `create table app.X (...)` (kèm `alter table ... add column`). */
function parseTables(src: string): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  const re = /create\s+table\s+app\.(\w+)\s*\(/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    let depth = 1;
    let i = re.lastIndex;
    while (i < src.length && depth > 0) {
      if (src[i] === '(') depth++;
      else if (src[i] === ')') depth--;
      i++;
    }
    const cols = new Set<string>();
    let cur = '';
    let d = 0;
    for (const ch of src.slice(re.lastIndex, i - 1) + ',') {
      if (ch === '(') d++;
      if (ch === ')') d--;
      if (ch === ',' && d === 0) {
        const w = cur.trim().split(/\s+/)[0];
        if (w && !/^(primary|unique|check|constraint|foreign)$/i.test(w)) cols.add(w);
        cur = '';
      } else cur += ch;
    }
    out.set(m[1], cols);
  }
  for (const a of src.matchAll(/alter\s+table\s+app\.(\w+)\s+add\s+column\s+(?:if\s+not\s+exists\s+)?(\w+)/gi)) out.get(a[1])?.add(a[2]);
  return out;
}
const tables = parseTables(sql);
const reads: Read[] = [];

/** Chạy mọi hàm RPC của Api với client giả, trả danh sách lời gọi (cả có và không có tham số tùy chọn). */
async function driveApi(): Promise<Call[]> {
  const calls: Call[] = [];
  const canned: Record<string, unknown> = {
    terms_status: { current_version: '2026-11-28-nhap', accepted: false },
    terms_accept: { version: '2026-11-28-nhap', accepted: true, replay: false },
    family_create: { household_id: 'h', member_id: 'm', role: 'PRIMARY', call_name: 'x', replay: false },
    touch_active: { touched: true, last_active_at: 'x' },
    child_create: { child_id: 'c' },
    pair_code_create: { code: '123456', expires_at: 'x', ttl_minutes: 10 },
    pair_confirm: { ok: true, binding_id: 'b', state: 'CHO_XAC_NHAN_MAY_CON', epoch: 1, pin_set: true },
    pair_qr_create: { ok: true, token: 'AAAAAAAAAAAAAAAAAAAAAA', payload: 'ppal:pair:v1:AAAAAAAAAAAAAAAAAAAAAA', expires_at: 'x', ttl_minutes: 10, pin_set: true },
    pair_qr_redeem: { ok: true, binding_id: 'b', state: 'CHO_XAC_NHAN_MAY_CON', epoch: 2 },
    child_devices: { ok: true, child_id: 'c', device_max: 2, devices: [{ binding_id: 'b', epoch: 1, paired_at: 'x' }] },
    device_report: { ok: true },
    pin_set: { ok: true, created: true },
    pair_pending: { pending: true, binding_id: 'b', adult_call_name: 'x', expires_at: 'x' },
    pair_accept: { ok: true, replay: false, binding_id: 'b', child_id: 'c', epoch: 2 },
    pair_decline: { ok: true, declined: true },
    unlink_device: { ok: true, unlinked: true, replay: false, epoch: 3 },
    pal_quota: { state: 'OK', tier: 'TRIAL', limit: 20, used: 1, remaining: 19 },
    my_space: { ok: true, tier: 'TRIAL', expired: false, owner_expires_at: 'x', capacity: { child_max: 3, guardian_max: 2, child_used: 1, guardian_used: 0 }, device_max_child: 2, cooldown_days: 7, licenses: [{ id: 'l', kind: 'CHILD', source: 'TRIAL', starts_at: 'x', expires_at: 'x', child_id: 'c', cooldown_until: null }], children: [{ child_id: 'c', tier: 'SUBSCRIBED', license_id: 'l', license_source: 'TRIAL', license_expires_at: 'x', license_active: true, cooldown_until: null }], pal_questions_left: 20, trial_available: false, trial_days: 10 },
    trial_start: { ok: true, tier: 'TRIAL', trial_ends_at: 'x', child_id: 'c' },
    license_assign: { ok: true, replay: false, license_id: 'l', child_id: 'c', action: 'ASSIGN', from_child_id: null, cooldown_until: 'x' },
    license_release: { ok: true, replay: false, license_id: 'l' },
    my_family_state: { ok: true, state: 'HOAT_DONG', frozen: false, child_tier: 'SUBSCRIBED', can_view_schedule: true, can_checkin: true, can_alert: true, can_mark_done: true, can_report: true, can_reminders: true, can_ai: true, can_propose: true },
    consent_record: { ok: true, changed: true, replay: false, effective: true },
    child_consent_record: { ok: true, changed: true, replay: false, consented_at: 'x', policy_version_id: 'p' },
    child_alert_send: { ok: true, replay: false, id: 'a', kind: 'KHONG_KHOE', created_at: 'x' },
    child_alert_seen: { ok: true, changed: true, seen_at: 'x' },
    health_note_add: { ok: true, note: { id: 'n', child_id: 'c', kind: 'DI_UNG', content: 'x', declared_by_member_id: 'm', declared_by_role: 'PRIMARY', declared_at: '2026-11-17', source_note: null, active: true } },
    health_note_update: { ok: true, note: { id: 'n', child_id: 'c', kind: 'DI_UNG', content: 'x', declared_by_member_id: 'm', declared_by_role: 'PRIMARY', declared_at: '2026-11-17', source_note: null, active: false } },
    health_note_delete: { ok: true, deleted: true },
    consent_withdraw_all: { ok: true, step: 1, confirm_token: 'tok', expires_at: 'x', consequences: {} },
    household_reopen: { ok: true, changed: true },
    deletion_request: { ok: true, replay: false, deletion_request_id: 'd', accepted_at: 'x', state: 'CHO_QUYET_HAN', hard_deleted: false },
    export_request: { ok: true },
    child_setting_get: { ok: true, ai_chat_enabled: false },
    child_setting_set: { ok: true, key: 'ai_chat_enabled', value: true, changed: true },
    guardian_invite_create: { ok: true, invitation_id: 'i', kind: 'QR', token: 'AAAAAAAAAAAAAAAAAAAAAA', payload: 'ppal:invite:v1:AAAAAAAAAAAAAAAAAAAAAA', code: null, expires_at: 'x', ttl_minutes: 10 },
    guardian_invite_cancel: { ok: true, cancelled: 1 },
    guardian_join: { ok: true, household_id: 'h', member_id: 'm', role: 'SUPPORTER', call_name: 'x' },
    guardian_remove: { ok: true, replay: false, member_id: 'm' },
    push_register: { ok: true },
    owner_transfer_request: { ok: true, replay: false, transfer: { id: 't', state: 'CHO', from_member_id: 'a', from_call_name: 'x', to_member_id: 'b', to_call_name: 'y', created_at: 'x', expires_at: 'x', decided_at: null } },
    owner_transfer_cancel: { ok: true, cancelled: 1 },
    owner_transfer_pending: { ok: true, transfer: { id: 't', state: 'CHO', from_member_id: 'a', from_call_name: 'x', to_member_id: 'b', to_call_name: 'y', created_at: 'x', expires_at: 'x', decided_at: null }, direction: 'OUT' },
    owner_transfer_respond: { ok: true, replay: false, transfer: { id: 't', state: 'CHO', from_member_id: 'a', from_call_name: 'x', to_member_id: 'b', to_call_name: 'y', created_at: 'x', expires_at: 'x', decided_at: null }, role: 'PRIMARY' },
    child_remove: { ok: true, replay: false, child_id: 'c', bindings_revoked: 1, license_id: 'l' },
    children_removed: { ok: true, capacity: { child_max: 3, guardian_max: 2, child_used: 1, guardian_used: 0 }, items: [{ child_id: 'c', call_name: 'x', grade: 4, age_years: null, has_device: true, removed_at: 'x', has_schedule: true }] },
    child_restore: { ok: true, replay: false, child_id: 'c', call_name: 'x', grade: 4, age_years: null, mode: 'UNSET', mode_epoch: 0, has_device: true },
    proposal_create: { ok: true, replay: false, proposal: { id: 'p', child_id: 'c', kind: 'XIN_NGHI', scope: 'NGAY', date_from: '2026-12-08', date_to: null, activity_id: null, activity_name: null, block_key: null, note: null, state: 'CHO_DUYET', created_at: 'x', decided_at: null, decided_by_call_name: null, decided_by_role: null, comment: null, applied_version_id: null, applied_at: null, can_decide: false } },
    proposal_cancel: { ok: true, replay: false, state: 'DA_HUY' },
    proposal_list: { ok: true, items: [{ id: 'p', child_id: 'c', kind: 'XIN_NGHI', scope: 'NGAY', date_from: '2026-12-08', date_to: null, activity_id: null, activity_name: null, block_key: null, note: null, state: 'CHO_DUYET', created_at: 'x', decided_at: null, decided_by_call_name: null, decided_by_role: null, comment: null, applied_version_id: null, applied_at: null, can_decide: false }], pending: 1 },
    proposal_decide: { ok: true, replay: false, proposal: { id: 'p', child_id: 'c', kind: 'XIN_NGHI', scope: 'NGAY', date_from: '2026-12-08', date_to: null, activity_id: null, activity_name: null, block_key: null, note: null, state: 'CHO_DUYET', created_at: 'x', decided_at: null, decided_by_call_name: null, decided_by_role: null, comment: null, applied_version_id: null, applied_at: null, can_decide: false }, next: 'LAP_LICH' },
    proposal_mark_applied: { ok: true, replay: false, proposal: { id: 'p', child_id: 'c', kind: 'XIN_NGHI', scope: 'NGAY', date_from: '2026-12-08', date_to: null, activity_id: null, activity_name: null, block_key: null, note: null, state: 'CHO_DUYET', created_at: 'x', decided_at: null, decided_by_call_name: null, decided_by_role: null, comment: null, applied_version_id: null, applied_at: null, can_decide: false } },
    child_schedule: { ok: true, child_id: 'c', has_schedule: true, version_id: 'v', rev: 1, committed_at: 'x', today: '2026-12-07', days: [{ date: '2026-12-07', weekday: 'T2', exception: false, done: 0, total: 1, items: [{ key: '19:00|x', start: '19:00', end: '19:45', title: 'x', tasks: [], group: 'hoc_nha', kind: null, load: 'vua', confirm: 'x', mark_by: 'CHILD', counts: true, done: false, done_at: null }] }] },
    child_today_progress: { ok: true, child_id: 'c', has_schedule: true, date: '2026-12-07', done: 0, total: 1 },
    task_check: { ok: true, child_id: 'c', date: '2026-12-07', key: '19:00|x', done: true, progress: { child_id: 'c', has_schedule: true, date: '2026-12-07', done: 1, total: 1 } },
    push_unregister: { ok: true, removed: 1 },
  };
  /** Truy vấn giả: mọi bộ lọc trả chính nó; await ra danh sách rỗng; maybeSingle ra null. */
  const query = (table: string, columns: string) => {
    reads.push({ table, columns: columns.split(',').map((c) => c.trim()) });
    const q: Record<string, unknown> = {};
    for (const f of ['eq', 'neq', 'in', 'is', 'order', 'limit']) q[f] = () => q;
    const row = table === 'members' ? { household_id: 'h', call_name: 'x', role: 'PRIMARY' } : null;
    q.maybeSingle = async () => ({ data: row, error: null });
    q.then = (ok: (v: unknown) => unknown) => ok({ data: [], error: null });
    return q;
  };
  const invokes: { name: string; body: Record<string, unknown> }[] = [];
  paInvokes = invokes;
  const client = {
    functions: {
      async invoke(name: string, opts: { body: Record<string, unknown> }) {
        invokes.push({ name, body: opts.body });
        return { data: { conversation_id: 'v', reply: 'ok', blocked: false, flags: [], remaining: 18, state: 'OK' }, error: null };
      },
    },
    schema: () => ({
      async rpc(fn: string, args?: Record<string, unknown>) {
        calls.push({ fn, args });
        return { data: canned[fn] ?? null, error: null };
      },
      from: (table: string) => ({ select: (columns: string) => query(table, columns) }),
    }),
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u', is_anonymous: false } } }, error: null }) },
  };
  let t = 0;
  const api = createSupabaseApi(client as never, () => (t += 2 * 60 * 60_000));
  await api.termsStatus();
  await api.termsAccept('v');
  await api.familyCreate('x');
  await api.touchActive();
  await api.childCreate({ householdId: 'h', callName: 'x', grade: 1, hasDevice: true, idempotencyKey: 'k' });
  await api.pairCodeCreate();
  await api.pairConfirm('c', '123456', '246801');
  await api.pairConfirm('c', '123456');
  await api.pairQrCreate('c', '246801');
  await api.childDevices('c');
  await api.guardianInviteCreate('QR');
  await api.guardianInviteCancel();
  await api.guardianJoin('ppal:invite:v1:AAAAAAAAAAAAAAAAAAAAAA', 'x');
  await api.guardianRemove('m');
  await api.listAdults();
  await api.pushRegister('fcm-token-gia-0001:APA91b_test', 'android');
  await api.childSchedule('c');
  await api.childSchedule('c', '2026-12-07', '2026-12-13');
  await api.childTodayProgress('c');
  await api.proposalCreate({ kind: 'XIN_NGHI', scope: 'NGAY', dateFrom: '2026-12-08' });
  await api.proposalCreate({ kind: 'KHAC', scope: 'NGAY', dateFrom: '2026-12-08', dateTo: '2026-12-09', activityId: 'a', blockKey: 'k', note: 'x', idempotencyKey: 'i' });
  await api.proposalCancel('p');
  await api.childRemove('c', true);
  await api.ownerTransferRequest('b');
  await api.ownerTransferCancel();
  await api.ownerTransferPending();
  await api.ownerTransferRespond('t', true);
  await api.childrenRemoved();
  await api.childRestore('c');
  await api.proposalList();
  await api.proposalList('c', 'CHO_DUYET');
  await api.proposalDecide('p', true);
  await api.proposalDecide('p', false, 'x');
  await api.proposalMarkApplied('p', 'v');
  await api.taskCheck('c', '19:00|x', true);
  await api.pushUnregister('fcm-token-gia-0001:APA91b_test');
  await api.notifyKick();
  await api.deviceReport({ model: 'Pixel 7', osName: 'Android', osVersion: '14', appVersion: '0.1.0' }, 1);
  await api.pairQrRedeem('ppal:pair:v1:AAAAAAAAAAAAAAAAAAAAAA');
  await api.pinSet('246801');
  await api.pairPending();
  await api.pairAccept();
  await api.pairDecline();
  await api.unlinkDevice('c', '246801', 2);
  await api.unlinkDevice('c', '246801');
  await api.unlinkDevice('c', '246801', 3, 'b');
  await api.palQuota();
  await api.palSend({ message: 'xin chào', conversationId: 'v', childId: 'c', idempotencyKey: 'k' });
  await api.palSend({ message: 'xin chào', idempotencyKey: 'k' });
  await api.palHistory();
  await api.mySpace();
  await api.trialStart();
  await api.trialStart('c');
  await api.licenseAssign('l', 'c');
  await api.licenseRelease('l');
  await api.myFamilyState();
  await api.consentRecord({ childId: 'c', purposeCode: 'MD-SUCKHOE', event: 'DONG_Y', idempotencyKey: 'k', forSelf: false });
  await api.consentRecord({ childId: 'c', purposeCode: 'MD-CONBAO', event: 'RUT' });
  await api.withdrawAllStart('c');
  canned.consent_withdraw_all = { ok: true, step: 2, replay: false, deletion_request_id: 'd', accepted_at: 'x', state: 'CHO_QUYET_HAN', hard_deleted: false };
  await api.withdrawAllConfirm('c', 'tok');
  await api.householdReopen(true);
  await api.deletionRequest('HO_SO_CON', 'c');
  await api.deletionRequest('GIA_DINH');
  await api.exportRequest('GIA_DINH');
  await api.childSettingGet('c');
  await api.childSettingSet('c', 'ai_chat_enabled', true);
  await api.getHome();
  await api.getConsentOverview('c');
  await api.getMyConsent('c');
  await api.getMyBinding();
  await api.getFamilyState();
  await api.childConsentRecord('k');
  await api.childConsentRecord();
  await api.childAlertSend('KHONG_KHOE', 'k', 2);
  await api.childAlertSend('DON_SOM');
  await api.childAlertSeen('a');
  await api.healthNoteAdd({ childId: 'c', kind: 'DI_UNG', content: 'Tôm', sourceNote: 'theo giấy khám', declaredAt: '2026-11-17' });
  await api.healthNoteAdd({ childId: 'c', kind: 'KHAC', content: 'x' });
  await api.healthNoteUpdate('n', { kind: 'THUOC', content: 'y', sourceNote: null, declaredAt: '2026-11-16', active: false });
  await api.healthNoteDelete('n');
  await api.listHealthNotes('c');
  await api.listChildAlerts();
  return calls;
}

test('migration có đủ hàm RPC và phân tích được', () => {
  for (const f of ['terms_status', 'terms_accept', 'family_create', 'touch_active', 'child_create', 'pair_code_create', 'pair_confirm', 'pair_pending', 'pair_accept', 'pair_decline', 'pin_set', 'unlink_device', 'my_space', 'trial_start', 'license_assign', 'license_release', 'my_family_state', 'pal_quota']) {
    assert.ok(fns.has(f), `migration thiếu app.${f}`);
  }
  assert.deepEqual(fns.get('pair_confirm')!.params, [
    { name: 'p_child', hasDefault: false },
    { name: 'p_code', hasDefault: false },
    { name: 'p_pin', hasDefault: true },
  ]);
  assert.deepEqual(fns.get('unlink_device')!.params.map((p) => p.name), ['p_child', 'p_pin', 'p_binding_epoch', 'p_binding']);
});

test('mỗi lời gọi RPC của api.ts: hàm tồn tại, tham số có thật, đủ tham số bắt buộc, được cấp EXECUTE cho authenticated', async () => {
  const calls = await driveApi();
  assert.ok(calls.length >= 20);
  for (const c of calls) {
    const f = fns.get(c.fn);
    assert.ok(f, `api.ts gọi app.${c.fn} nhưng migration không có`);
    assert.ok(granted.has(c.fn), `app.${c.fn} chưa được grant execute cho authenticated`);
    const names = new Set(f.params.map((p) => p.name));
    const given = Object.keys(c.args ?? {});
    for (const k of given) assert.ok(names.has(k), `app.${c.fn} không có tham số ${k}`);
    for (const p of f.params) {
      if (!p.hasDefault) assert.ok(given.includes(p.name), `app.${c.fn} thiếu tham số bắt buộc ${p.name}`);
    }
  }
});

test('mọi hàm được gọi bằng chuỗi rpc(...) trong api.ts đều đã được test điều khiển (không sót lời gọi mới)', async () => {
  const src = readFileSync(API_TS, 'utf8');
  const literal = new Set([...src.matchAll(/\brpc(?:Ok)?\(\s*'(\w+)'/g)].map((m) => m[1]));
  const driven = new Set((await driveApi()).map((c) => c.fn));
  assert.deepEqual([...literal].sort(), [...driven].sort(), 'thêm lời gọi RPC mới thì thêm vào driveApi() trong test này');
});

test('trường kết quả mà client đọc có trong jsonb_build_object của hàm', () => {
  const reads: Record<string, string[]> = {
    terms_status: ['current_version', 'accepted'],
    terms_accept: ['version', 'replay'],
    family_create: ['household_id', 'replay'],
    touch_active: ['touched'],
    child_create: ['child_id'],
    pair_code_create: ['code', 'expires_at'],
    pair_confirm: ['ok', 'state', 'epoch', 'pin_set'],
    pin_set: ['ok'],
    pair_pending: ['pending', 'adult_call_name', 'expires_at'],
    pair_accept: ['ok', 'child_id', 'epoch'],
    pair_decline: ['ok'],
    unlink_device: ['ok'],
    pair_qr_create: ['ok', 'payload', 'expires_at', 'ttl_minutes', 'pin_set'],
    pair_qr_redeem: ['ok', 'state'],
    child_devices: ['ok', 'device_max', 'devices', 'binding_id', 'epoch', 'paired_at', 'device_model', 'os_name', 'os_version', 'app_version', 'last_active_at'],
    device_report: ['ok'],
    pal_quota: ['state', 'tier', 'limit', 'used', 'remaining'],
    my_space: ['ok', 'tier', 'expired', 'owner_expires_at', 'capacity', 'child_max', 'guardian_max', 'child_used', 'guardian_used', 'device_max_child', 'cooldown_days', 'licenses', 'children', 'child_id', 'license_id', 'license_source', 'license_expires_at', 'license_active', 'cooldown_until', 'device_max', 'starts_at', 'expires_at', 'pal_questions_left', 'trial_available', 'trial_opens_on', 'trial_days'],
    trial_start: ['ok', 'trial_ends_at', 'child_id'],
    license_assign: ['ok', 'replay', 'action', 'cooldown_until'],
    license_release: ['ok', 'replay'],
    child_schedule: ['ok', 'child_id', 'has_schedule', 'version_id', 'rev', 'today', 'days'],
    child_today_progress: ['ok', 'child_id', 'has_schedule', 'date', 'done', 'total'],
    task_check: ['ok', 'progress'],
    proposal_create: ['ok', 'replay', 'proposal'],
    owner_transfer_request: ['ok', 'transfer'],
    owner_transfer_pending: ['ok', 'transfer', 'direction'],
    owner_transfer_respond: ['ok', 'transfer', 'role'],
    child_remove: ['ok', 'replay', 'bindings_revoked', 'license_id'],
    children_removed: ['ok', 'capacity', 'items', 'child_id', 'call_name', 'grade', 'age_years', 'has_device', 'removed_at', 'has_schedule'],
    proposal_list: ['ok', 'items', 'pending'],
    proposal_decide: ['ok', 'proposal', 'next'],
    proposal_mark_applied: ['ok', 'proposal'],
    my_family_state: ['ok', 'frozen', 'child_tier', 'can_view_schedule', 'can_checkin', 'can_alert', 'can_mark_done', 'can_report', 'can_reminders', 'can_ai', 'can_propose'],
  };
  for (const [fn, fields] of Object.entries(reads)) {
    let body = fns.get(fn)!.body;
    if (fn === 'child_create') body += fns.get('child_json')?.body ?? '';
    if (fn === 'my_space') body += sql.match(/function private\.capacity[\s\S]*?\$\$;/)?.[0] ?? '';
    if (fn === 'my_space') body += [...sql.matchAll(/pg_get_functiondef\('app\.my_space\(\)'[\s\S]*?execute n;/g)].map((m) => m[0]).join('\n'); // trường thêm bằng sửa thân hàm (D-83)
    if (fn === 'my_family_state') body += [...sql.matchAll(/pg_get_functiondef\('app\.my_family_state\(\)'[\s\S]*?end \$\$;/g)].map((m) => m[0]).join('\n'); // can_propose thêm bằng sửa thân hàm (BE-03)
    if (fn === 'pair_confirm') body += sql.match(/function private\.pair_fail[\s\S]*?\$\$;/)?.[0] ?? '';
    for (const f of fields) assert.match(body, new RegExp(`'${f}'`), `app.${fn} không trả trường '${f}'`);
  }
  // Trạng thái binding mà client phân biệt
  const confirm = fns.get('pair_confirm')!.body;
  assert.match(confirm, /CHO_XAC_NHAN_MAY_CON/);
  assert.match(confirm, /CHO_XAC_MINH/);
  // device_bindings có cột epoch, child_id mà getMyBinding/getHome chọn
  assert.match(sql, /create table app\.device_bindings[\s\S]*?\bepoch\b[\s\S]*?\);/i);
});

test('đường thất bại ok=false: đúng mã, quy tắc, trường attempts_left / locked_until trong SQL', () => {
  const unlink = fns.get('unlink_device')!.body;
  assert.match(unlink, /'ok',\s*false/);
  assert.match(unlink, /'FR01-T02'/);
  assert.match(unlink, /'attempts_left'/);
  assert.match(unlink, /'locked_until'/);
  assert.match(unlink, /'message_vi'/);
  const failFn = sql.match(/function private\.pair_fail[\s\S]*?\$\$;/)?.[0] ?? '';
  assert.match(failFn, /'ok',\s*false/);
  assert.match(failFn, /'NOT_FOUND'/);
  assert.match(fns.get('pair_accept')!.body, /'ok',\s*false[\s\S]*?'NOT_FOUND'[\s\S]*?'AD-11'/);
  // máy chủ có mã RATE_LIMITED -> PT429 và CONFLICT_REV -> PT409
  assert.match(sql, /when 'RATE_LIMITED'\s+then 'PT429'/);
  assert.match(sql, /when 'CONFLICT_REV'\s+then 'PT409'/);
});

test('chuỗi nhận diện "cần đặt PIN lần ghép đầu" khớp pair_confirm', () => {
  const body = fns.get('pair_confirm')!.body;
  const re = new RegExp(`app\\.fail\\('VALIDATION',\\s*'${PIN_REQUIRED_RULE}',\\s*'${PIN_REQUIRED_HINT}`);
  assert.match(body, re, 'pair_confirm đổi cách báo thiếu PIN: sửa PIN_REQUIRED_* trong validate.ts và ghep-may.tsx');
  assert.match(body, new RegExp(`app\\.fail\\('VALIDATION',\\s*'${PIN_REQUIRED_RULE}',\\s*'${PIN_EXISTS_HINT}`));
});

test('unlink_device: máy con phải gửi epoch, epoch sai là CONFLICT_REV', () => {
  const body = fns.get('unlink_device')!.body;
  assert.match(body, /v_is_dev and p_binding_epoch is null/);
  assert.match(body, /app\.fail\('CONFLICT_REV'/);
});

test('D-77: PLAN_REQUIRED là PT402; my_space không tham số; child_create kiểm sức chứa; lịch không còn kiểm gói; mã quy tắc app dựa vào do máy chủ phát', () => {
  assert.match(sql, /when 'PLAN_REQUIRED'\s+then 'PT402'/);
  assert.deepEqual(fns.get('my_space')!.params, []);
  assert.match(fns.get('child_create')!.body, /app\.fail\('PLAN_REQUIRED',\s*'FS-CAP\.child'/);
  for (const f of ['profile_save', 'schedule_commit_apply', 'schedule_plan_check']) assert.doesNotMatch(fns.get(f)!.body, /plan_check_schedule|plan_tier/, `D-77: ${f} không xét gói`);
  assert.match(fns.get('license_assign')!.body, /app\.fail\('RATE_LIMITED',\s*'LIC-03'/);
  assert.deepEqual(fns.get('license_assign')!.params.map((p) => p.name), ['p_license', 'p_child']);
  assert.deepEqual(fns.get('license_release')!.params.map((p) => p.name), ['p_license']);
  for (const rule of Object.values(PLAN_RULES)) assert.ok(sql.includes(`'${rule}'`), `migration không phát quy tắc ${rule}`);
});

test('D-76: terms_accept nhận p_version; app.fail trả PT428 cho TERMS_REQUIRED; family_create kiểm điều khoản bằng mã quy tắc D-76; terms_status/accept chặn máy con', () => {
  assert.deepEqual(fns.get('terms_accept')!.params, [{ name: 'p_version', hasDefault: false }]);
  assert.deepEqual(fns.get('terms_status')!.params, []);
  assert.match(sql, /when 'TERMS_REQUIRED'\s+then 'PT428'/);
  assert.match(fns.get('family_create')!.body, /app\.fail\('TERMS_REQUIRED',\s*'D-76'/);
  assert.match(fns.get('terms_accept')!.body, /app\.fail\('VALIDATION',\s*'D-76\.version'/);
  assert.match(fns.get('terms_accept')!.body, /is_anonymous_caller/);
  assert.match(fns.get('terms_status')!.body, /is_anonymous_caller/);
});

test('D-78: trial_start nhận một băm 64 hex và p_child tùy chọn; TRIAL_USED là PT409; máy chủ phát đúng quy tắc app dựa vào; my_family_state có quyền theo Child License', () => {
  assert.deepEqual(fns.get('trial_start')!.params, [{ name: 'p_device_hash', hasDefault: false }, { name: 'p_child', hasDefault: true }]);
  assert.match(fns.get('trial_start')!.body, /\^\[0-9a-f\]\{64\}\$/);
  assert.match(sql, /when 'TRIAL_USED'\s+then 'PT409'/);
  assert.match(fns.get('trial_start')!.body, /'TRIAL_USED',\s*'D-78\.claim'/);
  assert.match(fns.get('trial_start')!.body, /'TRIAL_USED',\s*'D-78\.household'/);
  assert.deepEqual(fns.get('schedule_plan_check')!.params, [{ name: 'p_profile', hasDefault: false }]);
  for (const f of ['trial_start', 'schedule_plan_check', 'my_family_state', 'my_space', 'license_assign', 'license_release']) assert.ok(granted.has(f), `thiếu EXECUTE cho ${f}`);
  assert.ok(!granted.has('license_grant') && !granted.has('license_set_expiry'), 'hàm cấp license của chủ sản phẩm không cấp cho người dùng');
});

test('DEV-01: DEVICE_LIMIT là PT409 với quy tắc app dựa vào; pair_confirm và pair_accept kiểm giới hạn máy; ghép máy không còn kiểm gói', () => {
  assert.match(sql, /when 'DEVICE_LIMIT'\s+then 'PT409'/);
  assert.match(fns.get('pair_confirm')!.body, /app\.fail\('DEVICE_LIMIT',\s*'DEV-01'/);
  assert.match(fns.get('pair_accept')!.body, /app\.fail\('DEVICE_LIMIT',\s*'DEV-01'/);
  for (const f of ['pair_confirm', 'pair_accept']) assert.doesNotMatch(fns.get(f)!.body, /device_key_require|plan_tier/, `${f} không xét gói`);
});

test('migration có hàm đồng ý, rút toàn bộ, mở lại, xóa, xuất với đúng tham số', () => {
  assert.deepEqual(fns.get('consent_record')!.params.map((p) => p.name), ['p_child', 'p_purpose_code', 'p_event', 'p_policy_version_id', 'p_paper_ref', 'p_idempotency_key', 'p_for_self']);
  assert.deepEqual(fns.get('consent_withdraw_all')!.params, [{ name: 'p_child', hasDefault: false }, { name: 'p_confirm_token', hasDefault: true }]);
  assert.deepEqual(fns.get('household_reopen')!.params.map((p) => p.name), ['p_confirm']);
  assert.deepEqual(fns.get('child_consent_record')!.params.map((p) => p.name), ['p_policy_version_id', 'p_idempotency_key']);
  assert.deepEqual(fns.get('my_family_state')!.params, []);
  assert.deepEqual(fns.get('child_alert_send')!.params, [
    { name: 'p_kind', hasDefault: false },
    { name: 'p_idempotency_key', hasDefault: true },
    { name: 'p_binding_epoch', hasDefault: true },
  ]);
  assert.deepEqual(fns.get('child_alert_seen')!.params.map((p) => p.name), ['p_alert']);
  assert.deepEqual(fns.get('child_setting_get')!.params.map((p) => p.name), ['p_child']);
  assert.deepEqual(fns.get('child_setting_set')!.params.map((p) => p.name), ['p_child', 'p_key', 'p_value']);
  assert.deepEqual(fns.get('health_note_add')!.params.map((p) => p.name), ['p_child', 'p_kind', 'p_content', 'p_declared_at', 'p_source_note']);
  assert.deepEqual(fns.get('health_note_update')!.params.map((p) => p.name), ['p_note', 'p_patch']);
  assert.deepEqual(fns.get('health_note_delete')!.params.map((p) => p.name), ['p_note']);
  assert.deepEqual(fns.get('deletion_request')!.params.map((p) => p.name), ['p_scope', 'p_child', 'p_confirm']);
  assert.deepEqual(fns.get('export_request')!.params.map((p) => p.name), ['p_scope', 'p_child']);
});

test('trường kết quả của hàm đồng ý và xóa có trong SQL', () => {
  const rec = fns.get('consent_record')!.body;
  for (const f of ['ok', 'changed', 'replay', 'effective']) assert.match(rec, new RegExp(`'${f}'`), `consent_record thiếu '${f}'`);
  const wd = fns.get('consent_withdraw_all')!.body;
  for (const f of ['step', 'confirm_token', 'expires_at', 'consequences', 'purposes_withdrawn', 'child_hidden', 'device_unlinked', 'deletion_request',
    'hard_deleted_now', 'can_reconsent', 'deletion_request_id', 'accepted_at', 'hard_deleted']) assert.match(wd, new RegExp(`'${f}'`), `consent_withdraw_all thiếu '${f}'`);
  const del = fns.get('deletion_request')!.body;
  for (const f of ['replay', 'deletion_request_id', 'accepted_at', 'state', 'hard_deleted']) assert.match(del, new RegExp(`'${f}'`), `deletion_request thiếu '${f}'`);
  assert.match(fns.get('household_reopen')!.body, /'changed'/);
  for (const [fn, fields] of Object.entries({
    child_consent_record: ['ok', 'changed', 'consented_at'],
    my_family_state: ['ok', 'frozen'],
    child_alert_send: ['ok', 'replay', 'id', 'created_at'],
    child_alert_seen: ['ok'],
    health_note_add: ['ok', 'note'],
    health_note_update: ['ok', 'note'],
    health_note_delete: ['ok'],
  })) {
    for (const f of fields) assert.match(fns.get(fn)!.body, new RegExp(`'${f}'`), `${fn} thiếu '${f}'`);
  }
  // Mẫu ghi chú sức khỏe (health_note_json): các trường client đọc
  for (const f of ['id', 'child_id', 'kind', 'content', 'declared_by_member_id', 'declared_by_role', 'declared_at', 'source_note', 'active']) {
    assert.match(fns.get('health_note_json')!.body, new RegExp(`'${f}'`), `health_note_json thiếu '${f}'`);
  }
});

test('D-64: máy chủ chỉ còn một mục lõi và hai mục riêng; bảng purposes không còn cột depends_on', () => {
  assert.match(sql, /alter table app\.purposes drop column depends_on/);
  assert.match(sql, /delete from app\.purposes where code in \('MD-DONGBO', 'MD-XONG', 'MD-MET', 'MD-MONGMUON', 'MD-BAOCAO'\)/);
  assert.match(sql, /\('MD-CONBAO', '[^']*', 'TUY_CHON', true\)/);
  assert.ok(!/depends_on/.test(readFileSync(API_TS, 'utf8').replace(/\/\/[^\n]*/g, '')), 'api.ts không được đọc depends_on');
  // Ba câu của nút "Báo bố mẹ ngay" khớp CHECK của bảng, không có cột chữ tự do (D-67)
  assert.match(sql, /kind\s+text not null check \(kind in \('KHONG_KHOE', 'DON_SOM', 'GOI_BO_ME'\)\)/);
  assert.match(sql, /kind\s+text not null check \(kind in \('DI_UNG', 'THUOC', 'KHAC'\)\)/);
});

test('mã lỗi mới: BLOCKED_H4 và FEATURE_OFF là mã backend (HTTP 403)', () => {
  assert.match(sql, /when 'BLOCKED_H4'\s+then 'PT403'/);
  assert.match(sql, /when 'FEATURE_OFF'\s+then 'PT403'/);
  assert.match(fns.get('export_request')!.body, /app\.fail\('BLOCKED_H4'/);
  assert.match(fns.get('consent_record')!.body, /app\.fail\('FEATURE_OFF'/);
  assert.match(fns.get('consent_withdraw_all')!.body, /'D-42'/);
});

test('mọi cột client đọc (select) có trong migration', async () => {
  reads.length = 0;
  await driveApi();
  assert.ok(reads.length >= 6);
  const seen = new Set(reads.map((r) => r.table));
  for (const t of ['members', 'households', 'children', 'device_bindings', 'purposes', 'purpose_state', 'deletion_requests', 'child_health_notes', 'child_alerts']) assert.ok(seen.has(t), `chưa đọc ${t}`);
  for (const r of reads) {
    const cols = tables.get(r.table);
    assert.ok(cols, `migration không có bảng app.${r.table}`);
    for (const c of r.columns) assert.ok(cols.has(c), `app.${r.table} không có cột ${c}`);
  }
  for (const v of Object.values(TABLE_READS)) assert.ok(v.length > 0);
});

test('chuỗi trạng thái client dùng có trong check của migration', () => {
  for (const v of ['HOAT_DONG', 'DONG_BANG', 'CHO_XOA', 'DA_XOA', 'PRIMARY', 'SUPPORTER', 'OBSERVER', 'HO_SO_CON', 'GIA_DINH', 'NGUOI_LON_ROI', 'CHUA_HOI', 'DANG_BAT', 'DA_RUT', 'MD-CONBAO', 'MD-LICH', 'MD-SUCKHOE', 'KHONG_KHOE', 'DON_SOM', 'GOI_BO_ME', 'DI_UNG', 'THUOC', 'KHAC']) {
    assert.ok(sql.includes(`'${v}'`), `migration không có '${v}'`);
  }
});

test('Pal: client gọi Edge Function pal-chat với đúng trường mà handler đọc, và đọc đúng trường handler trả', async () => {
  await driveApi();
  assert.ok(paInvokes.length >= 2);
  const handler = readFileSync(PAL_HANDLER, 'utf8');
  const read = new Set([...handler.matchAll(/\bbody\.(\w+)/g)].map((m) => m[1]));
  // T3.5: notify-dispatch không nhận trường nào (thân rỗng); các lời gọi còn lại phải là pal-chat.
  for (const inv of paInvokes.filter((x) => x.name === 'notify-dispatch')) assert.deepEqual(inv.body, {});
  for (const inv of paInvokes.filter((x) => x.name !== 'notify-dispatch')) {
    assert.equal(inv.name, 'pal-chat');
    for (const k of Object.keys(inv.body)) assert.ok(read.has(k), `client gửi trường '${k}' mà handler pal-chat không đọc`);
  }
  for (const need of ['message', 'idempotency_key', 'conversation_id', 'child_id']) assert.ok(read.has(need), `handler không đọc '${need}'`);
  // Trường trả về mà api.ts đọc: handler (hoặc lõi dùng chung) phải có.
  for (const f of ['conversation_id', 'reply', 'blocked', 'flags', 'remaining', 'state']) {
    assert.match(handler, new RegExp(`\\b${f}\\b`), `handler pal-chat không trả '${f}'`);
  }
});

test('Pal: mã lỗi PAL_LOCKED và các cột pal_messages mà client đọc có thật ở backend', () => {
  assert.match(readFileSync(EDGE_API, 'utf8'), /PAL_LOCKED:\s*423/);
  const src = readFileSync(API_TS, 'utf8');
  const cols = src.match(/from\('pal_messages'\)\s*\.select\('([^']+)'\)/)?.[1] ?? '';
  assert.ok(cols, 'không thấy truy vấn pal_messages trong api.ts');
  const table = sql.match(/create table app\.pal_messages \(([\s\S]*?)\n\);/i)?.[1] ?? '';
  assert.ok(table, 'migration không có app.pal_messages');
  for (const c of cols.split(',').map((x) => x.trim())) assert.match(table, new RegExp(`\\b${c}\\b`), `pal_messages thiếu cột ${c}`);
  assert.match(sql, /create table app\.pal_conversations/i);
  // Bảng Pal không có quyền ghi trực tiếp cho người dùng: client chỉ đọc.
  assert.doesNotMatch(src, /from\('pal_(messages|conversations)'\)\s*\.(insert|update|delete|upsert)/);
});
