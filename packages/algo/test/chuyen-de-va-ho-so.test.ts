import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemHoSo, xepLich, type HoSoNhap, type KetQua } from '../src/index.ts';
import { kho } from '../src/du-lieu.ts';
import { lyDoLoai, tranhManHinh } from '../src/loc-cung.ts';
import { con, h, lop, nha, yeuCau } from './ho-so.ts';

const nhap = (them: Partial<HoSoNhap['cacCon'][number]> = {}, tinh?: string): HoSoNhap => ({
  ngayBatDau: '2027-01-04',
  cacCon: [{ id: 'a', lop: 3, sucKhoe: [], thich: [], vanDe: null, mucTieu: { boMe: ['UT-B04'], dotDaHoc: [], utDaDat: [] }, kyNang: { boi: 'roi' }, truong: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? { vao: h(7, 30), ra: h(16, 30) } : null)), lopNgoai: [], ...them }],
  giaDinh: { ...(tinh ? { tinh } : {}), trong: { ngayHoc: [{ tu: 0, den: 1440, cheDo: 'bo_me' }], cuoiTuan: [{ tu: 0, den: 1440, cheDo: 'bo_me' }] } },
});
const hd = (kq: KetQua, id: string) => kq.phuongAn[0].tuan.flatMap((t) => t.con[id].flatMap((n) => n.khoi)).filter((k) => k.loai === 'hoat_dong');

test('Bố mẹ nhắc vào lớp 6 trường chất lượng cao: phải hỏi tỉnh một lần; chưa rõ thì vẫn xếp', () => {
  assert.notEqual(kiemHoSo(nhap()).ketQua, 'thieu', 'không có chuyên đề thì tỉnh không bắt buộc');
  const x = kiemHoSo(nhap({ chuyenDe: ['CDE-02'] }));
  assert.equal(x.ketQua, 'thieu');
  assert.deepEqual(x.thieu.map((t) => t.truong), ['DV-A03']);
  assert.equal(x.cauHoiTiep.filter((c) => c.truong === 'DV-A03').length, 1);
  assert.notEqual(kiemHoSo(nhap({ chuyenDe: ['CDE-02'] }, 'Hà Nội')).ketQua, 'thieu');
  const y = kiemHoSo(nhap({ chuyenDe: ['CDE-02'], chuaRo: ['DV-A03'] }));
  assert.ok(y.yeuCau && y.giaDinh.some((g) => g.truong === 'DV-A03'));
  assert.ok(y.nenHoiThem.some((c) => c.truong === 'DV-A17'));
});

test('Chưa ai nhắc chuyên đề thì không có câu hỏi nào nêu tên chuyên đề', () => {
  const x = kiemHoSo(nhap());
  assert.ok(![...x.cauHoiTiep, ...x.nenHoiThem].some((c) => c.truong === 'DV-A17' || /du học|chất lượng cao/i.test(c.cau)));
});

test('Con cận: không tự gợi ý việc nhìn màn hình là chính, nhưng con thích thì vẫn xếp', () => {
  const chinh = (ma?: string) => kho().bienThe.get(ma ?? '')?.dung_man_hinh === 'chinh';
  const kq = xepLich(yeuCau([con(5, { sucKhoe: [{ loai: 'can_thi', nguon: 'bo_me_noi' }] })], { soTuan: 8 })), ds = hd(kq, 'c5');
  assert.ok(ds.length && !ds.some((k) => chinh(k.bienThe) || k.luaChon?.some((x) => chinh(x.bienThe))));
  // Bố mẹ hoặc con chọn thì không bị chặn cứng.
  const bt = kho().bienThe.get('HD04-06:tu_lam')!, can = con(8, { sucKhoe: [{ loai: 'can_thi', nguon: 'bo_me_noi' }] });
  assert.equal(lyDoLoai(can, nha({ mucChi: 3 }), bt), null);
  assert.ok(tranhManHinh(can, bt) && !tranhManHinh(con(8), bt));
});

test('Con thích chơi với bạn: có nhiều việc chơi theo nhóm hơn', () => {
  const so = (them: object) => { const ds = hd(xepLich(yeuCau([con(3, them)], { soTuan: 8 })), 'c3'); return ds.filter((k) => { const b = kho().bienThe.get(k.bienThe!); return b?.participants === 'nhom' && b.can_nguoi_choi_cung !== 'nguoi_lon'; }).length; };
  assert.ok(so({ nguoiCungChoi: 'ban' }) > so({}));
});

test('Con thích mà cũng rèn mục tiêu thì có mặt từ tuần đầu, ghi rõ lý do', () => {
  const kq = xepLich(yeuCau([con(3, { thich: ['HD04-01:tu_do'], mucTieu: { boMe: ['UT-B04'], dotDaHoc: [], utDaDat: [] } })], { giaDinh: nha({ doDaCo: ['HD04-01'], choTrongNha: 12 }) }));
  const lego = kq.phuongAn[0].tuan[0].con.c3.flatMap((n) => n.khoi).filter((k) => k.bienThe === 'HD04-01:tu_do');
  assert.ok(lego.length >= 1 && lego.every((k) => k.den - k.tu >= 30));
  assert.match(lego[0].lyDo!, /rèn mục tiêu/);
});

test('Học thêm 2 giờ rồi còn giờ học tối: chỉ gửi đề xuất, lịch bố mẹ khai giữ nguyên; duyệt thì ngủ sớm hơn', () => {
  const c = con(3, { lopNgoai: [2, 4].map((d) => lop(d, h(17, 30), { ketThuc: h(19, 30), diDen: 10, diVe: 10 })) });
  const kq = xepLich(yeuCau([c])), x = kq.deXuatLich.find((d) => d.loai === 'ngu_muon')!;
  assert.ok(x?.canDuyet && kq.phuongAn[0].tuan[0].con.c3[2].khoi.some((k) => k.loai === 'bai_tap'));
  const p = x.phuongAn[0], moi = xepLich(yeuCau([{ ...c, boHocToi: p.boHocToi }])).phuongAn[0].tuan[0].con.c3;
  for (const d of p.boHocToi!) {
    assert.ok(!moi[d].khoi.some((k) => k.loai === 'bai_tap'));
    assert.ok(p.ngu![d] <= x.ngu![d] - 10);
    assert.equal(moi[d].khoi.findLast((k) => k.loai === 'ngu')!.tu, p.ngu![d]);
  }
  assert.equal(xepLich(yeuCau([con(3)])).deXuatLich.length, 0);
});
