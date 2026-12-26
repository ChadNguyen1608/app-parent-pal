import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemHoSo, xepLich, type CauHoi, type HoSoNhap } from '../src/index.ts';
import { h } from './ho-so.ts';

const BO_ME = [{ tu: 0, den: 1440, cheDo: 'bo_me' as const }];
const TRUONG = [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? { vao: h(7, 30), ra: h(16, 30) } : null));
const GIO = { ngayHoc: { ngu: h(21), day: h(6, 15) }, ngayNghi: { ngu: h(21, 15), day: h(7) } };
const trong = (tuoi?: number): HoSoNhap => ({ ngayBatDau: '2027-02-22', cacCon: [{ id: 'c', ...(tuoi ? { tuoi } : {}) }], giaDinh: {} });
/** Bố mẹ trả lời từng câu; câu tùy chọn thì bỏ qua để thử số câu ít nhất. */
function traLoi(hs: HoSoNhap, q: CauHoi): void {
  const c = hs.cacCon.find((x) => x.id === q.con) ?? hs.cacCon[0], g = hs.giaDinh;
  if (!q.batBuoc) return;
  if (q.truong === 'DV-A01') c.tuoi = 7;
  else if (q.truong === 'DV-A04') c.sucKhoe = [];
  else if (q.truong === 'DV-A13') c.kyNang = { ...c.kyNang, boi: 'chua_ro' };
  else if (q.truong === 'DV-C01') c.truong = TRUONG;
  else if (q.truong === 'DV-C05') c.gioNgu = GIO;
  else if (q.truong === 'DV-B05') { c.diTruong ??= 15; c.lopNgoai?.forEach((l) => { l.diDen ??= 15; l.diVe ??= 15; }); }
  else if (q.truong === 'DV-A03') g.tinh = 'Hà Nội';
  else if (q.truong === 'DV-B02') g.trong = { ngayHoc: BO_ME, ...g.trong, ...(/Cuối tuần/.test(q.cau) ? { cuoiTuan: BO_ME } : {}) };
  else assert.fail(`chưa biết trả lời ${q.truong}`);
}
function hoiToiKhiDu(hs: HoSoNhap): { luot: number; cau: string[]; kq: ReturnType<typeof kiemHoSo> } {
  const cau: string[] = [];
  for (let luot = 0; luot < 12; luot++) {
    const kq = kiemHoSo(hs);
    if (kq.ketQua !== 'thieu') return { luot, cau, kq };
    assert.ok(kq.cauHoiTiep.length >= 1 && kq.cauHoiTiep.length <= 3 && kq.cauHoiTiep.some((q) => q.batBuoc));
    assert.equal(kq.yeuCau, undefined);
    kq.cauHoiTiep.forEach((q) => { if (q.batBuoc) cau.push(`${q.con ?? ''}${q.cau}`); traLoi(hs, q); });
  }
  return assert.fail('hỏi mãi không đủ');
}

test('hồ sơ trống: hỏi tới khi đủ thì dừng, không hỏi lại, rồi xếp được lịch', () => {
  const { cau, luot, kq } = hoiToiKhiDu(trong());
  assert.equal(new Set(cau).size, cau.length);
  assert.ok(luot <= 5, `${luot} lượt`);
  assert.equal(kq.ketQua, 'du_voi_gia_dinh');
  assert.ok(kq.giaDinh.every((x) => x.lyDo) && kq.nenHoiThem.length > 0);
  assert.ok(xepLich(kq.yeuCau!).phuongAn.length === 2);
});

test('biết sẵn nhiều thì hỏi ít hơn; biết đủ thì không hỏi câu nào', () => {
  const dai = hoiToiKhiDu(trong()).cau.length;
  const mot = trong(7); mot.cacCon[0].sucKhoe = []; mot.cacCon[0].truong = TRUONG; mot.cacCon[0].diTruong = 15; mot.giaDinh.tinh = 'Hà Nội';
  const it = hoiToiKhiDu(mot).cau.length;
  assert.ok(it < dai && it > 0, `${it} so với ${dai}`);
  mot.cacCon[0].kyNang = { boi: 'roi' }; mot.cacCon[0].gioNgu = GIO; mot.giaDinh.trong = { ngayHoc: BO_ME, cuoiTuan: BO_ME };
  const kq = kiemHoSo(mot);
  assert.deepEqual([kq.thieu, kq.cauHoiTiep], [[], []]);
  assert.ok(kq.yeuCau);
});

test('có lớp học thêm thì mới hỏi giờ và đi lại; bố mẹ chưa biết đi lại thì để trống khoảng đó, không coi là 0', () => {
  const hs = hoiToiKhiDu(trong()) && trong(7);
  hoiToiKhiDu(hs);
  hs.cacCon[0].lopNgoai = [{ id: 'l', ten: 'Vẽ', loai: 'nang_khieu', ngay: 1, diaDiem: 'trung_tam' }];
  assert.deepEqual(kiemHoSo(hs).cauHoiTiep.filter((q) => q.batBuoc).map((q) => q.truong), ['DV-C02', 'DV-B05']);
  Object.assign(hs.cacCon[0].lopNgoai[0], { batDau: h(17, 30), ketThuc: h(18, 30), diDen: null, diVe: null });
  const kq = kiemHoSo(hs);
  assert.equal(kq.yeuCau!.cacCon[0].lopNgoai[0].diDen, null);
  assert.ok(kq.giaDinh.some((x) => x.truong === 'DV-B05'));
  assert.ok(xepLich(kq.yeuCau!).phuongAn[0].tuan[0].con.c[1].khoi.some((k) => k.loai === 'khoa'));
});

test('dưới 6 tuổi không hỏi bơi; lớp lệch tuổi và giờ ngủ quá ngắn thì hỏi lại', () => {
  assert.ok(!hoiToiKhiDu(trong(5)).cau.some((x) => /bơi/.test(x)));
  const hs = trong(7); hoiToiKhiDu(hs);
  hs.cacCon[0].lop = 5;
  assert.equal(kiemHoSo(hs).thieu[0].truong, 'DV-A02');
  hs.cacCon[0].lop = 2; hs.cacCon[0].gioNgu = { ...GIO, ngayHoc: { ngu: h(23, 30), day: h(6, 15) } };
  assert.equal(kiemHoSo(hs).thieu[0].truong, 'DV-C05');
});

test('nhà hai con: mỗi con hỏi riêng, câu chung của nhà chỉ hỏi một lần; mỗi con giữ giờ ngủ của mình', () => {
  const hs: HoSoNhap = { ngayBatDau: '2027-02-22', soTuan: 2, cacCon: [{ id: 'a', tuoi: 7 }, { id: 'b', tuoi: 12 }], giaDinh: {} };
  const { cau } = hoiToiKhiDu(hs);
  assert.equal(cau.filter((x) => /tỉnh/.test(x)).length, 1);
  assert.equal(cau.filter((x) => /sức khỏe/.test(x)).length, 2);
  hs.cacCon[1].gioNgu = { ngayHoc: { ngu: h(22), day: h(6) }, ngayNghi: { ngu: h(22, 30), day: h(7) } };
  const kq = xepLich(kiemHoSo(hs).yeuCau!), tat = (id: string) => kq.phuongAn[0].tuan[0].con[id][1].khoi.at(-1)!.tu;
  assert.deepEqual([tat('a'), tat('b')], [h(21), h(22)]);
});
