/** Các lỗi tìm ra khi thử 500 ca (28/12/2026). Mỗi test giữ một lỗi không quay lại. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemHoSo, xepLich, type HoSoNhap } from '../src/index.ts';
import type { HoSoCon, KetQua, LopNgoai, NgayTuan, YeuCau } from '../src/types.ts';
import { tinhThung } from '../src/thung.ts';
import { khoi } from '../src/chung.ts';
import { con, h, yeuCau } from './ho-so.ts';

const khoiNgay = (kq: KetQua, id: string, d: number, t = 0) => kq.phuongAn[0].tuan[t].con[id][d].khoi;
const lopO = (ngay: NgayTuan, tu: number, den: number, di: number | null = 15): LopNgoai => ({ id: `l${ngay}${tu}`, ten: 'Tiếng Anh', loai: 'hoc_them', ngay, batDau: tu, ketThuc: den, diaDiem: 'trung_tam', diDen: di, diVe: di, cachDi: 'deo', aiDua: 'nguoi_lon' });
const buoi = (vao: number, ra: number) => [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? { vao, ra } : null));

test('Con học ca chiều, chưa khai giờ ngủ: vẫn dậy buổi sáng, lớp buổi sáng không bị bỏ', () => {
  const hs: HoSoNhap = { ngayBatDau: '2027-02-22', cacCon: [{ id: 'a', lop: 1, chuaRo: ['DV-A05', 'DV-A12', 'DV-A16'], sucKhoe: [], kyNang: { boi: 'roi' }, truong: buoi(h(13), h(17, 15)), diTruong: 15, lopNgoai: [lopO(1, h(8, 30), h(10))] }],
    giaDinh: { tinh: 'Hà Nội', trong: { ngayHoc: [{ tu: 0, den: 1440, cheDo: 'bo_me' }], cuoiTuan: [{ tu: 0, den: 1440, cheDo: 'bo_me' }] } } };
  const yc = kiemHoSo(hs).yeuCau!;
  assert.ok(yc.cacCon[0].thucDay.ngayHoc <= h(7) && yc.cacCon[0].thucDay.ngayNghi <= h(7, 45));
  const kq = xepLich(yc);
  assert.ok(khoiNgay(kq, 'a', 1).some((k) => k.loai === 'lop_ngoai'));
  assert.ok(!kq.trangThai.some((t) => t.ma === 'chong_gio'));
});

test('Lớp sáng thứ Bảy: con dậy sớm hơn, đủ ba bữa, có báo cho bố mẹ', () => {
  const kq = xepLich(yeuCau([con(3, { lopNgoai: [lopO(5, h(8), h(9, 30), 40)] })])), n = khoiNgay(kq, 'c3', 5), an = n.filter((k) => k.loai === 'an');
  assert.equal(an.length, 3, an.map((k) => `${k.ten} ${k.tu}`).join());
  assert.ok(an[0].den <= h(8) - 40);
  assert.ok(kq.trangThai.some((t) => t.ma === 'day_som_hon'));
});

test('Tan trường đi thẳng tới lớp, chưa rõ đường: tạm tính 15 phút, bữa ăn giữa chừng không ghi là ăn ở nhà', () => {
  const kq = xepLich(yeuCau([con(6, { diTruong: null, truong: buoi(h(7, 30), h(17, 45)), lopNgoai: [lopO(1, h(18, 40), h(20, 10), null)] })])), n = khoiNgay(kq, 'c6', 1), i = n.findIndex((k) => k.loai === 'lop_ngoai');
  assert.equal(n[i - 1].loai, 'di_chuyen'); assert.equal(n[i + 1].loai, 'di_chuyen');
  const toi = n.filter((k) => k.loai === 'an' && k.tu > h(17));
  assert.equal(toi.length, 1);
  assert.ok(toi.every((k) => k.tu >= n[i].den || k.diaDiem !== 'nha'));
});

test('Bài tập cuối tuần dài hơn buổi tối: giữ một phần buổi tối, phần còn lại ban ngày, đủ số phút', () => {
  const kq = xepLich(yeuCau([con(4, { baiTap: { ngayHoc: 30, cuoiTuan: 150 }, xemTruocBai: false })])), bt = khoiNgay(kq, 'c4', 5).filter((k) => k.ten === 'Giờ học buổi tối' || k.ten === 'Giờ học: bài tập');
  assert.equal(bt.reduce((s, k) => s + k.den - k.tu, 0), 150);
  assert.ok(bt.some((k) => k.tu >= h(17, 30)));
  assert.ok(bt.every((k) => (k.tu < h(17)) === (k.ten === 'Giờ học: bài tập')), 'học ban ngày không ghi là buổi tối');
});

test('Mầm non: nhà có đặt Family Bar cũng không có giờ học ở nhà', () => {
  const yc: YeuCau = yeuCau([con(0)]); yc.giaDinh.familyBar = { cuoiTuan: { hocTap: 20, renLuyen: 40, giaiTri: 40 } };
  assert.ok(!xepLich(yc).phuongAn[0].tuan.some((t) => t.con.c0.some((n) => n.khoi.some((k) => k.loai === 'bai_tap'))));
});

test('Việc nhìn màn hình vẫn tính đúng tải khi khối được chép hoặc kéo dài', () => {
  const k = khoi(600, 660, 'hoat_dong', 'Scratch', { bienThe: 'HD04-06:tu_lam', honHop: [50, 50, 0], loaiTai: 'dau_oc' });
  assert.deepEqual(tinhThung([{ ...k }], 0), tinhThung([k], 0));
  assert.ok(tinhThung([k], 0).dinh > tinhThung([{ ...k, bienThe: undefined }], 0).dinh);
});

test('Sách mượn thư viện được: nhà không có ngân sách vẫn có giờ đọc cho con thích sách, và chữ tiền không hiện 0.000', () => {
  const c: HoSoCon = con(3, { thich: ['HD02-01:mac_dinh'] }), yc = yeuCau([c]); yc.giaDinh.nganSachThang = 0;
  const kq = xepLich(yc);
  assert.ok(kq.phuongAn[0].tuan[0].con.c3.some((n) => n.khoi.some((k) => k.bienThe?.startsWith('HD02-01'))));
  assert.ok(!/\b0\.000/.test(JSON.stringify(kq.trangThai)));
});

test('Ngày mưa: hoạt động thay thế nằm trong Tuổi Phù Hợp', () => {
  for (const l of [7, 9, 12]) {
    const kq = xepLich(yeuCau([con(l)], { tuyChon: { ngayMua: [0, 1, 2, 3, 4, 5, 6] } }));
    assert.ok(!khoiNgay(kq, `c${l}`, 5).concat(khoiNgay(kq, `c${l}`, 6), khoiNgay(kq, `c${l}`, 2)).some((k) => k.bienThe === 'HD01-16:di_theo_nhiem_vu'));
  }
});
