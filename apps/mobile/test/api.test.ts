import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSupabaseApi } from '../src/data/api.ts';
import { deviceHash } from '../src/data/device-hash.ts';
import { ApiError } from '../src/data/errors.ts';

type Call = { schema: string; fn: string; args: unknown };

/** Client giả đủ dùng cho RPC: ghi lại lời gọi, trả kết quả cấu hình sẵn. */
function fakeClient(results: Record<string, { data?: unknown; error?: unknown } | Error>) {
  const calls: Call[] = [];
  const client = {
    schema(schema: string) {
      return {
        async rpc(fn: string, args?: unknown) {
          calls.push({ schema, fn, args });
          const r = results[fn] ?? { data: null };
          if (r instanceof Error) throw r;
          return { data: r.data ?? null, error: r.error ?? null };
        },
      };
    },
    auth: {
      lastOtp: null as unknown,
      async signInWithOtp(a: unknown) {
        this.lastOtp = a;
        return { data: {}, error: null };
      },
      async verifyOtp(a: unknown) {
        this.lastOtp = a;
        return {
          data: { session: { user: { id: 'u1', email: 'a@b.vn', is_anonymous: false } } },
          error: null,
        };
      },
    },
  };
  return { client: client as never, calls, raw: client };
}

test('D-76: terms_status và terms_accept gọi đúng hàm, tham số p_version, đọc đúng trường', async () => {
  const { client, calls } = fakeClient({
    terms_status: { data: { current_version: '2026-11-28-nhap', accepted: false } },
    terms_accept: { data: { version: '2026-11-28-nhap', accepted: true, replay: true } },
  });
  const api = createSupabaseApi(client);
  assert.deepEqual(await api.termsStatus(), { currentVersion: '2026-11-28-nhap', accepted: false });
  assert.deepEqual(await api.termsAccept('2026-11-28-nhap'), { version: '2026-11-28-nhap', replay: true });
  assert.deepEqual(calls.map((c) => [c.fn, c.args]), [['terms_status', undefined], ['terms_accept', { p_version: '2026-11-28-nhap' }]]);
  const bad = fakeClient({ terms_status: { data: { accepted: true } } });
  await assert.rejects(createSupabaseApi(bad.client).termsStatus());
});

test('D-76: family_create bị TERMS_REQUIRED (PT428) thành ApiError TERMS_REQUIRED', async () => {
  const { client } = fakeClient({ family_create: { error: { message: 'TERMS_REQUIRED', details: 'D-76', hint: 'Bạn cần đồng ý Điều khoản sử dụng trước khi tạo gia đình.', code: 'PT428' } } });
  await assert.rejects(createSupabaseApi(client).familyCreate('x'), (e: unknown) => e instanceof ApiError && e.code === 'TERMS_REQUIRED' && e.rule === 'D-76');
});

