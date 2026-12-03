// Test D-77, D-78, D-79, D-81 (FamilySpace V1.0, giai đoạn 1): License Pool (app.licenses), gói hiệu lực, sức chứa, cấp/chuyển/thu hồi license với cooldown,
// dùng thử 10 ngày (trial_start), quyền Owner/Child theo gói, giới hạn máy (DEV-01), my_space, outbox goi_doi, hết hạn, xóa theo hộ, bảng setting chung.
// Mã: LIC-DB (bảng, hàm hệ thống), LIC-TIER (gói hiệu lực), LIC-CAP (sức chứa), LIC-MOVE (cấp, chuyển, cooldown, thu hồi), LIC-TRIAL (trial_start, trial_claims),
//     LIC-GATE (quyền Owner Free tạo lịch, quyền Child theo license), LIC-DEV (giới hạn 2 máy), LIC-SPACE (my_space), LIC-EXP (hết hạn), LIC-NOTIFY (goi_doi),
//     LIC-PURGE (xóa theo hộ), SET (private.settings, app.setting_set).
// Seed: hai hộ SUBSCRIBED (Owner License MANUAL); bé Na và bé Su có Child License MANUAL, bé Bin không có. Mỗi test đổi trạng thái bằng setup (giao dịch rồi ROLLBACK).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DB_URL, run, admin } from './lib/db.mjs';

const matrix = JSON.parse(readFileSync(new URL('./policy-matrix.json', import.meta.url), 'utf8'));
const A = matrix.actors;
const HH1 = '00000000-0000-4000-8000-000000000101';
const HH2 = '00000000-0000-4000-8000-000000000102';
const NA = '00000000-0000-4000-8000-000000000301';
const BIN = '00000000-0000-4000-8000-000000000302';
const SU = '00000000-0000-4000-8000-000000000303';
const P_NA = '00000000-0000-4000-8000-000000000501';
const MEM_HOA = '00000000-0000-4000-8000-000000000201';
const L_OWN1 = '00000000-0000-4000-8000-0000000006a1';
const L_NA = '00000000-0000-4000-8000-0000000006a2';
const L_SU = '00000000-0000-4000-8000-0000000006a4';
const DEV_NEW_SUB = '00000000-0000-4000-8000-0000000000a7';
const MAI = { role: 'authenticated', sub: '00000000-0000-4000-8000-0000000000a6' };       // người lớn mới, chưa thuộc hộ nào (email mai@example.test)
const PIN = '482916';
const CODE = '135790';
const H64 = 'c'.repeat(64);
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, NL = A.NL, HK = A.HO_KHAC, ANON = A.ANON;
const DEV = { ...A.CON, claims: { is_anonymous: true } };
const DEV_NEW = { role: 'authenticated', sub: DEV_NEW_SUB, claims: { is_anonymous: true } };
const SVC = { role: 'service_role' };
const J = (r, i = 0) => { assert.ok(r.ok, r.err); return JSON.parse(r.rows[i]); };
const rejected = (r, code, st, rule = '') => {
  assert.equal(r.ok, false, `lẽ ra bị từ chối (${code})`);
  assert.equal(r.code, st, r.err);
  if (code) assert.match(r.err, new RegExp(code));
  if (rule) assert.match(r.err, new RegExp(rule));
};
const NO_EXEC = (r) => { assert.equal(r.ok, false); assert.equal(r.code, '42501'); };
const q = (s) => `$q$${s}$q$`;
const adm = (sql) => `reset role;\n${sql};\nset local role authenticated;\n`;
const as = (a) => `select set_config('request.jwt.claims', '${JSON.stringify({ sub: a.sub, role: a.role, ...(a.claims || {}) })}', true) as _s \\gset\n`;
const TERMS = (sub) => `insert into app.terms_acceptances(user_id, terms_version) values ('${sub}', private.terms_current_version());`;

// ---------------------------------------------------------------- dựng trạng thái (quản trị, trong giao dịch thử)
const NO_LIC = (hh) => `delete from app.licenses where household_id = '${hh}';`;                       // Owner Free, mọi Seat Free
const OWNER_EXPIRED = (hh) => `update app.licenses set starts_at = now() - interval '5 days', expires_at = now() - interval '1 hour' where household_id = '${hh}' and kind = 'OWNER';`;
const OWNER_TRIAL = (hh) => `update app.licenses set source = 'TRIAL' where household_id = '${hh}' and kind = 'OWNER';`;
const CHILD_EXPIRED = (id) => `update app.licenses set starts_at = now() - interval '5 days', expires_at = now() - interval '1 hour' where id = '${id}';`;
const MOVED = (id, interval) => `update app.licenses set last_moved_at = now() - interval '${interval}' where id = '${id}';`;
const POOL = (hh = HH1, days = 30) => `insert into app.licenses (household_id, kind, source, starts_at, expires_at, set_by) values ('${hh}', 'CHILD', 'MANUAL', now() - interval '1 day', now() + interval '${days} days', 'test');`;
const POOL_ID = '00000000-0000-4000-8000-0000000006b1';
const POOL_FIXED = (hh = HH1, moved = 'null') => `insert into app.licenses (id, household_id, kind, source, starts_at, expires_at, last_moved_at, set_by) values ('${POOL_ID}', '${hh}', 'CHILD', 'MANUAL', now() - interval '1 day', now() + interval '30 days', ${moved}, 'test');`;
const tierOf = (hh) => `select private.plan_tier('${hh}')`;
const childTier = (c) => `select private.child_tier('${c}')`;
const lic = (id) => `select child_id is not distinct from null, last_moved_at is null from app.licenses where id = '${id}'`;

const OUT = JSON.stringify({ ngay: Object.fromEntries(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => [d, []])), tong_quan: {} });
/** Dựng lời gọi schedule_commit_apply có chữ ký đúng (như schedule.test.mjs). */
function commit(o = {}) {
  const f = { child: NA, profile: P_NA, rev: 1, key: '30000000-0000-4000-8000-0000000000a1', ih: 'b'.repeat(64), eng: 'e1-0123456789ab', par: 'p-0123456789ab',
    bal: 'UNKNOWN', out: OUT, trade: '[]', quest: '[]', ans: '[]', ...o };
  const setup = `select set_config('request.jwt.claims', '{"role":"service_role"}', true) as _svc \\gset
    select private.profile_content_hash('${f.profile}') as ch \\gset
    select private.schedule_commit_sign(private.schedule_commit_message('${f.child}', '${f.profile}', ${f.rev}, '${f.key}', :'ch', '${f.ih}', '${f.eng}', '${f.par}',
      '${f.bal}', ${q(f.out)}, ${q(f.trade)}, ${q(f.quest)}, ${q(f.ans)})) as sig \\gset`;
  const call = `app.schedule_commit_apply('${f.child}', '${f.profile}', ${f.rev}, '${f.key}', :'ch', '${f.ih}', '${f.eng}', '${f.par}', '${f.bal}',
    ${q(f.out)}, ${q(f.trade)}, ${q(f.quest)}, ${q(f.ans)}, :'sig')`;
  return { setup, call };
}
const CONBAO = `insert into app.consent_events (household_id, child_id, purpose_code, event, actor_member_id, policy_version_id)
  select '${HH1}', '${NA}', 'MD-CONBAO', 'DONG_Y', '${MEM_HOA}', id from app.policy_versions limit 1;`;

