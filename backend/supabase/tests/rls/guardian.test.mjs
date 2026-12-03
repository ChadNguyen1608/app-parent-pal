// Test D-86: Guardian tham gia FamilySpace bằng QR (mã 6 số dự phòng), Owner gỡ, Guardian chỉ theo dõi, không hỏi Pal.
// Chạy bởi scripts/db-test.sh. Mỗi lệnh chạy trong giao dịch rồi ROLLBACK (lib/db.mjs). Dữ liệu chỉ là tên giả.
// Mã: GRD-INV (guardian_invite_create, guardian_invite_cancel), GRD-JOIN (guardian_join), GRD-SEE (quyền xem),
//     GRD-RM (guardian_remove), GRD-PAL (Pal chỉ Owner).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DB_URL, run } from './lib/db.mjs';

const matrix = JSON.parse(readFileSync(new URL('./policy-matrix.json', import.meta.url), 'utf8'));
const A = matrix.actors;
const HH1 = '00000000-0000-4000-8000-000000000101';
const NA = '00000000-0000-4000-8000-000000000301';
const BIN = '00000000-0000-4000-8000-000000000302';
const MEM_HOA = '00000000-0000-4000-8000-000000000201';
const MEM_MINH = '00000000-0000-4000-8000-000000000202';
const MAI_SUB = '00000000-0000-4000-8000-0000000000a6';
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, NL = A.NL, HK = A.HO_KHAC, ANON = A.ANON;
const MAI = { role: 'authenticated', sub: MAI_SUB };
const DEV = { ...A.CON, claims: { is_anonymous: true } };

const TERMS_MAI = `insert into app.terms_acceptances(user_id, terms_version) values ('${MAI_SUB}', private.terms_current_version());`;
const as = (a) => `select set_config('request.jwt.claims', '${JSON.stringify({ sub: a.sub, role: a.role, ...(a.claims || {}) })}', true) as _s \\gset\n`;
const adm = (sql) => `reset role;\n${sql};\nset local role authenticated;\n`;
const J = (r, i = 0) => { assert.ok(r.ok, r.err); return JSON.parse(r.rows[i]); };
const rejected = (r, code, st, rule = '') => {
  assert.equal(r.ok, false, `lẽ ra bị từ chối (${code})`);
  assert.equal(r.code, st, r.err);
  assert.match(r.err, new RegExp(code));
  if (rule) assert.match(r.err, new RegExp(rule));
};
const NO_EXEC = (r) => { assert.equal(r.ok, false); assert.equal(r.code, '42501'); };
const failJson = (o) => { assert.equal(o.ok, false); assert.equal(o.error.code, 'NOT_FOUND'); assert.equal(o.error.rule, 'D-86'); };

// Một lời mời duy nhất (gọi create đúng một lần) cho từng kiểu.
const inviteOnce = (who, kind) => kind === 'QR'
  ? `select (app.guardian_invite_create('QR'))->>'payload' as sec \\gset\n${as(who)}`
  : `select (app.guardian_invite_create('CODE'))->>'code' as sec \\gset\n${as(who)}`;
const join = (name = 'chị Mai', sec = `:'sec'`) => `select app.guardian_join(${sec}, '${name}')`;

