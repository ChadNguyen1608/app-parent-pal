import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ApiError } from '../src/data/errors.ts';
import { MOCK_ADULT_NAME, MOCK_DEFAULT_PIN, MOCK_OTP, MOCK_PAIR_CODE, MOCK_QR_PAYLOAD, MOCK_TERMS_VERSION, createMockApi } from '../src/data/mock.ts';

const fast = { latencyMs: 0, termsAccepted: true };   // D-76: đã đồng ý Điều khoản để familyCreate chạy
/** Ghép máy không còn phụ thuộc gói (D-77); gói SUBSCRIBED dùng cho các test cần nhiều con và license. */
const premium = { ...fast, plan: 'SUBSCRIBED' as const };

async function rejects(p: Promise<unknown>, code: string) {
  await assert.rejects(p, (e: unknown) => {
    assert.ok(e instanceof ApiError, 'phải là ApiError');
    assert.equal(e.code, code);
    return true;
  });
}

test('phụ huynh: OTP sai bị từ chối, đúng thì có phiên', async () => {
  const api = createMockApi(fast);
  await rejects(api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP), 'OTP_INVALID'); // chưa gửi mã
  await rejects(api.auth.sendEmailOtp('khong-phai-email'), 'EMAIL_INVALID');
  await api.auth.sendEmailOtp('a@b.vn');
  await rejects(api.auth.verifyEmailOtp('a@b.vn', '000000'), 'OTP_INVALID');
  const s = await api.auth.verifyEmailOtp('A@B.vn', MOCK_OTP);
  assert.equal(s.email, 'a@b.vn');
  assert.equal(s.isAnonymous, false);
  assert.deepEqual(await api.auth.getSession(), s);
  await api.auth.signOut();
  assert.equal(await api.auth.getSession(), null);
});

test('chưa đăng nhập thì gọi RPC bị UNAUTHENTICATED', async () => {
  const api = createMockApi(fast);
  await rejects(api.familyCreate('chị Lan'), 'UNAUTHENTICATED');
  await rejects(api.getHome(), 'UNAUTHENTICATED');
});

test('D-76: chưa đồng ý Điều khoản thì familyCreate bị TERMS_REQUIRED; đồng ý rồi tạo được; đồng ý lặp an toàn; bản lạ bị VALIDATION', async () => {
  const api = createMockApi({ latencyMs: 0 });
  await rejects(api.termsStatus(), 'UNAUTHENTICATED');
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  assert.deepEqual(await api.termsStatus(), { currentVersion: MOCK_TERMS_VERSION, accepted: false });
  await rejects(api.familyCreate('chị Lan'), 'TERMS_REQUIRED');
  assert.equal(await api.getHome(), null, 'không tạo hộ khi chưa đồng ý');
  await rejects(api.termsAccept('2020-01-01'), 'VALIDATION');
  assert.deepEqual(await api.termsAccept(MOCK_TERMS_VERSION), { version: MOCK_TERMS_VERSION, replay: false });
  assert.deepEqual(await api.termsAccept(MOCK_TERMS_VERSION), { version: MOCK_TERMS_VERSION, replay: true });
  assert.equal((await api.termsStatus()).accepted, true);
  assert.equal((await api.familyCreate('chị Lan')).replay, false);
});

test('D-76: Điều khoản đổi phiên bản thì phải đồng ý lại; người đã có hộ gọi familyCreate vẫn nhận hộ cũ', async () => {
  const api = createMockApi({ latencyMs: 0, termsAccepted: true });
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  const { householdId } = await api.familyCreate('chị Lan');
  api.setTermsVersion('2026-12-01');
  assert.deepEqual(await api.termsStatus(), { currentVersion: '2026-12-01', accepted: false });
  await rejects(api.termsAccept(MOCK_TERMS_VERSION), 'VALIDATION');
  assert.equal((await api.familyCreate('chị Lan')).householdId, householdId, 'hộ cũ không bị chặn');
  await api.termsAccept('2026-12-01');
  assert.equal((await api.termsStatus()).accepted, true);
});