describe('LIC-DB: bảng app.licenses và hàm hệ thống', { skip }, () => {
  it('LIC-DB-01: người dùng đăng nhập, máy con, anon không đọc/ghi trực tiếp; ràng buộc cột', () => {
    for (const who of [QL, NL, HK, DEV, ANON]) {
      NO_EXEC(run(who, `select count(*) from app.licenses`));
      assert.equal(run(who, `update app.licenses set kind = 'OWNER'`).code, '42501');
      assert.equal(run(who, `delete from app.licenses`).code, '42501');
    }
    assert.equal(admin(`select count(*) from app.licenses`).rows[0], '4');
    const ins = (cols, vals) => admin(`insert into app.licenses (household_id, kind, source, expires_at, ${cols}) values ('${HH2}', ${vals})`);
    assert.equal(ins('child_id', `'GOLD', 'MANUAL', now() + interval '1 day', null`).code, '23514');
    assert.equal(ins('child_id', `'CHILD', 'GIFT', now() + interval '1 day', null`).code, '23514');
    assert.equal(ins('child_id', `'OWNER', 'MANUAL', now() + interval '1 day', '${SU}'`).code, '23514', 'Owner License không gắn với con');
    assert.equal(ins('starts_at', `'CHILD', 'MANUAL', now() - interval '2 days', now() - interval '1 day'`).code, '23514', 'hạn phải sau thời điểm bắt đầu');
    assert.equal(ins('child_id', `'CHILD', 'MANUAL', now() + interval '1 day', '${SU}'`).code, '23505', 'một con tối đa một license');
    assert.equal(ins('set_by', `'CHILD', 'MANUAL', now() + interval '1 day', 'có dấu cách'`).code, '23514');
    assert.equal(ins('note', `'CHILD', 'MANUAL', now() + interval '1 day', repeat('a', 501)`).code, '23514');
    assert.equal(ins('note', `'CHILD', 'PAID', now() + interval '1 day', repeat('a', 500)`).ok, true);
  });

  it('LIC-DB-02: hàm hệ thống (license_grant, license_set_expiry, setting_set) không cấp EXECUTE cho người dùng/anon; có cấp nhầm thì require_system vẫn chặn; service_role dùng được', () => {
    const calls = [`app.license_grant('${HH1}', 'OWNER', 'MANUAL', now() + interval '1 day')`, `app.license_set_expiry('${L_NA}', now() + interval '9 days')`, `app.setting_set('pal_enabled', 1)`];
    for (const who of [QL, NL, DEV, ANON]) for (const c of calls) NO_EXEC(run(who, `select ${c}`));
    const GRANT = `grant execute on function app.license_grant(uuid, text, text, timestamptz, uuid, text, text), app.license_set_expiry(uuid, timestamptz), app.setting_set(text, int, text, text, text) to authenticated;`;
    for (const c of calls) {
      rejected(run(QL, `select ${c}`, { setup: GRANT }), 'FORBIDDEN', 'PT403');
      rejected(run(DEV, `select ${c}`, { setup: GRANT }), 'FORBIDDEN', 'PT403');
    }
    for (const c of calls) assert.equal(J(run(SVC, `select ${c}`)).ok, true, c);
  });

  it('LIC-DB-03: license_grant: kiểm đầu vào, tối đa 3 Child License còn hạn, cấp thẳng cho con là lần cấp đầu (không đặt mốc cooldown, D-82), một con một license', () => {
    const bad = (sql, code, st, rule) => rejected(run(SVC, sql), code, st, rule);
    bad(`select app.license_grant('${HH1}', 'OWNER', 'TRIAL', now() + interval '1 day')`, 'VALIDATION', 'PT422');    // TRIAL chỉ qua trial_start
    bad(`select app.license_grant('${HH1}', 'GIFT', 'MANUAL', now() + interval '1 day')`, 'VALIDATION', 'PT422');
    bad(`select app.license_grant('${HH1}', 'OWNER', 'MANUAL', now() - interval '1 day')`, 'VALIDATION', 'PT422');
    bad(`select app.license_grant('${HH1}', 'OWNER', 'MANUAL', null)`, 'VALIDATION', 'PT422');
    bad(`select app.license_grant(null, 'OWNER', 'MANUAL', now() + interval '1 day')`, 'VALIDATION', 'PT422');
    bad(`select app.license_grant('${HH1}', 'OWNER', 'MANUAL', now() + interval '1 day', '${BIN}')`, 'VALIDATION', 'PT422');   // Owner License không gắn con
    bad(`select app.license_grant('${HH1}', 'CHILD', 'MANUAL', now() + interval '1 day', null, repeat('a', 501))`, 'VALIDATION', 'PT422');
    bad(`select app.license_grant('${HH1}', 'CHILD', 'MANUAL', now() + interval '1 day', null, null, 'có dấu cách')`, 'VALIDATION', 'PT422');
    bad(`select app.license_grant(gen_random_uuid(), 'OWNER', 'MANUAL', now() + interval '1 day')`, 'NOT_FOUND', 'PT404');
    bad(`select app.license_grant('${HH1}', 'CHILD', 'MANUAL', now() + interval '1 day', '${SU}')`, 'NOT_FOUND', 'PT404');   // con hộ khác
    bad(`select app.license_grant('${HH1}', 'CHILD', 'MANUAL', now() + interval '1 day', '${NA}')`, 'VALIDATION', 'PT422', 'LIC-02');   // Na đã có license
    const r = run(SVC, `select app.license_grant('${HH1}', 'CHILD', 'PAID', now() + interval '20 days', '${BIN}', 'gói 1', 'owner:test');
      select kind, source, child_id = '${BIN}', last_moved_at is null and last_child_id = '${BIN}', set_by from app.licenses where child_id = '${BIN}';
      select app.license_grant('${HH1}', 'CHILD', 'MANUAL', now() + interval '20 days');
      select count(*) from app.licenses where household_id = '${HH1}' and kind = 'CHILD'`);
    assert.ok(r.ok, r.err);
    assert.equal(J(r, 0).tier, 'SUBSCRIBED');
    assert.equal(r.rows[1], 'CHILD|PAID|t|t|owner:test');
    assert.equal(r.rows[3], '3');
    const g = `select app.license_grant('${HH1}', 'CHILD', 'MANUAL', now() + interval '20 days')`;
    bad(`${g}; ${g}; ${g}`,
      'VALIDATION', 'PT422', 'LIC-01');                                                                                    // đã có 1 + 2 = 3, license thứ 4 bị chặn
    const ok = run(SVC, `select app.license_grant('${HH1}', 'CHILD', 'MANUAL', now() + interval '20 days'); select app.license_grant('${HH1}', 'CHILD', 'MANUAL', now() + interval '20 days')`,
      { setup: `update app.licenses set expires_at = now() - interval '1 hour', starts_at = now() - interval '2 days' where id = '${L_NA}';` });
    assert.ok(ok.ok, 'license hết hạn không tính vào mức 3');
  });

  it('LIC-DB-04: license_set_expiry: gia hạn, cho hết hạn ngay, kiểm hạn sau thời điểm bắt đầu; ghi audit license.changed không kèm tên con', () => {
    const r = run(SVC, `select app.license_set_expiry('${L_NA}', now() + interval '99 days'); select expires_at > now() + interval '98 days' from app.licenses where id = '${L_NA}';
      select app.license_set_expiry('${L_NA}', now() - interval '1 second') ; select private.child_tier('${NA}');
      select string_agg(meta::text, ';' order by at, id) from app.audit_log where event_code = 'license.changed' and household_id = '${HH1}'`);
    assert.ok(r.ok, r.err);
    assert.equal(r.rows[1], 't');
    assert.equal(r.rows[3], 'FREE');
    assert.equal(r.rows[4], '{"kind": "CHILD", "action": "EXPIRY", "source": "MANUAL"};{"kind": "CHILD", "action": "EXPIRY", "source": "MANUAL"}');
    rejected(run(SVC, `select app.license_set_expiry('${L_NA}', now() - interval '10 days')`, { setup: `update app.licenses set starts_at = now() - interval '1 day' where id = '${L_NA}';` }), 'VALIDATION', 'PT422');
    rejected(run(SVC, `select app.license_set_expiry(gen_random_uuid(), now())`), 'NOT_FOUND', 'PT404');
  });
});

describe('LIC-TIER: gói hiệu lực của hộ và của con', { skip }, () => {
  const v = (sql, setup = '') => { const r = admin(`${setup} ${sql}`); assert.ok(r.ok, r.err); return r.rows.at(-1); };
  it('LIC-TIER-01: không license = FREE; Owner MANUAL/PAID còn hạn = SUBSCRIBED; chỉ Owner TRIAL còn hạn = TRIAL; hết hạn hoặc chưa tới ngày bắt đầu = FREE', () => {
    assert.equal(v(tierOf(HH1)), 'SUBSCRIBED');
    assert.equal(v(tierOf(HH1), NO_LIC(HH1)), 'FREE');
    assert.equal(v(tierOf(HH1), OWNER_TRIAL(HH1)), 'TRIAL');
    assert.equal(v(tierOf(HH1), OWNER_EXPIRED(HH1)), 'FREE');
    assert.equal(v(tierOf(HH1), `${OWNER_EXPIRED(HH1)} ${OWNER_TRIAL(HH1)}`), 'FREE', 'TRIAL đã hết hạn = FREE');
    assert.equal(v(tierOf(HH1), `update app.licenses set source = 'PAID' where id = '${L_OWN1}';`), 'SUBSCRIBED');
    assert.equal(v(tierOf(HH1), `update app.licenses set starts_at = now() + interval '1 day', expires_at = now() + interval '2 days' where id = '${L_OWN1}';`), 'FREE');
    // TRIAL hết hạn nhưng còn Owner License trả phí: SUBSCRIBED
    assert.equal(v(tierOf(HH1), `${OWNER_TRIAL(HH1)} insert into app.licenses (household_id, kind, source, expires_at) values ('${HH1}', 'OWNER', 'PAID', now() + interval '30 days');`), 'SUBSCRIBED');
    assert.equal(v(tierOf(HH1), `${OWNER_TRIAL(HH1)} ${OWNER_EXPIRED(HH1)} insert into app.licenses (household_id, kind, source, expires_at) values ('${HH1}', 'OWNER', 'PAID', now() + interval '30 days');`), 'SUBSCRIBED');
    assert.equal(v(tierOf(HH2)), 'SUBSCRIBED', 'hộ khác không bị ảnh hưởng', );
    assert.equal(v(tierOf(HH2), NO_LIC(HH1)), 'SUBSCRIBED');
  });
  it('LIC-TIER-02: child_tier theo Child License còn hạn gắn với con; license hết hạn, con ẩn, license trong Pool = FREE (SUB-02: giữ hồ sơ)', () => {
    assert.equal(v(childTier(NA)), 'SUBSCRIBED');
    assert.equal(v(childTier(BIN)), 'FREE');
    assert.equal(v(childTier(NA), CHILD_EXPIRED(L_NA)), 'FREE');
    assert.equal(v(childTier(NA), `update app.licenses set child_id = null where id = '${L_NA}';`), 'FREE');
    assert.equal(v(childTier(NA), `update app.children set hidden_at = now(), hidden_reason = 'XOA' where id = '${NA}';`), 'FREE');
    // lớp phòng thủ thứ hai: dù trigger không trả license về kho, con đã ẩn vẫn không được tính là Subscribed
    assert.equal(v(childTier(NA), `alter table app.children disable trigger user; update app.children set hidden_at = now(), hidden_reason = 'XOA' where id = '${NA}'; alter table app.children enable trigger user;`), 'FREE');
    assert.equal(v(`select count(*) from app.children where id = '${NA}'`, CHILD_EXPIRED(L_NA)), '1', 'hết hạn không xóa hồ sơ con');
    assert.equal(v(childTier(NA), OWNER_EXPIRED(HH1)), 'SUBSCRIBED', 'SUB-01: Child License còn hạn vẫn hoạt động khi Owner hết hạn');
  });
});

