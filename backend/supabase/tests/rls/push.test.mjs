// Test T3.5 (F04-G07): token FCM và đẩy hàng đợi thông báo. Chạy bởi scripts/db-test.sh; mỗi lệnh trong giao dịch rồi ROLLBACK.
// Mã: PUSH (push_register, push_unregister, gỡ token khi mất quyền), NOTI (notify_scope, notify_claim, notify_report). Dữ liệu chỉ là tên giả.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DB_URL, run } from './lib/db.mjs';

const matrix = JSON.parse(readFileSync(new URL('./policy-matrix.json', import.meta.url), 'utf8'));
const A = matrix.actors;
const HH1 = '00000000-0000-4000-8000-000000000101';
const HH2 = '00000000-0000-4000-8000-000000000102';
const NA = '00000000-0000-4000-8000-000000000301';
const SU = '00000000-0000-4000-8000-000000000303';
const MEM_HOA = '00000000-0000-4000-8000-000000000201';
const MEM_MINH = '00000000-0000-4000-8000-000000000202';
const MEM_LAN = '00000000-0000-4000-8000-000000000203';
const BIND_NA = '00000000-0000-4000-8000-000000000401';
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, NL = A.NL, HK = A.HO_KHAC, ANON = A.ANON;
const DEV_NA = { ...A.CON, claims: { is_anonymous: true } };
const DEV_SU = { ...A.CON_CHUA_GHEP, claims: { is_anonymous: true } };
const SVC = { role: 'service_role' };
const MAI = { role: 'authenticated', sub: '00000000-0000-4000-8000-0000000000a6' };
const TOK = (n) => `fcm-token-gia-${String(n).padStart(4, '0')}:APA91b_test`;

const adm = (sql) => `reset role;\n${sql};\nset local role authenticated;\n`;
const J = (r, i = 0) => { assert.ok(r.ok, r.err); return JSON.parse(r.rows[i]); };
const rejected = (r, code, st, rule = '') => {
  assert.equal(r.ok, false, `lẽ ra bị từ chối (${code})`);
  assert.equal(r.code, st, r.err);
  assert.match(r.err, new RegExp(code));
  if (rule) assert.match(r.err, new RegExp(rule));
};
const NO_EXEC = (r) => { assert.equal(r.ok, false); assert.equal(r.code, '42501'); };
const reg = (n, plat = 'android') => `select app.push_register('${TOK(n)}', '${plat}')`;
const tokRows = `select string_agg(right(fcm_token, 4) || '/' || coalesce(member_id::text, 'b:' || binding_id::text), ',' order by fcm_token) from private.push_tokens`;