test('RPC gọi đúng schema app, tên hàm và tham số', async () => {
  const { client, calls } = fakeClient({
    family_create: { data: { household_id: 'h1', member_id: 'm1', replay: false } },
    child_create: { data: { child_id: 'c1' } },
    pair_code_create: { data: { code: '482913', expires_at: '2026-11-16T00:10:00Z' } },
    pair_confirm: { data: { ok: true, binding_id: 'b1', state: 'CHO_XAC_NHAN_MAY_CON', epoch: 3, pin_set: true } },
    pin_set: { data: { ok: true, created: false } },
    pair_pending: { data: { pending: true, binding_id: 'b1', adult_call_name: 'chị Lan', expires_at: '2026-11-16T00:05:00Z' } },
    pair_accept: { data: { ok: true, replay: false, binding_id: 'b1', child_id: 'c1', epoch: 4 } },
    pair_decline: { data: { ok: true, declined: true } },
    unlink_device: { data: { ok: true, unlinked: true, replay: false, epoch: 5 } },
  });
  const api = createSupabaseApi(client);
  assert.deepEqual(await api.familyCreate('  chị Lan '), { householdId: 'h1', replay: false });
  assert.deepEqual(
    await api.childCreate({ householdId: 'h1', callName: ' Bống ', grade: 4, hasDevice: true, idempotencyKey: 'k' }),
    { childId: 'c1' },
  );
  assert.deepEqual(await api.pairCodeCreate(), { code: '482913', expiresAt: '2026-11-16T00:10:00Z' });
  assert.deepEqual(await api.pairConfirm('c1', ' 482913 ', '246801'), { state: 'CHO_XAC_NHAN_MAY_CON', epoch: 3, pinSet: true });
  await api.pairConfirm('c1', '482913');
  await api.pinSet('123456');
  assert.deepEqual(await api.pairPending(), { pending: true, adultCallName: 'chị Lan', expiresAt: '2026-11-16T00:05:00Z' });
  assert.deepEqual(await api.pairAccept(), { childId: 'c1', epoch: 4 });
  await api.pairDecline();
  await api.unlinkDevice('c1', '123456', 4);
  await api.unlinkDevice('c1', '123456');

  assert.ok(calls.every((c) => c.schema === 'app'));
  assert.deepEqual(calls.map((c) => c.fn), [
    'family_create', 'child_create', 'pair_code_create', 'pair_confirm', 'pair_confirm', 'pin_set',
    'pair_pending', 'pair_accept', 'pair_decline', 'unlink_device', 'unlink_device',
  ]);
  assert.deepEqual(calls[0].args, { p_call_name: 'chị Lan' });
  assert.deepEqual(calls[1].args, {
    p_household: 'h1', p_call_name: 'Bống', p_grade: 4, p_age_years: null, p_has_device: true, p_idempotency_key: 'k',
  });
  assert.deepEqual(calls[3].args, { p_child: 'c1', p_code: '482913', p_pin: '246801' });
  assert.deepEqual(calls[4].args, { p_child: 'c1', p_code: '482913' }, 'không gửi p_pin khi không có');
  assert.deepEqual(calls[5].args, { p_pin: '123456' });
  assert.deepEqual(calls[9].args, { p_child: 'c1', p_pin: '123456', p_binding_epoch: 4 });
  assert.deepEqual(calls[10].args, { p_child: 'c1', p_pin: '123456' });
});

test('lỗi PostgREST thành ApiError tiếng Việt (gồm RATE_LIMITED và CONFLICT_REV)', async () => {
  const { client } = fakeClient({
    family_create: { error: { message: 'FROZEN', details: 'R', hint: 'Gia đình đang tạm dừng app.', code: 'PT423' } },
    pair_confirm: { error: { message: 'RATE_LIMITED', details: 'BR-FAM-031', hint: 'Đã thử quá nhiều lần. Hãy thử lại sau ít phút.', code: 'PT429' } },
    unlink_device: { error: { message: 'CONFLICT_REV', details: 'FR01-T09', hint: 'Liên kết đã thay đổi. Hãy tải lại.', code: 'PT409' } },
    pin_set: new TypeError('Network request failed'),
  });
  const api = createSupabaseApi(client);
  await assert.rejects(api.familyCreate('a'), (e: unknown) => e instanceof ApiError && e.code === 'FROZEN' && e.userMessage === 'Gia đình đang tạm dừng app.');
  await assert.rejects(api.pairConfirm('c', '123456'), (e: unknown) => e instanceof ApiError && e.code === 'RATE_LIMITED' && e.userMessage.startsWith('Đã thử quá nhiều lần'));
  await assert.rejects(api.unlinkDevice('c', '123456', 1), (e: unknown) => e instanceof ApiError && e.code === 'CONFLICT_REV' && e.rule === 'FR01-T09');
  await assert.rejects(api.pinSet('123456'), (e: unknown) => e instanceof ApiError && e.code === 'NETWORK');
});

test('HTTP 200 với ok=false: pair_confirm, unlink_device, pair_accept ném ApiError (không coi là thành công)', async () => {
  const { client } = fakeClient({
    pair_confirm: { data: { ok: false, error: { code: 'NOT_FOUND', rule: 'BR-FAM-031', message_vi: 'Mã không đúng hoặc đã hết hạn.' } } },
    unlink_device: { data: { ok: false, error: { code: 'FORBIDDEN', rule: 'FR01-T02', message_vi: 'PIN chưa đúng.', attempts_left: 2, locked_until: null } } },
    pair_accept: { data: { ok: false, error: { code: 'NOT_FOUND', rule: 'AD-11', message_vi: 'Yêu cầu ghép đã hết hạn. Hãy tạo mã mới.' } } },
  });
  const api = createSupabaseApi(client, () => Date.parse('2026-11-16T00:00:00Z'));
  await assert.rejects(api.pairConfirm('c', '123456'), (e: unknown) => e instanceof ApiError && e.code === 'NOT_FOUND' && e.userMessage === 'Mã không đúng hoặc đã hết hạn.');
  await assert.rejects(api.unlinkDevice('c', '000000', 2), (e: unknown) => {
    assert.ok(e instanceof ApiError);
    assert.equal(e.code, 'FORBIDDEN');
    assert.equal(e.attemptsLeft, 2);
    assert.equal(e.userMessage, 'PIN chưa đúng. Bạn còn 2 lần thử.');
    return true;
  });
  await assert.rejects(api.pairAccept(), (e: unknown) => e instanceof ApiError && e.rule === 'AD-11' && e.userMessage.startsWith('Yêu cầu ghép đã hết hạn'));
});