describe('LIC-CAP: sức chứa FamilySpace (V1.0 mục 1) và SUB-01', { skip }, () => {
  const mk = (who, name, key, setup = '') => run(who, `select app.child_create('${HH1}', '${name}', p_grade => 3, p_idempotency_key => '${key}')`, { setup });
  const K = (n) => `40000000-0000-4000-8000-0000000000c${n}`;
  it('LIC-CAP-01: Owner License còn hạn: tối đa 3 Child (hộ có 2: thêm 1 được, thêm nữa PLAN_REQUIRED FS-CAP.child); Free: tối đa 1', () => {
    assert.equal(J(mk(QL, 'bé Mít', K(1))).replay, false);
    rejected(run(QL, `select app.child_create('${HH1}', 'bé Một', p_grade => 3); select app.child_create('${HH1}', 'bé Hai', p_grade => 3)`), 'PLAN_REQUIRED', 'PT402', 'FS-CAP.child');
    rejected(mk(QL, 'bé Mít', K(2), OWNER_EXPIRED(HH1)), 'PLAN_REQUIRED', 'PT402', 'FS-CAP.child');
    rejected(mk(QL, 'bé Mít', K(2), NO_LIC(HH1)), 'PLAN_REQUIRED', 'PT402', 'FS-CAP.child');
    // dùng thử cũng là Owner License còn hạn: sức chứa Subscribed
    assert.equal(J(mk(QL, 'bé Mít', K(3), OWNER_TRIAL(HH1))).replay, false);
  });
  it('LIC-CAP-02: gửi lặp cùng khóa idempotency vẫn trả bản cũ khi hộ đã hết sức chứa (replay chạy trước kiểm sức chứa)', () => {
    const r = run(QL, `select app.child_create('${HH1}', 'bé Mít', p_grade => 3, p_idempotency_key => '${K(4)}');
      ${adm(NO_LIC(HH1))} ${as(QL)}
      select app.child_create('${HH1}', 'bé Mít', p_grade => 3, p_idempotency_key => '${K(4)}')`);
    assert.ok(r.ok, r.err);
    assert.equal(J(r, 1).replay, true);
  });
  it('LIC-CAP-03: hộ mới (Free): thêm con thứ nhất được, con thứ hai PLAN_REQUIRED; sau đó dùng thử thì thêm được (sức chứa Subscribed); Owner hết hạn giữ nguyên con đã có (SUB-01)', () => {
    const SQL = (n) => `select app.child_create(h, 'bé ${n}', p_grade => 2) from (select household_id h from app.members where user_id = '${MAI.sub}') s;`;
    const a = run(MAI, `select app.family_create('chị Mai'); ${SQL('A')}`, { setup: TERMS(MAI.sub) });
    assert.ok(a.ok, a.err);
    const b = run(MAI, `select app.family_create('chị Mai'); ${SQL('A')} ${SQL('B')}`, { setup: TERMS(MAI.sub) });
    rejected(b, 'PLAN_REQUIRED', 'PT402', 'FS-CAP.child');
    const OPEN = TERMS(MAI.sub) + ` update private.settings set value_int = 1 where key = 'trial_open_day';`;      // hộ tạo trong lần chạy: mở dùng thử từ ngày 1 cho test này
    const c = run(MAI, `select app.family_create('chị Mai'); ${SQL('A')} select app.trial_start('${H64}'); ${SQL('B')} ${SQL('C')} select app.my_space()`, { setup: OPEN });
    assert.ok(c.ok, c.err);
    const sp = J(c, 5);
    assert.deepEqual(sp.capacity, { child_max: 3, guardian_max: 2, child_used: 3, guardian_used: 0 });
    rejected(run(MAI, `select app.family_create('chị Mai'); ${SQL('A')} select app.trial_start('${H64}'); ${SQL('B')} ${SQL('C')} ${SQL('D')}`, { setup: OPEN }), 'PLAN_REQUIRED', 'PT402', 'FS-CAP.child');
    const exp = run(MAI, `select app.family_create('chị Mai'); ${SQL('A')} select app.trial_start('${H64}'); ${SQL('B')} ${SQL('C')}
      ${adm(`update app.licenses set starts_at = now() - interval '11 days', expires_at = now() - interval '1 hour'`)} ${as(MAI)} select app.my_space()`, { setup: OPEN });
    const e = J(exp, 5);
    assert.equal(e.tier, 'FREE'); assert.equal(e.expired, true);
    assert.deepEqual(e.capacity, { child_max: 1, guardian_max: 1, child_used: 3, guardian_used: 0 });   // giữ nguyên thành viên vượt ngưỡng Free
    assert.equal(e.children.length, 3);
  });
});

