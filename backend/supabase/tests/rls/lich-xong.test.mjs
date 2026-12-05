// Test BE-01, BE-02 (D-88): đọc lịch đã chốt theo ngày/tuần, Xong/Hoàn tác, tiến độ hôm nay. Chạy bởi scripts/db-test.sh; mỗi lệnh trong giao dịch rồi ROLLBACK.
// Mã: SCHED-R (child_schedule), TASK (task_check, child_today_progress). Dữ liệu chỉ là tên giả.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DB_URL, run } from './lib/db.mjs';

const matrix = JSON.parse(readFileSync(new URL('./policy-matrix.json', import.meta.url), 'utf8'));
const A = matrix.actors;
const NA = '00000000-0000-4000-8000-000000000301';
const SU = '00000000-0000-4000-8000-000000000303';
const MEM_MINH = '00000000-0000-4000-8000-000000000202';
const skip = DB_URL ? false : 'đặt RLS_DB_URL (hoặc chạy scripts/db-test.sh) để chạy test CSDL';

const QL = A.QL, NL = A.NL, HK = A.HO_KHAC, ANON = A.ANON;
const DEV_NA = { ...A.CON, claims: { is_anonymous: true } };
const DEV_SU = { ...A.CON_CHUA_GHEP, claims: { is_anonymous: true } };

const blk = (s, e, k, x) => ({ bat_dau: s, ket_thuc: e, khoi: k, viec: [], xac_nhan: x, tai: 'vua', nhom: 'hoc_nha', the_thao: false, man_hinh: false, trang_thai: 'binh_thuong', ghi_chu: '' });
const DAY = [
  blk('07:00', '11:30', 'Học ở trường', 'Không cần'),
  blk('11:30', '12:00', 'Về nhà', 'Tự động'),
  blk('19:00', '19:45', 'Làm bài tập', 'Con bấm Xong'),
  blk('19:45', '20:00', 'Gửi ảnh bài', 'Ảnh'),
  blk('20:00', '20:15', 'Bố mẹ ký sổ', 'Bố mẹ xác nhận'),
];
const OUT = { ngay: Object.fromEntries(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => [d, DAY])), ngoai_le: {}, tong_quan: null, giai_doan: null };
const V2 = '00000000-0000-4000-8000-000000000529';
// schedule_versions chỉ-thêm: thêm phiên bản thử rồi trỏ schedule_state vào đó.
const withOutput = (o) => `insert into app.schedule_versions (id, child_id, profile_id, profile_version, rev, engine_version, params_version, input_hash, output, committed_by_kind, committed_by, commit_reason, idempotency_key)
  values ('${V2}', '${NA}', '00000000-0000-4000-8000-000000000501', 1, 2, 'test-engine', 'test-params', repeat('b', 64), '${JSON.stringify(o).replace(/'/g, "''")}'::jsonb,
          'member', '00000000-0000-4000-8000-000000000201', 'bo_me_luu_lich', '00000000-0000-4000-8000-0000000005f2');
  update app.schedule_state set rev = 2, effective_version_id = '${V2}' where child_id = '${NA}';`;
const SETUP = withOutput(OUT);
const K_HW = '19:00|Làm bài tập', K_IMG = '19:45|Gửi ảnh bài', K_SIGN = '20:00|Bố mẹ ký sổ', K_SCHOOL = '07:00|Học ở trường';

const J = (r, i = -1) => { assert.ok(r.ok, r.err); return JSON.parse(r.rows.at(i)); };
const rejected = (r, code, st, rule = '') => {
  assert.equal(r.ok, false, `lẽ ra bị từ chối (${code})`);
  assert.equal(r.code, st, r.err);
  assert.match(r.err, new RegExp(code));
  if (rule) assert.match(r.err, new RegExp(rule));
};
const NO_EXEC = (r) => { assert.equal(r.ok, false); assert.equal(r.code, '42501'); };
const sched = (c = NA, from = 'null', to = 'null') => `select app.child_schedule('${c}', ${from}, ${to})`;
const check = (key, done = true, c = NA) => `select app.task_check('${c}', '${key}', ${done})`;

