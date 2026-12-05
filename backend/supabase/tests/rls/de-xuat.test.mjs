// Test BE-03 (D-88): đề xuất của con. Chạy bởi scripts/db-test.sh; mỗi lệnh trong giao dịch rồi ROLLBACK.
// Mã: PROP (proposal_create, proposal_cancel, proposal_list, proposal_decide, proposal_mark_applied). Dữ liệu chỉ là tên giả.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DB_URL, run } from './lib/db.mjs';

const matrix = JSON.parse(readFileSync(new URL('./policy-matrix.json', import.meta.url), 'utf8'));
const A = matrix.actors;
const HH1 = '00000000-0000-4000-8000-000000000101';
const NA = '00000000-0000-4000-8000-000000000301';
const MEM_HOA = '00000000-0000-4000-8000-000000000201';
const MEM_MINH = '00000000-0000-4000-8000-000000000202';
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, NL = A.NL, HK = A.HO_KHAC, ANON = A.ANON;
const DEV_NA = { ...A.CON, claims: { is_anonymous: true } };
const DEV_SU = { ...A.CON_CHUA_GHEP, claims: { is_anonymous: true } };
const as = (actor) => `reset role; select set_config('request.jwt.claims', '${JSON.stringify({ sub: actor.sub, role: 'authenticated', ...(actor.claims || {}) })}', true) as _s \\gset
  set local role authenticated;`;
const TODAY = `(now() at time zone 'Asia/Ho_Chi_Minh')::date`;
const create = (kind = 'XIN_NGHI', scope = 'NGAY', from = `${TODAY} + 1`, to = 'null', note = 'null', key = 'null') =>
  `select app.proposal_create('${kind}', '${scope}', ${from}, ${to}, null, null, ${note}, ${key})`;
const pid = `(select id from private.child_proposals order by created_at desc limit 1)`;
const newId = `reset role; select id as pid from private.child_proposals order by created_at desc limit 1 \\gset\n`;
const FREE = `update app.licenses set expires_at = now() - interval '1 second', starts_at = now() - interval '2 seconds' where household_id = '${HH1}' and kind = 'OWNER';`;

const J = (r, i = -1) => { assert.ok(r.ok, r.err); return JSON.parse(r.rows.at(i)); };
const rejected = (r, code, st, rule = '') => {
  assert.equal(r.ok, false, `lẽ ra bị từ chối (${code})`);
  assert.equal(r.code, st, r.err);
  assert.match(r.err, new RegExp(code));
  if (rule) assert.match(r.err, new RegExp(rule));
};
const NO_EXEC = (r) => { assert.equal(r.ok, false); assert.equal(r.code, '42501'); };