describe('LIC-MOVE: cấp, chuyển, thu hồi Child License; cooldown 7 ngày (V1.0 LIC-02, LIC-03)', { skip }, () => {
  const assign = (who, lic, child, setup = '') => run(who, `select app.license_assign('${lic}', '${child}')`, { setup });
  it('LIC-MOVE-01: chuyển license từ Na sang Bin (khi đủ 7 ngày): Na về Free, Bin Subscribed, hồ sơ và thành viên giữ nguyên; mốc cooldown mới (chuyển đặt mốc)', () => {
    const r = run(QL, `select app.license_assign('${L_NA}', '${BIN}');
      ${adm(`select private.child_tier('${NA}'), private.child_tier('${BIN}'), (select count(*) from app.children where hidden_at is null and household_id = '${HH1}'),
        (select last_moved_at > now() - interval '1 minute' from app.licenses where id = '${L_NA}'), (select expires_at > now() + interval '300 days' from app.licenses where id = '${L_NA}')`)}`,
      { setup: MOVED(L_NA, '8 days') });
    const o = J(r, 0);
    assert.deepEqual([o.ok, o.action, o.from_child_id, o.child_id, o.replay], [true, 'TRANSFER', NA, BIN, false]);
    assert.match(o.cooldown_until, /^\d{4}-\d\d-\d\dT/);
    assert.equal(r.rows[1], 'FREE|SUBSCRIBED|2|t|t', 'giữ hạn license, giữ cả hai trẻ');
  });
  it('LIC-MOVE-02: cooldown tính từ lần CHUYỂN gần nhất (D-82): chuyển lại ngay, hoặc khi chưa đủ 7 ngày, bị RATE_LIMITED LIC-03; đủ 7 ngày thì được', () => {
    const back = `select app.license_assign('${L_NA}', '${BIN}'); select app.license_assign('${L_NA}', '${NA}')`;
    rejected(run(QL, back, { setup: MOVED(L_NA, '8 days') }), 'RATE_LIMITED', 'PT429', 'LIC-03');
    rejected(assign(QL, L_NA, BIN, MOVED(L_NA, '6 days 23 hours')), 'RATE_LIMITED', 'PT429', 'LIC-03');
    assert.equal(J(assign(QL, L_NA, BIN, MOVED(L_NA, '7 days'))).action, 'TRANSFER');
    const msg = assign(QL, L_NA, BIN, MOVED(L_NA, '2 days')).err;
    assert.match(msg, /Chuyển lại được sau \d\d\/\d\d\/\d{4} \d\d:\d\d/);
    // D-82: cấp lần đầu không đặt mốc, nên chuyển lần đầu được ngay; chuyển xong thì lần chuyển kế tiếp phải chờ 7 ngày
    const third = run(QL, `select app.license_assign('${POOL_ID}', '${BIN}'); select app.license_assign('${POOL_ID}', '${NA}'); select app.license_assign('${POOL_ID}', '${BIN}')`,
      { setup: POOL_FIXED() + `update app.licenses set child_id = null where id = '${L_NA}';` });
    rejected(third, 'RATE_LIMITED', 'PT429', 'LIC-03');
    const first = run(QL, `select app.license_assign('${POOL_ID}', '${BIN}'); ${adm(`select last_moved_at is null from app.licenses where id = '${POOL_ID}'`)} ${as(QL)}
      select app.license_assign('${POOL_ID}', '${NA}')`, { setup: POOL_FIXED() + `update app.licenses set child_id = null where id = '${L_NA}';` });
    assert.ok(first.ok, first.err);
    assert.deepEqual([J(first, 0).action, J(first, 0).cooldown_until, first.rows[1], J(first, 2).action], ['ASSIGN', null, 't', 'TRANSFER']);
    assert.match(J(first, 2).cooldown_until, /^\d{4}-\d\d-\d\dT/);
  });
  it('LIC-MOVE-03: thu hồi về Pool luôn được và KHÔNG đặt lại mốc; cấp cho con khác qua Pool là chuyển (trong cooldown bị chặn, hết thì được); cấp lại đúng con cũ không phải chuyển', () => {
    const rel = run(QL, `select app.license_release('${L_NA}'); select app.license_release('${L_NA}');
      ${adm(`select child_id is null, last_moved_at < now() - interval '1 day', private.child_tier('${NA}') from app.licenses where id = '${L_NA}'`)}`, { setup: MOVED(L_NA, '2 days') });
    assert.equal(J(rel, 0).replay, false);
    assert.equal(J(rel, 1).replay, true);
    assert.equal(rel.rows[2], 't|t|FREE');
    rejected(run(QL, `select app.license_release('${L_NA}'); select app.license_assign('${L_NA}', '${BIN}')`, { setup: MOVED(L_NA, '2 days') }), 'RATE_LIMITED', 'PT429', 'LIC-03');
    assert.equal(J(run(QL, `select app.license_release('${L_NA}'); select app.license_assign('${L_NA}', '${BIN}')`, { setup: MOVED(L_NA, '7 days') }), 1).action, 'TRANSFER');
    const same = run(QL, `select app.license_release('${L_NA}'); select app.license_assign('${L_NA}', '${NA}');
      ${adm(`select last_moved_at < now() - interval '1 day' from app.licenses where id = '${L_NA}'`)}`, { setup: MOVED(L_NA, '2 days') });
    assert.ok(same.ok, same.err);
    assert.equal(J(same, 1).action, 'ASSIGN');
    assert.equal(same.rows[2], 't', 'cấp lại đúng con cũ không đặt lại mốc');
  });
  it('LIC-MOVE-04: Remove Child (child_delete) trả license về Pool và giữ cooldown; hồ sơ con vẫn còn (ẩn, không xóa)', () => {
    const r = run(QL, `select app.child_delete('${NA}', true);
      ${adm(`select child_id is null, last_moved_at is not null, (select count(*) from app.children where id = '${NA}' and hidden_at is not null) from app.licenses where id = '${L_NA}'`)} ${as(QL)}
      select app.license_assign('${L_NA}', '${BIN}')`, { setup: MOVED(L_NA, '3 days') });
    assert.equal(r.ok, false);
    assert.match(r.err, /LIC-03/, r.err);
    const ok = run(QL, `select app.child_delete('${NA}', true); ${adm(`select child_id is null, last_moved_at < now() - interval '2 days', (select count(*) from app.children where id = '${NA}' and hidden_at is not null) from app.licenses where id = '${L_NA}'`)} ${as(QL)}
      select app.license_assign('${L_NA}', '${BIN}')`, { setup: MOVED(L_NA, '8 days') });
    assert.ok(ok.ok, ok.err);
    assert.equal(ok.rows[1], 't|t|1');
    assert.equal(J(ok, 2).action, 'TRANSFER');
  });
  it('LIC-MOVE-05: kiểm điều kiện: con đã có license (LIC-02), license hết hạn, gán lại cùng con = replay, license/con của hộ khác, Owner License, con ẩn', () => {
    rejected(assign(QL, POOL_ID, NA, POOL_FIXED()), 'VALIDATION', 'PT422', 'LIC-02');
    rejected(assign(QL, L_NA, BIN, CHILD_EXPIRED(L_NA)), 'VALIDATION', 'PT422', 'LIC-EXP');
    const same = J(assign(QL, L_NA, NA, MOVED(L_NA, '1 hour')));
    assert.deepEqual([same.ok, same.replay], [true, true]);
    rejected(assign(QL, L_SU, BIN), 'NOT_FOUND', 'PT404');               // license hộ khác
    rejected(assign(QL, L_NA, SU), 'NOT_FOUND', 'PT404');                // con hộ khác (người gọi không thấy)
    rejected(assign(QL, L_OWN1, BIN), 'NOT_FOUND', 'PT404');             // Owner License không gắn con
    rejected(assign(QL, POOL_ID, BIN, POOL_FIXED() + `update app.children set hidden_at = now(), hidden_reason = 'XOA' where id = '${BIN}';`), 'NOT_FOUND', 'PT404');
    rejected(assign(QL, gen(), BIN), 'NOT_FOUND', 'PT404');
    rejected(run(QL, `select app.license_assign(null, '${BIN}')`), 'VALIDATION', 'PT422');
    // license hết hạn còn gắn với con: cấp license mới cho con đó được (license cũ tự gỡ)
    const re = run(QL, `select app.license_assign('${POOL_ID}', '${NA}'); ${adm(`select child_id is null from app.licenses where id = '${L_NA}'`)}`, { setup: POOL_FIXED() + CHILD_EXPIRED(L_NA) });
    assert.ok(re.ok, re.err);
    assert.equal(re.rows[1], 't');
  });
  it('LIC-MOVE-06: chỉ Owner: NL FORBIDDEN, hộ khác NOT_FOUND, máy con bị từ chối, anon không có EXECUTE; thu hồi Owner License và license không tồn tại bị từ chối', () => {
    rejected(assign(NL, L_NA, NA), 'FORBIDDEN', 'PT403');                // anh Minh thấy bé Na (có grant) nhưng không phải Owner
    rejected(assign(HK, L_NA, BIN), 'NOT_FOUND', 'PT404');
    assert.equal(assign(DEV, L_NA, BIN).ok, false);
    NO_EXEC(assign(ANON, L_NA, BIN));
    rejected(run(NL, `select app.license_release('${L_NA}')`), 'FORBIDDEN', 'PT403');
    rejected(run(HK, `select app.license_release('${L_NA}')`), 'NOT_FOUND', 'PT404');
    rejected(run(DEV, `select app.license_release('${L_NA}')`), 'NOT_FOUND', 'PT404');
    NO_EXEC(run(ANON, `select app.license_release('${L_NA}')`));
    rejected(run(QL, `select app.license_release('${L_OWN1}')`), 'VALIDATION', 'PT422');
    rejected(run(QL, `select app.license_release(gen_random_uuid())`), 'NOT_FOUND', 'PT404');
    // Owner hết hạn vẫn cấp/chuyển Child License còn hạn (SUB-01)
    assert.equal(J(assign(QL, L_NA, BIN, OWNER_EXPIRED(HH1) + MOVED(L_NA, '8 days'))).action, 'TRANSFER');
  });
  it('LIC-MOVE-07: audit license.changed cho cấp/chuyển/thu hồi, meta chỉ mã (action, kind, source), không tên con', () => {
    const r = run(QL, `select app.license_assign('${L_NA}', '${BIN}'); select app.license_release('${L_NA}');
      ${adm(`select string_agg(meta::text || '|' || actor_kind || '|' || subject_ref, ';' order by at, id) from app.audit_log where event_code = 'license.changed'`)}`, { setup: MOVED(L_NA, '8 days') });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows[2], `{"kind": "CHILD", "action": "TRANSFER", "source": "MANUAL"}|adult|license:${L_NA};{"kind": "CHILD", "action": "RELEASE", "source": "MANUAL"}|adult|license:${L_NA}`);
  });
});
const gen = () => '99999999-9999-4999-8999-999999999999';

