// Test Child App Authentication & Device Management V1.0 (D-83): giới hạn máy theo gói của con (DEC-10), thông tin máy (mục 6).
// Chạy bởi scripts/db-test.sh. Mỗi lệnh chạy trong giao dịch rồi ROLLBACK (lib/db.mjs). Dữ liệu giả.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DB_URL, run } from './lib/db.mjs';

const matrix = JSON.parse(readFileSync(new URL('./policy-matrix.json', import.meta.url), 'utf8'));
const A = matrix.actors;
const NA = '00000000-0000-4000-8000-000000000301';
const BIN = '00000000-0000-4000-8000-000000000302';
const MEM_HOA = '00000000-0000-4000-8000-000000000201';
const BIND_NA = '00000000-0000-4000-8000-000000000401';
const L_NA = '00000000-0000-4000-8000-0000000006a2';
const DEV_NEW_SUB = '00000000-0000-4000-8000-0000000000a7';
const PIN = '482916';
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, ANON = A.ANON;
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
const PIN_SET = `select private.pin_store('${MEM_HOA}', '${PIN}');`;
const NA_FREE = `update app.licenses set child_id = null where id = '${L_NA}';`;          // bé Na về gói Free (license về kho)
const BIN_DEVICE = `update app.children set has_device = true where id = '${BIN}';`;
const SECOND_NA = `insert into app.device_bindings (child_id, device_user_id, epoch, state, paired_at) values ('${NA}', '${DEV_NEW_SUB}', 7, 'HIEU_LUC', now());`;

describe('CA-DEV-MAX: số máy tối đa theo gói của con (DEC-10, D-83): Free 1, có Child License 2', { skip }, () => {
  it('CA-DEV-MAX-01: con có license (bé Na): còn 1 chỗ thì tạo QR được, đủ 2 thì DEVICE_LIMIT; con Free đã có 1 máy thì DEVICE_LIMIT ngay', () => {
    assert.ok(run(QL, `select app.pair_qr_create('${NA}')`, { setup: PIN_SET }).ok);
    rejected(run(QL, `select app.pair_qr_create('${NA}')`, { setup: PIN_SET + SECOND_NA }), 'DEVICE_LIMIT', 'PT409', 'DEV-01');
    rejected(run(QL, `select app.pair_qr_create('${NA}')`, { setup: PIN_SET + NA_FREE }), 'DEVICE_LIMIT', 'PT409', 'DEV-01');
  });
  it('CA-DEV-MAX-02: con Free chưa có máy (bé Bin) ghép được 1 máy; child_devices và my_space báo mức theo con (Na 2, Bin 1)', () => {
    assert.ok(run(QL, `select app.pair_qr_create('${BIN}')`, { setup: PIN_SET + BIN_DEVICE }).ok);
    assert.equal(J(run(QL, `select app.child_devices('${NA}')`)).device_max, 2);
    assert.equal(J(run(QL, `select app.child_devices('${NA}')`, { setup: NA_FREE })).device_max, 1);
    const kids = J(run(QL, `select app.my_space()`)).children;
    assert.deepEqual(kids.filter((k) => [NA, BIN].includes(k.child_id)).map((k) => [k.child_id, k.device_max]), [[NA, 2], [BIN, 1]]);
  });
  it('CA-DEV-MAX-03: hạ gói không thu hồi máy đang ghép (mục 9): con Free còn 2 máy vẫn dùng được, chỉ chặn ghép thêm', () => {
    const r = run(DEV_NA, `select app.my_family_state()`, { setup: NA_FREE + SECOND_NA });
    assert.equal(J(r).child_tier, 'FREE');
    assert.equal(J(run(QL, `select app.child_devices('${NA}')`, { setup: NA_FREE + SECOND_NA })).devices.length, 2);
  });
  it('CA-DEV-MAX-04: kiểm cả lúc con bấm Đồng ý: con Free có 1 máy, yêu cầu ghép đang chờ bị DEVICE_LIMIT khi Đồng ý', () => {
    const PENDING = `insert into app.device_bindings (child_id, device_user_id, epoch, state, paired_by_member_id) values ('${NA}', '${DEV_NEW_SUB}', 5, 'CHO_XAC_NHAN_MAY_CON', '${MEM_HOA}');`;
    rejected(run(DEV_NEW, `select app.pair_accept()`, { setup: NA_FREE + PENDING }), 'DEVICE_LIMIT', 'PT409', 'DEV-01');
    assert.ok(run(DEV_NEW, `select app.pair_accept()`, { setup: PENDING }).ok);
  });
  it('CA-DEV-MAX-05: setting device_max_child_free có hiệu lực không sửa hàm', () => {
    assert.ok(run(QL, `select app.pair_qr_create('${NA}')`, { setup: PIN_SET + NA_FREE + `update private.settings set value_int = 2 where key = 'device_max_child_free';` }).ok);
  });
});

