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
  else if (q.truong === 'DV-A05') c.thich = [];
  else if (q.truong === 'DV-A16') c.vanDe = null;
  else if (q.truong === 'DV-A12') (c.chuaRo ??= []).push('DV-A12');
  else if (q.truong === 'DV-A13') c.kyNang = { ...c.kyNang, boi: 'chua_ro' };
  else if (q.truong === 'DV-C01') c.truong = TRUONG;
  else if (q.truong === 'DV-C02') c.lopNgoai ??= [];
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
  assert.equal(cau.length, 10, 'tuổi, con thích gì, sức khỏe, giờ học, học thêm, ngày thường và cuối tuần con ở với ai, bơi, điều đang lo, mục tiêu');
  assert.ok(xepLich(kq.yeuCau!).phuongAn.length === 2);
});

test('biết sẵn nhiều thì hỏi ít hơn; biết đủ thì không hỏi câu nào', () => {
  const dai = hoiToiKhiDu(trong()).cau.length;
  const mot = trong(7); mot.cacCon[0].sucKhoe = []; mot.cacCon[0].truong = TRUONG; mot.cacCon[0].diTruong = 15; mot.giaDinh.tinh = 'Hà Nội'; mot.cacCon[0].lopNgoai = [];
  const it = hoiToiKhiDu(mot).cau.length;
  assert.ok(it < dai && it > 0, `${it} so với ${dai}`);
  mot.cacCon[0].kyNang = { boi: 'roi' }; mot.cacCon[0].thich = []; mot.cacCon[0].vanDe = null; mot.cacCon[0].mucTieu = { boMe: ['UT-B04'], dotDaHoc: [], utDaDat: [] }; mot.cacCon[0].gioNgu = GIO; mot.giaDinh.trong = { ngayHoc: BO_ME, cuoiTuan: BO_ME };
  const kq = kiemHoSo(mot);
  assert.deepEqual([kq.thieu, kq.cauHoiTiep], [[], []]);
  assert.ok(kq.yeuCau);
});

test('có lớp học thêm thì mới hỏi giờ và đi lại; bố mẹ chưa biết đi lại thì tạm tính 15 phút, không coi là 0', () => {
  const hs = trong(7);
  hoiToiKhiDu(hs);
  hs.cacCon[0].lopNgoai = [{ id: 'l', ten: 'Vẽ', loai: 'nang_khieu', ngay: 1, diaDiem: 'trung_tam' }];
  assert.deepEqual(kiemHoSo(hs).cauHoiTiep.filter((q) => q.batBuoc).map((q) => q.truong), ['DV-C02']);
  Object.assign(hs.cacCon[0].lopNgoai[0], { batDau: h(17, 30), ketThuc: h(18, 30), diDen: null, diVe: null });
  const kq = kiemHoSo(hs);
  assert.equal(kq.yeuCau!.cacCon[0].lopNgoai[0].diDen, null);
  assert.ok(kq.giaDinh.some((x) => x.truong === 'DV-B05' && x.giaTri === 15));
  assert.ok(xepLich(kq.yeuCau!).phuongAn[0].tuan[0].con.c[1].khoi.some((k) => k.loai === 'di_chuyen' && k.den === h(17, 30) && k.tu === h(17, 15)));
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
  assert.equal(cau.filter((x) => /Cuối tuần con ở/.test(x)).length, 1);
  assert.equal(cau.filter((x) => /sức khỏe/.test(x)).length, 2);
  hs.cacCon[0].gioNgu = GIO;
  hs.cacCon[1].gioNgu = { ngayHoc: { ngu: h(22), day: h(6) }, ngayNghi: { ngu: h(22, 30), day: h(7) } };
  const kq = xepLich(kiemHoSo(hs).yeuCau!), tat = (id: string) => kq.phuongAn[0].tuan[0].con[id][1].khoi.at(-1)!.tu;
  assert.deepEqual([tat('a'), tat('b')], [h(21), h(22)]);
});

