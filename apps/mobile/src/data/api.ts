// Lớp gọi máy chủ Supabase: RPC schema `app` + Supabase Auth. Mọi lỗi ra ngoài là ApiError (tiếng Việt).
// Tên hàm và tham số khớp migration ở backend/supabase/migrations (test/contract.test.ts kiểm lại mỗi lần chạy test).
// Hàm có đường thất bại cần đếm trả HTTP 200 {"ok": false, ...}: dùng rpcOk, không bao giờ coi thiếu "ok" là thành công.
import type { Session, SupabaseClient } from '@supabase/supabase-js';

import { effectiveCodes, PURPOSE_CONBAO, PURPOSE_LICH, PURPOSE_SUCKHOE } from './consent.ts';
import { t } from '../content/cau-chu.ts';
import { ApiError, FALLBACK_MESSAGES, apiErrorFromFailure, toApiError } from './errors.ts';
import { deviceHash } from './device-hash.ts';
import { toOwnerTransfer, toProgress, toProposal, toSchedule } from './schedule.ts';
import type {
  Api,
  AlertKind,
  Binding,
  Child,
  ChildAlert,
  ChildInput,
  ConsentOverview,
  DeletionScope,
  HealthKind,
  HealthNote,
  HealthNotePatch,
  HouseholdState,
  Home,
  MemberRole,
  MyFamilyState,
  OpenDeletion,
  PairCode,
  PairConfirmState,
  PairState,
  PalMessage,
  PalQuota,
  PalReply,
  PalState,
  LicenseInfo,
  PlanTier,
  Purpose,
  PurposeStatus,
  SessionInfo,
  SpaceCapacity,
  SpaceChild,
  SpaceInfo,
} from './types.ts';

/** Cột mà client đọc từ mỗi bảng schema app. test/contract.test.ts kiểm từng cột có trong migration. */
export const TABLE_READS = {
  members: 'household_id, call_name, role',
  households: 'id, state, frozen_at',
  children: 'id, call_name, grade, age_years, has_device',
  device_bindings: 'child_id, state',
  device_bindings_mine: 'child_id, epoch',
  purposes: 'code, name_vi, kind, collect_enabled',
  purpose_state: 'child_id, purpose_code, state, active_since',
  deletion_requests: 'id, scope, child_id, accepted_at, state',
  members_names: 'id, call_name',
  members_adults: 'id, user_id, call_name, role',
  child_health_notes: 'id, child_id, kind, content, declared_by_member_id, declared_by_role, declared_at, source_note, active',
  child_alerts: 'id, child_id, kind, created_at, seen_at',
} as const;
const cols = (k: keyof typeof TABLE_READS) => TABLE_READS[k];
const HOUSEHOLD_STATES: readonly string[] = ['HOAT_DONG', 'DONG_BANG', 'CHO_XOA', 'DA_XOA'];
const ROLES: readonly string[] = ['PRIMARY', 'SUPPORTER', 'OBSERVER'];
const SCOPES: readonly string[] = ['HO_SO_CON', 'GIA_DINH', 'NGUOI_LON_ROI']; // máy chủ còn phạm vi SUC_KHOE: app không hiện
const HEALTH_KINDS: readonly string[] = ['DI_UNG', 'THUOC', 'KHAC'];
const ALERT_KINDS: readonly string[] = ['KHONG_KHOE', 'DON_SOM', 'GOI_BO_ME'];

// touch_active_min_interval_minutes = 60 (private.params, chưa chốt): máy chủ bỏ qua lần gọi sớm hơn, client không gọi thừa.
const TOUCH_MIN_INTERVAL_MS = 60 * 60 * 1000;

function toSessionInfo(s: Session | null | undefined): SessionInfo | null {
  if (!s) return null;
  return { userId: s.user.id, email: s.user.email ?? null, isAnonymous: s.user.is_anonymous === true };
}

type Obj = Record<string, unknown>;
const asObj = (v: unknown): Obj => (typeof v === 'object' && v !== null ? (v as Obj) : {});
const asStr = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const asInt = (v: unknown): number | null => (typeof v === 'number' && Number.isInteger(v) ? v : null);

const PAL_STATES: ReadonlySet<string> = new Set(['OK', 'OFF', 'LOCKED', 'FROZEN', 'NO_CONSENT', 'BUSY', 'TOKENS', 'QUOTA', 'RATE', 'NO_HOUSEHOLD', 'NOT_OWNER']);
const asPalState = (v: unknown): PalState => (typeof v === 'string' && PAL_STATES.has(v) ? (v as PalState) : 'OFF');
const asNum = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** supabase-js ném FunctionsHttpError với context là Response: đọc {error:{code,message_vi,rule}} của Edge Function. */
async function palEdgeError(err: unknown, nowMs: number): Promise<ApiError> {
  const ctx = typeof err === 'object' && err !== null ? (err as { context?: unknown }).context : undefined;
  if (ctx && typeof (ctx as { json?: unknown }).json === 'function') {
    try {
      const body: unknown = await (ctx as { json: () => Promise<unknown> }).json();
      return apiErrorFromFailure(body, nowMs);
    } catch {
      return new ApiError('UNKNOWN', FALLBACK_MESSAGES.UNKNOWN);
    }
  }
  return toApiError(err);
}