describe('GRD-INV: Owner tạo và hủy lời mời Guardian (D-86)', { skip }, () => {
  it('GRD-INV-01: QR 22 ký tự base64url, nội dung ppal:invite:v1:<mã>, hạn 10 phút; chỉ lưu HMAC, vai SUPPORTER', () => {
    const r = run(QL, `select (app.guardian_invite_create('QR')) as o \\gset
      select :'o';
      ${adm(`select count(*), min(state), min(kind), min(role), min(expires_at) between now() + interval '9 minutes' and now() + interval '10 minutes',
               bool_and(code_hmac = private.guardian_invite_hmac('QR', (:'o'::jsonb)->>'token')),
               bool_and(row_to_json(i)::text not like '%' || ((:'o'::jsonb)->>'token') || '%')
             from app.invitations i where household_id = '${HH1}' and state = 'DA_GUI'`)}`);
    const o = J(r, 0);
    assert.match(o.token, /^[A-Za-z0-9_-]{22}$/);
    assert.equal(o.payload, `ppal:invite:v1:${o.token}`);
    assert.deepEqual([o.ok, o.kind, o.ttl_minutes, o.code], [true, 'QR', 10, null]);
    assert.equal(r.rows[1], '1|DA_GUI|QR|SUPPORTER|t|t|t');
  });
  it('GRD-INV-02: mã 6 số dự phòng; tạo mới làm lời mời cũ hết hạn và giải phóng mã (mỗi gia đình một lời mời còn hạn)', () => {
    const r = run(QL, `select app.guardian_invite_create('QR'); select (app.guardian_invite_create('CODE'))::text;
      ${adm(`select string_agg(kind || ':' || state || ':' || (code_hmac like 'x:%')::text, ',' order by created_at, kind)
             from app.invitations where household_id = '${HH1}' and role = 'SUPPORTER'`)}`);
    assert.ok(r.ok, r.err);
    const o = JSON.parse(r.rows[1]);
    assert.match(o.code, /^[0-9]{6}$/);
    assert.equal(o.token, null);
    assert.deepEqual(r.rows[2].split(',').sort(), ['CODE:DA_GUI:false', 'QR:HET_HAN:true']);
  });
  it('GRD-INV-03: chỉ Owner: Guardian FORBIDDEN, máy con FORBIDDEN, anon không có EXECUTE; kiểu lạ VALIDATION', () => {
    rejected(run(NL, `select app.guardian_invite_create('QR')`), 'FORBIDDEN', 'PT403', 'D-86');
    rejected(run(DEV, `select app.guardian_invite_create('QR')`), 'FORBIDDEN', 'PT403', 'D-86');
    NO_EXEC(run(ANON, `select app.guardian_invite_create('QR')`));
    rejected(run(QL, `select app.guardian_invite_create('EMAIL')`), 'VALIDATION', 'PT422', 'D-86');
    rejected(run(MAI, `select app.guardian_invite_create('QR')`), 'NOT_FOUND', 'PT404');
  });
  it('GRD-INV-04: đủ sức chứa Guardian thì không tạo được (FS-01); gia đình tạm dừng FROZEN', () => {
    rejected(run(QL, `select app.guardian_invite_create('QR')`, { setup: `update private.settings set value_int = 1 where key = 'cap_guardian_subscribed';` }),
      'VALIDATION', 'PT422', 'FS-01');
    rejected(run(QL, `select app.guardian_invite_create('QR')`, { setup: `update app.households set frozen_at = now() where id = '${HH1}';` }),
      'FROZEN', 'PT423');
  });
  it('GRD-INV-05: tạo quá guardian_invite_per_hour trong một giờ thì RATE_LIMITED', () => {
    rejected(run(QL, `select app.guardian_invite_create('QR'); select app.guardian_invite_create('QR')`,
      { setup: `update private.settings set value_int = 1 where key = 'guardian_invite_per_hour';` }), 'RATE_LIMITED', 'PT429');
  });
  it('GRD-INV-06: hủy lời mời: DA_HUY, mã được giải phóng; Guardian không hủy được', () => {
    const r = run(QL, `select app.guardian_invite_create('QR'); select (app.guardian_invite_cancel())::text;
      ${adm(`select count(*) from app.invitations where household_id = '${HH1}' and state = 'DA_HUY' and code_hmac like 'x:%' and cancelled_at is not null`)}`);
    assert.equal(J(r, 1).cancelled, 1);
    assert.equal(r.rows[2], '1');
    rejected(run(NL, `select app.guardian_invite_cancel()`), 'FORBIDDEN', 'PT403', 'D-86');
  });
});

