import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xepLich, type FamilyBar, type KetQua, type NgayKetQua } from '../src/index.ts';
import { barMacDinh, mucBar, phanBar, phutBar } from '../src/family-bar.ts';
import { kho } from '../src/du-lieu.ts';
import { phuHop } from '../src/loc-cung.ts';
import { con, h, lop, nha, yeuCau } from './ho-so.ts';

const ngay = (kq: KetQua, id: string, w = 0): NgayKetQua[] => kq.phuongAn.find((p) => p.ten === 'can_bang')!.tuan[w].con[id];
const heCa = (tuan: number) => nha({ tuanDacBiet: Array.from({ length: tuan }, (_, i) => ({ tuan: i, loai: 'he' as const })) });
const choi = (n: NgayKetQua) => n.khoi.filter((k) => k.loai === 'choi_tu_do').reduce((s, k) => s + k.den - k.tu, 0);

test('Family Bar: tỷ lệ mặc định từng loại ngày cộng đủ 100, mầm non chưa có', () => {
  assert.equal(barMacDinh(0), null);
  for (const l of [1, 3, 4, 12]) for (const t of Object.values(barMacDinh(l)!)) assert.equal(t.hocTap + t.renLuyen + t.giaiTri, 100);
  assert.deepEqual(barMacDinh(3)!.ngayHoc, { hocTap: 75, renLuyen: 5, giaiTri: 20 });
  assert.deepEqual(barMacDinh(4)!.ngayHoc, { hocTap: 80, renLuyen: 5, giaiTri: 15 });
});

test('Family Bar: ăn trưa ở trường là học tập, học thêm và chơi cả nhà là rèn luyện, ăn ở nhà là sinh hoạt', () => {
  const k = (loai: string, diaDiem = 'nha', ten = '') => phanBar({ loai, diaDiem, ten } as Parameters<typeof phanBar>[0]);
  assert.deepEqual([k('truong', 'truong'), k('an', 'truong'), k('an'), k('lop_ngoai'), k('choi_cung', 'nha', 'Cả nhà: Đá bóng'), k('choi_cung', 'nha', 'Chơi cùng bố mẹ, con chọn trò'), k('choi_tu_do'), k('nghi'), k('ngu')],
    ['hoc_tap', 'hoc_tap', 'sinh_hoat', 'ren_luyen', 'ren_luyen', 'giai_tri', 'giai_tri', 'giai_tri', 'ngu']);
});

test('Cuối tuần: học khoảng 2–3 giờ, còn ít nhất 2 giờ tự chơi', () => {
  for (const l of [1, 3, 5, 8, 11]) {
    for (const n of ngay(xepLich(yeuCau([con(l)])), `c${l}`).slice(5)) {
      const p = phutBar(n.khoi);
      assert.ok(p.hoc_tap >= 100 && p.hoc_tap <= 190, `lớp ${l} học ${p.hoc_tap}`);
      assert.ok(choi(n) >= 120, `lớp ${l} chơi ${choi(n)}`);
    }
  }
});

test('Hè: học khoảng 4 giờ mỗi ngày thường, chia phiên, không có việc nào dài quá một phiên', () => {
  for (const l of [2, 5, 8]) {
    const ds = ngay(xepLich(yeuCau([con(l)], { giaDinh: heCa(4) })), `c${l}`);
    for (const n of ds.slice(0, 5)) {
      const p = phutBar(n.khoi), hoc = n.khoi.filter((k) => k.loai === 'bai_tap');
      assert.ok(p.hoc_tap >= 200 && p.hoc_tap <= 280, `lớp ${l} T${n.ngay + 2} học ${p.hoc_tap}`);
      assert.ok(hoc.every((k) => k.den - k.tu <= (l <= 3 ? 30 : l <= 5 ? 40 : 45)));
      assert.ok(p.ren_luyen >= 60 && choi(n) >= 120, `lớp ${l} rèn ${p.ren_luyen} chơi ${choi(n)}`);
    }
  }
});

test('Mầm non không có giờ học ban ngày', () => {
  assert.ok(ngay(xepLich(yeuCau([con(0)])), 'c0').every((n) => !n.khoi.some((k) => k.ten.startsWith('Giờ học:'))));
});