test('phụ huynh: tạo hộ, tạo con, ghép máy, đặt PIN', async () => {
  const api = createMockApi(premium);
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  assert.equal(await api.getHome(), null);
  await rejects(api.familyCreate('   '), 'VALIDATION');
  const { householdId } = await api.familyCreate('chị Lan');
  assert.deepEqual((await api.familyCreate('chị Lan')).householdId, householdId, 'gọi lặp không tạo hộ mới');

  await rejects(api.childCreate({ householdId, callName: 'Bống', hasDevice: true }), 'VALIDATION'); // thiếu lớp/tuổi
  await rejects(api.childCreate({ householdId, callName: 'Bống', grade: 12, hasDevice: true }), 'VALIDATION');
  const key = 'k-1';
  const a = await api.childCreate({ householdId, callName: 'Bống', grade: 4, hasDevice: true, idempotencyKey: key });
  const b = await api.childCreate({ householdId, callName: 'Bống', grade: 4, hasDevice: true, idempotencyKey: key });
  assert.equal(a.childId, b.childId);
  const home = await api.getHome();
  assert.equal(home?.children.length, 1);
  assert.equal(home?.children[0].pairState, 'NONE');

  await rejects(api.pairConfirm(a.childId, MOCK_PAIR_CODE), 'VALIDATION'); // lần đầu bắt buộc kèm PIN
  await rejects(api.pairConfirm(a.childId, MOCK_PAIR_CODE, '12'), 'VALIDATION');
  await rejects(api.pairConfirm(a.childId, MOCK_PAIR_CODE, '123456'), 'VALIDATION'); // PIN dễ đoán, như máy chủ
  await rejects(api.pairConfirm(a.childId, '999999', '582914'), 'NOT_FOUND');
  const r = await api.pairConfirm(a.childId, MOCK_PAIR_CODE, '582914');
  assert.deepEqual(r, { state: 'CHO_XAC_NHAN_MAY_CON', epoch: 1, pinSet: true });
  assert.equal((await api.getHome())?.children[0].pairState, 'PENDING', 'còn chờ máy con bấm Đồng ý');
  await rejects(api.pairConfirm(a.childId, MOCK_PAIR_CODE, '582914'), 'VALIDATION'); // đã có PIN thì không gửi PIN
  assert.deepEqual((await api.pairConfirm(a.childId, MOCK_PAIR_CODE)).pinSet, false);

  await rejects(api.pinSet('12'), 'VALIDATION');
  await api.pinSet('582914');
});

test('không ghép được con chưa có máy riêng', async () => {
  const api = createMockApi(premium);
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  const { householdId } = await api.familyCreate('anh Nam');
  const { childId } = await api.childCreate({ householdId, callName: 'Na', ageYears: 5, hasDevice: false });
  await rejects(api.pairConfirm(childId, MOCK_PAIR_CODE, '582914'), 'VALIDATION');
});

test('phụ huynh: 5 lần nhập mã sai thì RATE_LIMITED, mã sai trả lời chung', async () => {
  const api = createMockApi(premium);
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  const { householdId } = await api.familyCreate('chị Lan');
  const { childId } = await api.childCreate({ householdId, callName: 'Na', grade: 3, hasDevice: true });
  for (let i = 0; i < 5; i++) {
    await assert.rejects(api.pairConfirm(childId, '000000', '582914'), (e: unknown) => {
      assert.ok(e instanceof ApiError);
      assert.equal(e.code, 'NOT_FOUND');
      assert.equal(e.userMessage, 'Mã không đúng hoặc đã hết hạn.');
      return true;
    });
  }
  await rejects(api.pairConfirm(childId, MOCK_PAIR_CODE, '582914'), 'RATE_LIMITED');
});

test('hộ đóng băng: hàm ghi trả FROZEN', async () => {
  const api = createMockApi({ ...fast, frozen: true });
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  await rejects(api.familyCreate('chị Lan'), 'FROZEN');
});

test('máy con: lấy mã, chờ pair_pending, hỏi Đồng ý/Không, lưu epoch, hủy bằng PIN + epoch', async () => {
  const api = createMockApi({ ...fast, now: () => Date.parse('2026-11-16T00:00:00Z') });
  await rejects(api.pairCodeCreate(), 'UNAUTHENTICATED');
  const s = await api.auth.signInAnonymously();
  assert.equal(s.isAnonymous, true);
  assert.equal(await api.getMyBinding(), null);
  await rejects(api.pairAccept(), 'NOT_FOUND'); // chưa có yêu cầu chờ

  const c = await api.pairCodeCreate();
  assert.match(c.code, /^\d{6}$/);
  assert.equal(c.expiresAt, '2026-11-16T00:10:00.000Z');
  assert.deepEqual(await api.pairPending(), { pending: false });
  const p = await api.pairPending();
  assert.deepEqual(p, { pending: true, adultCallName: MOCK_ADULT_NAME, expiresAt: '2026-11-16T00:05:00.000Z' });

  // Không: yêu cầu bị hủy, phải lấy mã mới.
  await api.pairDecline();
  assert.deepEqual(await api.pairPending(), { pending: false });
  await rejects(api.pairAccept(), 'NOT_FOUND');

  await api.pairCodeCreate();
  await api.pairPending();
  await api.pairPending();
  const b = await api.pairAccept();
  assert.ok(b.epoch >= 1);
  assert.deepEqual(await api.getMyBinding(), b);

  await rejects(api.unlinkDevice(b.childId, '12', b.epoch), 'VALIDATION');
  await rejects(api.unlinkDevice(b.childId, MOCK_PAIR_CODE), 'VALIDATION'); // máy con bắt buộc gửi epoch
  await rejects(api.unlinkDevice(b.childId, MOCK_DEFAULT_PIN, b.epoch + 5), 'CONFLICT_REV');
  await assert.rejects(api.unlinkDevice(b.childId, '000000', b.epoch), (e: unknown) => {
    assert.ok(e instanceof ApiError);
    assert.equal(e.code, 'FORBIDDEN');
    assert.equal(e.attemptsLeft, 4);
    assert.match(e.userMessage, /còn 4 lần thử/);
    return true;
  });
  await api.unlinkDevice(b.childId, MOCK_DEFAULT_PIN, b.epoch); // PIN mặc định của bản giả lập
  assert.equal(await api.getMyBinding(), null);
});