describe('LIC-TRIAL: dùng thử 10 ngày (D-78): 1 Owner License + 1 Child License TRIAL, một lần', { skip }, () => {
  const FRESH1 = NO_LIC(HH1) + `update app.households set created_at = now() - interval '2 days' where id = '${HH1}';`;   // hộ 1 chưa từng có license, tạo từ 2 ngày trước (đang ở ngày thứ 3)
  const start = (who, hash = H64, setup = FRESH1, child = null) => run(who, `select app.trial_start('${hash}'${child ? `, '${child}'` : ''})`, { setup });
  it('LIC-TRIAL-01: đủ điều kiện: 2 license TRIAL hạn 10 ngày (Owner + Child phụ huynh chọn con), một dòng trial_claims (băm), my_space báo TRIAL', () => {
    const r = run(QL, `select app.trial_start('${H64}', '${NA}'); ${adm(`select kind, source, child_id is not distinct from '${NA}'::uuid, expires_at between now() + interval '9 days 23 hours' and now() + interval '10 days', last_moved_at is not null
        from app.licenses where household_id = '${HH1}' order by kind;
      select count(*), min(device_hash), min(email_norm_hash) = private.email_hash('hoa@example.test') from private.trial_claims where household_id = '${HH1}'`)} ${as(QL)}
      select app.my_space()`, { setup: FRESH1 });
    assert.ok(r.ok, r.err);
    const o = J(r, 0);
    assert.deepEqual([o.ok, o.tier, o.child_id], [true, 'TRIAL', NA]);
    assert.equal(r.rows[1], 'CHILD|TRIAL|t|t|f', 'cấp lần đầu không đặt mốc cooldown');
    assert.equal(r.rows[2], 'OWNER|TRIAL|f|t|f');
    assert.equal(r.rows[3], `1|${H64}|t`);
    const sp = J(r, 4);
    assert.equal(sp.tier, 'TRIAL'); assert.equal(sp.trial_available, false); assert.equal(sp.trial_days, 10);
    assert.equal(sp.children.find((c) => c.child_id === NA).tier, 'SUBSCRIBED');
    assert.equal(sp.children.find((c) => c.child_id === BIN).tier, 'FREE');
    assert.equal(sp.children.find((c) => c.child_id === NA).license_source, 'TRIAL');
  });
  it('LIC-TRIAL-02: chọn con (p_child); không chọn thì license Child nằm trong Pool (không tự gán, D-82); con hộ khác hoặc con ẩn NOT_FOUND', () => {
    const pool = run(QL, `select app.trial_start('${H64}'); ${adm(`select string_agg(coalesce(child_id::text, '-'), ',' order by kind) from app.licenses where household_id = '${HH1}'`)}`, { setup: FRESH1 });
    assert.ok(pool.ok, pool.err);
    assert.equal(J(pool, 0).child_id, null);
    assert.equal(pool.rows[1], '-,-');
    const r = run(QL, `select app.trial_start('${H64}', '${BIN}'); ${adm(`select string_agg(coalesce(child_id::text, '-'), ',' order by kind) from app.licenses where household_id = '${HH1}'`)}`, { setup: FRESH1 });
    assert.equal(J(r, 0).child_id, BIN);
    assert.equal(r.rows[1], `${BIN},-`);
    rejected(start(QL, H64, FRESH1, SU), 'NOT_FOUND', 'PT404');
    rejected(start(QL, H64, FRESH1 + `update app.children set hidden_at = now(), hidden_reason = 'XOA' where id = '${BIN}';`, BIN), 'NOT_FOUND', 'PT404');
    const m = run(MAI, `select app.family_create('chị Mai'); select app.trial_start('${H64}'); ${adm(`select child_id is null, last_moved_at is null from app.licenses where kind = 'CHILD' and household_id in (select household_id from app.members where user_id = '${MAI.sub}')`)} ${as(MAI)}
      select app.child_create((select household_id from app.members where user_id = '${MAI.sub}'), 'bé A', p_grade => 2)`.replace(/\(select household_id from app\.members where user_id = '[^']*'\)/, `(select id from app.households where label is null order by created_at desc limit 1)`), { setup: TERMS(MAI.sub) + ` update private.settings set value_int = 1 where key = 'trial_open_day';` });
    assert.ok(m.ok, m.err);
    assert.equal(m.rows[2], 't|t');
  });
  it('LIC-TRIAL-03: một lần: hộ đã có bất kỳ Owner License (kể cả hết hạn) -> TRIAL_USED D-78.household; mã máy hoặc email đã dùng ở hộ khác -> TRIAL_USED D-78.claim', () => {
    rejected(start(QL, H64, ''), 'TRIAL_USED', 'PT409', 'D-78.household');                       // seed: hộ 1 đang có Owner License
    rejected(start(QL, H64, OWNER_EXPIRED(HH1)), 'TRIAL_USED', 'PT409', 'D-78.household');
    rejected(run(QL, `select app.trial_start('${H64}'); select app.trial_start('${H64}')`, { setup: FRESH1 }), 'TRIAL_USED', 'PT409', 'D-78.household');
    const other = (col, val) => `insert into private.trial_claims (device_hash, email_norm_hash, household_id) values (${col === 'd' ? `'${val}'` : `'${'1'.repeat(64)}'`}, ${col === 'e' ? val : `'${'2'.repeat(64)}'`}, '${HH2}');`;
    rejected(start(QL, H64, FRESH1 + other('d', H64)), 'TRIAL_USED', 'PT409', 'D-78.claim');
    rejected(start(QL, 'd'.repeat(64), FRESH1 + other('e', `private.email_hash('HOA@example.TEST')`)), 'TRIAL_USED', 'PT409', 'D-78.claim');
    rejected(start(QL, 'd'.repeat(64), FRESH1 + other('e', `private.email_hash('hoa+tag@example.test')`)), 'TRIAL_USED', 'PT409', 'D-78.claim');
    assert.equal(start(QL, 'd'.repeat(64), FRESH1 + other('d', 'e'.repeat(64))).ok, true, 'mã máy và email khác thì được');
  });
  it('LIC-TRIAL-04: ai gọi được: chỉ Owner; NL, máy con, người chưa có hộ, anon bị từ chối; mã máy sai khuôn VALIDATION; hộ ẩn NOT_FOUND; setting trial_days có hiệu lực không sửa hàm', () => {
    rejected(start(NL), 'FORBIDDEN', 'PT403');
    rejected(start(DEV), 'FORBIDDEN', 'PT403');
    rejected(start(MAI, H64, ''), 'FORBIDDEN', 'PT403');
    NO_EXEC(start(ANON));
    rejected(run({ role: 'authenticated' }, `select app.trial_start('${H64}')`), 'UNAUTHENTICATED', 'PT401');
    for (const bad of ['', 'abc', 'C'.repeat(64), 'g'.repeat(64)]) rejected(start(QL, bad), 'VALIDATION', 'PT422');
    rejected(start(QL, H64, FRESH1 + `update app.households set hidden_at = now() where id = '${HH1}';`), 'NOT_FOUND', 'PT404');
    const r = run(QL, `select app.trial_start('${H64}'); ${adm(`select expires_at between now() + interval '2 days 23 hours' and now() + interval '3 days' from app.licenses where kind = 'OWNER' and household_id = '${HH1}'`)}`,
      { setup: `${FRESH1} update private.settings set value_int = 3 where key = 'trial_days';` });
    assert.equal(r.rows[1], 't');
    assert.equal(admin(`select value_int || ':' || status from private.settings where key = 'trial_days'`).rows[0], '10:DA_CHOT');
  });
});

describe('LIC-TRIAL-OPEN: dùng thử chỉ bật được từ ngày thứ 3 kể từ ngày tạo FamilySpace (D-82)', { skip }, () => {
  const AGE = (iv) => NO_LIC(HH1) + `update app.households set created_at = now() - interval '${iv}' where id = '${HH1}';`;
  const VN_MIDDAY = (days) => NO_LIC(HH1) + `update app.households set created_at = ((now() at time zone 'Asia/Ho_Chi_Minh')::date - ${days} + time '12:00') at time zone 'Asia/Ho_Chi_Minh' where id = '${HH1}';`;
  it('LIC-TRIAL-OPEN-01: ngày 1 và ngày 2 bị từ chối (VALIDATION D-82.trial_open, kèm ngày mở); ngày 3 trở đi được; tính theo ngày giờ Việt Nam', () => {
    for (const d of [0, 1]) {
      const r = run(QL, `select app.trial_start('${H64}')`, { setup: VN_MIDDAY(d) });
      rejected(r, 'VALIDATION', 'PT422', 'D-82.trial_open');
      assert.match(r.err, /Dùng thử mở từ ngày \d\d\/\d\d\/\d{4}\./);
    }
    assert.ok(run(QL, `select app.trial_start('${H64}')`, { setup: VN_MIDDAY(2) }).ok);
    assert.ok(run(QL, `select app.trial_start('${H64}')`, { setup: AGE('30 days') }).ok);
  });
  it('LIC-TRIAL-OPEN-02: my_space báo trial_available false và trial_opens_on trước ngày mở; true từ ngày mở; hộ đã có license thì trial_opens_on null', () => {
    const before = J(run(QL, `select app.my_space()`, { setup: VN_MIDDAY(1) }));
    assert.equal(before.trial_available, false);
    assert.match(before.trial_opens_on, /^\d{4}-\d\d-\d\d$/);
    const open = J(run(QL, `select app.my_space()`, { setup: VN_MIDDAY(2) }));
    assert.equal(open.trial_available, true);
    assert.equal(J(run(QL, `select app.my_space()`)).trial_opens_on, null);
  });
  it('LIC-TRIAL-OPEN-03: setting trial_open_day có hiệu lực không sửa hàm (1 = mở ngay ngày tạo)', () => {
    assert.ok(run(QL, `select app.trial_start('${H64}')`, { setup: VN_MIDDAY(0) + ` update private.settings set value_int = 1 where key = 'trial_open_day';` }).ok);
    assert.equal(admin(`select value_int || ':' || status from private.settings where key = 'trial_open_day'`).rows[0], '3:DA_CHOT');
  });
});

describe('LIC-GATE: quyền theo gói (V1.0 mục 2 và mục 5; D-77, D-79)', { skip }, () => {
  const CARD = { name: 'Vẽ', type: 'nang_khieu', days: ['T7'], start: '09:00', end: '10:00', travel_before_min: 10, travel_after_min: 10 };
  const SAVE = (who, setup = '') => run(who, `select app.profile_save('${NA}', ${q(JSON.stringify({ budget: null, cards: [CARD] }))})`, { setup });
  const states = [['SUBSCRIBED', ''], ['TRIAL', OWNER_TRIAL(HH1)], ['FREE', NO_LIC(HH1)], ['FREE (Owner hết hạn)', OWNER_EXPIRED(HH1) + CHILD_EXPIRED(L_NA)]];
  it('LIC-GATE-01: Owner Free (và Trial, Subscribed) tạo, sửa tay và đồng bộ kế hoạch Bảng 1: lưu hồ sơ, kiểm trước, commit đều được; outbox lich_moi tới máy con', () => {
    for (const [name, setup] of states) {
      assert.equal(J(SAVE(QL, setup)).ok, true, name);
      assert.equal(J(run(QL, `select app.schedule_plan_check('${P_NA}')`, { setup })).ok, true, name);
      const c = commit();
      const r = run(QL, `select ${c.call}; ${adm(`select count(*) from app.notifications where type = 'lich_moi' and child_id = '${NA}'`)}`, { setup: `${setup} ${c.setup}` });
      assert.ok(r.ok, `${name}: ${r.err}`);
      const o = J(r, 0);
      assert.deepEqual([o.ok, o.replay], [true, false], name);
      assert.equal(r.rows[1], '2', `${name}: đồng bộ sang máy con kể cả khi Free (1 dòng seed + 1 dòng mới)`);
    }
  });
  it('LIC-GATE-02: không có giới hạn 1 kế hoạch / 3 lần sửa (bỏ D-72): Owner Free commit nhiều phiên bản liên tiếp', () => {
    const c1 = commit({ key: '30000000-0000-4000-8000-0000000000b1' });
    const c2 = commit({ key: '30000000-0000-4000-8000-0000000000b2', rev: 2 });
    const c3 = commit({ key: '30000000-0000-4000-8000-0000000000b3', rev: 3 });
    const c4 = commit({ key: '30000000-0000-4000-8000-0000000000b4', rev: 4 });
    const setup = NO_LIC(HH1) + c1.setup;
    const r = run(QL, `select ${c1.call}; reset role;
${c2.setup}
set local role authenticated;
 ${as(QL)} select ${c2.call}; reset role;
${c3.setup}
set local role authenticated;
 ${as(QL)} select ${c3.call}; reset role;
${c4.setup}
set local role authenticated;
 ${as(QL)} select ${c4.call}`, { setup });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows.length, 4);
  });
  it('LIC-GATE-03: máy con theo Child License (my_family_state): Subscribed đủ quyền; Free xem lịch, hỏi thăm và "Báo bố mẹ ngay" (D-79) nhưng không đánh dấu Xong, báo cáo, nhắc tự động, AI', () => {
    const st = (setup = '') => J(run(DEV, `select app.my_family_state()`, { setup }));
    const sub = st();
    assert.deepEqual([sub.child_tier, sub.can_view_schedule, sub.can_checkin, sub.can_alert, sub.can_mark_done, sub.can_report, sub.can_reminders, sub.can_ai],
      ['SUBSCRIBED', true, true, true, true, true, true, true]);
    for (const [name, setup] of [['hết hạn', CHILD_EXPIRED(L_NA)], ['thu hồi', `update app.licenses set child_id = null where id = '${L_NA}';`], ['không có license', NO_LIC(HH1)]]) {
      const f = st(setup);
      assert.deepEqual([f.child_tier, f.can_view_schedule, f.can_checkin, f.can_alert, f.can_mark_done, f.can_report, f.can_reminders, f.can_ai],
        ['FREE', true, true, true, false, false, false, false], name);
      assert.equal(f.state, 'HOAT_DONG');
    }
    // "Báo bố mẹ ngay" vẫn gửi được khi con Free (D-79)
    const al = run(DEV, `select app.child_alert_send('DON_SOM')`, { setup: CONBAO + NO_LIC(HH1) });
    assert.ok(al.ok, al.err);
    assert.equal(J(al).ok, true);
  });
  it('LIC-GATE-04: Owner hết hạn nhưng Child License còn hạn: máy con vẫn đủ quyền (SUB-01, PLN-02); Child License hết hạn thì Seat về Free, giữ Membership và liên kết máy', () => {
    const a = J(run(DEV, `select app.my_family_state()`, { setup: OWNER_EXPIRED(HH1) }));
    assert.deepEqual([a.child_tier, a.can_mark_done, a.can_reminders], ['SUBSCRIBED', true, true]);
    const b = run(DEV, `select app.my_family_state(); ${adm(`select state from app.device_bindings where child_id = '${NA}' and state = 'HIEU_LUC'; select count(*) from app.children where id = '${NA}' and hidden_at is null`)}`, { setup: CHILD_EXPIRED(L_NA) });
    assert.equal(J(b).child_tier, 'FREE');
    assert.equal(b.rows[1], 'HIEU_LUC');
    assert.equal(b.rows[2], '1');
  });
  it('LIC-GATE-05: my_family_state chỉ cho máy con đã ghép: người lớn FORBIDDEN, máy chưa ghép NOT_FOUND, anon không có EXECUTE', () => {
    rejected(run(QL, `select app.my_family_state()`), 'FORBIDDEN', 'PT403');
    rejected(run(DEV_NEW, `select app.my_family_state()`), 'NOT_FOUND', 'PT404');
    NO_EXEC(run(ANON, `select app.my_family_state()`));
  });
});

describe('LIC-DEV: giới hạn máy của Child (DEV-01): tối đa 2, áp cho mã 6 số', { skip }, () => {
  const INJECT = `update app.children set has_device = true where id = '${NA}';
    insert into private.pairing_codes(device_user_id, code_hmac, expires_at) values ('${DEV_NEW_SUB}', private.pair_hmac('${CODE}'), now() + interval '10 minutes');
    ${`do $p$ begin perform private.pin_store('${MEM_HOA}', '${PIN}'); end $p$;`}`;
  const SECOND = `select app.pair_confirm('${NA}', '${CODE}'); ${as(DEV_NEW)} select app.pair_accept();`;
  const F4 = '00000000-0000-4000-8000-0000000000f4';
  const TWO = `insert into auth.users(id, is_anonymous) values ('${F4}', true);
    insert into app.device_bindings(child_id, device_user_id, epoch, state, paired_by_member_id, paired_at) values ('${NA}', '${F4}', 2, 'HIEU_LUC', '${MEM_HOA}', now());`;
  it('LIC-DEV-01: Na đã có 1 máy: ghép được máy thứ hai (mã 6 số), hai máy cùng HIEU_LUC và cùng nhận quyền Child License; máy thứ ba bị DEVICE_LIMIT', () => {
    const r = run(QL, SECOND + adm(`select count(*) from app.device_bindings where child_id = '${NA}' and state = 'HIEU_LUC'`) + as(DEV_NEW) + `select app.my_family_state()`, { setup: INJECT });
    assert.ok(r.ok, r.err);
    assert.equal(J(r, 1).ok, true);
    assert.equal(r.rows[2], '2');
    assert.equal(J(r, 3).child_tier, 'SUBSCRIBED');
    rejected(run(QL, `select app.pair_confirm('${NA}', '${CODE}')`, { setup: INJECT + TWO }), 'DEVICE_LIMIT', 'PT409', 'DEV-01');
  });
  it('LIC-DEV-02: pair_accept cũng kiểm giới hạn: yêu cầu chờ đã có, rồi đủ 2 máy, máy chờ bị DEVICE_LIMIT; setting device_max_child chỉnh được không sửa hàm', () => {
    const PENDING = `insert into app.device_bindings(child_id, device_user_id, epoch, state, paired_by_member_id) values ('${NA}', '${DEV_NEW_SUB}', 3, 'CHO_XAC_NHAN_MAY_CON', '${MEM_HOA}');`;
    rejected(run(DEV_NEW, `select app.pair_accept()`, { setup: `update app.children set has_device = true where id = '${NA}'; ${TWO} ${PENDING}` }), 'DEVICE_LIMIT', 'PT409', 'DEV-01');
    assert.equal(J(run(DEV_NEW, `select app.pair_accept()`, { setup: `update app.children set has_device = true where id = '${NA}'; ${PENDING}` })).replay, false);
    rejected(run(QL, `select app.pair_confirm('${NA}', '${CODE}', '${PIN}')`, { setup: INJECT.replace(/do \$p\$.*\$p\$;/, '') + `update private.settings set value_int = 1 where key = 'device_max_child';` }), 'DEVICE_LIMIT', 'PT409');
    assert.equal(admin(`select value_int || ':' || status || ':' || grp from private.settings where key = 'device_max_child'`).rows[0], '2:DA_CHOT:thiet_bi');
  });
  it('LIC-DEV-03: hủy liên kết khi con có 2 máy: QL phải chọn máy (p_binding), bỏ qua thì VALIDATION DEV-02; chọn xong chỉ máy đó bị hủy; máy con hủy chính máy mình', () => {
    const PINSET = `do $p$ begin perform private.pin_store('${MEM_HOA}', '${PIN}'); end $p$;`;
    const BIND_NA = '00000000-0000-4000-8000-000000000401';
    rejected(run(QL, `select app.unlink_device('${NA}', '${PIN}')`, { setup: PINSET + TWO }), 'VALIDATION', 'PT422', 'DEV-02');
    const r = run(QL, `select app.unlink_device('${NA}', '${PIN}', null, '${BIND_NA}');
      ${adm(`select string_agg(device_user_id::text || ':' || state, ',' order by device_user_id) from app.device_bindings where child_id = '${NA}'`)}`, { setup: PINSET + TWO });
    assert.equal(J(r, 0).unlinked, true);
    assert.equal(r.rows[1], `${A.CON.sub}:DA_HUY,${F4}:HIEU_LUC`);
    // máy con (a3) hủy chính máy mình: chỉ liên kết của nó
    const d = run(DEV, `select app.unlink_device('${NA}', '${PIN}', 1); ${adm(`select string_agg(device_user_id::text || ':' || state, ',' order by device_user_id) from app.device_bindings where child_id = '${NA}'`)}`, { setup: PINSET + TWO });
    assert.equal(J(d, 0).unlinked, true);
    assert.equal(d.rows[1], `${A.CON.sub}:DA_HUY,${F4}:HIEU_LUC`);
    // người lớn khác (NL) không hủy được dù con có 2 máy: FORBIDDEN
    rejected(run(NL, `select app.unlink_device('${NA}', '${PIN}')`, { setup: PINSET + TWO }), 'FORBIDDEN', 'PT403');
    // gửi lại lệnh hủy của một máy đã hủy: replay
    const again = run(QL, `select app.unlink_device('${NA}', '${PIN}', null, '${BIND_NA}'); select app.unlink_device('${NA}', '${PIN}', null, '${BIND_NA}')`, { setup: PINSET + TWO });
    assert.equal(J(again, 1).replay, true);
  });
  it('LIC-DEV-04: lịch commit ghi outbox lich_moi cho MỖI máy hiệu lực của con', () => {
    const c = commit();
    const r = run(QL, `select ${c.call}; ${adm(`select count(*) from app.notifications where type = 'lich_moi' and child_id = '${NA}'`)}`, { setup: `${TWO} ${c.setup}` });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows[1], '3', '1 dòng seed + 2 máy hiệu lực');
  });
});