/** getDeviceId: Android ID thô (chỉ băm rồi mới gửi, D-72). Chỉ index.ts biết cách đọc (module native). */
export function createSupabaseApi(client: SupabaseClient, now: () => number = () => Date.now(), getDeviceId: () => Promise<string> = async () => 'khong-co-ma-may'): Api {
  const db = () => client.schema('app');
  let lastTouch: number | null = null;

  async function rpc(fn: string, args: Obj | undefined): Promise<unknown> {
    let res: { data: unknown; error: unknown };
    try {
      res = await db().rpc(fn, args);
    } catch (e) {
      throw toApiError(e);
    }
    if (res.error) throw toApiError(res.error);
    return res.data;
  }

  /** RPC có "ok": ok=true trả nguyên đối tượng; ok=false ném lỗi trong payload; thiếu ok là phản hồi sai hợp đồng (từ chối). */
  async function rpcOk(fn: string, args: Obj | undefined): Promise<Obj> {
    const o = asObj(await rpc(fn, args));
    if (o.ok === true) return o;
    if (o.ok === false) throw apiErrorFromFailure(o, now());
    throw new ApiError('UNKNOWN', FALLBACK_MESSAGES.UNKNOWN);
  }

  async function authCall<R extends { data: unknown; error: unknown }>(run: () => PromiseLike<R>): Promise<R['data']> {
    let res: R;
    try {
      res = await run();
    } catch (e) {
      throw toApiError(e);
    }
    if (res.error) throw toApiError(res.error);
    return res.data;
  }

  async function readOverview(childId: string): Promise<ConsentOverview> {
    const ps = await db().from('purposes').select(cols('purposes'));
    if (ps.error) throw toApiError(ps.error);
    const purposes: Purpose[] = (ps.data ?? []).flatMap((row): Purpose[] => {
      const o = asObj(row);
      const code = asStr(o.code);
      if (!code) return [];
      return [
        {
          code,
          nameVi: String(o.name_vi ?? ''),
          kind: o.kind === 'LOI' ? 'LOI' : 'TUY_CHON',
          collectEnabled: o.collect_enabled === true, // thiếu thì coi là chưa mở
        },
      ];
    });
    const st = await db().from('purpose_state').select(cols('purpose_state')).eq('child_id', childId);
    if (st.error) throw toApiError(st.error);
    const states: ConsentOverview['states'] = {};
    for (const row of st.data ?? []) {
      const o = asObj(row);
      const code = asStr(o.purpose_code);
      if (!code) continue;
      const state: PurposeStatus = o.state === 'DANG_BAT' ? 'DANG_BAT' : o.state === 'DA_RUT' ? 'DA_RUT' : 'CHUA_HOI';
      states[code] = { state, activeSince: asStr(o.active_since) };
    }
    return { purposes, states };
  }

  /** Tên gọi các thành viên của hộ (người khai ghi chú sức khỏe). Lỗi đọc thì trả bảng rỗng: tên là phụ. */
  async function memberNames(): Promise<Map<string, string>> {
    const r = await db().from('members').select(cols('members_names'));
    const out = new Map<string, string>();
    if (r.error) return out;
    for (const row of r.data ?? []) {
      const o = asObj(row);
      const id = asStr(o.id);
      if (id) out.set(id, String(o.call_name ?? ''));
    }
    return out;
  }

  function toNote(raw: unknown, names: Map<string, string>): HealthNote {
    const o = asObj(raw);
    const id = asStr(o.id);
    const childId = asStr(o.child_id);
    if (!id || !childId) throw toApiError(new Error(t('loi.hop_dong.ghi_chu_suc_khoe_thieu_id_hoac_child')));
    const by = asStr(o.declared_by_member_id);
    const role = String(o.declared_by_role ?? '');
    return {
      id,
      childId,
      kind: HEALTH_KINDS.includes(String(o.kind)) ? (o.kind as HealthKind) : 'KHAC',
      content: String(o.content ?? ''),
      declaredByName: by ? (names.get(by) ?? null) : null,
      declaredByRole: ROLES.includes(role) ? (role as MemberRole) : 'OBSERVER',
      declaredAt: String(o.declared_at ?? ''),
      sourceNote: asStr(o.source_note),
      active: o.active !== false,
    };
  }

  function needSession(info: SessionInfo | null): SessionInfo {
    if (!info) throw toApiError({ message: 'UNAUTHENTICATED' });
    return info;
  }

  return {
    kind: 'supabase',
    auth: {
      async getSession() {
        const data = await authCall(() => client.auth.getSession());
        return toSessionInfo(data.session);
      },
      onChange(cb) {
        const { data } = client.auth.onAuthStateChange((_event, s) => cb(toSessionInfo(s)));
        return () => data.subscription.unsubscribe();
      },
      async sendEmailOtp(email, redirectTo) {
        // shouldCreateUser: true để người mới đăng ký bằng đúng luồng này (PA-01 gộp đăng ký và đăng nhập).
        await authCall(() => client.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, ...(redirectTo ? { emailRedirectTo: redirectTo } : {}) } }));
      },
      async verifyEmailOtp(email, token) {
        lastTouch = null;
        const data = await authCall(() => client.auth.verifyOtp({ email: email.trim(), token: token.trim(), type: 'email' }));
        return needSession(toSessionInfo(data.session));
      },
      async completeFromLink(link) {
        if (link.kind === 'error') {
          throw toApiError({ code: 'otp_expired', message: 'link' });
        }
        lastTouch = null;
        const data =
          link.kind === 'code'
            ? await authCall(() => client.auth.exchangeCodeForSession(link.code))
            : await authCall(() => client.auth.verifyOtp({ token_hash: link.tokenHash, type: link.type === 'magiclink' ? 'magiclink' : 'email' }));
        return needSession(toSessionInfo(data.session));
      },
      async signInAnonymously() {
        const data = await authCall(() => client.auth.signInAnonymously());
        return needSession(toSessionInfo(data.session));
      },
      async signOut() {
        lastTouch = null;
        // Đăng xuất toàn cục (thu hồi refresh token trên máy chủ). Mất mạng thì vẫn xóa phiên trên máy (RMV-14, D-83): không giữ lại credential.
        const r = await client.auth.signOut();
        if (r.error) await client.auth.signOut({ scope: 'local' });
      },
    },

    async getHome(): Promise<Home> {
      const me = needSession(toSessionInfo((await authCall(() => client.auth.getSession())).session));
      const m = await db()
        .from('members')
        .select(cols('members'))
        .eq('user_id', me.userId)
        .eq('status', 'DA_THAM_GIA')
        .maybeSingle();
      if (m.error) throw toApiError(m.error);
      if (!m.data) return null;
      const householdId = String(asObj(m.data).household_id);
      const memberCallName = String(asObj(m.data).call_name ?? '');
      const rawRole = String(asObj(m.data).role ?? '');
      const role: MemberRole = ROLES.includes(rawRole) ? (rawRole as MemberRole) : 'OBSERVER'; // vai lạ: quyền thấp nhất

      // Hộ không đọc được (đã ẩn vì yêu cầu xóa) thì coi là đang chờ xóa; không đoán là hoạt động.
      const hh = await db().from('households').select(cols('households')).eq('id', householdId).maybeSingle();
      if (hh.error) throw toApiError(hh.error);
      const rawState = asStr(asObj(hh.data).state);
      const householdState: HouseholdState = !hh.data ? 'CHO_XOA' : rawState && HOUSEHOLD_STATES.includes(rawState) ? (rawState as HouseholdState) : 'DONG_BANG';

      const kids = await db()
        .from('children')
        .select(cols('children'))
        .eq('household_id', householdId)
        .is('hidden_at', null)
        .order('created_at', { ascending: true });
      if (kids.error) throw toApiError(kids.error);
      const binds = await db().from('device_bindings').select(cols('device_bindings')).in('state', ['HIEU_LUC', 'CHO_XAC_NHAN_MAY_CON']);
      if (binds.error) throw toApiError(binds.error);
      const stateOf = new Map<string, PairState>();
      for (const b of binds.data ?? []) {
        const o = asObj(b);
        stateOf.set(String(o.child_id), o.state === 'HIEU_LUC' ? 'PAIRED' : 'PENDING');
      }
      const childIds = (kids.data ?? []).map((row) => String(asObj(row).id));
      const on: Record<string, Set<string>> = { [PURPOSE_LICH]: new Set(), [PURPOSE_SUCKHOE]: new Set(), [PURPOSE_CONBAO]: new Set() };
      if (childIds.length > 0) {
        const ps = await db().from('purpose_state').select(cols('purpose_state')).in('child_id', childIds).in('purpose_code', Object.keys(on)).eq('state', 'DANG_BAT');
        if (ps.error) throw toApiError(ps.error);
        for (const r of ps.data ?? []) on[String(asObj(r).purpose_code)]?.add(String(asObj(r).child_id));
      }
      const dr = await db().from('deletion_requests').select(cols('deletion_requests')).eq('household_id', householdId).neq('state', 'DA_HUY');
      if (dr.error) throw toApiError(dr.error);
      const openDeletions: OpenDeletion[] = (dr.data ?? []).flatMap((row): OpenDeletion[] => {
        const o = asObj(row);
        const id = asStr(o.id);
        const scope = asStr(o.scope);
        if (!id || !scope || !SCOPES.includes(scope)) return [];
        return [{ id, scope: scope as DeletionScope, childId: asStr(o.child_id), acceptedAt: asStr(o.accepted_at), state: asStr(o.state) ?? 'CHO_QUYET_HAN' }];
      });
      const children: Child[] = (kids.data ?? []).map((row) => {
        const o = asObj(row);
        const cid = String(o.id);
        return {
          id: cid,
          callName: String(o.call_name ?? ''),
          grade: typeof o.grade === 'number' ? o.grade : null,
          ageYears: typeof o.age_years === 'number' ? o.age_years : null,
          hasDevice: o.has_device === true,
          pairState: stateOf.get(cid) ?? 'NONE',
          coreConsent: on[PURPOSE_LICH].has(cid),
          healthConsent: on[PURPOSE_SUCKHOE].has(cid),
          alertConsent: on[PURPOSE_CONBAO].has(cid),
        };
      });
      return { householdId, memberCallName, role, householdState, children, openDeletions };
    },

    async termsStatus() {
      const o = asObj(await rpc('terms_status', undefined));
      const currentVersion = asStr(o.current_version);
      if (!currentVersion) throw toApiError(new Error(t('loi.hop_dong.terms_status_thieu_current_version')));
      return { currentVersion, accepted: o.accepted === true };
    },

    async termsAccept(version) {
      const o = asObj(await rpc('terms_accept', { p_version: version }));
      return { version: asStr(o.version) ?? version, replay: o.replay === true };
    },

    async familyCreate(callName) {
      const o = asObj(await rpc('family_create', { p_call_name: callName.trim() }));
      const householdId = asStr(o.household_id);
      if (!householdId) throw toApiError(new Error(t('loi.hop_dong.family_create_thieu_household_id')));
      return { householdId, replay: o.replay === true };
    },

    async touchActive() {
      const t = now();
      if (lastTouch !== null && t - lastTouch < TOUCH_MIN_INTERVAL_MS) return { touched: false };
      const o = asObj(await rpc('touch_active', undefined));
      lastTouch = t; // máy chủ bỏ qua (touched=false) cũng nghĩa là vừa có hoạt động gần đây: không hỏi lại trong giờ này
      return { touched: o.touched === true };
    },

    async childCreate(input: ChildInput) {
      const o = asObj(
        await rpc('child_create', {
          p_household: input.householdId,
          p_call_name: input.callName.trim(),
          p_grade: input.grade ?? null,
          p_age_years: input.ageYears ?? null,
          p_has_device: input.hasDevice,
          p_idempotency_key: input.idempotencyKey ?? null,
        }),
      );
      const childId = asStr(o.child_id);
      if (!childId) throw toApiError(new Error(t('loi.hop_dong.child_create_thieu_child_id')));
      return { childId };
    },

    async mySpace(): Promise<SpaceInfo> {
      const o = await rpcOk('my_space', undefined);
      // Phản hồi lạ thì từ chối chứ không đoán gói (không bao giờ mặc định thành SUBSCRIBED).
      const bad = () => toApiError(new Error(t('loi.hop_dong.my_space_phan_hoi_sai_hop_dong')));
      const tier = o.tier === 'FREE' || o.tier === 'TRIAL' || o.tier === 'SUBSCRIBED' ? (o.tier as PlanTier) : null;
      const cap = asObj(o.capacity);
      const capacity: SpaceCapacity = { childMax: asInt(cap.child_max) ?? -1, guardianMax: asInt(cap.guardian_max) ?? -1, childUsed: asInt(cap.child_used) ?? -1, guardianUsed: asInt(cap.guardian_used) ?? -1 };
      const deviceMaxChild = asInt(o.device_max_child);
      const cooldownDays = asInt(o.cooldown_days);
      if (!tier || !Array.isArray(o.children) || !Array.isArray(o.licenses) || Object.values(capacity).some((n) => n < 0) || deviceMaxChild === null || cooldownDays === null) throw bad();
      const licenses: LicenseInfo[] = o.licenses.map((raw) => {
        const k = asObj(raw);
        const id = asStr(k.id);
        const expiresAt = asStr(k.expires_at);
        const kind = k.kind === 'OWNER' || k.kind === 'CHILD' ? k.kind : null;
        const source = k.source === 'TRIAL' || k.source === 'PAID' || k.source === 'MANUAL' ? k.source : null;
        if (!id || !expiresAt || !kind || !source) throw bad();
        return { id, kind, source, childId: asStr(k.child_id), startsAt: asStr(k.starts_at), expiresAt, cooldownUntil: asStr(k.cooldown_until) };
      });
      const children: SpaceChild[] = o.children.map((raw) => {
        const k = asObj(raw);
        const childId = asStr(k.child_id);
        if (!childId || (k.tier !== 'FREE' && k.tier !== 'SUBSCRIBED')) throw bad();
        const src = k.license_source === 'TRIAL' || k.license_source === 'PAID' || k.license_source === 'MANUAL' ? k.license_source : null;
        return { childId, tier: k.tier, licenseId: asStr(k.license_id), licenseSource: src, licenseActive: k.license_active === true, licenseExpiresAt: asStr(k.license_expires_at), cooldownUntil: asStr(k.cooldown_until), deviceMax: asInt(k.device_max) ?? 1 };
      });
      return {
        tier,
        expired: o.expired === true,
        ownerExpiresAt: asStr(o.owner_expires_at),
        capacity,
        deviceMaxChild,
        cooldownDays,
        licenses,
        children,
        palQuestionsLeft: asInt(o.pal_questions_left),
        // Thiếu trial_available: coi là KHÔNG dùng thử được (không mở nút khi chưa chắc).
        trialAvailable: o.trial_available === true,
        trialOpensOn: typeof o.trial_opens_on === 'string' && /^\d{4}-\d\d-\d\d$/.test(o.trial_opens_on) ? o.trial_opens_on : null,
        trialDays: asInt(o.trial_days) ?? 0,
      };
    },

    async trialStart(childId) {
      // Chỉ gửi băm của Android ID + muối; máy chủ không nhận Android ID thô.
      const o = await rpcOk('trial_start', { p_device_hash: deviceHash(await getDeviceId()), ...(childId ? { p_child: childId } : {}) });
      return { trialEndsAt: asStr(o.trial_ends_at), childId: asStr(o.child_id) };
    },

    async licenseAssign(licenseId, childId) {
      const o = await rpcOk('license_assign', { p_license: licenseId, p_child: childId });
      const action = o.action === 'ASSIGN' || o.action === 'TRANSFER' ? o.action : null;
      return { action, replay: o.replay === true, cooldownUntil: asStr(o.cooldown_until) };
    },

    async licenseRelease(licenseId) {
      const o = await rpcOk('license_release', { p_license: licenseId });
      return { replay: o.replay === true };
    },

    async myFamilyState(): Promise<MyFamilyState> {
      const o = await rpcOk('my_family_state', undefined);
      // Thiếu trường nào thì coi là KHÔNG có quyền đó (an toàn: không mở tính năng khi chưa chắc). Xem lịch, hỏi thăm, "Báo bố mẹ ngay" không phụ thuộc gói (D-79), nhưng vẫn đọc từ máy chủ.
      return {
        frozen: o.frozen === true,
        childTier: o.child_tier === 'SUBSCRIBED' ? 'SUBSCRIBED' : 'FREE',
        canViewSchedule: o.can_view_schedule === true,
        canCheckin: o.can_checkin === true,
        canAlert: o.can_alert === true,
        canMarkDone: o.can_mark_done === true,
        canReport: o.can_report === true,
        canReminders: o.can_reminders === true,
        canAi: o.can_ai === true,
        canPropose: o.can_propose === true,
      };
    },

    async pairConfirm(childId, code, pin) {
      // p_pin chỉ gửi khi có (lần ghép đầu); gửi null cũng được nhưng bỏ hẳn khóa cho rõ.
      const o = await rpcOk('pair_confirm', { p_child: childId, p_code: code.trim(), ...(pin !== undefined ? { p_pin: pin } : {}) });
      const state = o.state === 'CHO_XAC_MINH' ? 'CHO_XAC_MINH' : o.state === 'CHO_XAC_NHAN_MAY_CON' ? 'CHO_XAC_NHAN_MAY_CON' : null;
      if (!state) throw toApiError(new Error(t('loi.hop_dong.pair_confirm_state_la')));
      return { state: state as PairConfirmState, epoch: asInt(o.epoch) ?? 0, pinSet: o.pin_set === true };
    },

    async pairQrCreate(childId, pin) {
      const o = await rpcOk('pair_qr_create', { p_child: childId, ...(pin !== undefined ? { p_pin: pin } : {}) });
      const payload = asStr(o.payload);
      if (!payload || !/^ppal:pair:v1:[A-Za-z0-9_-]{22}$/.test(payload)) throw toApiError(new Error(t('loi.hop_dong.pair_qr_create_sai')));
      return { payload, expiresAt: asStr(o.expires_at), ttlMinutes: asInt(o.ttl_minutes) ?? 0, pinSet: o.pin_set === true };
    },

    async guardianInviteCreate(kind) {
      const o = await rpcOk('guardian_invite_create', { p_kind: kind });
      const payload = asStr(o.payload);
      const code = asStr(o.code);
      if (kind === 'QR' ? !payload || !/^ppal:invite:v1:[A-Za-z0-9_-]{22}$/.test(payload) : !code || !/^\d{6}$/.test(code)) {
        throw toApiError(new Error(t('loi.hop_dong.guardian_invite_sai')));
      }
      return { kind, payload, code, expiresAt: asStr(o.expires_at), ttlMinutes: asInt(o.ttl_minutes) ?? 0 };
    },

    async guardianInviteCancel() {
      await rpcOk('guardian_invite_cancel', undefined);
    },

    async guardianJoin(secret, callName) {
      await rpcOk('guardian_join', { p_secret: secret.trim(), p_call_name: callName });
    },

    async guardianRemove(memberId) {
      await rpcOk('guardian_remove', { p_member: memberId });
    },

    async listAdults() {
      const me = needSession(toSessionInfo((await authCall(() => client.auth.getSession())).session));
      const r = await db().from('members').select(cols('members_adults')).eq('status', 'DA_THAM_GIA').order('joined_at', { ascending: true });
      if (r.error) throw toApiError(r.error);
      return (r.data ?? []).map((raw) => {
        const m = asObj(raw);
        const role = String(m.role ?? '');
        return { memberId: String(m.id), callName: String(m.call_name ?? ''), role: (ROLES.includes(role) ? role : 'OBSERVER') as MemberRole, isSelf: m.user_id === me.userId };
      });
    },

    async pushRegister(token, platform) {
      await rpcOk('push_register', { p_token: token, p_platform: platform });
    },

    async pushUnregister(token) {
      await rpcOk('push_unregister', { p_token: token });
    },

    async notifyKick() {
      try {
        await client.functions.invoke('notify-dispatch', { body: {} });
      } catch {
        // gửi đẩy là việc phụ: lỗi thì lần sau gửi lại, không làm hỏng thao tác chính
      }
    },

    async childSchedule(childId, from, to) {
      const o = await rpcOk('child_schedule', { p_child: childId, p_from: from ?? null, p_to: to ?? from ?? null });
      return toSchedule(o);
    },

    async childTodayProgress(childId) {
      return toProgress(await rpcOk('child_today_progress', { p_child: childId }));
    },

    async taskCheck(childId, key, done) {
      const o = await rpcOk('task_check', { p_child: childId, p_block_key: key, p_done: done });
      return toProgress(asObj(o.progress));
    },

    async ownerTransferRequest(toMemberId) {
      return toOwnerTransfer((await rpcOk('owner_transfer_request', { p_to_member: toMemberId })).transfer);
    },

    async ownerTransferCancel() {
      await rpcOk('owner_transfer_cancel', undefined);
    },

    async ownerTransferPending() {
      const o = await rpcOk('owner_transfer_pending', undefined);
      if (!o.transfer || (o.direction !== 'IN' && o.direction !== 'OUT')) return null;
      return { transfer: toOwnerTransfer(o.transfer), direction: o.direction };
    },

    async ownerTransferRespond(id, accept) {
      const o = await rpcOk('owner_transfer_respond', { p_id: id, p_accept: accept });
      const role = String(o.role ?? '');
      return { transfer: toOwnerTransfer(o.transfer), role: (ROLES.includes(role) ? role : 'OBSERVER') as MemberRole };
    },

    async childRemove(childId, confirm) {
      const o = await rpcOk('child_remove', { p_child: childId, p_confirm: confirm });
      return { bindingsRevoked: asInt(o.bindings_revoked) ?? 0, licenseId: asStr(o.license_id), replay: o.replay === true };
    },

    async childrenRemoved() {
      const o = await rpcOk('children_removed', undefined);
      const cap = asObj(o.capacity);
      const items = (Array.isArray(o.items) ? o.items : []).map((raw) => {
        const c = asObj(raw);
        return { childId: String(c.child_id ?? ''), callName: String(c.call_name ?? ''), grade: asInt(c.grade), ageYears: asInt(c.age_years),
          hasDevice: c.has_device === true, removedAt: String(c.removed_at ?? ''), hasSchedule: c.has_schedule === true };
      });
      return { items, capacity: { childMax: asInt(cap.child_max) ?? 0, guardianMax: asInt(cap.guardian_max) ?? 0, childUsed: asInt(cap.child_used) ?? 0, guardianUsed: asInt(cap.guardian_used) ?? 0 } };
    },

    async childRestore(childId) {
      const o = await rpcOk('child_restore', { p_child: childId });
      return { childId: asStr(o.child_id) ?? childId, replay: o.replay === true };
    },

    async proposalCreate(input) {
      const o = await rpcOk('proposal_create', {
        p_kind: input.kind, p_scope: input.scope, p_date_from: input.dateFrom, p_date_to: input.dateTo ?? null,
        p_activity: input.activityId ?? null, p_block_key: input.blockKey ?? null, p_note: input.note ?? null,
        p_idempotency_key: input.idempotencyKey ?? null,
      });
      return toProposal(o.proposal);
    },

    async proposalCancel(id) {
      await rpcOk('proposal_cancel', { p_id: id });
    },

    async proposalList(childId, state) {
      const o = await rpcOk('proposal_list', { p_child: childId ?? null, p_state: state ?? null });
      return { items: Array.isArray(o.items) ? o.items.map(toProposal) : [], pending: asInt(o.pending) ?? 0 };
    },

    async proposalDecide(id, approve, comment) {
      const o = await rpcOk('proposal_decide', { p_id: id, p_approve: approve, p_comment: comment ?? null });
      return { proposal: toProposal(o.proposal), next: o.next === 'LAP_LICH' ? 'LAP_LICH' : null };
    },

    async proposalMarkApplied(id, versionId) {
      const o = await rpcOk('proposal_mark_applied', { p_id: id, p_version: versionId });
      return toProposal(o.proposal);
    },

    async childDevices(childId) {
      const o = await rpcOk('child_devices', { p_child: childId });
      const max = asInt(o.device_max);
      if (max === null || !Array.isArray(o.devices)) throw toApiError(new Error(t('loi.hop_dong.child_devices_sai')));
      const devices = o.devices.map((raw) => {
        const d = asObj(raw);
        const bindingId = asStr(d.binding_id);
        const epoch = asInt(d.epoch);
        if (!bindingId || epoch === null) throw toApiError(new Error(t('loi.hop_dong.child_devices_sai')));
        return { bindingId, epoch, pairedAt: asStr(d.paired_at), deviceModel: asStr(d.device_model), osName: asStr(d.os_name), osVersion: asStr(d.os_version), appVersion: asStr(d.app_version), lastActiveAt: asStr(d.last_active_at) };
      });
      return { deviceMax: max, devices };
    },

    async pinSet(pin) {
      await rpcOk('pin_set', { p_pin: pin });
    },

    getConsentOverview: (childId) => readOverview(childId),

    async consentRecord(input) {
      const o = await rpcOk('consent_record', {
        p_child: input.childId,
        p_purpose_code: input.purposeCode,
        p_event: input.event,
        p_idempotency_key: input.idempotencyKey ?? null,
        p_for_self: input.forSelf === true,
      });
      return {
        changed: o.changed === true,
        replay: o.replay === true,
        effective: o.effective === true,
      };
    },

    async childSettingGet(childId) {
      const o = await rpcOk('child_setting_get', { p_child: childId });
      return { aiChatEnabled: o.ai_chat_enabled === true };
    },

    async childSettingSet(childId, key, value) {
      const o = await rpcOk('child_setting_set', { p_child: childId, p_key: key, p_value: value });
      return { aiChatEnabled: o.value === true };
    },

    async withdrawAllStart(childId) {
      const o = await rpcOk('consent_withdraw_all', { p_child: childId });
      const token = asStr(o.confirm_token);
      if (o.step !== 1 || !token) throw toApiError(new Error(t('loi.hop_dong.consent_withdraw_all_thieu_confirm_token_o_buoc')));
      const c = asObj(o.consequences);
      return {
        confirmToken: token,
        expiresAt: asStr(o.expires_at),
        consequences: {
          purposesWithdrawn: Array.isArray(c.purposes_withdrawn) ? c.purposes_withdrawn.filter((x): x is string => typeof x === 'string') : [],
          childHidden: c.child_hidden === true,
          deviceUnlinked: c.device_unlinked === true,
          deletionRequest: c.deletion_request === true,
          hardDeletedNow: c.hard_deleted_now === true,
          canReconsent: c.can_reconsent === true,
        },
      };
    },

    async withdrawAllConfirm(childId, confirmToken) {
      const o = await rpcOk('consent_withdraw_all', { p_child: childId, p_confirm_token: confirmToken });
      if (o.step !== 2) throw toApiError(new Error(t('loi.hop_dong.consent_withdraw_all_buoc_2_tra_sai_buoc')));
      return {
        replay: o.replay === true,
        deletionRequestId: asStr(o.deletion_request_id),
        acceptedAt: asStr(o.accepted_at),
        state: asStr(o.state) ?? 'CHO_QUYET_HAN',
        hardDeleted: o.hard_deleted === true,
      };
    },

    async householdReopen(confirm) {
      const o = await rpcOk('household_reopen', { p_confirm: confirm });
      return { changed: o.changed === true };
    },

    async deletionRequest(scope, childId) {
      const o = await rpcOk('deletion_request', { p_scope: scope, p_child: childId ?? null, p_confirm: true });
      return {
        replay: o.replay === true,
        scope,
        deletionRequestId: asStr(o.deletion_request_id),
        acceptedAt: asStr(o.accepted_at),
        state: asStr(o.state) ?? 'CHO_QUYET_HAN',
        hardDeleted: o.hard_deleted === true,
      };
    },

    async exportRequest(scope, childId) {
      // Bản thử: máy chủ luôn raise BLOCKED_H4. Nếu sau này trả ok thì coi là đã nhận yêu cầu.
      await rpcOk('export_request', { p_scope: scope, p_child: childId ?? null });
    },

    async getMyConsent(childId) {
      return effectiveCodes(await readOverview(childId));
    },

    async getFamilyState() {
      const o = await rpcOk('my_family_state', undefined);
      return o.frozen === true ? 'FROZEN' : 'ACTIVE';
    },

    async childConsentRecord(idempotencyKey) {
      const o = await rpcOk('child_consent_record', { ...(idempotencyKey !== undefined ? { p_idempotency_key: idempotencyKey } : {}) });
      return { changed: o.changed === true, consentedAt: asStr(o.consented_at) };
    },

    async childAlertSend(kind, idempotencyKey, bindingEpoch) {
      const o = await rpcOk('child_alert_send', {
        p_kind: kind,
        ...(idempotencyKey !== undefined ? { p_idempotency_key: idempotencyKey } : {}),
        ...(bindingEpoch !== undefined ? { p_binding_epoch: bindingEpoch } : {}),
      });
      const id = asStr(o.id);
      if (!id) throw toApiError(new Error(t('loi.hop_dong.child_alert_send_thieu_id')));
      return { id, replay: o.replay === true, createdAt: asStr(o.created_at) };
    },

    async listHealthNotes(childId) {
      const r = await db().from('child_health_notes').select(cols('child_health_notes')).eq('child_id', childId).order('created_at', { ascending: true });
      if (r.error) throw toApiError(r.error);
      const names = await memberNames();
      return (r.data ?? []).map((row) => toNote(row, names));
    },

    async healthNoteAdd(input) {
      const o = await rpcOk('health_note_add', {
        p_child: input.childId,
        p_kind: input.kind,
        p_content: input.content.trim(),
        ...(input.declaredAt ? { p_declared_at: input.declaredAt } : {}),
        ...(input.sourceNote?.trim() ? { p_source_note: input.sourceNote.trim() } : {}),
      });
      return toNote(o.note, await memberNames());
    },

    async healthNoteUpdate(noteId, patch) {
      const p: Obj = {};
      if (patch.kind !== undefined) p.kind = patch.kind;
      if (patch.content !== undefined) p.content = patch.content.trim();
      if (patch.declaredAt !== undefined) p.declared_at = patch.declaredAt;
      if (patch.sourceNote !== undefined) p.source_note = patch.sourceNote === null || patch.sourceNote.trim() === '' ? null : patch.sourceNote.trim();
      if (patch.active !== undefined) p.active = patch.active;
      const o = await rpcOk('health_note_update', { p_note: noteId, p_patch: p });
      return toNote(o.note, await memberNames());
    },

    async healthNoteDelete(noteId) {
      await rpcOk('health_note_delete', { p_note: noteId });
    },

    async listChildAlerts() {
      const r = await db().from('child_alerts').select(cols('child_alerts')).order('created_at', { ascending: false });
      if (r.error) throw toApiError(r.error);
      return (r.data ?? []).flatMap((row): ChildAlert[] => {
        const o = asObj(row);
        const id = asStr(o.id);
        const childId = asStr(o.child_id);
        const kind = asStr(o.kind);
        const createdAt = asStr(o.created_at);
        if (!id || !childId || !kind || !ALERT_KINDS.includes(kind) || !createdAt) return [];
        return [{ id, childId, kind: kind as AlertKind, createdAt, seenAt: asStr(o.seen_at) }];
      });
    },

    async childAlertSeen(alertId) {
      await rpcOk('child_alert_seen', { p_alert: alertId });
    },

    async pairCodeCreate(): Promise<PairCode> {
      const o = asObj(await rpc('pair_code_create', undefined));
      const code = asStr(o.code);
      if (!code) throw toApiError(new Error(t('loi.hop_dong.pair_code_create_thieu_code')));
      return { code, expiresAt: asStr(o.expires_at) };
    },

    async pairQrRedeem(content) {
      const o = await rpcOk('pair_qr_redeem', { p_token: content.trim() });
      const state = o.state === 'CHO_XAC_MINH' ? 'CHO_XAC_MINH' : o.state === 'CHO_XAC_NHAN_MAY_CON' ? 'CHO_XAC_NHAN_MAY_CON' : null;
      if (!state) throw toApiError(new Error(t('loi.hop_dong.pair_qr_redeem_sai')));
      return { state: state as PairConfirmState };
    },

    async pairPending() {
      const o = asObj(await rpc('pair_pending', undefined));
      if (o.pending !== true) return { pending: false as const };
      return { pending: true as const, adultCallName: asStr(o.adult_call_name) ?? t('ca02.nguoi_lon_mac_dinh'), expiresAt: asStr(o.expires_at) };
    },

    async pairAccept(): Promise<Binding> {
      const o = await rpcOk('pair_accept', undefined);
      const childId = asStr(o.child_id);
      const epoch = asInt(o.epoch);
      if (!childId || epoch === null) throw toApiError(new Error(t('loi.hop_dong.pair_accept_thieu_child_id_hoac_epoch')));
      return { childId, epoch };
    },

    async pairDecline() {
      await rpcOk('pair_decline', undefined);
    },

    async getMyBinding() {
      const me = needSession(toSessionInfo((await authCall(() => client.auth.getSession())).session));
      const r = await db()
        .from('device_bindings')
        .select(cols('device_bindings_mine'))
        .eq('device_user_id', me.userId)
        .eq('state', 'HIEU_LUC')
        .maybeSingle();
      if (r.error) throw toApiError(r.error);
      const o = asObj(r.data);
      const childId = asStr(o.child_id);
      const epoch = asInt(o.epoch);
      return childId && epoch !== null ? { childId, epoch } : null;
    },

    async deviceReport(info, bindingEpoch) {
      await rpcOk('device_report', { p_model: info.model, p_os_name: info.osName, p_os_version: info.osVersion, p_app_version: info.appVersion, ...(bindingEpoch !== undefined ? { p_binding_epoch: bindingEpoch } : {}) });
    },

    async unlinkDevice(childId, pin, bindingEpoch, bindingId) {
      await rpcOk('unlink_device', { p_child: childId, p_pin: pin, ...(bindingEpoch !== undefined ? { p_binding_epoch: bindingEpoch } : {}), ...(bindingId !== undefined ? { p_binding: bindingId } : {}) });
    },

    async palQuota(): Promise<PalQuota> {
      const o = asObj(await rpc('pal_quota', undefined));
      return { state: asPalState(o.state), tier: asStr(o.tier), limit: asNum(o.limit), used: asNum(o.used), remaining: asNum(o.remaining) };
    },

    async palSend(input): Promise<PalReply> {
      // Edge Function pal-chat: lớp an toàn chạy trước AI, khóa Claude chỉ nằm ở máy chủ. Body khớp handler.ts (contract.test.ts kiểm).
      let res: { data: unknown; error: unknown };
      try {
        res = await client.functions.invoke('pal-chat', {
          body: {
            message: input.message,
            idempotency_key: input.idempotencyKey,
            ...(input.conversationId ? { conversation_id: input.conversationId } : {}),
            ...(input.childId ? { child_id: input.childId } : {}),
          },
        });
      } catch (e) {
        throw toApiError(e);
      }
      if (res.error) throw await palEdgeError(res.error, now());
      const o = asObj(res.data);
      const conversationId = asStr(o.conversation_id);
      const reply = asStr(o.reply);
      if (!conversationId || !reply) throw new ApiError('UNKNOWN', FALLBACK_MESSAGES.UNKNOWN);
      return {
        conversationId,
        reply,
        blocked: o.blocked === true,
        flags: Array.isArray(o.flags) ? o.flags.filter((f): f is string => typeof f === 'string') : [],
        remaining: asNum(o.remaining),
        state: asPalState(o.state),
      };
    },

    async palHistory() {
      const c = await db().from('pal_conversations').select('id').order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (c.error) throw toApiError(c.error);
      const conversationId = asStr(asObj(c.data).id);
      if (!conversationId) return { conversationId: null, messages: [] };
      const m = await db()
        .from('pal_messages')
        .select('id, role, content, safety_flags, created_at')
        .eq('conversation_id', conversationId)
        .order('seq', { ascending: true });
      if (m.error) throw toApiError(m.error);
      const messages: PalMessage[] = (m.data ?? []).map((row) => {
        const o = asObj(row);
        return {
          id: String(o.id),
          role: o.role === 'assistant' ? 'assistant' : 'user',
          content: String(o.content ?? ''),
          flags: Array.isArray(o.safety_flags) ? o.safety_flags.filter((f): f is string => typeof f === 'string') : [],
          createdAt: String(o.created_at ?? ''),
        };
      });
      return { conversationId, messages };
    },
  };
}