describe('CA-DEV-INFO: máy con báo thông tin máy (mục 6, D-83)', { skip }, () => {
  const report = (m = 'Samsung A15', o = 'Android', v = '14', a = '1.0.0', e = 'null') => `select app.device_report('${m}', '${o}', '${v}', '${a}', ${e})`;
  it('CA-DEV-INFO-01: máy đã ghép báo được; Owner thấy mẫu máy, hệ điều hành, phiên bản, lần dùng gần nhất', () => {
    const r = run(DEV_NA, `${report()}; ${as(QL)} select app.child_devices('${NA}')`);
    assert.equal(J(r, 0).ok, true);
    const d = J(r, 1).devices[0];
    assert.deepEqual([d.binding_id, d.device_model, d.os_name, d.os_version, d.app_version], [BIND_NA, 'Samsung A15', 'Android', '14', '1.0.0']);
    assert.ok(d.last_active_at);
  });
  it('CA-DEV-INFO-02: chuẩn hóa: bỏ ký tự điều khiển, gộp khoảng trắng, cắt độ dài; rỗng giữ giá trị cũ', () => {
    const r = run(DEV_NA, `select app.device_report(E'  Pixel\\n\\t 7  ', 'Android', '${'9'.repeat(40)}', '', null); select app.device_report('', '', '', '', null);
      ${adm(`select device_model || '|' || os_version || '|' || coalesce(app_version, '-') from app.device_bindings where id = '${BIND_NA}'`)}`);
    assert.ok(r.ok, r.err);
    assert.equal(r.rows[2], `Pixel 7|${'9'.repeat(20)}|-`);
  });
  it('CA-DEV-INFO-03: lần dùng gần nhất chỉ ghi lại sau 10 phút (giảm ghi)', () => {
    const r = run(DEV_NA, `${adm(`update app.device_bindings set last_active_at = now() - interval '5 minutes' where id = '${BIND_NA}'`)} ${as(DEV_NA)} ${report()};
      ${adm(`select last_active_at < now() - interval '4 minutes' from app.device_bindings where id = '${BIND_NA}'`)} ${adm(`update app.device_bindings set last_active_at = now() - interval '11 minutes' where id = '${BIND_NA}'`)} ${as(DEV_NA)} ${report()};
      ${adm(`select last_active_at > now() - interval '1 minute' from app.device_bindings where id = '${BIND_NA}'`)}`);
    assert.ok(r.ok, r.err);
    assert.deepEqual([r.rows[1], r.rows[3]], ['t', 't']);
  });
  it('CA-DEV-INFO-04: máy chưa ghép hoặc đã bị gỡ NOT_FOUND; epoch cũ CONFLICT_REV; người lớn FORBIDDEN; anon không có EXECUTE', () => {
    rejected(run(DEV_NEW, report()), 'NOT_FOUND', 'PT404', 'RMV-05');
    rejected(run(DEV_NA, report(undefined, undefined, undefined, undefined, '99')), 'CONFLICT_REV', 'PT409', 'RMV-05');
    rejected(run(QL, report()), 'FORBIDDEN', 'PT403', 'DEV-02');
    const n = run(ANON, report());
    assert.equal(n.ok, false);
    assert.equal(n.code, '42501');
    rejected(run(DEV_NA, report(), { setup: `update app.device_bindings set state = 'DA_HUY', revoked_at = now(), revoke_reason = 'PIN_QL' where id = '${BIND_NA}';` }), 'NOT_FOUND', 'PT404');
  });
});