test('thiếu "ok" trong phản hồi hàm có ok: từ chối, không coi là thành công', async () => {
  const { client } = fakeClient({ unlink_device: { data: {} }, pair_confirm: { data: null }, pin_set: { data: { created: true } } });
  const api = createSupabaseApi(client);
  await assert.rejects(api.unlinkDevice('c', '123456', 1), (e: unknown) => e instanceof ApiError && e.code === 'UNKNOWN');
  await assert.rejects(api.pairConfirm('c', '123456', '246801'), (e: unknown) => e instanceof ApiError && e.code === 'UNKNOWN');
  await assert.rejects(api.pinSet('246801'), (e: unknown) => e instanceof ApiError && e.code === 'UNKNOWN');
});

test('pair_pending: pending=false khi chưa có yêu cầu', async () => {
  const { client } = fakeClient({ pair_pending: { data: { pending: false } } });
  const api = createSupabaseApi(client);
  assert.deepEqual(await api.pairPending(), { pending: false });
});

test('touch_active chỉ gọi tối đa một lần mỗi giờ và trả touched', async () => {
  const { client, calls } = fakeClient({ touch_active: { data: { touched: true, last_active_at: '2026-11-16T00:00:00Z' } } });
  let t = 1_000_000;
  const api = createSupabaseApi(client, () => t);
  assert.deepEqual(await api.touchActive(), { touched: true });
  t += 59 * 60_000;
  assert.deepEqual(await api.touchActive(), { touched: false });
  assert.equal(calls.filter((c) => c.fn === 'touch_active').length, 1);
  t += 2 * 60_000;
  await api.touchActive();
  assert.equal(calls.filter((c) => c.fn === 'touch_active').length, 2);
  assert.deepEqual(calls[0].args, undefined, 'touch_active không có tham số');
});

test('đăng nhập email OTP dùng type email', async () => {
  const { client, raw } = fakeClient({});
  const api = createSupabaseApi(client);
  await api.auth.sendEmailOtp(' a@b.vn ');
  assert.deepEqual(raw.auth.lastOtp, { email: 'a@b.vn', options: { shouldCreateUser: true } });
  const s = await api.auth.verifyEmailOtp('a@b.vn', ' 123456 ');
  assert.deepEqual(raw.auth.lastOtp, { email: 'a@b.vn', token: '123456', type: 'email' });
  assert.deepEqual(s, { userId: 'u1', email: 'a@b.vn', isAnonymous: false });
});

test('emailRedirectTo được truyền; link đổi phiên bằng exchangeCodeForSession hoặc verifyOtp token_hash', async () => {
  const { client, raw } = fakeClient({});
  const session = { user: { id: 'u2', email: 'c@d.vn', is_anonymous: false } };
  const auth = raw.auth as Record<string, unknown>;
  const seen: unknown[] = [];
  auth.exchangeCodeForSession = async (c: string) => (seen.push(c), { data: { session }, error: null });
  const api = createSupabaseApi(client);
  await api.auth.sendEmailOtp('a@b.vn', 'parentbestpal-parent://auth-callback');
  assert.deepEqual(raw.auth.lastOtp, { email: 'a@b.vn', options: { shouldCreateUser: true, emailRedirectTo: 'parentbestpal-parent://auth-callback' } });
  assert.equal((await api.auth.completeFromLink({ kind: 'code', code: 'c1' })).userId, 'u2');
  assert.deepEqual(seen, ['c1']);
  await api.auth.completeFromLink({ kind: 'token_hash', tokenHash: 'h', type: 'email' });
  assert.deepEqual(raw.auth.lastOtp, { token_hash: 'h', type: 'email' });
  await assert.rejects(api.auth.completeFromLink({ kind: 'error', errorCode: 'otp_expired' }), (e: unknown) => e instanceof ApiError && e.code === 'OTP_INVALID');
});