describe('GRD-JOIN: người lớn tham gia bằng lời mời (D-86)', { skip }, () => {
  it('GRD-JOIN-01: quét QR: vào ngay vai SUPPORTER, thấy mọi trẻ; grant MD-LICH, MD-CONBAO (không sức khỏe); lời mời DA_CHAP_NHAN', () => {
    const r = run(QL, `${inviteOnce(MAI, 'QR')} select (${join()})::text;
      select count(*) from app.children;
      ${adm(`select m.role || ':' || m.sees_all_children || ':' || m.call_name from app.members m where m.user_id = '${MAI_SUB}' and m.status = 'DA_THAM_GIA'`)}
      ${adm(`select string_agg(c.call_name || '/' || g.purpose_code, ',' order by c.call_name, g.purpose_code) from app.grants g
               join app.members m on m.id = g.member_id join app.children c on c.id = g.child_id
               where m.user_id = '${MAI_SUB}' and g.state = 'ACTIVE'`)}
      ${adm(`select state || ':' || (accepted_member_id is not null) || ':' || (code_hmac like 'x:%') from app.invitations where household_id = '${HH1}' and kind = 'QR'`)}`,
      { setup: TERMS_MAI });
    const o = J(r, 0);
    assert.deepEqual([o.ok, o.role, o.household_id, o.call_name], [true, 'SUPPORTER', HH1, 'chị Mai']);
    assert.equal(r.rows[1], '2', 'Guardian thấy cả bé Na và bé Bin');
    assert.equal(r.rows[2], 'SUPPORTER:true:chị Mai');
    assert.equal(r.rows[3], 'bé Bin/MD-CONBAO,bé Bin/MD-LICH,bé Na/MD-CONBAO,bé Na/MD-LICH');
    assert.equal(r.rows[4], 'DA_CHAP_NHAN:true:true');
  });
  it('GRD-JOIN-02: mã 6 số dự phòng cũng vào được; mã thô của QR (không tiền tố) cũng nhận', () => {
    const c = run(QL, `${inviteOnce(MAI, 'CODE')} select (${join()})::text`, { setup: TERMS_MAI });
    assert.equal(J(c, 0).ok, true);
    const q = run(QL, `select (app.guardian_invite_create('QR'))->>'token' as sec \\gset\n${as(MAI)} select (${join()})::text`, { setup: TERMS_MAI });
    assert.equal(J(q, 0).ok, true);
  });
  it('GRD-JOIN-03: mã sai, đã dùng, hết hạn, đã hủy đều trả CÙNG một lỗi {ok:false} (HTTP 200); quá số lần thì RATE_LIMITED', () => {
    failJson(J(run(MAI, `select (${join('chị Mai', `'123456'`)})::text`, { setup: TERMS_MAI })));
    failJson(J(run(MAI, `select (${join('chị Mai', `'ppal:invite:v1:AAAAAAAAAAAAAAAAAAAAAA'`)})::text`, { setup: TERMS_MAI })));
    failJson(J(run(MAI, `select (${join('chị Mai', `'rác'`)})::text`, { setup: TERMS_MAI })));
    const used = run(QL, `${inviteOnce(MAI, 'QR')} ${join()}; ${adm(`update app.members set status = 'DA_ROI' where user_id = '${MAI_SUB}'`)} select (${join()})::text`, { setup: TERMS_MAI });
    failJson(J(used, 1));
    const expired = run(QL, `${inviteOnce(MAI, 'QR')} ${adm(`update app.invitations set expires_at = now() - interval '1 second' where household_id = '${HH1}' and state = 'DA_GUI'`)} select (${join()})::text`, { setup: TERMS_MAI });
    failJson(J(expired, 0));
    const cancelled = run(QL, `select (app.guardian_invite_create('QR'))->>'payload' as sec \\gset\nselect app.guardian_invite_cancel(); ${as(MAI)} select (${join()})::text`, { setup: TERMS_MAI });
    failJson(J(cancelled, 1));
    const many = Array.from({ length: 5 }, () => `${join('chị Mai', `'000000'`)};`).join('\n');
    rejected(run(MAI, `${many} ${join('chị Mai', `'000000'`)}`, { setup: TERMS_MAI }), 'RATE_LIMITED', 'PT429', 'D-86');
  });
  it('GRD-JOIN-04: chưa đồng ý điều khoản TERMS_REQUIRED; đã thuộc gia đình VALIDATION; máy con FORBIDDEN; tên sai VALIDATION; anon không có EXECUTE', () => {
    rejected(run(QL, `${inviteOnce(MAI, 'QR')} ${join()}`), 'TERMS_REQUIRED', 'PT428', 'D-76');
    rejected(run(QL, `${inviteOnce(NL, 'QR')} ${join('anh Minh')}`, { setup: `insert into app.terms_acceptances(user_id, terms_version) values ('${NL.sub}', private.terms_current_version());` }), 'VALIDATION', 'PT422', 'BR-FAM-001');
    rejected(run(HK, `${join('cô Lan', `'123456'`)}`, { setup: `insert into app.terms_acceptances(user_id, terms_version) values ('${HK.sub}', private.terms_current_version());` }), 'VALIDATION', 'PT422', 'BR-FAM-001');
    rejected(run(DEV, `${join('bé', `'123456'`)}`), 'FORBIDDEN', 'PT403', 'D-86');
    for (const bad of ['', '   ', 'x'.repeat(41)]) rejected(run(MAI, join(bad, `'123456'`), { setup: TERMS_MAI }), 'VALIDATION', 'PT422', 'BR-FAM-001');
    NO_EXEC(run(ANON, join('x', `'123456'`)));
  });
  it('GRD-JOIN-05: gia đình đã đủ Guardian lúc quét thì từ chối FS-01, lời mời vẫn còn hạn', () => {
    const r = run(QL, `${inviteOnce(MAI, 'QR')} ${adm(`update private.settings set value_int = 1 where key = 'cap_guardian_subscribed'`)} ${join()}`, { setup: TERMS_MAI });
    rejected(r, 'VALIDATION', 'PT422', 'FS-01');
  });
  it('GRD-JOIN-07: mã đúng của gia đình đang tạm dừng: FROZEN, không tạo thành viên', () => {
    const r = run(QL, `${inviteOnce(MAI, 'QR')} ${adm(`update app.households set frozen_at = now() where id = '${HH1}'`)} ${join()}`, { setup: TERMS_MAI });
    rejected(r, 'FROZEN', 'PT423');
  });
  it('GRD-JOIN-06: đã rời gia đình cũ thì tham gia được gia đình khác (một người một gia đình ĐANG tham gia)', () => {
    const r = run(HK, `select (app.guardian_invite_create('QR'))->>'payload' as sec \\gset
      ${as(MAI)} select (${join()})::text;
      ${adm(`select count(*) || ':' || count(*) filter (where status = 'DA_THAM_GIA') from app.members where user_id = '${MAI_SUB}'`)}`,
      { setup: `${TERMS_MAI} insert into app.members(household_id,user_id,role,call_name,status) values ('${HH1}','${MAI_SUB}','SUPPORTER','chị Mai','DA_ROI');` });
    assert.equal(J(r, 0).ok, true);
    assert.equal(r.rows[1], '2:1');
  });
});