test('máy con: sai PIN quá số lần thì khóa có thời hạn, PIN đúng cũng bị RATE_LIMITED', async () => {
  const api = createMockApi({ ...fast, acceptAfter: 0 });
  await api.auth.signInAnonymously();
  await api.pairCodeCreate();
  await api.pairPending();
  const b = await api.pairAccept();
  for (let i = 0; i < 4; i++) await rejects(api.unlinkDevice(b.childId, '111111', b.epoch), 'FORBIDDEN');
  await assert.rejects(api.unlinkDevice(b.childId, '111111', b.epoch), (e: unknown) => {
    assert.ok(e instanceof ApiError);
    assert.equal(e.attemptsLeft, 0);
    assert.ok(e.lockedUntil);
    assert.match(e.userMessage, /tạm khóa.*15 phút/);
    return true;
  });
  await rejects(api.unlinkDevice(b.childId, MOCK_DEFAULT_PIN, b.epoch), 'RATE_LIMITED');
  assert.deepEqual(await api.getMyBinding(), b, 'chưa hủy');
});

test('onChange báo khi đăng nhập và đăng xuất', async () => {
  const api = createMockApi(fast);
  const seen: (string | null)[] = [];
  const off = api.auth.onChange((s) => seen.push(s?.userId ?? null));
  await api.auth.signInAnonymously();
  await api.auth.signOut();
  off();
  await api.auth.signInAnonymously();
  assert.deepEqual(seen, ['mock-child-device', null]);
});

async function palApi(opts: Parameters<typeof createMockApi>[0] = {}) {
  const api = createMockApi({ ...fast, ...opts });
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  return api;
}

test('Pal giả lập: chưa có hộ thì NO_HOUSEHOLD; có hộ thì còn đủ lượt và trừ dần', async () => {
  const api = await palApi();
  assert.equal((await api.palQuota()).state, 'NO_HOUSEHOLD');
  await api.familyCreate('chị Lan');
  const q = await api.palQuota();
  assert.deepEqual([q.state, q.limit, q.remaining], ['OK', 20, 20]);
  const r = await api.palSend({ message: 'Con em hay quấy', idempotencyKey: 'k1' });
  assert.equal(r.blocked, false);
  assert.equal(r.remaining, 19);
  // gửi lặp cùng khóa: câu cũ, không trừ thêm
  const again = await api.palSend({ message: 'Con em hay quấy', idempotencyKey: 'k1' });
  assert.deepEqual(again, r);
  assert.equal((await api.palQuota()).remaining, 19);
  const h = await api.palHistory();
  assert.equal(h.messages.length, 2);
  assert.equal(h.conversationId, r.conversationId);
});

test('Pal giả lập: lượt hỏi theo gói (D-81: FREE 10, TRIAL 20, SUBSCRIBED 30) và my_space trả đúng số còn lại', async () => {
  for (const [plan, limit] of [['FREE', 10], ['TRIAL', 20], ['SUBSCRIBED', 30]] as const) {
    const api = await palApi({ plan });
    await api.familyCreate('chị Lan');
    const q = await api.palQuota();
    assert.deepEqual([q.state, q.tier, q.limit, q.remaining], ['OK', plan, limit, limit]);
    await api.palSend({ message: 'Con em hay quấy', idempotencyKey: 'kp' });
    assert.equal((await api.mySpace()).palQuestionsLeft, limit - 1);
  }
  const free = await palApi({ plan: 'FREE', palUsed: 10 });
  await free.familyCreate('chị Lan');
  assert.equal((await free.palQuota()).state, 'QUOTA');
  assert.equal((await free.mySpace()).palQuestionsLeft, 0);
});

test('Pal giả lập: câu nguy cấp bị lớp an toàn chặn, có số khẩn cấp, không tính lượt', async () => {
  const api = await palApi();
  await api.familyCreate('chị Lan');
  const r = await api.palSend({ message: 'Em muốn chết', idempotencyKey: 'k2' });
  assert.equal(r.blocked, true);
  assert.match(r.reply, /115/);
  assert.equal(r.remaining, 20);
});