describe('SCHED-R: đọc lịch đã chốt (BE-01)', { skip }, () => {
  it('SCHED-R-01: Owner, Guardian có grant MD-LICH và máy con đã ghép đọc được; khối "Không cần"/"Tự động" không tính vào việc', () => {
    for (const who of [QL, NL, DEV_NA]) {
      const s = J(run(who, sched(), { setup: SETUP }));
      assert.equal(s.has_schedule, true);
      assert.equal(s.version_id, V2);
      assert.equal(s.days.length, 1);
      assert.equal(s.days[0].date, s.today);
      assert.equal(s.days[0].items.length, 5);
      assert.equal(s.days[0].total, 3);
      assert.equal(s.days[0].done, 0);
      assert.deepEqual(s.days[0].items.map((i) => i.counts), [false, false, true, true, true]);
      assert.equal(s.days[0].items[2].key, K_HW);
    }
  });
  it('SCHED-R-02: đọc một tuần trả 7 ngày đúng thứ; ngoại lệ theo ngày thay lịch theo thứ', () => {
    const ex = { ...OUT, ngoai_le: { '2026-12-07': { khoi: [blk('08:00', '09:00', 'Nghỉ ốm', 'Không cần')] } } };
    const s = J(run(QL, sched(NA, `'2026-12-07'`, `'2026-12-13'`),
      { setup: withOutput(ex) }));
    assert.deepEqual(s.days.map((d) => d.weekday), ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
    assert.equal(s.days[0].exception, true);
    assert.equal(s.days[0].items[0].title, 'Nghỉ ốm');
    assert.equal(s.days[0].total, 0);
    assert.equal(s.days[1].exception, false);
    assert.equal(s.days[1].total, 3);
  });
  it('SCHED-R-03: khoảng ngày ngược hoặc quá schedule_read_max_days thì VALIDATION', () => {
    rejected(run(QL, sched(NA, `'2026-12-10'`, `'2026-12-09'`)), 'VALIDATION', 'PT422', 'BE-01');
    rejected(run(QL, sched(NA, `'2026-12-01'`, `'2027-02-01'`)), 'VALIDATION', 'PT422', 'BE-01');
  });
  it('SCHED-R-04: hộ khác, máy con chưa ghép, Guardian mất grant: NOT_FOUND; anon không có EXECUTE', () => {
    rejected(run(HK, sched()), 'NOT_FOUND', 'PT404');
    rejected(run(DEV_SU, sched(SU)), 'NOT_FOUND', 'PT404');
    rejected(run(DEV_NA, sched(SU)), 'NOT_FOUND', 'PT404');
    rejected(run(NL, sched(), { setup: `delete from app.grants where member_id = '${MEM_MINH}';` }), 'NOT_FOUND', 'PT404');
    NO_EXEC(run(ANON, sched()));
  });
  it('SCHED-R-05: con chưa có lịch chốt thì has_schedule false, không lỗi', () => {
    const s = J(run(QL, sched(NA), { setup: `update app.schedule_state set effective_version_id = null where child_id = '${NA}';` }));
    assert.equal(s.has_schedule, false);
    assert.deepEqual(s.days, []);
    const p = J(run(QL, `select app.child_today_progress('${NA}')`, { setup: `update app.schedule_state set effective_version_id = null where child_id = '${NA}';` }));
    assert.deepEqual([p.has_schedule, p.done, p.total], [false, 0, 0]);
  });
});

describe('TASK: Xong/Hoàn tác và tiến độ hôm nay (BE-02)', { skip }, () => {
  it('TASK-01: máy con bấm Xong khối "Con bấm Xong" và "Ảnh"; tiến độ x/y cập nhật, Owner và Guardian thấy cùng số', () => {
    const r = run(DEV_NA, `${check(K_HW)}; ${check(K_IMG)};
      reset role; select set_config('request.jwt.claims', '${JSON.stringify({ sub: QL.sub, role: 'authenticated' })}', true) as _s \\gset
      set local role authenticated;
      select app.child_today_progress('${NA}');`, { setup: SETUP });
    const p = J(r);
    assert.deepEqual([p.has_schedule, p.done, p.total], [true, 2, 3]);
    const first = J(r, 0);
    assert.equal(first.progress.done, 1);
  });
  it('TASK-02: Hoàn tác đưa về chưa xong; bấm lặp cùng trạng thái không ghi thêm dòng', () => {
    const r = run(DEV_NA, `${check(K_HW)}; ${check(K_HW)}; ${check(K_HW, false)};
      reset role; select count(*) || ':' || bool_and(not done) filter (where created_at = (select max(created_at) from private.task_checks)) from private.task_checks;`, { setup: SETUP });
    assert.ok(r.ok, r.err);
    assert.equal(r.rows.at(-1), '2:true');
    assert.equal(JSON.parse(r.rows.at(-2)).progress.done, 0);
  });
  it('TASK-03: máy con không đánh dấu khối "Bố mẹ xác nhận"; Owner chỉ đánh dấu khối đó; Guardian không đánh dấu', () => {
    rejected(run(DEV_NA, check(K_SIGN), { setup: SETUP }), 'FORBIDDEN', 'PT403', 'BE-02');
    rejected(run(QL, check(K_HW), { setup: SETUP }), 'FORBIDDEN', 'PT403', 'BE-02');
    rejected(run(NL, check(K_SIGN), { setup: SETUP }), 'FORBIDDEN', 'PT403', 'BE-02');
    const ok = J(run(QL, check(K_SIGN), { setup: SETUP }));
    assert.equal(ok.progress.done, 1);
  });
  it('TASK-04: khối không tính việc, khối không có trong lịch, ngày khác hôm nay: bị từ chối', () => {
    rejected(run(DEV_NA, check(K_SCHOOL), { setup: SETUP }), 'FORBIDDEN', 'PT403');
    rejected(run(DEV_NA, check('09:99|Không có'), { setup: SETUP }), 'NOT_FOUND', 'PT404', 'BE-02');
    rejected(run(DEV_NA, `select app.task_check('${NA}', '${K_HW}', true, '2020-01-01')`, { setup: SETUP }), 'VALIDATION', 'PT422', 'BE-02');
    rejected(run(DEV_NA, `select app.task_check('${NA}', null, true)`, { setup: SETUP }), 'VALIDATION', 'PT422');
  });
  it('TASK-05: lịch đọc lại có dấu Xong và giờ xong; hộ khác không bấm được', () => {
    const r = run(DEV_NA, `${check(K_HW)}; ${sched()};`, { setup: SETUP });
    const s = J(r);
    const it0 = s.days[0].items.find((i) => i.key === K_HW);
    assert.equal(it0.done, true);
    assert.ok(it0.done_at);
    rejected(run(HK, check(K_SIGN), { setup: SETUP }), 'NOT_FOUND', 'PT404');
  });
  it('TASK-07: con gói Free (không có Child License còn hạn) xem lịch được, không bấm Xong (D-79)', () => {
    const free = `${SETUP} update app.licenses set child_id = null where child_id = '${NA}';`;
    assert.equal(J(run(DEV_NA, sched(), { setup: free })).has_schedule, true);
    rejected(run(DEV_NA, check(K_HW), { setup: free }), 'FORBIDDEN', 'PT403', 'D-79');
  });
  it('TASK-06: gia đình đóng băng thì không bấm Xong (FROZEN)', () => {
    rejected(run(DEV_NA, check(K_HW), { setup: `${SETUP} update app.households set frozen_at = now() where id = '00000000-0000-4000-8000-000000000101';` }),
      'FROZEN', 'PT423');
  });
});