describe('GRD-SEE: Guardian chỉ theo dõi (D-86)', { skip }, () => {
  const JOINED = (extra = '') => `${inviteOnce(MAI, 'QR')} ${join()}; ${extra}`;
  it('GRD-SEE-01: trẻ thêm sau cũng có grant cho Guardian; người lớn cũ (grant từng con) không tự có thêm', () => {
    const r = run(QL, `${JOINED()}
      ${adm(`insert into app.children (household_id, call_name, grade) values ('${HH1}', 'bé Tí', 1)`)}
      ${adm(`select count(*) filter (where m.user_id = '${MAI_SUB}') || ':' || count(*) filter (where m.id = '${MEM_MINH}')
             from app.grants g join app.members m on m.id = g.member_id join app.children c on c.id = g.child_id where c.call_name = 'bé Tí'`)}`,
      { setup: TERMS_MAI });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows.at(-1), '2:0');
  });
  it('GRD-SEE-02: Guardian không thấy ghi chú sức khỏe; không tạo, sửa hồ sơ con, không tạo QR ghép máy', () => {
    const r = run(QL, `${JOINED()} select count(*) from app.child_health_notes;`, { setup: TERMS_MAI });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows.at(-1), '0');
    rejected(run(QL, `${JOINED()} select app.pair_qr_create('${NA}', '482916')`, { setup: TERMS_MAI }), 'FORBIDDEN', 'PT403');
  });
  it('GRD-PAL-01: Guardian không hỏi Pal (state NOT_OWNER); Owner vẫn OK', () => {
    const r = run(QL, `${JOINED()} select (app.pal_quota())->>'state';`, { setup: TERMS_MAI });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows.at(-1), 'NOT_OWNER');
    assert.equal(run(QL, `select (app.pal_quota())->>'state'`).rows[0], 'OK');
  });
});