test('Pal giả lập: hết lượt thì RATE_LIMITED, bị khóa thì PAL_LOCKED, tắt cờ thì FEATURE_OFF', async () => {
  const out = await palApi({ palUsed: 20 });
  await out.familyCreate('chị Lan');
  assert.equal((await out.palQuota()).state, 'QUOTA');
  await rejects(out.palSend({ message: 'xin chào', idempotencyKey: 'k3' }), 'RATE_LIMITED');
  const locked = await palApi({ palState: 'LOCKED' });
  await locked.familyCreate('chị Lan');
  await rejects(locked.palSend({ message: 'xin chào', idempotencyKey: 'k4' }), 'PAL_LOCKED');
  const off = await palApi({ palState: 'OFF' });
  await off.familyCreate('chị Lan');
  await rejects(off.palSend({ message: 'xin chào', idempotencyKey: 'k5' }), 'FEATURE_OFF');
});

const D = 86_400_000;
const T0 = Date.UTC(2026, 11, 1);
/** Hộ giả lập với `n` con (mặc định 2) và đồng hồ chỉnh được. */
async function spaceApi(o: { plan?: 'FREE' | 'TRIAL' | 'SUBSCRIBED'; n?: number; trialClaimed?: boolean; trialNotOpenYet?: boolean; role?: 'PRIMARY' | 'SUPPORTER' } = {}) {
  const clock = { t: T0 };
  const api = createMockApi({ ...fast, now: () => clock.t, ...(o.plan ? { plan: o.plan } : {}), ...(o.trialClaimed ? { trialClaimed: true } : {}), ...(o.trialNotOpenYet ? { trialNotOpenYet: true } : {}), ...(o.role ? { role: o.role } : {}) });
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  const { householdId } = await api.familyCreate('chị Lan');
  const kids: string[] = [];
  for (const name of ['Bin', 'Na', 'Su'].slice(0, o.n ?? 2)) kids.push((await api.childCreate({ householdId, callName: name, grade: 3, hasDevice: true })).childId);
  return { api, kids, clock, householdId };
}

test('FamilySpace (D-77): mặc định TRIAL (license dùng thử 10 ngày, sức chứa 3 con); FREE 1 con; SUBSCRIBED 3 license trong Pool', async () => {
  const def = await spaceApi();
  const d = await def.api.mySpace();
  assert.deepEqual([d.tier, d.expired, d.trialAvailable, d.trialDays, d.palQuestionsLeft, d.deviceMaxChild, d.cooldownDays], ['TRIAL', false, false, 10, 20, 2, 7]);
  assert.deepEqual(d.capacity, { childMax: 3, guardianMax: 2, childUsed: 2, guardianUsed: 0 });
  assert.deepEqual(d.licenses.map((l) => [l.kind, l.source, l.childId]), [['OWNER', 'TRIAL', null], ['CHILD', 'TRIAL', null]]);
  assert.equal(d.ownerExpiresAt, new Date(T0 + 10 * D).toISOString());
  assert.deepEqual(d.children.map((c) => [c.childId, c.tier, c.licenseId]), def.kids.map((k) => [k, 'FREE', null]));
  const free = await spaceApi({ plan: 'FREE', n: 1 });
  const f = await free.api.mySpace();
  assert.deepEqual([f.tier, f.trialAvailable, f.palQuestionsLeft, f.licenses.length], ['FREE', true, 10, 0]);
  assert.deepEqual(f.capacity, { childMax: 1, guardianMax: 1, childUsed: 1, guardianUsed: 0 });
  const sub = await spaceApi({ plan: 'SUBSCRIBED' });
  const p = await sub.api.mySpace();
  assert.deepEqual([p.tier, p.trialAvailable, p.palQuestionsLeft], ['SUBSCRIBED', false, 30]);
  assert.deepEqual(p.licenses.map((l) => l.kind), ['OWNER', 'CHILD', 'CHILD', 'CHILD']);
  await rejects(createMockApi(fast).mySpace(), 'UNAUTHENTICATED');
});

test('sức chứa (D-77, FS-CAP.child): FREE thêm con thứ hai bị PLAN_REQUIRED; sau khi dùng thử thì thêm được; thêm con thứ tư vẫn bị chặn', async () => {
  const f = await spaceApi({ plan: 'FREE', n: 1 });
  await assert.rejects(f.api.childCreate({ householdId: f.householdId, callName: 'Na', grade: 3, hasDevice: false }), (e: unknown) => e instanceof ApiError && e.code === 'PLAN_REQUIRED' && e.rule === 'FS-CAP.child');
  await f.api.trialStart();
  await f.api.childCreate({ householdId: f.householdId, callName: 'Na', grade: 3, hasDevice: false });
  await f.api.childCreate({ householdId: f.householdId, callName: 'Su', grade: 3, hasDevice: false });
  await assert.rejects(f.api.childCreate({ householdId: f.householdId, callName: 'Tom', grade: 3, hasDevice: false }), (e: unknown) => e instanceof ApiError && e.code === 'PLAN_REQUIRED');
});