describe('LIC-SPACE: app.my_space (thay my_plan)', { skip }, () => {
  const my = (who, setup = '') => J(run(who, `select app.my_space()`, { setup }));
  it('LIC-SPACE-01: hộ Subscribed: gói, sức chứa, license, từng con (license, hạn, cooldown); Pal còn lượt theo gói (D-81)', () => {
    const p = my(QL, MOVED(L_NA, '2 days'));
    assert.equal(p.tier, 'SUBSCRIBED'); assert.equal(p.expired, false); assert.equal(p.trial_available, false);
    assert.deepEqual(p.capacity, { child_max: 3, guardian_max: 2, child_used: 2, guardian_used: 1 });
    assert.equal(p.device_max_child, 2); assert.equal(p.cooldown_days, 7); assert.equal(p.trial_days, 10);
    assert.deepEqual(p.licenses.map((l) => [l.id, l.kind, l.source, l.child_id]), [[L_OWN1, 'OWNER', 'MANUAL', null], [L_NA, 'CHILD', 'MANUAL', NA]]);
    assert.match(p.licenses[1].cooldown_until, /^\d{4}-\d\d-\d\dT/);
    assert.equal(p.licenses[0].cooldown_until, null);
    const na = p.children.find((c) => c.child_id === NA), bin = p.children.find((c) => c.child_id === BIN);
    assert.deepEqual([na.tier, na.license_id, na.license_source, na.license_active], ['SUBSCRIBED', L_NA, 'MANUAL', true]);
    assert.match(na.cooldown_until, /^\d{4}-\d\d-\d\dT/);
    assert.deepEqual([bin.tier, bin.license_id, bin.cooldown_until, bin.license_active], ['FREE', null, null, false]);
    const used = Number(admin(`select count(*) from app.pal_messages where household_id = '${HH1}' and role = 'user' and counted and created_at >= private.vn_day_start()`).rows[0]);
    assert.equal(p.pal_questions_left, 30 - used);
    assert.deepEqual(Object.keys(p).sort(), ['capacity', 'children', 'cooldown_days', 'device_max_child', 'expired', 'licenses', 'ok', 'owner_expires_at',
      'pal_questions_left', 'tier', 'trial_available', 'trial_days', 'trial_opens_on']);
  });
  it('LIC-SPACE-02: Free chưa từng có license: sức chứa Free, còn dùng thử được; từng có license rồi hết hạn: expired = true, không còn dùng thử; Pal 10 hoặc 20 hoặc 30 lượt/ngày', () => {
    const f = my(QL, NO_LIC(HH1) + `update app.households set created_at = now() - interval '2 days' where id = '${HH1}';`);
    assert.deepEqual([f.tier, f.expired, f.trial_available, f.owner_expires_at], ['FREE', false, true, null]);
    assert.deepEqual(f.capacity, { child_max: 1, guardian_max: 1, child_used: 2, guardian_used: 1 });
    const e = my(QL, OWNER_EXPIRED(HH1));
    assert.deepEqual([e.tier, e.expired, e.trial_available], ['FREE', true, false]);
    assert.equal(e.children.find((c) => c.child_id === NA).tier, 'SUBSCRIBED', 'Child License còn hạn giữ nguyên khi Owner hết hạn');
    const used = Number(admin(`select count(*) from app.pal_messages where household_id = '${HH1}' and role = 'user' and counted and created_at >= private.vn_day_start()`).rows[0]);
    assert.equal(f.pal_questions_left, 10 - used);
    assert.equal(my(QL, OWNER_TRIAL(HH1)).pal_questions_left, 20 - used);
    assert.equal(e.pal_questions_left, 10 - used, 'Owner hết hạn tính hạn mức FREE');
  });
  it('LIC-SPACE-03: ai gọi được: mọi người lớn trong hộ (NL chỉ thấy con có grant); hộ khác thấy hộ mình; máy con FORBIDDEN, người chưa có hộ FORBIDDEN, anon không có EXECUTE', () => {
    const nl = my(NL);
    assert.equal(nl.tier, 'SUBSCRIBED');
    assert.deepEqual(nl.children.map((c) => c.child_id), [NA]);
    assert.deepEqual(my(HK, NO_LIC(HH1)).children.map((c) => c.child_id), [SU]);
    assert.equal(my(HK, NO_LIC(HH1)).tier, 'SUBSCRIBED');
    rejected(run(DEV, `select app.my_space()`), 'FORBIDDEN', 'PT403');
    rejected(run(MAI, `select app.my_space()`), 'FORBIDDEN', 'PT403');
    rejected(run({ role: 'authenticated' }, `select app.my_space()`), 'UNAUTHENTICATED', 'PT401');
    NO_EXEC(run(ANON, `select app.my_space()`));
  });
  it('LIC-SPACE-04: con ẩn không còn trong danh sách; license hết hạn không còn trong licenses; license Pool hiện child_id null', () => {
    const p = my(QL, `update app.children set hidden_at = now(), hidden_reason = 'XOA' where id = '${BIN}'; ${POOL_FIXED()} ${CHILD_EXPIRED(L_NA)}`);
    assert.deepEqual(p.children.map((c) => c.child_id), [NA]);
    assert.deepEqual(p.licenses.map((l) => l.id).sort(), [L_OWN1, POOL_ID].sort());
    assert.equal(p.children[0].license_active, false);
  });
});