describe('GRD-RM: Owner gỡ Guardian (D-86)', { skip }, () => {
  it('GRD-RM-01: gỡ: DA_GO, thu hồi grant, Guardian không còn thấy trẻ; gỡ lại trả replay; người đã bị gỡ tham gia lại bằng lời mời mới được', () => {
    const r = run(QL, `select (app.guardian_remove('${MEM_MINH}'))::text; select (app.guardian_remove('${MEM_MINH}'))::text;
      ${adm(`select status || ':' || (left_at is not null) from app.members where id = '${MEM_MINH}'`)}
      ${adm(`select count(*) from app.grants where member_id = '${MEM_MINH}' and state = 'ACTIVE'`)}
      ${as(NL)} select count(*) from app.children;`);
    assert.deepEqual([J(r, 0).replay, J(r, 1).replay], [false, true]);
    assert.equal(r.rows[2], 'DA_GO:true');
    assert.equal(r.rows[3], '0');
    assert.equal(r.rows[4], '0');
    const again = run(QL, `select app.guardian_remove('${MEM_MINH}'); select (app.guardian_invite_create('QR'))->>'payload' as sec \\gset
      ${as(NL)} select (${join('anh Minh')})::text;`, { setup: `insert into app.terms_acceptances(user_id, terms_version) values ('${NL.sub}', private.terms_current_version());` });
    assert.equal(J(again, 1).ok, true);
  });
  it('GRD-RM-02: chỉ Owner gỡ; không gỡ Owner; thành viên hộ khác NOT_FOUND', () => {
    rejected(run(NL, `select app.guardian_remove('${MEM_HOA}')`), 'FORBIDDEN', 'PT403', 'D-86');
    rejected(run(QL, `select app.guardian_remove('${MEM_HOA}')`), 'VALIDATION', 'PT422', 'D-86');
    rejected(run(HK, `select app.guardian_remove('${MEM_MINH}')`), 'NOT_FOUND', 'PT404');
    NO_EXEC(run(ANON, `select app.guardian_remove('${MEM_MINH}')`));
  });
  it('GRD-RM-03: Guardian tự rời bằng deletion_request NGUOI_LON_ROI như cũ', () => {
    const r = run(NL, `select (app.deletion_request('NGUOI_LON_ROI', null, true))->>'ok'; ${adm(`select status from app.members where id = '${MEM_MINH}'`)}`);
    assert.ok(r.ok, r.err);
    assert.deepEqual(r.rows, ['true', 'DA_ROI']);
  });
});

describe('CLEAN: dọn tài khoản không dùng tới (D-86)', { skip }, () => {
  const U = (n) => `00000000-0000-4000-8000-0000000c00${n}`;
  const SETUP = `insert into auth.users (id, aud, role, email, is_anonymous, email_confirmed_at, created_at) values
    ('${U('01')}', 'authenticated', 'authenticated', 'cu-chua-xac-minh@example.test', false, null, now() - interval '25 hours'),
    ('${U('02')}', 'authenticated', 'authenticated', 'moi-chua-xac-minh@example.test', false, null, now() - interval '23 hours'),
    ('${U('03')}', 'authenticated', 'authenticated', 'da-xac-minh@example.test', false, now() - interval '30 days', now() - interval '30 days'),
    ('${U('04')}', 'authenticated', 'authenticated', null, true, null, now() - interval '8 days'),
    ('${U('05')}', 'authenticated', 'authenticated', null, true, null, now() - interval '6 days');
    insert into private.pairing_codes (device_user_id, code_hmac, expires_at) values ('${U('04')}', 'gia-hmac-don', now() - interval '7 days');
    update auth.users set created_at = now() - interval '60 days' where id in ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000a3');`;
  it('CLEAN-01: xóa người lớn chưa nhập OTP quá 24 giờ và máy con chưa từng ghép quá 7 ngày; giữ người đã xác minh, thành viên, máy đã ghép, bản ghi còn mới', () => {
    const r = run({ role: 'admin' }, `select private.job_auth_cleanup()::text;
      select string_agg(right(id::text, 2), ',' order by id) from auth.users where id::text like '00000000-0000-4000-8000-0000000c00%';
      select count(*) from auth.users where id in ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000a3');
      select count(*) from private.pairing_codes where code_hmac = 'gia-hmac-don';`, { setup: SETUP });
    const o = J(r, 0);
    assert.deepEqual([o.unverified_adults, o.unpaired_devices, o.deleted], [1, 1, true]);
    assert.equal(r.rows[1], '02,03,05');
    assert.equal(r.rows[2], '2');
    assert.equal(r.rows[3], '0');
  });
  it('CLEAN-02: purge_delete_auth_users = 0 thì chỉ đếm, không xóa; job_daily có mục auth_cleanup; người dùng thường không gọi được', () => {
    const r = run({ role: 'admin' }, `update private.settings set value_int = 0 where key = 'purge_delete_auth_users';
      select private.job_auth_cleanup()::text;
      select count(*) from auth.users where id::text like '00000000-0000-4000-8000-0000000c00%';
      select (private.job_daily()) ? 'auth_cleanup';`, { setup: SETUP });
    assert.equal(J(r, 0).deleted, false);
    assert.equal(r.rows[1], '5');
    assert.equal(r.rows[2], 't');
    NO_EXEC(run(QL, `select private.job_auth_cleanup()`));
  });
});