test('Ngày đi học: giờ trường tính trước, phần còn lại chia theo tỷ lệ, đúng cả khi học một buổi', () => {
  const tl = barMacDinh(2)!.ngayHoc;
  const mau = (ra: number) => [{ tu: 0, den: 540, loai: 'ngu', diaDiem: 'nha', ten: '' }, { tu: 540, den: 540 + ra, loai: 'truong', diaDiem: 'truong', ten: '' }] as Parameters<typeof mucBar>[0];
  assert.equal(mucBar(mau(600), tl, true).renLuyen, 60);
  assert.equal(mucBar(mau(300), tl, true).renLuyen, 120);
});

test('Ngày đi học dưới 1 giờ tự chơi thì báo bố mẹ, gộp một dòng', () => {
  const kq = xepLich(yeuCau([con(4, { lopNgoai: [lop(0, h(17, 15)), lop(2, h(17, 15))] })]));
  const t = kq.trangThai.filter((x) => x.ma === 'it_choi_ngay_hoc' || x.ma === 'thieu_choi_tu_do');
  assert.ok(t.length >= 1);
  assert.ok(kq.trangThai.filter((x) => x.ma === 'it_choi_ngay_hoc').length <= 1);
});

test('Bố mẹ tăng rèn luyện cuối tuần thì lịch có nhiều rèn luyện hơn', () => {
  const chay = (renLuyen: number) => ngay(xepLich(yeuCau([con(6)], { giaDinh: nha({ familyBar: { cuoiTuan: { hocTap: 20, renLuyen, giaiTri: 80 - renLuyen } } }) })), 'c6').slice(5).reduce((s, n) => s + phutBar(n.khoi).ren_luyen, 0);
  assert.ok(chay(45) > chay(25));
});

test('Tuổi Phù Hợp: app chỉ tự gợi ý trong khoảng, con thích thì vẫn làm được', () => {
  for (const l of [1, 6, 10]) {
    const c = con(l);
    for (const n of ngay(xepLich(yeuCau([c])), c.id)) for (const k of n.khoi) if (k.loai === 'hoat_dong') assert.ok(phuHop(c, kho().bienThe.get(k.bienThe!)!) < 2, `lớp ${l}: ${k.ten}`);
  }
  const lon = con(8, { thich: ['HD02-19:mac_dinh'] });
  assert.equal(phuHop(lon, kho().bienThe.get('HD02-19:mac_dinh')!), 2);
  assert.ok(ngay(xepLich(yeuCau([lon])), 'c8').some((n) => n.khoi.some((k) => k.bienThe?.startsWith('HD02-19'))));
});

test('QD-66: bố mẹ đặt rèn luyện cao thì có thêm hoạt động, vẫn giữ sàn chơi, không thêm bài tập', () => {
  const chay = (familyBar?: FamilyBar) => ngay(xepLich(yeuCau([con(2)], { soTuan: 2, giaDinh: nha(familyBar ? { familyBar } : {}) })), 'c2');
  const cao: FamilyBar = { ngayHoc: { hocTap: 75, renLuyen: 10, giaiTri: 15 }, cuoiTuan: { hocTap: 20, renLuyen: 55, giaiTri: 25 } };
  const phut = (ds: NgayKetQua[], loai: string) => ds.flatMap((n) => n.khoi).filter((k) => k.loai === loai).reduce((s, k) => s + k.den - k.tu, 0);
  const thuong = chay(), ren = chay(cao);
  for (const [a, b] of [[0, 5], [5, 7]]) assert.ok(phut(ren.slice(a, b), 'hoat_dong') > phut(thuong.slice(a, b), 'hoat_dong'), `ngày ${a}`);
  ren.forEach((n, d) => assert.ok(phut([n], 'choi_tu_do') >= (d < 5 ? 30 : 120), `ngày ${d}`));
  assert.ok(phut(ren.slice(0, 5), 'bai_tap') <= phut(thuong.slice(0, 5), 'bai_tap'));
  // Chỉ lệch mặc định chút ít thì chưa phải "rèn luyện cao".
  const nhe = chay({ cuoiTuan: { hocTap: 20, renLuyen: 48, giaiTri: 32 } });
  assert.deepEqual(nhe.slice(0, 5), thuong.slice(0, 5));
});