const SPACE_OK = {
  ok: true, tier: 'SUBSCRIBED', expired: false, owner_expires_at: '2027-01-01T00:00:00Z',
  capacity: { child_max: 3, guardian_max: 2, child_used: 2, guardian_used: 1 }, device_max_child: 2, cooldown_days: 7,
  licenses: [
    { id: 'o1', kind: 'OWNER', source: 'MANUAL', starts_at: '2026-11-01T00:00:00Z', expires_at: '2027-01-01T00:00:00Z', child_id: null, cooldown_until: null },
    { id: 'l1', kind: 'CHILD', source: 'MANUAL', starts_at: '2026-11-01T00:00:00Z', expires_at: '2027-01-01T00:00:00Z', child_id: 'c1', cooldown_until: '2026-12-07T00:00:00Z' },
  ],
  children: [
    { child_id: 'c1', tier: 'SUBSCRIBED', license_id: 'l1', license_source: 'MANUAL', license_expires_at: '2027-01-01T00:00:00Z', license_active: true, cooldown_until: '2026-12-07T00:00:00Z', device_max: 2 },
    { child_id: 'c2', tier: 'FREE', license_id: null, license_source: null, license_expires_at: null, license_active: false, cooldown_until: null },
  ],
  pal_questions_left: 30, trial_available: false, trial_days: 10,
};

test('my_space (D-77): đọc gói, sức chứa, license và từng con; thiếu trial_available coi là không dùng thử được; phản hồi lạ bị từ chối (không đoán gói)', async () => {
  const { client, calls } = fakeClient({ my_space: { data: SPACE_OK } });
  const api = createSupabaseApi(client);
  assert.deepEqual(await api.mySpace(), {
    tier: 'SUBSCRIBED', expired: false, ownerExpiresAt: '2027-01-01T00:00:00Z', capacity: { childMax: 3, guardianMax: 2, childUsed: 2, guardianUsed: 1 }, deviceMaxChild: 2, cooldownDays: 7,
    licenses: [
      { id: 'o1', kind: 'OWNER', source: 'MANUAL', childId: null, startsAt: '2026-11-01T00:00:00Z', expiresAt: '2027-01-01T00:00:00Z', cooldownUntil: null },
      { id: 'l1', kind: 'CHILD', source: 'MANUAL', childId: 'c1', startsAt: '2026-11-01T00:00:00Z', expiresAt: '2027-01-01T00:00:00Z', cooldownUntil: '2026-12-07T00:00:00Z' },
    ],
    children: [
      { childId: 'c1', tier: 'SUBSCRIBED', licenseId: 'l1', licenseSource: 'MANUAL', licenseActive: true, licenseExpiresAt: '2027-01-01T00:00:00Z', cooldownUntil: '2026-12-07T00:00:00Z', deviceMax: 2 },
      { childId: 'c2', tier: 'FREE', licenseId: null, licenseSource: null, licenseActive: false, licenseExpiresAt: null, cooldownUntil: null, deviceMax: 1 },
    ],
    palQuestionsLeft: 30, trialAvailable: false, trialOpensOn: null, trialDays: 10,
  });
  assert.deepEqual(calls.map((c) => [c.schema, c.fn, c.args]), [['app', 'my_space', undefined]]);
  const free = createSupabaseApi(fakeClient({ my_space: { data: { ...SPACE_OK, tier: 'FREE', trial_available: true } } }).client);
  assert.equal((await free.mySpace()).trialAvailable, true);
  const noFlag = createSupabaseApi(fakeClient({ my_space: { data: { ...SPACE_OK, tier: 'FREE', trial_available: undefined } } }).client);
  assert.equal((await noFlag.mySpace()).trialAvailable, false);

  const cap = SPACE_OK.capacity;
  for (const data of [null, {}, { ok: true }, { ...SPACE_OK, tier: 'GOLD' }, { ...SPACE_OK, tier: 'PREMIUM' }, { ...SPACE_OK, children: undefined }, { ...SPACE_OK, licenses: undefined },
    { ...SPACE_OK, capacity: { ...cap, child_max: undefined } }, { ...SPACE_OK, capacity: undefined }, { ...SPACE_OK, device_max_child: undefined }, { ...SPACE_OK, cooldown_days: undefined },
    { ...SPACE_OK, children: [{ tier: 'FREE' }] }, { ...SPACE_OK, children: [{ child_id: 'c', tier: 'GOLD' }] },
    { ...SPACE_OK, licenses: [{ id: 'x', kind: 'GIFT', source: 'MANUAL', expires_at: 'x' }] }, { ...SPACE_OK, licenses: [{ id: 'x', kind: 'CHILD', source: 'MANUAL' }] }]) {
    const bad = createSupabaseApi(fakeClient({ my_space: { data } }).client);
    await assert.rejects(bad.mySpace(), (e: unknown) => e instanceof ApiError && e.code === 'UNKNOWN', JSON.stringify(data));
  }
});