describe('PROP: đề xuất của con (BE-03)', { skip }, () => {
  it('PROP-01: máy con gửi đề xuất; người duyệt (Owner, Guardian khi có gói) nhận thông báo de_xuat_moi; gửi lặp cùng khóa trả bản cũ', () => {
    const key = `'00000000-0000-4000-8000-0000000007e1'`;
    const r = run(DEV_NA, `${create('XIN_NGHI', 'NGAY', `${TODAY} + 1`, 'null', `'Con bị sốt'`, key)}; ${create('XIN_NGHI', 'NGAY', `${TODAY} + 1`, 'null', `'Con bị sốt'`, key)};
      reset role; select string_agg(recipient_id::text, ',' order by recipient_id) from app.notifications where type = 'de_xuat_moi';`);
    assert.ok(r.ok, r.err);
    const p = JSON.parse(r.rows[0]);
    assert.equal(p.proposal.state, 'CHO_DUYET');
    assert.equal(p.proposal.note, 'Con bị sốt');
    assert.equal(JSON.parse(r.rows[1]).replay, true);
    assert.equal(r.rows.at(-1), [MEM_HOA, MEM_MINH].sort().join(','));
  });
  it('PROP-02: người lớn không gửi; con gói Free bị D-79; máy chưa ghép NOT_FOUND; anon không có EXECUTE', () => {
    rejected(run(QL, create()), 'FORBIDDEN', 'PT403', 'BE-03');
    rejected(run(DEV_NA, create(), { setup: `update app.licenses set child_id = null where child_id = '${NA}';` }), 'FORBIDDEN', 'PT403', 'D-79');
    rejected(run(DEV_SU, create()), 'NOT_FOUND', 'PT404');
    NO_EXEC(run(ANON, create()));
  });
  it('PROP-03: kiểm dữ liệu: loại lạ, ngày quá khứ, THANG có ngày kết thúc, NGAY quá dài, KHAC thiếu ghi chú, ghi chú quá dài', () => {
    rejected(run(DEV_NA, create('NGHI_HE')), 'VALIDATION', 'PT422', 'BE-03');
    rejected(run(DEV_NA, create('XIN_NGHI', 'NGAY', `${TODAY} - 1`)), 'VALIDATION', 'PT422');
    rejected(run(DEV_NA, create('BOT_LICH', 'THANG', TODAY, `${TODAY} + 3`)), 'VALIDATION', 'PT422');
    rejected(run(DEV_NA, create('XIN_NGHI', 'NGAY', TODAY, `${TODAY} + 30`)), 'VALIDATION', 'PT422');
    rejected(run(DEV_NA, create('KHAC', 'NGAY', TODAY, 'null', `'  '`)), 'VALIDATION', 'PT422');
    rejected(run(DEV_NA, create('DOI_MON', 'THANG', TODAY, 'null', `'${'x'.repeat(301)}'`)), 'VALIDATION', 'PT422');
    assert.equal(J(run(DEV_NA, create('BOT_LICH', 'THANG', TODAY))).proposal.scope, 'THANG');
  });
  it('PROP-04: quá số đề xuất đang chờ thì RATE_LIMITED', () => {
    const r = run(DEV_NA, `${create()}; ${create()}; ${create()};`, { setup: `update private.settings set value_int = 2 where key = 'proposal_pending_max';` });
    rejected(r, 'RATE_LIMITED', 'PT429', 'BE-03');
  });
  it('PROP-05: Owner từ chối kèm lời nhắn; máy con nhận de_xuat_ket_qua; con đọc được lời nhắn; xử lý lần hai VALIDATION; audit không ghi nội dung', () => {
    const r = run(DEV_NA, `${create()}; ${newId} ${as(QL)}
      select app.proposal_decide(:'pid'::uuid, false, 'Mai bố mẹ nói chuyện nhé');
      ${as(DEV_NA)} select app.proposal_list();
      reset role; select count(*) from app.notifications where type = 'de_xuat_ket_qua' and recipient_kind = 'device';
      select meta::text from app.audit_log where event_code = 'proposal.decided';`);
    assert.ok(r.ok, r.err);
    const list = JSON.parse(r.rows.at(-3));
    assert.equal(list.items[0].state, 'TU_CHOI');
    assert.equal(list.items[0].comment, 'Mai bố mẹ nói chuyện nhé');
    assert.equal(list.items[0].decided_by_role, 'PRIMARY');
    assert.equal(list.items[0].can_decide, false);
    assert.equal(r.rows.at(-2), '1');
    assert.equal(r.rows.at(-1), '{"result": "TU_CHOI"}');
    rejected(run(DEV_NA, `${create()}; ${newId} ${as(QL)} select app.proposal_decide(:'pid'::uuid, false); select app.proposal_decide(:'pid'::uuid, true);`),
      'VALIDATION', 'PT422', 'BE-03');
  });
  it('PROP-06: Guardian duyệt khi gia đình có gói; Owner nhận thông báo để cập nhật lịch; gói FREE thì Guardian FORBIDDEN, can_decide false', () => {
    const r = run(DEV_NA, `${create()}; ${newId} ${as(NL)}
      select app.proposal_decide(:'pid'::uuid, true);
      reset role; select count(*) from app.notifications where type = 'de_xuat_ket_qua' and recipient_kind = 'member' and recipient_id = '${MEM_HOA}';`);
    assert.ok(r.ok, r.err);
    const d = JSON.parse(r.rows.at(-2));
    assert.deepEqual([d.proposal.state, d.next], ['DA_DUYET', 'LAP_LICH']);
    assert.equal(r.rows.at(-1), '1');
    const f = run(DEV_NA, `${create()}; ${newId} ${as(NL)} select app.proposal_list('${NA}');`, { setup: FREE });
    assert.equal(J(f).items[0].can_decide, false);
    rejected(run(DEV_NA, `${create()}; ${newId} ${as(NL)} select app.proposal_decide(:'pid'::uuid, true);`, { setup: FREE }), 'FORBIDDEN', 'PT403', 'BE-03');
    assert.equal(J(run(DEV_NA, `${create()}; ${newId} ${as(QL)} select app.proposal_list('${NA}');`, { setup: FREE })).items[0].can_decide, true);
  });
  it('PROP-07: hộ khác và Guardian không có quyền xem lịch: NOT_FOUND khi đọc hoặc duyệt', () => {
    rejected(run(DEV_NA, `${create()}; ${newId} ${as(HK)} select app.proposal_decide(:'pid'::uuid, true);`), 'NOT_FOUND', 'PT404');
    rejected(run(HK, `select app.proposal_list('${NA}')`), 'NOT_FOUND', 'PT404');
    assert.equal(J(run(HK, `select app.proposal_list()`)).items.length, 0);
    rejected(run(DEV_NA, `${create()}; ${newId} ${as(NL)} select app.proposal_decide(:'pid'::uuid, true);`,
      { setup: `delete from app.grants where member_id = '${MEM_MINH}';` }), 'NOT_FOUND', 'PT404');
  });
  it('PROP-08: con hủy đề xuất đang chờ; không hủy đề xuất đã trả lời; máy khác không hủy được', () => {
    const r = run(DEV_NA, `${create()}; ${newId} ${as(DEV_NA)} select app.proposal_cancel(:'pid'::uuid); select app.proposal_cancel(:'pid'::uuid);`);
    assert.ok(r.ok, r.err);
    assert.deepEqual([JSON.parse(r.rows.at(-2)).state, JSON.parse(r.rows.at(-1)).replay], ['DA_HUY', true]);
    rejected(run(DEV_NA, `${create()}; ${newId} ${as(QL)} select app.proposal_decide(:'pid'::uuid, true); ${as(DEV_NA)} select app.proposal_cancel(:'pid'::uuid);`),
      'VALIDATION', 'PT422');
    rejected(run(DEV_NA, `${create()}; ${newId} ${as(QL)} select app.proposal_cancel(:'pid'::uuid);`), 'NOT_FOUND', 'PT404');
  });
  it('PROP-09: Owner gắn lịch mới (lưu sau khi duyệt) -> DA_AP_DUNG; lịch cũ hơn quyết định hoặc chưa duyệt: VALIDATION; Guardian không gắn', () => {
    const V = '00000000-0000-4000-8000-00000000052a';
    const ins = `reset role; insert into app.schedule_versions (id, child_id, profile_id, profile_version, rev, engine_version, params_version, input_hash, output, committed_by_kind, committed_by, commit_reason, idempotency_key, committed_at)
      values ('${V}', '${NA}', '00000000-0000-4000-8000-000000000501', 1, 2, 'e', 'p', repeat('c', 64), '{"ngay":{}}', 'member', '${MEM_HOA}', 'bo_me_luu_lich', gen_random_uuid(), clock_timestamp());\n`;
    const r = run(DEV_NA, `${create()}; ${newId} ${as(QL)} select app.proposal_decide(:'pid'::uuid, true);
      ${ins} ${as(QL)} select app.proposal_mark_applied(:'pid'::uuid, '${V}'); select app.proposal_mark_applied(:'pid'::uuid, '${V}');`);
    assert.ok(r.ok, r.err);
    const a = JSON.parse(r.rows.at(-2));
    assert.deepEqual([a.proposal.state, a.proposal.applied_version_id], ['DA_AP_DUNG', V]);
    assert.equal(JSON.parse(r.rows.at(-1)).replay, true);
    rejected(run(DEV_NA, `${create()}; ${newId} ${as(QL)} select app.proposal_mark_applied(:'pid'::uuid, '00000000-0000-4000-8000-000000000521');`), 'VALIDATION', 'PT422', 'BE-03');
    rejected(run(DEV_NA, `${create()}; ${newId} ${as(QL)} select app.proposal_decide(:'pid'::uuid, true); select app.proposal_mark_applied(:'pid'::uuid, '00000000-0000-4000-8000-000000000521');`),
      'VALIDATION', 'PT422', 'BE-03');
    const g = run(DEV_NA, `${create()}; ${newId} ${as(QL)} select app.proposal_decide(:'pid'::uuid, true); ${ins} ${as(NL)} select app.proposal_mark_applied(:'pid'::uuid, '${V}');`);
    assert.equal(g.ok, false);
  });
  it('PROP-10: my_family_state có can_propose theo Child License (D-79)', () => {
    assert.equal(J(run(DEV_NA, `select app.my_family_state()`)).can_propose, true);
    assert.equal(J(run(DEV_NA, `select app.my_family_state()`, { setup: `update app.licenses set child_id = null where child_id = '${NA}';` })).can_propose, false);
  });
});