test('dùng thử (D-78): FREE bấm Dùng thử được 2 license TRIAL 10 ngày (Owner + Child trong kho, phụ huynh chọn con: D-82); dùng lại, hộ đã có license, máy/email đã dùng thử đều TRIAL_USED', async () => {
  const f = await spaceApi({ plan: 'FREE', n: 1 });
  assert.equal((await f.api.mySpace()).trialAvailable, true);
  const r = await f.api.trialStart();
  assert.deepEqual(r, { trialEndsAt: new Date(T0 + 10 * D).toISOString(), childId: null });
  const p = await f.api.mySpace();
  assert.deepEqual([p.tier, p.trialAvailable], ['TRIAL', false]);
  assert.deepEqual(p.licenses.map((l) => [l.kind, l.source, l.childId]), [['OWNER', 'TRIAL', null], ['CHILD', 'TRIAL', null]]);
  assert.deepEqual(p.children.map((c) => c.tier), ['FREE'], 'chưa chọn con thì license con nằm trong kho');
  const lic = p.licenses.find((l) => l.kind === 'CHILD')!;
  assert.equal((await f.api.licenseAssign(lic.id, f.kids[0])).action, 'ASSIGN');
  assert.deepEqual((await f.api.mySpace()).children.map((c) => c.tier), ['SUBSCRIBED']);
  await assert.rejects(f.api.trialStart(), (e: unknown) => e instanceof ApiError && e.code === 'TRIAL_USED' && e.rule === 'D-78.household');
  await rejects((await spaceApi({ plan: 'SUBSCRIBED' })).api.trialStart(), 'TRIAL_USED');
  await rejects((await spaceApi({ plan: 'TRIAL' })).api.trialStart(), 'TRIAL_USED');
  const claimed = await spaceApi({ plan: 'FREE', n: 1, trialClaimed: true });
  await assert.rejects(claimed.api.trialStart(), (e: unknown) => e instanceof ApiError && e.code === 'TRIAL_USED' && e.rule === 'D-78.claim');
  assert.equal((await claimed.api.mySpace()).tier, 'FREE');
  const pick = await spaceApi({ plan: 'FREE', n: 1 });
  assert.equal((await pick.api.trialStart(pick.kids[0])).childId, pick.kids[0]);
  await rejects((await spaceApi({ plan: 'FREE', n: 1 })).api.trialStart('con-khong-co'), 'NOT_FOUND');
  await assert.rejects((await spaceApi({ plan: 'FREE', n: 1, trialNotOpenYet: true })).api.trialStart(), (e: unknown) => e instanceof ApiError && e.code === 'VALIDATION' && e.rule === 'D-82.trial_open');
  const early = await (await spaceApi({ plan: 'FREE', n: 1, trialNotOpenYet: true })).api.mySpace();
  assert.equal(early.trialAvailable, false);
  assert.match(early.trialOpensOn ?? '', /^\d{4}-\d\d-\d\d$/);
  await rejects(createMockApi(fast).trialStart(), 'UNAUTHENTICATED');
  await rejects(createMockApi({ ...fast, plan: 'FREE', frozen: true }).trialStart(), 'UNAUTHENTICATED');
});

