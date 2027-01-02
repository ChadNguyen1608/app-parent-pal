/** QD-88: chấm điểm theo dải và dùng điểm khi chọn hoạt động (algo.cham-diem-theo-dai.md). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { baiCuaHoatDong, baiNenLam, chamDiem, xepLich } from '../src/index.ts';
import { diemBai, diemLan } from '../src/cham-diem.ts';
import { kho } from '../src/du-lieu.ts';
import type { HoSoCon } from '../src/types.ts';
import { con, nha, yeuCau } from './ho-so.ts';

const SB = 'CMP-0001', PH = 'CMP-0003', CMP = [1, 2, 3, 4, 5, 6, 7, 8].map((x) => `CMP-000${x}`);
const gan = (a: number | null, b: number, lech = 0.06) => assert.ok(a !== null && Math.abs(a - b) <= lech, `${a} khác ${b}`);
const be = (them: Partial<HoSoCon>): HoSoCon => ({ ...con(5), tuoi: 10, ...them });
const chay = (giaTri: number, ngay: string) => ({ bai: 'T01', giaTri, ngay });

test('điểm theo dải: nằm giữa hai mốc thì tính theo phần đường đã đi được', () => {
  const b = kho().baiTest.get('T01')!;
  for (const [m, d] of [[690, 2], [745, 3], [772, 3.5], [800, 4], [830, 4.5], [855, 5], [1000, 5]]) gan(diemBai(b, m, 10), d);
  assert.equal(diemBai(b, 0, 10), 1);
  // Bài càng nhanh càng tốt: chạy con thoi 10 tuổi.
  const t = kho().baiTest.get('T02')!, moc = t.moc_theo_tuoi!.find((x) => x.tu === 10)!.moc;
  moc.forEach((x, i) => gan(diemBai(t, x, 10), i + 2));
  assert.ok(diemBai(t, moc[1] - 0.1, 10)! > 3);
});

test('mọi bài: mốc xếp đúng chiều, điểm không giảm khi kết quả tốt lên', () => {
  for (const b of kho().baiTest.values()) for (const m of b.moc_theo_tuoi ?? []) {
    const d = m.moc.map((x) => diemBai(b, x, m.tu)!);
    d.forEach((x, i) => assert.ok(x >= i + 2 - 1e-9 && (!i || x >= d[i - 1]), `${b.ma} ${m.tu}: ${d}`));
  }
});

test('điểm tối đa của bài: dẫn bóng giỏi chỉ cho sức bền 3; bài gián tiếp kém không kết luận là yếu', () => {
  const c = be({ tuoi: 14, ketQuaTest: [{ bai: 'T16', giaTri: 8, ngay: '2026-09-01' }] }), d = chamDiem(c, '2026-09-14');
  assert.equal(d[PH].diem, 5); assert.equal(d[SB].diem, 3);
  const k = chamDiem({ ...c, ketQuaTest: [{ bai: 'T16', giaTri: 30, ngay: '2026-09-01' }] }, '2026-09-14');
  assert.ok(k[PH].diem < 2); assert.equal(k[SB], undefined);
});

test('sang tuổi mới: đọc lại kết quả gốc theo mốc mới, chuyển dần từng tháng', () => {
  const c = be({ ngaySinh: '2016-09', ketQuaTest: [chay(855, '2026-09-10')] });
  const o = (n: string) => chamDiem(c, n)[SB];
  assert.equal(o('2026-09-14').diem, 5);
  gan(o('2027-03-14').diem, 4.8, 0.01); gan(o('2027-09-14').diem, 4.6, 0.01); gan(o('2028-09-14').diem, 4.3, 0.01);
  assert.equal(o('2027-09-14').diemDo, 5); assert.ok(o('2027-09-14').uocTinh && o('2027-09-14').doLai);
  assert.equal(o('2026-12-14').doLai, false);
});

test('hao hụt: sức bền giảm sau 2 tuần nghỉ, không tự xuống dưới 3; không biết ngày tập thì không trừ', () => {
  const c = be({ ketQuaTest: [chay(827.5, '2026-09-01')] }), sau = (tap: string, n: string) => chamDiem({ ...c, tapGanNhat: { [SB]: tap } }, n)[SB];
  assert.equal(sau('2026-09-01', '2026-09-14').diem, 4.5);
  gan(sau('2026-09-01', '2026-12-01').diem, 3.7, 0.1);
  assert.equal(sau('2026-11-25', '2026-12-01').diem, 4.5);
  assert.equal(chamDiem(c, '2026-12-01')[SB].diem, 4.5);
  const t = chamDiem({ ...c, ketQuaTest: [chay(760, '2026-01-01')], tapGanNhat: { [SB]: '2026-01-01' } }, '2026-12-01')[SB];
  assert.equal(t.diem, 3); assert.ok(t.doLai);
  // Đo thấp thật thì vẫn là thấp.
  assert.ok(chamDiem(be({ ketQuaTest: [chay(700, '2026-09-01')] }), '2026-09-14')[SB].diem < 3);
});

test('hạ điểm chỉ khi hai lần đo liên tiếp đều thấp; kết quả sai mã hoặc ở tương lai thì bỏ qua', () => {
  const o = (...ds: [number, string][]) => chamDiem(be({ ketQuaTest: ds.map(([g, n]) => chay(g, n)) }), '2026-12-01')[SB]?.diem;
  assert.equal(o([855, '2026-08-01'], [700, '2026-10-01']), 5);
  assert.ok(o([855, '2026-07-01'], [700, '2026-09-01'], [705, '2026-11-01'])! < 3);
  assert.equal(o([855, '2027-01-01']), undefined);
  assert.deepEqual(chamDiem(be({ ketQuaTest: [{ bai: 'X', giaTri: 1, ngay: '2026-09-01' }] }), '2026-12-01'), {});
});

test('gợi ý một bài nên làm: phần chưa đo trước', () => {
  const b = baiNenLam(be({ ketQuaTest: [] }), '2026-09-14');
  assert.ok(b && b.component.length);
  const c = be({ ketQuaTest: [chay(800, '2026-09-10')] });
  assert.ok(!baiNenLam(c, '2026-09-14')!.component.includes(SB));
});

const deu = (x: number) => Object.fromEntries(CMP.map((m) => [m, x])), LOP = [1, 3, 5, 7, 9, 11];
const xep = (lop: number, diemThan?: Record<string, number>, them: Partial<HoSoCon> = {}) => {
  const c = { ...con(lop), ...them, ...(diemThan ? { diemThan } : {}) };
  return { kq: xepLich(yeuCau([c], { soTuan: 4, giaDinh: nha({ coSanChoi: true, khuAnToan: true, choTrongNha: 12 }) })), id: c.id };
};
const viec = ({ kq, id }: ReturnType<typeof xep>, loc: (cs: Set<string>, vai?: string) => boolean) =>
  kq.phuongAn[0].tuan.flatMap((t) => t.con[id].flatMap((n) => n.khoi.filter((k) => k.loai === 'hoat_dong' && k.bienThe && loc(kho().compChinh.get(k.bienThe.split(':')[0]) ?? new Set(), k.vaiTro)))).length;
const than = (cs: Set<string>) => CMP.some((m) => cs.has(m));

test('chưa có bài test nào thì lịch y như trước', () => {
  for (const l of LOP) assert.deepEqual(xep(l, undefined, { ketQuaTest: [] }).kq.phuongAn, xep(l).kq.phuongAn);
});

test('đạt tốt hết: app không thêm việc rèn lại, vẫn đủ 3 ngày vận động', () => {
  for (const l of LOP) {
    const x = xep(l, deu(4.2));
    assert.equal(viec(x, (cs, vai) => than(cs) && vai === 'kham_pha'), 0);
    assert.equal(x.kq.trangThai.filter((t) => t.ma === 'thieu_van_dong').length, 0);
    assert.ok(viec(x, than) <= viec(xep(l), than), `lớp ${l}`);
  }
});

test('điểm càng thấp thì càng nhiều buổi: 1,5 có đủ 2 buổi mỗi tuần; 3,5 có ít nhất 1', () => {
  for (const m of ['CMP-0005', 'CMP-0006', 'CMP-0007']) for (const l of [3, 5, 7, 9]) {
    const n = (x: number) => viec(xep(l, { ...deu(4.5), [m]: x }), (cs) => cs.has(m));
    assert.ok(n(1.5) >= 8, `${m} lớp ${l}: ${n(1.5)}`); assert.ok(n(3.5) >= 4, `${m} lớp ${l}: ${n(3.5)}`); assert.ok(n(1.5) >= n(3.5));
  }
});

test('đang duy trì thì 3,8 chưa tập lại, 3,6 mới tập lại; việc con thích vẫn giữ', () => {
  const m = 'CMP-0006', n = (x: number, dangDuyTri?: string[]) => viec(xep(7, { ...deu(4.5), [m]: x }, { dangDuyTri }), (cs) => cs.has(m));
  assert.ok(n(3.8, [m]) < n(3.8)); assert.equal(n(3.6, [m]), n(3.6));
  const x = xep(8, deu(5), { thich: ['HD01-01:mac_dinh'] });
  assert.ok(x.kq.phuongAn[0].tuan[0].con[x.id].some((d) => d.khoi.some((k) => k.bienThe === 'HD01-01:mac_dinh')));
});

const BAI = () => [...kho().baiTest.values()], tim = (ten: string) => BAI().find((b) => b.ten === ten)!, N = '2026-09-01';

test('mọi hoạt động có ít nhất một bài test; mỗi bài đủ trường và dùng được ở mọi tuổi đã khai', () => {
  const co = new Set(BAI().flatMap((b) => b.hoat_dong));
  for (const hd of kho().theoHd.keys()) assert.ok(co.has(hd), hd);
  for (const b of BAI()) {
    const ds = b.cach === 'bai_do' ? b.moc_theo_tuoi! : b.viec ?? b.yeu_cau_tuoi ?? [{ tu: b.tu!, den: b.den! }];
    assert.ok(ds.length, b.ma);
    for (const k of ds) {
      assert.ok(baiCuaHoatDong(b.hoat_dong[0], { tuoi: k.tu }, N).includes(b), `${b.ma} ${k.tu}`);
      const n = b.cach === 'danh_sach' ? (k as any).viec.length : b.cach === 'san_pham' ? b.tieu_chi!.length : 3;
      const lam = (x: number) => diemLan(b, b.cach === 'bai_do' ? { bai: b.ma, ngay: N, giaTri: (k as any).moc[x === 1 ? 3 : 0] } : b.cach === 'thoi_quen' ? { bai: b.ma, ngay: N, giaTri: x * b.can_trong_4_tuan! } : { bai: b.ma, ngay: N, chiTiet: Array(n).fill(b.cach === 'danh_sach' ? x : 1 + 4 * x) }, k.tu);
      if (b.cach === 'mo_ta') { assert.equal(lam(1), null); assert.deepEqual(b.diem_toi_da, {}); continue; }
      assert.equal(lam(1), 5, `${b.ma} ${k.tu}`); assert.ok(lam(0)! <= 2, `${b.ma} ${k.tu}`);
      assert.ok(Object.values(b.diem_toi_da).some((x) => x >= 3), b.ma);
    }
  }
});

test('danh sách an toàn: thiếu một việc bắt buộc thì không quá 2,9; quan sát chưa đủ thì không chấm', () => {
  const b = tim('Tự bảo vệ cơ thể'), lam = (chiTiet: (number | null)[]) => diemLan(b, { bai: b.ma, ngay: N, chiTiet }, 8);
  assert.equal(lam([1, 1, 1, 1, 1]), 5); assert.equal(lam([0.5, 1, 1, 1, 1]), 2.9); assert.equal(lam([null, 1, 1, 1, 1]), 2.9);
  assert.equal(lam([1, 1, null, null, null]), null); assert.equal(lam([0, 0, 0, 0, 0]), 1);
  const q = tim('Hợp tác khi chơi');
  assert.equal(diemLan(q, { bai: q.ma, ngay: N, chiTiet: [3, 4] }, 7), null); assert.equal(diemLan(q, { bai: q.ma, ngay: N, chiTiet: [3, 4, 4] }, 7), 3.5);
});

test('đổi nhóm tuổi thì nhắc làm lại, điểm giữ nguyên; thói quen và an toàn không hao hụt', () => {
  const b = tim('Đi xe đạp an toàn'), c = be({ tuoi: 11, ngaySinh: '2015-10', ketQuaTest: [{ bai: b.ma, chiTiet: [1, 1, 1, 1, 0], ngay: N }], tapGanNhat: { 'CMP-0016': '2026-01-01' } });
  const a = chamDiem(c, '2026-09-20')['CMP-0016'], z = chamDiem(c, '2028-01-05')['CMP-0016'];
  assert.equal(a.diem, 4.2); assert.equal(a.doLai, false); assert.equal(z.diem, 4.2); assert.equal(z.doLai, true);
});

test('điểm ngoài vận động chưa làm đổi lịch', () => {
  const k = tim('Cờ vua theo bậc'), ket = [{ bai: k.ma, chiTiet: [0, 0, 0, 0], ngay: '2026-09-01' }];
  for (const l of [3, 6]) assert.deepEqual(xep(l, undefined, { ketQuaTest: ket }).kq.phuongAn, xep(l).kq.phuongAn);
});