test('bố mẹ chưa rõ thì không hỏi lại, vẫn xếp được và ghi giả định', () => {
  const hs = trong(8); hoiToiKhiDu(hs);
  const c = hs.cacCon[0], truoc = kiemHoSo(hs).nenHoiThem.map((q) => q.truong);
  assert.ok(['DV-C05', 'DV-B05', 'DV-B06', 'DV-A15'].every((x) => truoc.includes(x)));
  delete c.thich; delete c.vanDe; c.chuaRo = ['DV-C05', 'DV-B05', 'DV-A05', 'DV-A12', 'DV-A15', 'DV-A16']; hs.giaDinh.chuaRo = ['DV-B06', 'DV-A03'];
  const kq = kiemHoSo(hs);
  assert.equal(kq.ketQua, 'du_voi_gia_dinh');
  assert.ok(!kq.nenHoiThem.some((q) => [...c.chuaRo!, ...hs.giaDinh.chuaRo!].includes(q.truong)));
  assert.ok(['DV-C05', 'DV-B05', 'DV-B06', 'DV-A03'].every((x) => kq.giaDinh.some((g) => g.truong === x)));
  const r = xepLich(kq.yeuCau!);
  assert.ok(r.phuongAn[0].tuan[0].con.c[0].khoi.every((k) => k.loai !== 'khoa') && r.trangThai.some((t) => t.ma === 'di_lai_tam_tinh'), 'chưa rõ đi lại thì tạm tính và nhắc');
  assert.ok(r.muaSam.length > 0, 'chưa rõ tiền vẫn đề xuất đồ nên mua');
});

test('trường bắt buộc không bỏ qua được bằng "chưa rõ"; bơi thì được', () => {
  const hs = trong(8); hs.cacCon[0].chuaRo = ['DV-C02', 'DV-C01', 'DV-A13'];
  const { cau, kq } = hoiToiKhiDu(hs);
  assert.ok(cau.some((x) => /học thêm/.test(x)) && cau.some((x) => /vào học/.test(x)) && !cau.some((x) => /bơi/.test(x)));
  assert.equal(kq.yeuCau!.cacCon[0].kyNang!.boi, 'chua_ro');
});

test('vấn đề hiện tại: hỏi hay gặp lúc nào rồi mới chọn kỹ năng; mệt thì không thêm kỹ năng', () => {
  const hs = trong(8); hoiToiKhiDu(hs);
  const c = hs.cacCon[0], ut = () => kiemHoSo(hs).yeuCau!.cacCon[0].mucTieu.boMe;
  c.vanDe = { loai: 'mat_tap_trung' };
  assert.ok(kiemHoSo(hs).nenHoiThem.some((q) => /mất tập trung nhiều nhất lúc nào/.test(q.cau)));
  c.vanDe.khiNao = 'co_man_hinh'; assert.deepEqual(ut(), ['UT-B04']);
  c.vanDe.khiNao = 'viec_kho'; assert.deepEqual(ut(), ['UT-B03']);
  c.vanDe.khiNao = 'met'; assert.equal(ut(), undefined);
  c.mucTieu = { boMe: ['UT-B06'], dotDaHoc: [], utDaDat: [] }; c.vanDe.khiNao = 'co_man_hinh';
  assert.deepEqual(ut(), ['UT-B06'], 'bố mẹ đã nêu mục tiêu thì theo bố mẹ');
});

test('môn khó vào phiên học đầu tiên của ngày nghỉ và được nhắc ở giờ học tối', () => {
  const hs = trong(8); hoiToiKhiDu(hs); hs.cacCon[0].monKho = ['Tiếng Việt'];
  const tuan = xepLich(kiemHoSo(hs).yeuCau!).phuongAn[0].tuan[0].con.c;
  const hoc = (d: number) => tuan[d].khoi.filter((k) => k.loai === 'bai_tap');
  assert.ok(hoc(5)[0].noiDung?.some((x) => /Tiếng Việt/.test(x)));
  assert.ok(hoc(1)[0].noiDung?.some((x) => /việc dễ.*Tiếng Việt/.test(x)));
});

test('bố mẹ mới nêu lớp thì suy ra tuổi, không hỏi lại', () => {
  const hs = trong(); hs.cacCon[0].lop = 3;
  const { cau, kq } = hoiToiKhiDu(hs);
  assert.ok(!cau.some((x) => /mấy tuổi/.test(x)));
  assert.equal(kq.yeuCau!.cacCon[0].tuoi, 8);
  assert.ok(kq.giaDinh.some((g) => g.truong === 'DV-A01'));
});

