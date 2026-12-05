// Test BE-06 (D-88): chuyển Owner cho Guardian. Chạy bởi scripts/db-test.sh; mỗi lệnh trong giao dịch rồi ROLLBACK.
// Mã: OWN (owner_transfer_request, owner_transfer_cancel, owner_transfer_pending, owner_transfer_respond). Dữ liệu chỉ là tên giả.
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
const MEM_LAN = '00000000-0000-4000-8000-000000000203';
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, NL = A.NL, HK = A.HO_KHAC, ANON = A.ANON;
const DEV_NA = { ...A.CON, claims: { is_anonymous: true } };
const as = (actor) => `reset role; select set_config('request.jwt.claims', '${JSON.stringify({ sub: actor.sub, role: 'authenticated' })}', true) as _s \\gset
  set local role authenticated;`;
const req = (m = MEM_MINH) => `select app.owner_transfer_request('${m}')`;
const tid = `reset role; select id as tid from private.owner_transfers order by created_at desc limit 1 \\gset\n`;
const J = (r, i = -1) => { assert.ok(r.ok, r.err); return JSON.parse(r.rows.at(i)); };
const rejected = (r, code, st, rule = '') => {
  assert.equal(r.ok, false, `lẽ ra bị từ chối (${code})`);
  assert.equal(r.code, st, r.err);
  assert.match(r.err, new RegExp(code));
  if (rule) assert.match(r.err, new RegExp(rule));
};
const NO_EXEC = (r) => { assert.equal(r.ok, false); assert.equal(r.code, '42501'); };