test('trial_start (D-78): gửi băm của Android ID + muối chứ không gửi Android ID thô; chọn con thì gửi p_child; TRIAL_USED (409) thành lời tiếng Việt', async () => {
  const { client, calls } = fakeClient({ trial_start: { data: { ok: true, tier: 'TRIAL', trial_ends_at: '2026-12-10T00:00:00Z', child_id: 'c1' } } });
  const api = createSupabaseApi(client, undefined, async () => 'ANDROID-ID-THO-123');
  assert.deepEqual(await api.trialStart(), { trialEndsAt: '2026-12-10T00:00:00Z', childId: 'c1' });
  assert.deepEqual(Object.keys(calls[0].args as object), ['p_device_hash']);
  const sent = String((calls[0].args as { p_device_hash: string }).p_device_hash);
  assert.match(sent, /^[0-9a-f]{64}$/);
  assert.equal(sent, deviceHash('ANDROID-ID-THO-123'));
  assert.ok(!JSON.stringify(calls).includes('ANDROID-ID-THO-123'), 'Android ID thô không được rời máy');
  await api.trialStart('c2');
  assert.equal((calls[1].args as { p_child: string }).p_child, 'c2');

  const used = createSupabaseApi(fakeClient({ trial_start: { error: { message: 'TRIAL_USED', details: 'D-78.claim', hint: 'Máy này hoặc email này đã dùng thử rồi.', code: 'PT409' } } }).client);
  await assert.rejects(used.trialStart(), (e: unknown) => e instanceof ApiError && e.code === 'TRIAL_USED' && e.rule === 'D-78.claim' && e.userMessage === 'Máy này hoặc email này đã dùng thử rồi.');
  const noHint = createSupabaseApi(fakeClient({ trial_start: { error: { message: 'TRIAL_USED', details: 'D-78.household', code: 'PT409' } } }).client);
  await assert.rejects(noHint.trialStart(), (e: unknown) => e instanceof ApiError && e.code === 'TRIAL_USED' && /đã dùng thử/.test(e.userMessage));
});

test('license_assign, license_release (D-77): gửi đúng tham số; RATE_LIMITED LIC-03 giữ lời máy chủ', async () => {
  const { client, calls } = fakeClient({
    license_assign: { data: { ok: true, replay: false, license_id: 'l1', child_id: 'c2', action: 'TRANSFER', from_child_id: 'c1', cooldown_until: '2026-12-08T00:00:00Z' } },
    license_release: { data: { ok: true, replay: false, license_id: 'l1' } },
  });
  const api = createSupabaseApi(client);
  assert.deepEqual(await api.licenseAssign('l1', 'c2'), { action: 'TRANSFER', replay: false, cooldownUntil: '2026-12-08T00:00:00Z' });
  assert.deepEqual(await api.licenseRelease('l1'), { replay: false });
  assert.deepEqual(calls.map((c) => [c.fn, c.args]), [['license_assign', { p_license: 'l1', p_child: 'c2' }], ['license_release', { p_license: 'l1' }]]);
  const same = createSupabaseApi(fakeClient({ license_assign: { data: { ok: true, replay: true, license_id: 'l1', child_id: 'c2' } } }).client);
  assert.deepEqual(await same.licenseAssign('l1', 'c2'), { action: null, replay: true, cooldownUntil: null });
  const cool = createSupabaseApi(fakeClient({ license_assign: { error: { message: 'RATE_LIMITED', details: 'LIC-03', hint: 'License này vừa được cấp hoặc chuyển. Chuyển lại được sau 08/12/2026 07:00.', code: 'PT429' } } }).client);
  await assert.rejects(cool.licenseAssign('l1', 'c3'), (e: unknown) => e instanceof ApiError && e.code === 'RATE_LIMITED' && e.rule === 'LIC-03' && /Chuyển lại được sau/.test(e.userMessage));
});