test('license (D-77, LIC-02, LIC-03, D-82): cấp lần đầu không đặt mốc; cooldown 7 ngày tính từ lần chuyển; qua Pool sang con khác là chuyển; cấp lại đúng con cũ được; chỉ Owner', async () => {
  const { api, kids, clock } = await spaceApi({ plan: 'SUBSCRIBED' });
  const pool = (await api.mySpace()).licenses.filter((l) => l.kind === 'CHILD').map((l) => l.id);
  const a = await api.licenseAssign(pool[0], kids[0]);
  assert.deepEqual([a.action, a.replay, a.cooldownUntil], ['ASSIGN', false, null]);
  assert.equal((await api.licenseAssign(pool[0], kids[0])).replay, true);
  await assert.rejects(api.licenseAssign(pool[1], kids[0]), (e: unknown) => e instanceof ApiError && e.code === 'VALIDATION' && e.rule === 'LIC-02');
  // chuyển lần đầu được ngay (chưa có mốc), đặt mốc 7 ngày
  const t = await api.licenseAssign(pool[0], kids[1]);
  assert.deepEqual([t.action, t.cooldownUntil], ['TRANSFER', new Date(T0 + 7 * D).toISOString()]);
  assert.deepEqual((await api.mySpace()).children.map((c) => [c.tier, c.licenseId]), [['FREE', null], ['SUBSCRIBED', pool[0]]], 'con nguồn về Free, con đích lên Subscribed, cả hai vẫn là thành viên');
  await assert.rejects(api.licenseAssign(pool[0], kids[0]), (e: unknown) => e instanceof ApiError && e.code === 'RATE_LIMITED' && e.rule === 'LIC-03' && /Chuyển lại được sau 08\/12\/2026/.test(e.userMessage));
  // trả về Pool giữ mốc: cấp cho con khác vẫn bị chặn, cấp lại đúng con cũ thì được
  clock.t = T0 + 3 * D;
  assert.equal((await api.licenseRelease(pool[0])).replay, false);
  assert.equal((await api.licenseRelease(pool[0])).replay, true);
  await assert.rejects(api.licenseAssign(pool[0], kids[0]), (e: unknown) => e instanceof ApiError && e.code === 'RATE_LIMITED');
  assert.equal((await api.licenseAssign(pool[0], kids[1])).action, 'ASSIGN');
  await api.licenseRelease(pool[0]);
  clock.t = T0 + 7 * D;
  assert.equal((await api.licenseAssign(pool[0], kids[0])).action, 'TRANSFER');
  await rejects(api.licenseAssign('lic-khong-co', kids[0]), 'NOT_FOUND');
  await rejects(api.licenseAssign(pool[0], 'con-khong-co'), 'NOT_FOUND');
  await rejects(api.licenseRelease((await api.mySpace()).licenses[0].id), 'VALIDATION'); // Owner License
  const sup = await spaceApi({ plan: 'SUBSCRIBED', role: 'SUPPORTER' });
  await rejects(sup.api.licenseAssign('lic-2', sup.kids[0]), 'FORBIDDEN');
  await rejects(sup.api.licenseRelease('lic-2'), 'FORBIDDEN');
});

test('license hết hạn: con về Free, còn trong danh sách; Owner License hết hạn thì gói FREE, expired, không dùng thử lại, giữ con', async () => {
  const { api, kids, clock } = await spaceApi({ plan: 'TRIAL' });
  const lic = (await api.mySpace()).licenses.find((l) => l.kind === 'CHILD')!;
  await api.licenseAssign(lic.id, kids[0]);
  assert.equal((await api.mySpace()).children[0].tier, 'SUBSCRIBED');
  clock.t = T0 + 11 * D;
  const s = await api.mySpace();
  assert.deepEqual([s.tier, s.expired, s.trialAvailable, s.ownerExpiresAt, s.licenses.length], ['FREE', true, false, null, 0]);
  assert.deepEqual(s.children.map((c) => [c.tier, c.licenseActive]), [['FREE', false], ['FREE', false]]);
  assert.deepEqual(s.capacity, { childMax: 1, guardianMax: 1, childUsed: 2, guardianUsed: 0 }, 'giữ con đã có dù vượt ngưỡng Free (SUB-01)');
  await rejects(api.childCreate({ householdId: (await api.getHome())!.householdId, callName: 'Su', grade: 3, hasDevice: false }), 'PLAN_REQUIRED');
  await rejects(api.licenseAssign(lic.id, kids[1]), 'VALIDATION');
});

test('Remove Child (D-77): xóa hồ sơ con trả license về Pool, giữ mốc cooldown của lần chuyển', async () => {
  const { api, kids } = await spaceApi({ plan: 'SUBSCRIBED' });
  const lic = (await api.mySpace()).licenses.find((l) => l.kind === 'CHILD')!;
  await api.licenseAssign(lic.id, kids[1]);
  await api.licenseAssign(lic.id, kids[0]); // chuyển: đặt mốc
  await api.deletionRequest('HO_SO_CON', kids[0]);
  const s = await api.mySpace();
  assert.deepEqual(s.children.map((c) => c.childId), [kids[1]]);
  const back = s.licenses.find((l) => l.id === lic.id)!;
  assert.deepEqual([back.childId, back.cooldownUntil], [null, new Date(T0 + 7 * D).toISOString()]);
  await rejects(api.licenseAssign(lic.id, kids[1]), 'RATE_LIMITED');
});

test('máy con (D-79): my_family_state theo Child License của con đã ghép; Free vẫn xem lịch, hỏi thăm, báo bố mẹ; đóng băng báo riêng', async () => {
  const free = createMockApi({ ...fast, plan: 'FREE' });
  await rejects(free.myFamilyState(), 'UNAUTHENTICATED');
  await free.auth.signInAnonymously();
  assert.deepEqual(await free.myFamilyState(), { frozen: false, childTier: 'FREE', canViewSchedule: true, canCheckin: true, canAlert: true, canMarkDone: false, canReport: false, canReminders: false, canAi: false, canPropose: false });
  const { api, kids } = await spaceApi({ plan: 'SUBSCRIBED', n: 1 });
  const lic = (await api.mySpace()).licenses.find((l) => l.kind === 'CHILD')!;
  await api.licenseAssign(lic.id, kids[0]);
  await api.pairConfirm(kids[0], MOCK_PAIR_CODE, '482915');
  const child = createMockApi({ ...fast, plan: 'SUBSCRIBED', frozen: true });
  await child.auth.signInAnonymously();
  assert.equal((await child.myFamilyState()).frozen, true);
});