describe('PUSH: đăng ký và gỡ token FCM (T3.5)', { skip }, () => {
  it('PUSH-01: người lớn đăng ký theo members.id; máy con đã ghép theo device_bindings.id; token chuyển chủ khi máy đổi tài khoản', () => {
    const r = run(QL, `${reg(1)}; ${adm(`select count(*) from private.push_tokens where member_id = '${MEM_HOA}' and fcm_token = '${TOK(1)}'`)}`);
    assert.ok(r.ok, r.err);
    assert.equal(r.rows.at(-1), '1');
    const d = run(DEV_NA, `${reg(2)}; ${adm(`select count(*) from private.push_tokens where binding_id = '${BIND_NA}'`)}`);
    assert.equal(d.rows.at(-1), '1');
    const moved = run(QL, `${reg(3)}; select set_config('request.jwt.claims', '${JSON.stringify({ sub: NL.sub, role: 'authenticated' })}', true) as _s \\gset
      ${reg(3)}; ${adm(`select member_id from private.push_tokens where fcm_token = '${TOK(3)}'`)}`);
    assert.equal(moved.rows.at(-1), MEM_MINH);
  });
  it('PUSH-02: token sai khuôn hoặc nền tảng lạ VALIDATION; máy con chưa ghép và người chưa có gia đình NOT_FOUND; anon không có EXECUTE', () => {
    rejected(run(QL, `select app.push_register('ngan', 'android')`), 'VALIDATION', 'PT422', 'F04-G07');
    rejected(run(QL, `select app.push_register('${TOK(1)}', 'web')`), 'VALIDATION', 'PT422', 'F04-G07');
    rejected(run(QL, `select app.push_register('${TOK(1)}; drop table x', 'android')`), 'VALIDATION', 'PT422');
    rejected(run(DEV_SU, reg(1)), 'NOT_FOUND', 'PT404');
    rejected(run(MAI, reg(1)), 'NOT_FOUND', 'PT404');
    NO_EXEC(run(ANON, reg(1)));
  });
  it('PUSH-03: người lớn giữ tối đa push_tokens_per_member token mới nhất; máy con chỉ một token', () => {
    const r = run(QL, `${[1, 2, 3, 4, 5, 6].map((n) => `${reg(n)};`).join('\n')}
      ${adm(`select count(*) || ':' || bool_or(fcm_token = '${TOK(6)}') from private.push_tokens where member_id = '${MEM_HOA}'`)}`,
      { setup: `update private.settings set value_int = 3 where key = 'push_tokens_per_member';` });
    assert.equal(r.rows.at(-1), '3:true');
    const d = run(DEV_NA, `${reg(7)}; ${reg(8)}; ${adm(`select string_agg(right(fcm_token, 4), ',') from private.push_tokens where binding_id = '${BIND_NA}'`)}`);
    assert.equal(d.rows.at(-1), TOK(8).slice(-4));
  });
  it('PUSH-04: gỡ token chỉ của chính mình', () => {
    const r = run(QL, `${reg(1)}; select set_config('request.jwt.claims', '${JSON.stringify({ sub: NL.sub, role: 'authenticated' })}', true) as _s \\gset
      select (app.push_unregister('${TOK(1)}'))->>'removed';
      ${adm(`select count(*) from private.push_tokens`)}`);
    assert.deepEqual(r.rows.slice(-2), ['0', '1']);
    const own = run(QL, `${reg(1)}; select (app.push_unregister('${TOK(1)}'))->>'removed'; ${adm(`select count(*) from private.push_tokens`)}`);
    assert.deepEqual(own.rows.slice(-2), ['1', '0']);
  });
  it('PUSH-05: Guardian rời hoặc bị gỡ, máy con bị thu hồi: token bị xóa ngay', () => {
    const g = run(NL, `${reg(1)}; ${adm(`update app.members set status = 'DA_GO', left_at = now() where id = '${MEM_MINH}'`)}
      ${adm(`select count(*) from private.push_tokens`)}`);
    assert.equal(g.rows.at(-1), '0');
    const d = run(DEV_NA, `${reg(2)}; ${adm(`update app.device_bindings set state = 'DA_HUY', revoked_at = now() where id = '${BIND_NA}'`)}
      ${adm(`select count(*) from private.push_tokens`)}`);
    assert.equal(d.rows.at(-1), '0');
  });
});

