// Test D-80 (FamilySpace V1.0 ID-01, DEV-01, DEV-02): ghép máy con bằng QR dùng một lần, danh sách máy để gỡ.
// Chạy bởi scripts/db-test.sh. Mỗi lệnh chạy trong giao dịch rồi ROLLBACK (lib/db.mjs). Dữ liệu chỉ là tên giả; PIN là giá trị thử.
// Mã: QR-CREATE (pair_qr_create), QR-REDEEM (pair_qr_redeem), QR-DEV (child_devices).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DB_URL, run } from './lib/db.mjs';

const matrix = JSON.parse(readFileSync(new URL('./policy-matrix.json', import.meta.url), 'utf8'));
const A = matrix.actors;
const HH1 = '00000000-0000-4000-8000-000000000101';
const NA = '00000000-0000-4000-8000-000000000301';
const BIN = '00000000-0000-4000-8000-000000000302';
const SU = '00000000-0000-4000-8000-000000000303';
const MEM_HOA = '00000000-0000-4000-8000-000000000201';
const BIND_NA = '00000000-0000-4000-8000-000000000401';
const DEV_NEW_SUB = '00000000-0000-4000-8000-0000000000a7';
const PIN = '482916';
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, NL = A.NL, HK = A.HO_KHAC, ANON = A.ANON;
const DEV_NA = { ...A.CON, claims: { is_anonymous: true } };
const DEV_NEW = { role: 'authenticated', sub: DEV_NEW_SUB, claims: { is_anonymous: true } };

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
const PIN_SET = `select private.pin_store('${MEM_HOA}', '${PIN}');`;
const create = (child = NA, pin = null) => `select app.pair_qr_create('${child}'${pin ? `, '${pin}'` : ''})`;
// QL tạo QR (lưu mã vào biến psql :tok), rồi đổi sang máy con và quét.
const createThenAs = (who, child = NA) => `select (${create(child)})->>'token' as tok \\gset\n${as(who)}`;
const redeem = (tok = `:'tok'`) => `select app.pair_qr_redeem(${tok})`;
const failJson = (o) => { assert.equal(o.ok, false); assert.equal(o.error.code, 'NOT_FOUND'); assert.equal(o.error.rule, 'ID-01'); assert.deepEqual(Object.keys(o).sort(), ['error', 'ok']); };

describe('QR-CREATE: Owner tạo QR ghép máy dùng một lần (D-80, ID-01)', { skip }, () => {
  it('QR-CREATE-01: trả mã 22 ký tự base64url, nội dung QR ppal:pair:v1:<mã>, hạn 10 phút; chỉ lưu HMAC (không lưu mã thô)', () => {
    const r = run(QL, `select (${create()}) as o \\gset
      select :'o';
      ${adm(`select count(*), min(state), min(expires_at) between now() + interval '9 minutes' and now() + interval '10 minutes',
               bool_and(token_hmac = private.pair_qr_hmac((:'o'::jsonb)->>'token')), bool_and(row_to_json(i)::text not like '%' || ((:'o'::jsonb)->>'token') || '%')
             from private.pair_qr_invites i where child_id = '${NA}'`)}`, { setup: PIN_SET });
    const o = J(r, 0);
    assert.match(o.token, /^[A-Za-z0-9_-]{22}$/);
    assert.equal(o.payload, `ppal:pair:v1:${o.token}`);
    assert.deepEqual([o.ok, o.ttl_minutes, o.pin_set], [true, 10, false]);
    assert.equal(r.rows[1], '1|CON_HAN|t|t|t');
  });
  it('QR-CREATE-02: Parent PIN như pair_confirm: chưa có PIN phải gửi p_pin (lưu ngay); đã có PIN mà gửi p_pin thì VALIDATION; PIN sai khuôn VALIDATION', () => {
    rejected(run(QL, create()), 'VALIDATION', 'PT422', 'FR-01');
    const r = run(QL, `${create(NA, PIN)}; ${adm(`select count(*) from private.parent_pins where member_id = '${MEM_HOA}'`)}`);
    assert.equal(J(r, 0).pin_set, true);
    assert.equal(r.rows[1], '1');
    rejected(run(QL, create(NA, PIN), { setup: PIN_SET }), 'VALIDATION', 'PT422', 'FR-01');
    rejected(run(QL, create(NA, '12ab')), 'VALIDATION', 'PT422');
  });
  it('QR-CREATE-03: chỉ Owner: NL, hộ khác, máy con bị từ chối; anon không có EXECUTE; con chưa có máy riêng VALIDATION; hộ tạm dừng FROZEN', () => {
    assert.equal(run(NL, create(), { setup: PIN_SET }).ok, false);
    rejected(run(HK, create(), { setup: PIN_SET }), 'NOT_FOUND', 'PT404');
    assert.equal(run(DEV_NA, create(), { setup: PIN_SET }).ok, false);
    NO_EXEC(run(ANON, create()));
    rejected(run(QL, create(BIN), { setup: PIN_SET }), 'VALIDATION', 'PT422', 'BR-FAM-037');
    rejected(run(QL, create(), { setup: PIN_SET + `update app.households set state = 'DONG_BANG', frozen_at = now() where id = '${HH1}';` }), 'FROZEN', 'PT423');
    rejected(run(QL, create(SU), { setup: PIN_SET }), 'NOT_FOUND', 'PT404');
  });
  it('QR-CREATE-04: con đã đủ 2 máy -> DEVICE_LIMIT DEV-01 (DEV-02: gỡ máy cũ trước); setting device_max_child có hiệu lực', () => {
    const TWO = `insert into app.device_bindings (child_id, device_user_id, epoch, state, paired_at) values ('${NA}', '${DEV_NEW_SUB}', 7, 'HIEU_LUC', now());`;
    rejected(run(QL, create(), { setup: PIN_SET + TWO }), 'DEVICE_LIMIT', 'PT409', 'DEV-01');
    assert.ok(run(QL, create(), { setup: PIN_SET + TWO + `update private.settings set value_int = 3 where key = 'device_max_child';` }).ok);
  });
  it('QR-CREATE-05: mỗi con một QR còn hạn (QR mới làm QR cũ HET_HAN); quá số QR mỗi giờ -> RATE_LIMITED', () => {
    const r = run(QL, `${create()}; ${create()}; ${adm(`select string_agg(state, ',' order by created_at, state) from private.pair_qr_invites where child_id = '${NA}'`)}`, { setup: PIN_SET });
    assert.ok(r.ok, r.err);
    assert.match(r.rows[2], /^(CON_HAN,HET_HAN|HET_HAN,CON_HAN)$/);
    rejected(run(QL, `${create()}; ${create()}`, { setup: PIN_SET + `update private.settings set value_int = 1 where key = 'pair_qr_create_per_hour';` }), 'RATE_LIMITED', 'PT429', 'ID-01');
  });
});