describe('LIC-EXP: job hết hạn license và outbox goi_doi', { skip }, () => {
  const goi = (child) => `select count(*) from app.notifications where type = 'goi_doi' and child_id = '${child}'`;
  it('LIC-EXP-01: Owner License TRIAL hết hạn: job ghi MỘT dòng plan.expired; Child License hết hạn: goi_doi cho máy con đúng một lần; chạy lại không ghi thêm; license còn hạn không động', () => {
    const setup = `${OWNER_TRIAL(HH1)} ${OWNER_EXPIRED(HH1)} ${CHILD_EXPIRED(L_NA)}`;
    const r = admin(`${setup} select count(*) as c0 from app.notifications where type = 'goi_doi' and child_id = '${NA}' \\gset
      select private.job_plan_expiry(); select private.job_plan_expiry();
      select string_agg(actor_kind || '|' || subject_ref || '|' || meta::text, ';') from app.audit_log where event_code = 'plan.expired';
      select count(*) - :c0 from app.notifications where type = 'goi_doi' and child_id = '${NA}'; select count(*) from app.licenses where expired_noted_at is not null`);
    assert.ok(r.ok, r.err);
    assert.equal(J(r, 0).expired, 2); assert.equal(J(r, 1).expired, 0);
    assert.equal(r.rows[2], `system|household:${HH1}|{}`);
    assert.equal(r.rows[3], '1');
    assert.equal(r.rows[4], '2');
    assert.equal(admin(`select (private.job_daily()->'plan_expiry'->>'expired')`).rows[0], '0');
  });
  it('LIC-EXP-02: gia hạn license đã hết hạn (license_set_expiry) cho phép ghi nhận hết hạn lần sau; Owner License trả phí hết hạn không ghi plan.expired (chỉ dùng thử)', () => {
    const r = run(SVC, `select private.job_plan_expiry(); select app.license_set_expiry('${L_OWN1}', now() + interval '10 days'); select private.job_plan_expiry();
      select count(*) from app.audit_log where event_code = 'plan.expired'; select expired_noted_at is null from app.licenses where id = '${L_OWN1}'`, { setup: OWNER_EXPIRED(HH1) });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows[3], '0');
    assert.equal(r.rows[4], 't');
  });
});