describe('NOTI: đẩy hàng đợi thông báo (T3.5)', { skip }, () => {
  const N = (n) => `00000000-0000-4000-8000-0000000e00${String(n).padStart(2, '0')}`;
  const ins = (n, kind, rid, child = NA, extra = '') =>
    `insert into app.notifications (id, type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min${extra ? ', created_at' : ''})
     values ('${N(n)}', '${kind === 'device' ? 'lich_moi' : 'con_bao'}', '${kind}', '${rid}', '${child}', gen_random_uuid(),
             jsonb_build_object('type', '${kind === 'device' ? 'lich_moi' : 'con_bao'}', 'id', '${N(n)}')${extra ? `, ${extra}` : ''})`;
  const SEED = `
    insert into private.push_tokens (user_id, member_id, fcm_token) values ('${QL.sub}', '${MEM_HOA}', '${TOK(1)}'), ('${QL.sub}', '${MEM_HOA}', '${TOK(2)}');
    insert into private.push_tokens (user_id, binding_id, fcm_token) values ('${A.CON.sub}', '${BIND_NA}', '${TOK(3)}');
    insert into private.push_tokens (user_id, member_id, fcm_token) values ('${HK.sub}', '${MEM_LAN}', '${TOK(4)}');
    ${ins(1, 'member', MEM_HOA)};
    ${ins(2, 'device', BIND_NA)};
    ${ins(3, 'member', MEM_MINH)};
    ${ins(4, 'member', MEM_HOA, NA, `now() - interval '25 hours'`)};
    ${ins(5, 'member', MEM_LAN, SU)};`;
  const claim = (hh = HH1) => `select app.notify_claim('${hh}')::text`;
  const states = `select string_agg(right(id::text, 2) || ':' || state || ':' || attempts || ':' || coalesce(last_error_code, '-'), ',' order by id) from app.notifications where id::text like '00000000-0000-4000-8000-0000000e00%'`;

  it('NOTI-01: notify_scope trả gia đình của người gọi (người lớn, máy con đã ghép); chưa có gia đình thì null', () => {
    assert.equal(J(run(QL, `select app.notify_scope()::text`)).household_id, HH1);
    assert.equal(J(run(DEV_NA, `select app.notify_scope()::text`)).household_id, HH1);
    assert.equal(J(run(HK, `select app.notify_scope()::text`)).household_id, HH2);
    assert.equal(J(run(MAI, `select app.notify_scope()::text`)).household_id, null);
    NO_EXEC(run(ANON, `select app.notify_scope()`));
  });
  it('NOTI-02: notify_claim chỉ service_role; trả hàng của đúng gia đình kèm token, giữ chỗ (lần gọi ngay sau không trả lại); không token -> HUY NO_TOKEN; quá cũ -> HUY EXPIRED', () => {
    NO_EXEC(run(QL, `select app.notify_claim('${HH1}')`));
    NO_EXEC(run(QL, `select app.notify_report('[]')`));
    const r = run(SVC, `${claim()}; ${claim()}; ${states}`, { setup: SEED });
    const first = J(r, 0);
    const mine = first.filter((x) => x.notification_id.startsWith('00000000-0000-4000-8000-0000000e00'));   // seed có sẵn một lich_moi cho máy bé Na
    assert.deepEqual(mine.map((x) => [x.notification_id.slice(-2), x.type, x.tokens.length]).sort(), [['01', 'con_bao', 2], ['02', 'lich_moi', 1]]);
    assert.deepEqual(first.find((x) => x.type === 'con_bao').payload, { type: 'con_bao', id: N(1) });
    assert.deepEqual(J(r, 1), []);
    assert.equal(r.rows[2], `01:CHO_GUI:1:-,02:CHO_GUI:1:-,03:HUY:0:NO_TOKEN,04:HUY:0:EXPIRED,05:CHO_GUI:0:-`);
  });
  it('NOTI-03: notify_report: thành công DA_GUI; lỗi giữ CHO_GUI để thử lại; hết lượt thử LOI; token hỏng bị xóa', () => {
    const report = JSON.stringify([
      { notification_id: N(1), ok: true },
      { notification_id: N(2), ok: false, error_code: 'UNAVAILABLE', bad_tokens: [TOK(3)] },
    ]);
    const r = run(SVC, `${claim()}; select app.notify_report('${report}')::text; ${states};
      select count(*) from private.push_tokens where fcm_token = '${TOK(3)}';`, { setup: SEED });
    assert.deepEqual(J(r, 1), { ok: true, sent: 1, bad_tokens: 1 });
    assert.match(r.rows[2], /^01:DA_GUI:1:-,02:CHO_GUI:1:UNAVAILABLE,/);
    assert.equal(r.rows[3], '0');
    const last = run(SVC, `update private.settings set value_int = 1 where key = 'notify_max_attempts'; ${claim()};
      select app.notify_report('${JSON.stringify([{ notification_id: N(1), ok: false, error_code: 'INTERNAL' }])}'); ${states}`, { setup: SEED });
    assert.match(last.rows.at(-1), /^01:LOI:1:INTERNAL,/);
  });
  it('NOTI-04: tin con báo (child_alert_send) vào hàng đợi cho Owner và Guardian có grant; claim của gia đình trả kèm token của họ', () => {
    const r = run(DEV_NA, `select app.child_alert_send('KHONG_KHOE', gen_random_uuid());
      ${adm(`select string_agg(n.recipient_id::text, ',' order by n.recipient_id) from app.notifications n where n.type = 'con_bao'`)}`,
      { setup: `insert into app.consent_events (household_id, child_id, purpose_code, event, actor_member_id, policy_version_id)
                 values ('${HH1}', '${NA}', 'MD-CONBAO', 'DONG_Y', '${MEM_HOA}', (select id from app.policy_versions order by effective_at limit 1));
                insert into app.grants (member_id, child_id, resource, action, purpose_code) values ('${MEM_MINH}', '${NA}', 'guardian', 'view', 'MD-CONBAO');` });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows.at(-1), `${MEM_HOA},${MEM_MINH}`);
  });
});