describe('OWN: chuyển Owner (BE-06)', { skip }, () => {
  it('OWN-01: Owner gửi yêu cầu cho Guardian; Guardian thấy IN, Owner thấy OUT; Guardian nhận thông báo; gửi lặp trả bản cũ', () => {
    const r = run(QL, `${req()}; ${req()}; select app.owner_transfer_pending(); ${as(NL)} select app.owner_transfer_pending();
      reset role; select count(*) from app.notifications where type = 'owner_chuyen' and recipient_id = '${MEM_MINH}';`);
    assert.ok(r.ok, r.err);
    const a = JSON.parse(r.rows[0]);
    assert.deepEqual([a.replay, a.transfer.state, a.transfer.to_call_name, a.transfer.from_call_name], [false, 'CHO', 'anh Minh', 'chị Hoa']);
    assert.equal(JSON.parse(r.rows[1]).replay, true);
    assert.equal(JSON.parse(r.rows.at(-3)).direction, 'OUT');
    assert.equal(JSON.parse(r.rows.at(-2)).direction, 'IN');
    assert.equal(r.rows.at(-1), '1');
  });
  it('OWN-02: Guardian đồng ý: đổi vai; Owner cũ thành Guardian thấy mọi con; license không đổi; lời mời Guardian bị hủy; audit', () => {
    const r = run(QL, `reset role; select string_agg(id::text || coalesce(child_id::text, '-') || expires_at::text, ',' order by id) as lic0 from app.licenses where household_id = '${HH1}' \\gset
      ${as(QL)} select app.guardian_invite_create('CODE'); ${req()}; ${tid} ${as(NL)} select app.owner_transfer_respond(:'tid'::uuid, true);
      reset role;
      select (select role from app.members where id = '${MEM_HOA}') || ':' || (select role from app.members where id = '${MEM_MINH}') || ':' ||
        (select sees_all_children from app.members where id = '${MEM_HOA}') || ':' ||
        (select count(distinct child_id) from app.grants where member_id = '${MEM_HOA}' and state = 'ACTIVE' and purpose_code = 'MD-LICH') || ':' ||
        (select string_agg(id::text || coalesce(child_id::text, '-') || expires_at::text, ',' order by id) = :'lic0' from app.licenses where household_id = '${HH1}') || ':' ||
        (select count(*) from app.invitations where household_id = '${HH1}' and state = 'DA_GUI') || ':' ||
        (select count(*) from app.audit_log where event_code = 'owner.transferred');`);
    assert.ok(r.ok, r.err);
    assert.equal(JSON.parse(r.rows.at(-2)).role, 'PRIMARY');
    assert.equal(r.rows.at(-1), 'SUPPORTER:PRIMARY:true:2:true:0:1');
  });
  it('OWN-03: sau khi đổi, Owner mới làm được việc của Owner, Owner cũ thì không', () => {
    const r = run(QL, `${req()}; ${tid} ${as(NL)} select app.owner_transfer_respond(:'tid'::uuid, true);
      select (app.child_update('${NA}', '{"grade": 4}'))->>'grade';`);
    assert.ok(r.ok, r.err);
    assert.equal(r.rows.at(-1), '4');
    rejected(run(QL, `${req()}; ${tid} ${as(NL)} select app.owner_transfer_respond(:'tid'::uuid, true); ${as(QL)} select app.child_update('${NA}', '{"grade": 4}');`),
      'FORBIDDEN', 'PT403');
  });
  it('OWN-04: chỉ chuyển cho Guardian đang tham gia cùng gia đình; Guardian không gửi yêu cầu; máy con FORBIDDEN; anon không có EXECUTE', () => {
    rejected(run(QL, req(MEM_LAN)), 'NOT_FOUND', 'PT404');
    rejected(run(QL, req(MEM_HOA)), 'VALIDATION', 'PT422', 'BE-06');
    rejected(run(QL, req(), { setup: `update app.members set status = 'DA_GO', left_at = now() where id = '${MEM_MINH}';` }), 'VALIDATION', 'PT422', 'BE-06');
    rejected(run(NL, req(MEM_HOA)), 'FORBIDDEN', 'PT403', 'BE-06');
    rejected(run(DEV_NA, req()), 'FORBIDDEN', 'PT403', 'BE-06');
    NO_EXEC(run(ANON, req()));
  });
  it('OWN-05: từ chối không đổi gì; Owner hủy; hết hạn; người khác trả lời: không đổi vai', () => {
    const no = run(QL, `${req()}; ${tid} ${as(NL)} select app.owner_transfer_respond(:'tid'::uuid, false);
      reset role; select role from app.members where id = '${MEM_HOA}';`);
    assert.ok(no.ok, no.err);
    assert.equal(JSON.parse(no.rows.at(-2)).transfer.state, 'TU_CHOI');
    assert.equal(no.rows.at(-1), 'PRIMARY');
    rejected(run(QL, `${req()}; select app.owner_transfer_cancel(); ${tid} ${as(NL)} select app.owner_transfer_respond(:'tid'::uuid, true);`), 'VALIDATION', 'PT422', 'BE-06');
    rejected(run(QL, `${req()}; ${tid} update private.owner_transfers set expires_at = now() - interval '1 second';
      ${as(NL)} select app.owner_transfer_respond(:'tid'::uuid, true);`), 'VALIDATION', 'PT422', 'BE-06');
    rejected(run(QL, `${req()}; ${tid} ${as(QL)} select app.owner_transfer_respond(:'tid'::uuid, true);`), 'NOT_FOUND', 'PT404');
    rejected(run(QL, `${req()}; ${tid} ${as(HK)} select app.owner_transfer_respond(:'tid'::uuid, true);`), 'NOT_FOUND', 'PT404');
  });
  it('OWN-06: Guardian bị gỡ thì yêu cầu bị hủy; gia đình tạm dừng thì không gửi, không nhận (FROZEN)', () => {
    const r = run(QL, `${req()}; select app.guardian_remove('${MEM_MINH}'); reset role; select state from private.owner_transfers;`);
    assert.equal(r.rows.at(-1), 'HUY');
    rejected(run(QL, req(), { setup: `update app.households set frozen_at = now() where id = '${HH1}';` }), 'FROZEN', 'PT423');
    rejected(run(QL, `${req()}; ${tid} update app.households set frozen_at = now() where id = '${HH1}';
      ${as(NL)} select app.owner_transfer_respond(:'tid'::uuid, true);`), 'FROZEN', 'PT423');
  });
  it('OWN-07: Owner cũ (giờ là Guardian) không hỏi Pal; Owner mới thì có', () => {
    const r = run(QL, `${req()}; ${tid} ${as(NL)} select app.owner_transfer_respond(:'tid'::uuid, true);
      select (app.pal_quota())->>'state'; ${as(QL)} select (app.pal_quota())->>'state';`);
    assert.ok(r.ok, r.err);
    assert.notEqual(r.rows.at(-2), 'NOT_OWNER');
    assert.equal(r.rows.at(-1), 'NOT_OWNER');
  });
});