describe('LIC-NOTIFY: outbox goi_doi khi license đổi Seat hoặc hạn', { skip }, () => {
  const goi = (child) => `(select count(*) from app.notifications where type = 'goi_doi' and child_id = '${child}')`;
  it('LIC-NOTIFY-01: chuyển license Na -> Bin: máy của Na nhận goi_doi; thu hồi cũng báo; con chưa ghép máy thì không có hàng; nội dung tối giản {type,id}', () => {
    const r = run(QL, `select app.license_assign('${L_NA}', '${BIN}'); ${adm(`select ${goi(NA)}, ${goi(BIN)}`)} ${as(QL)} select app.license_release('${L_NA}'); ${adm(`select ${goi(NA)}, ${goi(BIN)}`)}`,
      { setup: `${MOVED(L_NA, '8 days')} update app.children set has_device = true where id = '${BIN}';` });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows[1], '1|0', 'Bin chưa có máy ghép');
    assert.equal(r.rows[3], '1|0', 'thu hồi khi license đã ở Bin: Na không có thêm; Bin chưa có máy');
    const p = admin(`select (select payload_min::text from app.notifications where type = 'goi_doi' and child_id = '${NA}') from (select 1) x`, { setup: `update app.licenses set expires_at = now() + interval '3 days' where id = '${L_NA}';` });
    assert.match(p.rows[0], /^\{"id": "[0-9a-f-]{36}", "type": "goi_doi"\}$/);
  });
  it('LIC-NOTIFY-02: đổi hạn license đã gắn máy ghi goi_doi; không ghi cho liên kết đã hủy', () => {
    const r = admin(`update app.licenses set expires_at = now() + interval '3 days' where id = '${L_NA}'; select ${goi(NA)}`);
    assert.equal(r.rows[0], '1');
    const none = admin(`update app.device_bindings set state = 'DA_HUY', revoked_at = now() where child_id = '${NA}'; update app.licenses set expires_at = now() + interval '3 days' where id = '${L_NA}'; select ${goi(NA)}`);
    assert.equal(none.rows[0], '0');
  });
});

describe('LIC-PURGE: xóa theo hộ và theo con', { skip }, () => {
  it('LIC-PURGE-01: purge_household xóa license của hộ, ghi số dòng vào bằng chứng; hộ khác nguyên vẹn; trial_claims (băm) KHÔNG bị xóa', () => {
    const r = admin(`insert into private.trial_claims (device_hash, email_norm_hash, household_id) values ('${H64}', '${'1'.repeat(64)}', '${HH1}');
      select app.purge_household('${HH1}', 'GIA_LAP_DIEN_TAP') as pr \\gset
      select (:'pr'::jsonb)->'row_counts'->>'app.licenses';
      select count(*) from app.licenses where household_id = '${HH1}'; select count(*) from app.licenses where household_id = '${HH2}'; select count(*) from private.trial_claims where household_id = '${HH1}'`);
    assert.ok(r.ok, r.err);
    assert.deepEqual(r.rows, ['2', '0', '2', '1']);
  });
  it('LIC-PURGE-02: purge_child (con không phải con cuối) không xóa license: license về Pool, giữ hạn và mốc cooldown', () => {
    const r = admin(`select app.purge_child('${NA}', 'GIA_LAP_DIEN_TAP'); select child_id is null, last_moved_at is not null, expires_at > now() + interval '300 days' from app.licenses where id = '${L_NA}'`,
      { setup: MOVED(L_NA, '2 days') });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows[1], 't|t|t');
  });
});

describe('SET: bảng setting chung private.settings (D-81)', { skip }, () => {
  it('SET-01: người dùng đăng nhập, máy con, anon không đọc/ghi được; service_role đọc/ghi được', () => {
    for (const who of [QL, NL, DEV, ANON]) {
      NO_EXEC(run(who, `select count(*) from private.settings`));
      NO_EXEC(run(who, `update private.settings set value_int = 1`));
    }
    assert.ok(run(SVC, `select count(*) from private.settings`).ok);
  });
  it('SET-02: khóa có kiểu số HOẶC chữ, mỗi khóa có nhóm hợp lệ và trạng thái; không còn khóa nhóm lạ; không còn private.params và private.terms_version', () => {
    assert.equal(admin(`select count(*) from private.settings where value_int is null and value_text is null`).rows[0], '0');
    assert.equal(admin(`select count(*) from private.settings where value_int is not null and value_text is not null`).rows[0], '0');
    assert.equal(admin(`select to_regclass('private.params') is null, to_regclass('private.terms_version') is null`).rows[0], 't|t');
    assert.equal(admin(`insert into private.settings(key, value_int, grp, note) values ('khoa_moi', 1, 'khong_co', 'n')`).code, '23514');
    assert.equal(admin(`insert into private.settings(key, value_int, value_text, grp, note) values ('khoa_moi', 1, 'x', 'khac', 'n')`).code, '23514');
    assert.equal(admin(`insert into private.settings(key, grp, note) values ('khoa_moi', 'khac', 'n')`).code, '23514');
    assert.equal(admin(`insert into private.settings(key, value_int, grp, note) values ('Khoa Moi', 1, 'khac', 'n')`).code, '23514');
    assert.equal(admin(`insert into private.settings(key, value_int, grp, note) values ('khoa_moi', 1, 'khac', 'n')`).ok, true);
    assert.deepEqual(admin(`select distinct grp from private.settings order by 1`).rows,
      ['ghep_may', 'goi', 'khac', 'license', 'nguoi_lon', 'pal', 'pin', 'thiet_bi', 'thu_noi_bo', 'vong_doi', 'dieu_khoan'].sort());
  });
  it('SET-03: giá trị mặc định D-78, D-81, V1.0: dùng thử 10 ngày; Pal 10/20/30 lượt và trần token 30k/60k/90k; sức chứa; giới hạn máy', () => {
    const v = (k) => admin(`select coalesce(value_int::text, value_text) || ':' || status from private.settings where key = '${k}'`).rows[0];
    assert.equal(v('trial_days'), '10:DA_CHOT');
    assert.deepEqual(['free', 'trial', 'subscribed'].map((t) => v(`pal_questions_per_day_${t}`)), ['10:DA_CHOT', '20:DA_CHOT', '30:DA_CHOT']);
    assert.deepEqual(['free', 'trial', 'subscribed'].map((t) => v(`pal_tokens_per_day_${t}`)), ['30000:CHUA_CHOT', '60000:CHUA_CHOT', '90000:CHUA_CHOT']);
    assert.deepEqual(['cap_child_free', 'cap_guardian_free', 'cap_child_subscribed', 'cap_guardian_subscribed'].map(v), ['1:DA_CHOT', '1:DA_CHOT', '3:DA_CHOT', '2:DA_CHOT']);
    assert.deepEqual(['device_max_child', 'device_max_guardian', 'device_max_owner'].map(v), ['2:DA_CHOT', '2:DA_CHOT', '3:DA_CHOT']);
    assert.equal(v('lic_cooldown_days'), '7:DA_CHOT');
    assert.equal(admin(`select count(*) from private.settings where key in ('pal_questions_per_day_premium', 'pal_household_tokens_per_day', 'trial_plans_max', 'trial_edits_max', 'trial_device_keys')`).rows[0], '0');
  });
  it('SET-04: app.setting_set: đặt số hoặc chữ, đổi trạng thái và ghi chú, cập nhật updated_at; sai kiểu, khóa lạ, trạng thái lạ, giá trị sai khuôn bị từ chối', () => {
    const r = run(SVC, `select app.setting_set('lic_cooldown_days', 3, null, 'DA_CHOT', 'chốt thử');
      select app.setting_set('terms_version', null, '2026-12-01-ban-chot', 'DA_CHOT');
      select value_int, status, note, updated_at > now() - interval '1 minute' from private.settings where key = 'lic_cooldown_days';
      select value_text, status from private.settings where key = 'terms_version'`);
    assert.ok(r.ok, r.err);
    assert.deepEqual([J(r, 0).old, J(r, 0).new], ['7', '3']);
    assert.equal(r.rows[2], '3|DA_CHOT|chốt thử|t');
    assert.equal(r.rows[3], '2026-12-01-ban-chot|DA_CHOT');
    const bad = (sql, code, st) => rejected(run(SVC, sql), code, st);
    bad(`select app.setting_set('khong_co', 1)`, 'NOT_FOUND', 'PT404');
    bad(`select app.setting_set('lic_cooldown_days', null, 'abc')`, 'VALIDATION', 'PT422');
    bad(`select app.setting_set('lic_cooldown_days')`, 'VALIDATION', 'PT422');
    bad(`select app.setting_set('terms_version', 5)`, 'VALIDATION', 'PT422');
    bad(`select app.setting_set('terms_version', null, 'có dấu cách')`, 'VALIDATION', 'PT422');
    bad(`select app.setting_set('lic_cooldown_days', 1, null, 'GIA_TRI_LA')`, 'VALIDATION', 'PT422');
  });
  it('SET-05: hàm cũ đọc từ bảng mới: đổi cooldown và sức chứa bằng setting có hiệu lực ngay; tham số thiếu -> INTERNAL', () => {
    assert.equal(J(run(QL, `select app.license_assign('${L_NA}', '${BIN}')`, { setup: `${MOVED(L_NA, '2 days')} update private.settings set value_int = 1 where key = 'lic_cooldown_days';` })).action, 'TRANSFER');
    rejected(run(QL, `select app.child_create('${HH1}', 'bé Mít', p_grade => 3); select app.child_create('${HH1}', 'bé Mít 2', p_grade => 3)`, { setup: `update private.settings set value_int = 2 where key = 'cap_child_subscribed';` }), 'PLAN_REQUIRED', 'PT402');
    rejected(run(QL, `select app.license_assign('${L_NA}', '${BIN}')`, { setup: `delete from private.settings where key = 'lic_cooldown_days';` }), 'INTERNAL', 'PT500');
  });
});