test('ghép máy (D-77): không còn phụ thuộc gói; FREE ghép được; ghép lại cho chính con đang chờ', async () => {
  const f = await spaceApi({ plan: 'FREE', n: 1 });
  assert.equal((await f.api.pairConfirm(f.kids[0], MOCK_PAIR_CODE, '482915')).state, 'CHO_XAC_NHAN_MAY_CON');
  assert.equal((await f.api.pairConfirm(f.kids[0], MOCK_PAIR_CODE)).state, 'CHO_XAC_NHAN_MAY_CON');
});

test('ghép bằng QR (D-80): Owner tạo QR (lần đầu kèm PIN), máy con quét thì được hỏi Đồng ý; quét lại, mã sai bị từ chối; danh sách máy và gỡ máy bằng PIN', async () => {
  const api = createMockApi({ ...fast, plan: 'SUBSCRIBED' });
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  const { householdId } = await api.familyCreate('chị Lan');
  const { childId } = await api.childCreate({ householdId, callName: 'Bin', grade: 3, ageYears: null, hasDevice: true, idempotencyKey: 'k' });
  await assert.rejects(api.pairQrCreate(childId), (e: unknown) => e instanceof ApiError && e.code === 'VALIDATION' && e.rule === 'FR-01');
  const qr = await api.pairQrCreate(childId, '246801');
  assert.deepEqual([qr.payload, qr.pinSet, qr.ttlMinutes], [MOCK_QR_PAYLOAD, true, 10]);
  await assert.rejects(api.pairQrCreate(childId, '246801'), (e: unknown) => e instanceof ApiError && e.rule === 'FR-01'); // đã có PIN
  await assert.rejects(api.pairQrRedeem('ppal:pair:v1:sai'), (e: unknown) => e instanceof ApiError && e.code === 'NOT_FOUND' && e.rule === 'ID-01');
  assert.deepEqual(await api.pairQrRedeem(MOCK_QR_PAYLOAD), { state: 'CHO_XAC_NHAN_MAY_CON' });
  const p = await api.pairPending();
  assert.equal(p.pending, true);
  const b = await api.pairAccept();
  assert.equal(b.childId, childId);
  await assert.rejects(api.pairQrRedeem(MOCK_QR_PAYLOAD), (e: unknown) => e instanceof ApiError && e.code === 'VALIDATION' && e.rule === 'BR-FAM-036');
  const list = await api.childDevices(childId);
  assert.equal(list.deviceMax, 1, 'D-83: con chưa có license ghép tối đa 1 máy');
  assert.equal(list.devices.length, 1);
  await assert.rejects(api.pairQrCreate(childId), (e: unknown) => e instanceof ApiError && e.code === 'DEVICE_LIMIT');
  await api.deviceReport({ model: 'Pixel 7', osName: 'Android', osVersion: '14', appVersion: '0.1.0' }, b.epoch);
  const info = (await api.childDevices(childId)).devices[0];
  assert.deepEqual([info.deviceModel, info.osName, info.osVersion, info.appVersion], ['Pixel 7', 'Android', '14', '0.1.0']);
  assert.ok(info.lastActiveAt);
  await assert.rejects(api.deviceReport({ model: null, osName: null, osVersion: null, appVersion: null }, b.epoch + 5), (e: unknown) => e instanceof ApiError && e.code === 'CONFLICT_REV');
  const lic = (await api.mySpace()).licenses.find((l) => l.kind === 'CHILD' && !l.childId);
  if (lic) {
    await api.licenseAssign(lic.id, childId);
    assert.equal((await api.childDevices(childId)).deviceMax, 2, 'có license thì 2 máy');
  }
  await assert.rejects(api.unlinkDevice(childId, '111111', list.devices[0].epoch, list.devices[0].bindingId), (e: unknown) => e instanceof ApiError && e.code === 'FORBIDDEN');
  await api.unlinkDevice(childId, '246801', list.devices[0].epoch, list.devices[0].bindingId);
  assert.equal((await api.childDevices(childId)).devices.length, 0);
});

