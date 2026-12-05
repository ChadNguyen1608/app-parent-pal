// Test BE-04, BE-05 (D-88): gỡ con khỏi FamilySpace và thêm lại. Chạy bởi scripts/db-test.sh; mỗi lệnh trong giao dịch rồi ROLLBACK.
// Mã: CHR (child_remove, children_removed, child_restore). Dữ liệu chỉ là tên giả.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DB_URL, run } from './lib/db.mjs';

const matrix = JSON.parse(readFileSync(new URL('./policy-matrix.json', import.meta.url), 'utf8'));
const A = matrix.actors;
const NA = '00000000-0000-4000-8000-000000000301';
const BIN = '00000000-0000-4000-8000-000000000302';
const SU = '00000000-0000-4000-8000-000000000303';
const LIC_NA = '00000000-0000-4000-8000-0000000006a2';
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, NL = A.NL, HK = A.HO_KHAC, ANON = A.ANON;
const DEV_NA = { ...A.CON, claims: { is_anonymous: true } };
const J = (r, i = -1) => { assert.ok(r.ok, r.err); return JSON.parse(r.rows.at(i)); };
const rejected = (r, code, st, rule = '') => {
  assert.equal(r.ok, false, `lẽ ra bị từ chối (${code})`);
  assert.equal(r.code, st, r.err);
  assert.match(r.err, new RegExp(code));
  if (rule) assert.match(r.err, new RegExp(rule));
};
const NO_EXEC = (r) => { assert.equal(r.ok, false); assert.equal(r.code, '42501'); };
const remove = (c = NA) => `select app.child_remove('${c}', true)`;
const PENDING = `insert into private.child_proposals (child_id, kind, scope, date_from, idempotency_key) values ('${NA}', 'XIN_NGHI', 'NGAY', current_date, gen_random_uuid());`;

describe('CHR: gỡ con khỏi gia đình và thêm lại (BE-04, BE-05)', { skip }, () => {
  it('CHR-01: Owner gỡ con: ẩn, Seat trống, máy bị thu hồi, license về Pool giữ nguyên hạn, đề xuất chờ bị hủy; gửi lặp an toàn', () => {
    const r = run(QL, `reset role; select expires_at as exp0 from app.licenses where id = '${LIC_NA}' \\gset
      set local role authenticated; ${remove()}; ${remove()};
      reset role;
      select (select hidden_reason from app.children where id = '${NA}') || ':' ||
             (select count(*) from app.device_bindings where child_id = '${NA}' and state = 'HIEU_LUC') || ':' ||
             (select coalesce(child_id::text, 'pool') || ':' || (expires_at = :'exp0'::timestamptz) from app.licenses where id = '${LIC_NA}') || ':' ||
             (select string_agg(state, ',') from private.child_proposals where child_id = '${NA}') || ':' ||
             (select revoke_reason from app.device_bindings where child_id = '${NA}' limit 1);`, { setup: PENDING });
    assert.ok(r.ok, r.err);
    const first = JSON.parse(r.rows.at(-3));
    assert.deepEqual([first.replay, first.bindings_revoked, first.license_id], [false, 1, LIC_NA]);
    assert.equal(JSON.parse(r.rows.at(-2)).replay, true);
    assert.equal(r.rows.at(-1), 'GO_KHOI_GIA_DINH:0:pool:true:DA_HUY:GO_KHOI_GIA_DINH');
  });
  it('CHR-02: Guardian, máy con, hộ khác không gỡ được; thiếu xác nhận VALIDATION; anon không có EXECUTE', () => {
    assert.equal(run(NL, remove()).ok, false);
    assert.equal(run(DEV_NA, remove()).ok, false);
    assert.equal(run(HK, remove()).ok, false);
    rejected(run(QL, `select app.child_remove('${NA}')`), 'VALIDATION', 'PT422', 'BE-04');
    NO_EXEC(run(ANON, remove()));
  });
  it('CHR-03: con đã gỡ có trong danh sách của Owner kèm sức chứa; Guardian và máy con không xem được danh sách', () => {
    const l = J(run(QL, `${remove()}; select app.children_removed();`));
    assert.deepEqual(l.items.map((x) => [x.child_id, x.call_name, x.has_schedule]), [[NA, 'bé Na', true]]);
    assert.equal(l.capacity.child_used, 1);
    rejected(run(NL, `select app.children_removed()`), 'FORBIDDEN', 'PT403', 'BE-05');
    rejected(run(DEV_NA, `select app.children_removed()`), 'FORBIDDEN', 'PT403');
  });
  it('CHR-04: thêm lại giữ hồ sơ, lịch; con về Free (license vẫn ở Pool), máy phải ghép lại; gửi lặp an toàn; audit child.restored', () => {
    const r = run(QL, `${remove()}; select app.child_restore('${NA}'); select app.child_restore('${NA}');
      reset role; select (select hidden_at is null from app.children where id = '${NA}') || ':' || private.child_tier('${NA}') || ':' ||
        (select count(*) from app.schedule_state where child_id = '${NA}' and effective_version_id is not null) || ':' ||
        (select count(*) from app.audit_log where event_code = 'child.restored');`);
    assert.ok(r.ok, r.err);
    const a = JSON.parse(r.rows.at(-3));
    assert.deepEqual([a.child_id, a.call_name, a.grade, a.replay], [NA, 'bé Na', 5, false]);
    assert.equal(JSON.parse(r.rows.at(-2)).replay, true);
    assert.equal(r.rows.at(-1), 'true:FREE:1:1');
  });
  it('CHR-05: hết Seat thì thêm lại bị PLAN_REQUIRED', () => {
    rejected(run(QL, `${remove()}; reset role; update private.settings set value_int = 1 where key = 'cap_child_subscribed';
      set local role authenticated; select app.child_restore('${NA}');`), 'PLAN_REQUIRED', 'PT402', 'FS-CAP');
  });
  it('CHR-06: con "xóa hồ sơ" (không phải gỡ), con hộ khác, Guardian: không thêm lại được', () => {
    rejected(run(QL, `select app.child_delete('${BIN}', true); select app.child_restore('${BIN}');`), 'NOT_FOUND', 'PT404');
    rejected(run(QL, `select app.child_restore('${SU}')`), 'NOT_FOUND', 'PT404');
    assert.equal(run(QL, `${remove()}; reset role; select set_config('request.jwt.claims', '${JSON.stringify({ sub: NL.sub, role: 'authenticated' })}', true) as _s \\gset
      set local role authenticated; select app.child_restore('${NA}');`).ok, false);
  });
});
