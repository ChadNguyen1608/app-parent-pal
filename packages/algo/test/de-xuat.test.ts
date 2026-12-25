import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xepLich, type HoSoCon, type KetQua } from '../src/index.ts';
import { con, h, lop, nha, yeuCau } from './ho-so.ts';

const choi = (kq: KetQua, id: string) => [0, 1, 2, 3, 4].map((d) => kq.phuongAn[0].tuan[0].con[id][d].khoi.filter((k) => k.loai === 'choi_tu_do').reduce((s, k) => s + k.den - k.tu, 0));
const tb = (ds: number[]) => ds.reduce((a, b) => a + b, 0) / ds.length;
const kin = (them: Partial<HoSoCon> = {}) => con(6, { lopNgoai: [lop(0, h(17, 15)), lop(2, h(17, 15))], ...them });
const heCa = (chieu: 'bo_me' | 'nguoi_trong' = 'nguoi_trong') => { const g = nha({ tuanDacBiet: [0, 1].map((tuan) => ({ tuan, loai: 'he' as const })) }); g.trong = g.trong.map((n, d) => (d < 5 ? [{ tu: 0, den: h(7, 45), cheDo: 'bo_me' as const }, { tu: h(7, 45), den: h(17), cheDo: chieu }, { tu: h(17), den: 1440, cheDo: 'bo_me' as const }] : n)); return g; };

test('Ngày đi học quá ít giờ chơi: gửi đề xuất chờ duyệt, lịch gốc không đổi', () => {
  const kq = xepLich(yeuCau([kin()])), x = kq.deXuatLich[0];
  assert.ok(tb(choi(kq, 'c6')) < 60);
  assert.equal(x.canDuyet, true);
  assert.deepEqual(x.choi, choi(kq, 'c6'));
  assert.ok(x.phuongAn.length >= 1 && x.phuongAn.every((p) => tb(p.choi) >= tb(x.choi) + 5));
  assert.ok(kq.phuongAn[0].tuan[0].con.c6[0].khoi.some((k) => k.loai === 'lop_ngoai'), 'lớp thứ Hai vẫn nguyên');
  assert.ok(kq.trangThai.some((t) => t.ma === 'it_choi_ngay_hoc' || t.ma === 'thieu_choi_tu_do'));
});

test('Bố mẹ duyệt thì xếp lại ra đúng số giờ chơi đã nêu, vẫn đủ 3 ngày vận động', () => {
  const c = kin(), x = xepLich(yeuCau([c])).deXuatLich[0], p = x.phuongAn[0];
  const moi = { ...c, botViec: p.botViec, lopNgoai: c.lopNgoai.map((l) => (l.id === p.doiLop?.lopId ? { ...l, ngay: p.doiLop.ngay, batDau: p.doiLop.batDau, ketThuc: p.doiLop.ketThuc } : l)) };
  const kq = xepLich(yeuCau([moi]));
  assert.deepEqual(choi(kq, 'c6'), p.choi);
  assert.ok(!kq.trangThai.some((t) => t.ma === 'thieu_van_dong'));
});

test('Đủ giờ chơi, mầm non và tài khoản thường thì không gửi đề xuất', () => {
  assert.equal(xepLich(yeuCau([con(1)])).deXuatLich.length, 0);
  assert.equal(xepLich(yeuCau([con(0)])).deXuatLich.length, 0);
  assert.equal(xepLich(yeuCau([kin()], { taiKhoan: 'khong' })).deXuatLich.length, 0);
});

test('Hè ở nhà thiếu rèn luyện: gợi ý lớp hè, không tự thêm; đăng ký rồi thì thôi gợi ý và chỉ có trong tuần hè', () => {
  const kq = xepLich(yeuCau([con(1)], { soTuan: 2, giaDinh: heCa() })), x = kq.goiYLop.find((y) => y.loai === 'he')!;
  assert.ok(x && x.chon!.length >= 1 && x.khungTrong.every((k) => k.ngay < 5 && k.den <= 690));
  assert.ok(!kq.phuongAn[0].tuan[0].con.c1.some((n) => n.khoi.some((k) => k.loai === 'lop_ngoai')));
  const he = [0, 2, 4].map((d) => lop(d, h(8, 30), { id: `he${d}`, ten: 'Võ', loai: 'tap_luyen', bienThe: 'HD01-07:mac_dinh', ketThuc: h(9, 30), chiHe: true }));
  const g = heCa(); g.tuanDacBiet = [{ tuan: 1, loai: 'he' }];
  const sau = xepLich(yeuCau([con(1, { lopNgoai: he })], { soTuan: 2, giaDinh: g })), so = (w: number) => sau.phuongAn[0].tuan[w].con.c1.flatMap((n) => n.khoi).filter((k) => k.loai === 'lop_ngoai').length;
  assert.deepEqual([so(0), so(1)], [0, 3]);
  assert.ok(!sau.goiYLop.some((y) => y.loai === 'he'));
});