test('my_family_state (máy con, D-79): quyền theo Child License; thiếu trường thì coi là không có quyền đó', async () => {
  const mk = (data: unknown) => createSupabaseApi(fakeClient({ my_family_state: { data } }).client);
  const sub = { ok: true, state: 'HOAT_DONG', frozen: false, child_tier: 'SUBSCRIBED', can_view_schedule: true, can_checkin: true, can_alert: true, can_mark_done: true, can_report: true, can_reminders: true, can_ai: true, can_propose: true };
  assert.deepEqual(await mk(sub).myFamilyState(), { frozen: false, childTier: 'SUBSCRIBED', canViewSchedule: true, canCheckin: true, canAlert: true, canMarkDone: true, canReport: true, canReminders: true, canAi: true, canPropose: true });
  const free = { ...sub, child_tier: 'FREE', can_mark_done: false, can_report: false, can_reminders: false, can_ai: false, can_propose: false };
  assert.deepEqual(await mk(free).myFamilyState(), { frozen: false, childTier: 'FREE', canViewSchedule: true, canCheckin: true, canAlert: true, canMarkDone: false, canReport: false, canReminders: false, canAi: false, canPropose: false });
  assert.deepEqual(await mk({ ok: true, state: 'DONG_BANG', frozen: true }).myFamilyState(), { frozen: true, childTier: 'FREE', canViewSchedule: false, canCheckin: false, canAlert: false, canMarkDone: false, canReport: false, canReminders: false, canAi: false, canPropose: false });
  await assert.rejects(mk({ frozen: false, child_tier: 'FREE' }).myFamilyState(), (e: unknown) => e instanceof ApiError);
});

test('DEVICE_LIMIT (HTTP 409, DEV-01) từ pair_confirm thành ApiError riêng, giữ quy tắc và lời tiếng Việt; PT409 trơ trụi không bị đoán', async () => {
  const { client } = fakeClient({
    pair_confirm: { error: { message: 'DEVICE_LIMIT', details: 'DEV-01', hint: 'Con này đã ghép đủ 2 máy. Hãy hủy liên kết một máy trước khi ghép thêm.', code: 'PT409' } },
  });
  await assert.rejects(createSupabaseApi(client).pairConfirm('c', '123456'),
    (e: unknown) => e instanceof ApiError && e.code === 'DEVICE_LIMIT' && e.rule === 'DEV-01' && e.userMessage.includes('ghép đủ 2 máy'));
  const noHint = fakeClient({ pair_confirm: { error: { message: 'DEVICE_LIMIT', details: 'DEV-01', code: 'PT409' } } });
  await assert.rejects(createSupabaseApi(noHint.client).pairConfirm('c', '123456'), (e: unknown) => e instanceof ApiError && e.code === 'DEVICE_LIMIT' && /đủ số máy/.test(e.userMessage));
  const noMsg = fakeClient({ pair_confirm: { error: { message: 'x', details: 'DEV-01', code: 'PT409' } } });
  await assert.rejects(createSupabaseApi(noMsg.client).pairConfirm('c', '123456'), (e: unknown) => e instanceof ApiError && e.code !== 'DEVICE_LIMIT');
});

test('PLAN_REQUIRED (HTTP 402) từ child_create thành ApiError có quy tắc FS-CAP.child', async () => {
  const { client } = fakeClient({
    child_create: { error: { message: 'PLAN_REQUIRED', details: 'FS-CAP.child', hint: 'Gói hiện tại của gia đình có tối đa 1 con.', code: 'PT402' } },
  });
  const api = createSupabaseApi(client);
  await assert.rejects(api.childCreate({ householdId: 'h', callName: 'Na', grade: 2, hasDevice: false }), (e: unknown) => e instanceof ApiError && e.code === 'PLAN_REQUIRED' && e.rule === 'FS-CAP.child' && e.userMessage.includes('tối đa 1 con'));
});