describe('QR-REDEEM: máy con quét QR (D-80, ID-01)', { skip }, () => {
  it('QR-REDEEM-01: quét đúng -> binding chờ con Đồng ý (epoch mới), QR DA_DUNG; nhận cả nội dung QR đầy đủ; Đồng ý xong con có 2 máy', () => {
    const r = run(QL, `${createThenAs(DEV_NEW)} ${redeem(`'ppal:pair:v1:' || :'tok'`)};
      ${adm(`select state || ':' || (used_by = '${DEV_NEW_SUB}') || ':' || (used_at is not null) from private.pair_qr_invites where child_id = '${NA}'`)} ${as(DEV_NEW)}
      select app.pair_accept();
      ${adm(`select count(*) from app.device_bindings where child_id = '${NA}' and state = 'HIEU_LUC'`)}`, { setup: PIN_SET });
    const o = J(r, 0);
    assert.deepEqual([o.ok, o.state, o.epoch], [true, 'CHO_XAC_NHAN_MAY_CON', 2]);
    assert.equal(r.rows[1], 'DA_DUNG:true:true');
    assert.equal(J(r, 2).ok, true);
    assert.equal(r.rows[3], '2');
  });
  it('QR-REDEEM-02: mã sai khuôn, không có, đã dùng, hết hạn: cùng một lỗi {"ok": false} (không lộ lý do); quét lại QR đã dùng cũng vậy', () => {
    for (const tok of [`null`, `''`, `'abc'`, `'${'A'.repeat(22)}'`, `'ppal:pair:v1:${'B'.repeat(22)}'`]) failJson(J(run(DEV_NEW, redeem(tok))));
    const used = run(QL, `${createThenAs(DEV_NEW)} ${redeem()}; ${redeem()}`, { setup: PIN_SET });
    assert.equal(J(used, 0).ok, true);
    failJson(J(used, 1));
    const exp = run(QL, `${createThenAs(DEV_NEW)} ${adm(`update private.pair_qr_invites set expires_at = now() - interval '1 second'`)} ${as(DEV_NEW)} ${redeem()};
      ${adm(`select state from private.pair_qr_invites where child_id = '${NA}'`)}`, { setup: PIN_SET });
    failJson(J(exp, 0));
    assert.equal(exp.rows[1], 'HET_HAN');
  });
  it('QR-REDEEM-03: quét sai đủ 5 lần trong cửa sổ thì khóa theo máy (RATE_LIMITED), kể cả khi sau đó quét mã đúng', () => {
    const bad = Array.from({ length: 5 }, () => `${redeem(`'${'C'.repeat(22)}'`)};`).join('\n');
    const r = run(QL, `${createThenAs(DEV_NEW)} ${bad} ${redeem()}`, { setup: PIN_SET });
    rejected(r, 'RATE_LIMITED', 'PT429', 'ID-01');
  });
  it('QR-REDEEM-04: người lớn không quét được (FORBIDDEN); máy đã ghép hiệu lực VALIDATION BR-FAM-036; anon không có EXECUTE', () => {
    rejected(run(QL, `${createThenAs(QL)} ${redeem()}`, { setup: PIN_SET }), 'FORBIDDEN', 'PT403', 'ID-01');
    rejected(run(QL, `${createThenAs(DEV_NA)} ${redeem()}`, { setup: PIN_SET }), 'VALIDATION', 'PT422', 'BR-FAM-036');
    NO_EXEC(run(ANON, redeem(`'x'`)));
  });
  it('QR-REDEEM-05: kiểm lại lúc quét: con đã đủ máy DEVICE_LIMIT; con bị xóa NOT_FOUND; hộ tạm dừng FROZEN', () => {
    const between = (sql) => run(QL, `${createThenAs(DEV_NEW)} ${adm(sql)} ${as(DEV_NEW)} ${redeem()}`, { setup: PIN_SET });
    rejected(between(`insert into app.device_bindings (child_id, device_user_id, epoch, state, paired_at) values ('${NA}', '${A.CON_CHUA_GHEP.sub}', 9, 'HIEU_LUC', now())`), 'DEVICE_LIMIT', 'PT409', 'DEV-01');
    rejected(between(`update app.children set hidden_at = now(), hidden_reason = 'XOA' where id = '${NA}'`), 'NOT_FOUND', 'PT404', 'ID-01');
    rejected(between(`update app.households set state = 'DONG_BANG', frozen_at = now() where id = '${HH1}'`), 'FROZEN', 'PT423');
  });
  it('QR-REDEEM-06: máy từng ghép hiệu lực ở hộ khác -> CHO_XAC_MINH (không quyền gì), như pair_confirm (AC-FAM-16)', () => {
    const OLD = `insert into app.device_bindings (child_id, device_user_id, epoch, state, paired_at, revoked_at, revoke_reason) values ('${SU}', '${DEV_NEW_SUB}', 3, 'DA_HUY', now() - interval '2 days', now() - interval '1 day', 'PIN_QL');`;
    const o = J(run(QL, `${createThenAs(DEV_NEW)} ${redeem()}`, { setup: PIN_SET + OLD }));
    assert.equal(o.state, 'CHO_XAC_MINH');
  });
});