test('QD-86: hỏi con thích gì và bố mẹ lo gì trước, rồi đưa 2–3 mục tiêu có lý do để bố mẹ chọn; bố mẹ chọn thì theo', () => {
  const hs = trong(9); hs.cacCon[0].lop = 4;
  for (let i = 0; i < 12; i++) {
    const kq = kiemHoSo(hs), q = kq.cauHoiTiep.find((x) => x.truong === 'DV-A12');
    if (!q) { assert.equal(kq.ketQua, 'thieu', 'phải hỏi mục tiêu trước khi đủ'); kq.cauHoiTiep.forEach((x) => (x.truong === 'DV-A05' ? (hs.cacCon[0].thich = ['HD03-03:tu_do']) : traLoi(hs, x))); continue; }
    assert.ok(q.chon!.length >= 2 && q.chon!.length <= 3 && q.chon!.every((x) => x.lyDo) && q.nut.length === q.chon!.length + 1);
    assert.ok(q.chon!.some((x) => x.vi === 'so_thich'), 'có mục tiêu gắn với điều con thích');
    hs.cacCon[0].mucTieu = { boMe: [q.chon![1].ut], dotDaHoc: [], utDaDat: [] };
    kq.cauHoiTiep.filter((x) => x !== q).forEach((x) => traLoi(hs, x));
    const xong = hoiToiKhiDu(hs).kq;
    assert.equal(xepLich(xong.yeuCau!).mucTieu[0].chinh[0].ut, q.chon![1].ut);
    return;
  }
  assert.fail('không hỏi mục tiêu');
});

test('QD-86: mê điện thoại, game và học quá tải, chán học dẫn tới mục tiêu riêng, không hỏi mục tiêu nữa', () => {
  const hs = trong(9); hoiToiKhiDu(hs); hs.cacCon[0].chuaRo = [];
  const c = hs.cacCon[0], ut = () => { const k = kiemHoSo(hs); assert.ok(!k.cauHoiTiep.some((q) => q.truong === 'DV-A12')); return k.yeuCau!.cacCon[0].mucTieu.boMe; };
  c.vanDe = { loai: 'me_man_hinh' }; assert.deepEqual(ut(), ['UT-B04']);
  c.vanDe = { loai: 'hoc_qua_tai' }; assert.deepEqual(ut(), ['UT-B05']);
  c.vanDe = { loai: 'hoc_qua_tai', khiNao: 'khong_thich' }; assert.deepEqual(ut(), ['UT-B01']);
  assert.match(xepLich(kiemHoSo(hs).yeuCau!).mucTieu[0].chinh[0].lyDo, /lo con học quá tải, chán học/);
  c.vanDe = { loai: 'hoc_qua_tai', khiNao: 'met' }; assert.ok(kiemHoSo(hs).cauHoiTiep.some((q) => q.truong === 'DV-A12'), 'mệt thì sửa giờ nghỉ, mục tiêu hỏi riêng');
});

test('QD-86: kỹ năng con còn yếu đứng trước lịch cấp học, sau điều bố mẹ chọn', () => {
  const hs = trong(9); const { kq } = hoiToiKhiDu(hs), yc = structuredClone(kq.yeuCau!);
  yc.cacCon[0].mucTieu.utConYeu = ['UT-B07'];
  assert.equal(xepLich(yc).mucTieu[0].chinh[0].ut, 'UT-B07');
  yc.cacCon[0].mucTieu.boMe = ['UT-B06'];
  assert.equal(xepLich(yc).mucTieu[0].chinh[0].ut, 'UT-B06');
});

test('DV-R15, DV-B13: chỗ học gần nơi nào chỉ nằm ở mục điền dần, điền xong thì mất dòng', () => {
  const lop = (id: string, ten: string, ngay: 1 | 3 | 5) => ({ id, ten, loai: 'hoc_them' as const, ngay, batDau: h(17, 30), ketThuc: h(18, 30), diaDiem: 'trung_tam' as const });
  const hs = trong(9), c = hs.cacCon[0];
  c.lopNgoai = [lop('a', 'Tiếng Anh', 1), lop('a2', 'Tiếng Anh', 3), lop('b', 'Bơi', 5)];
  for (let i = 0; i < 12 && kiemHoSo(hs).ketQua === 'thieu'; i++) for (const q of kiemHoSo(hs).cauHoiTiep) { assert.notEqual(q.truong, 'DV-B13'); traLoi(hs, q); }
  const ds = () => kiemHoSo(hs).nenHoiThem, gan = () => ds().filter((q) => q.truong === 'DV-B13');
  assert.notEqual(kiemHoSo(hs).ketQua, 'thieu');
  assert.deepEqual(gan().map((q) => q.cau), ['Lớp "Tiếng Anh" gần nơi nào?', 'Lớp "Bơi" gần nơi nào?']);
  assert.ok(gan()[1].nut.includes('Gần lớp "Tiếng Anh"') && ds().every((q) => q.loiIch));
  c.lopNgoai[2].ganVoi = ['truong'];
  assert.equal(gan().length, 1);
});