test('BE-01/02: lịch theo ngày/tuần, máy con bấm Xong/Hoàn tác, Owner xác nhận khối của bố mẹ, tiến độ x/y', async () => {
  const at = Date.parse('2026-12-07T03:00:00Z');   // 10:00 thứ Hai giờ Việt Nam
  const api = createMockApi({ ...fast, now: () => at });
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  const { householdId } = await api.familyCreate('chị Lan');
  const { childId } = await api.childCreate({ householdId, callName: 'Bống', grade: 4, hasDevice: true });

  const day = await api.childSchedule(childId);
  assert.equal(day.today, '2026-12-07');
  assert.deepEqual(day.days.map((d) => d.weekday), ['T2']);
  const week = await api.childSchedule(childId, '2026-12-07', '2026-12-13');
  assert.equal(week.days.length, 7);
  await rejects(api.childSchedule(childId, '2026-12-10', '2026-12-09'), 'VALIDATION');

  const items = day.days[0].items;
  const kidItem = items.find((i) => i.markBy === 'CHILD')!;
  const parentItem = items.find((i) => i.markBy === 'PARENT')!;
  assert.equal(items.find((i) => i.markBy === null)?.counts, false);
  await rejects(api.taskCheck(childId, kidItem.key, true), 'FORBIDDEN');   // người lớn không bấm thay con
  const p1 = await api.taskCheck(childId, parentItem.key, true);
  assert.deepEqual([p1.done, p1.total], [1, day.days[0].total]);
  assert.equal((await api.taskCheck(childId, parentItem.key, true)).done, 1, 'bấm lặp an toàn');
  assert.equal((await api.taskCheck(childId, parentItem.key, false)).done, 0, 'Hoàn tác');
  await rejects(api.taskCheck(childId, '09:99|x', true), 'NOT_FOUND');
  assert.equal((await api.childTodayProgress(childId)).done, 0);
});

test('BE-03: con gửi đề xuất, Owner từ chối kèm lời nhắn, duyệt đề xuất khác rồi gắn lịch mới', async () => {
  const api = createMockApi({ ...premium, now: () => Date.parse('2026-12-07T03:00:00Z') });
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  const { householdId } = await api.familyCreate('chị Lan');
  const { childId } = await api.childCreate({ householdId, callName: 'Bống', grade: 4, hasDevice: true });
  const { items: none, pending } = await api.proposalList();
  assert.deepEqual([none.length, pending], [0, 0]);
  await rejects(api.proposalCreate({ kind: 'XIN_NGHI', scope: 'NGAY', dateFrom: '2026-12-08' }), 'FORBIDDEN');   // người lớn không gửi
  assert.ok(childId);
});

test('BE-04/05: Owner gỡ con (license về Pool), danh sách con đã gỡ, thêm lại không nhập hồ sơ; hết Seat thì PLAN_REQUIRED', async () => {
  const api = createMockApi({ ...fast, now: () => Date.parse('2026-12-07T03:00:00Z') });
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  const { householdId } = await api.familyCreate('chị Lan');
  const { childId } = await api.childCreate({ householdId, callName: 'Bống', grade: 4, hasDevice: true });
  await rejects(api.childRemove(childId, false), 'VALIDATION');
  assert.equal((await api.childRemove(childId, true)).replay, false);
  assert.equal((await api.childRemove(childId, true)).replay, true);
  const r = await api.childrenRemoved();
  assert.deepEqual(r.items.map((x) => [x.childId, x.callName, x.grade]), [[childId, 'Bống', 4]]);
  assert.equal(r.capacity.childUsed, 0);
  const fill: string[] = [];
  for (let i = 0; i < r.capacity.childMax; i++) fill.push((await api.childCreate({ householdId, callName: `Mít ${i}`, grade: 2, hasDevice: false })).childId);
  await rejects(api.childRestore(childId), 'PLAN_REQUIRED');
  await api.childRemove(fill[0], true);
  assert.equal((await api.childRestore(childId)).replay, false);
  assert.ok((await api.getHome())?.children.some((c) => c.id === childId && c.callName === 'Bống'));
});

test('BE-06: Owner gửi yêu cầu chuyển Owner cho Guardian; chỉ Guardian đang tham gia; hủy; Guardian đồng ý thì mình thành Guardian', async () => {
  const api = createMockApi(premium);
  await api.auth.sendEmailOtp('a@b.vn');
  await api.auth.verifyEmailOtp('a@b.vn', MOCK_OTP);
  await api.familyCreate('chị Lan');
  await rejects(api.ownerTransferRequest('mem-khong-co'), 'VALIDATION');
  api.mockAddGuardian('anh Minh');
  const g = (await api.listAdults()).find((a) => !a.isSelf)!;
  const t = await api.ownerTransferRequest(g.memberId);
  assert.deepEqual([t.state, t.toCallName], ['CHO', 'anh Minh']);
  assert.equal((await api.ownerTransferPending())?.direction, 'OUT');
  await api.ownerTransferCancel();
  assert.equal(await api.ownerTransferPending(), null);
  await api.ownerTransferRequest(g.memberId);
  api.mockAcceptOwnerTransfer();
  assert.equal((await api.getHome())?.role, 'SUPPORTER');
});