describe('QR-DEV: danh sách máy của con để gỡ (D-80, DEV-02)', { skip }, () => {
  it('QR-DEV-01: Owner thấy máy đang ghép (id liên kết, epoch, lúc ghép) và số máy tối đa; NL, hộ khác, máy con bị từ chối; anon không có EXECUTE', () => {
    const o = J(run(QL, `select app.child_devices('${NA}')`));
    assert.equal(o.device_max, 2);
    assert.deepEqual(o.devices.map((d) => [d.binding_id, d.epoch]), [[BIND_NA, 1]]);
    assert.deepEqual(Object.keys(o.devices[0]).sort(), ['app_version', 'binding_id', 'device_model', 'epoch', 'last_active_at', 'os_name', 'os_version', 'paired_at']);
    assert.equal(run(NL, `select app.child_devices('${NA}')`).ok, false);
    rejected(run(HK, `select app.child_devices('${NA}')`), 'NOT_FOUND', 'PT404');
    assert.equal(run(DEV_NA, `select app.child_devices('${NA}')`).ok, false);
    NO_EXEC(run(ANON, `select app.child_devices('${NA}')`));
  });
  it('QR-DEV-02: Owner gỡ đúng máy được chọn bằng unlink_device(..., p_binding) với Parent PIN; máy kia giữ nguyên', () => {
    const TWO = `insert into app.device_bindings (id, child_id, device_user_id, epoch, state, paired_at) values ('00000000-0000-4000-8000-0000000004b1', '${NA}', '${DEV_NEW_SUB}', 7, 'HIEU_LUC', now());`;
    const r = run(QL, `select app.unlink_device('${NA}', '${PIN}', 7, '00000000-0000-4000-8000-0000000004b1'); select app.child_devices('${NA}')`, { setup: PIN_SET + TWO });
    assert.equal(J(r, 0).ok, true);
    assert.deepEqual(J(r, 1).devices.map((d) => d.binding_id), [BIND_NA]);
  });
});
