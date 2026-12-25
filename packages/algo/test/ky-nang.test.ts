/** D-109: kỹ năng đã có, hỏi lại, bơi, cuối tuần, giờ học tối, việc hằng ngày của đợt. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { xepLich } from '../src/index.ts';
import { con, h, lop, nha, yeuCau } from './ho-so.ts';
import type { Khoi, KetQua } from '../src/types.ts';
const ngay = (k: KetQua, id: string, d: number, w = 0): Khoi[] => k.phuongAn[0].tuan[w].con[id][d].khoi;

test('từ 6 tuổi chưa biết con bơi được chưa: không xếp lịch, hỏi bơi trước, tối đa 3 câu, có danh sách thử nhanh theo cấp', () => {
  for (const l of [1, 7, 11]) {
    const k = xepLich(yeuCau([con(l, { kyNang: undefined })]));
    assert.equal(k.kiem.ketQua, 'thieu');
    assert.equal(k.phuongAn.length, 0);
    assert.ok(k.kiem.thieu.includes(`c${l}.kyNang.boi`) && /bơi/.test(k.kiem.cauHoiTiep[0]) && k.kiem.cauHoiTiep.length <= 3);
    assert.ok(k.kyNang[0].thuNhanh.length >= 8);
  }
  assert.equal(xepLich(yeuCau([con(0, { kyNang: undefined })])).phuongAn.length, 2);
  const ten = (l: number) => xepLich(yeuCau([con(l, { kyNang: undefined })])).kyNang[0].thuNhanh.map((x) => x.ten).join();
  assert.notEqual(ten(1), ten(7)); assert.notEqual(ten(7), ten(11));
});
test('"chưa rõ" vẫn xếp lịch, đề xuất lớp bơi kèm khung trống; đã học bơi hoặc đã biết thì không nhắc', () => {
  const chua = xepLich(yeuCau([con(4, { kyNang: { boi: 'chua_ro' } })]));
  assert.equal(chua.phuongAn.length, 2);
  assert.ok(chua.goiYLop[0].khungTrong.length && chua.trangThai.some((t) => t.ma === 'nen_hoc_boi'));
  const hoc = con(4, { kyNang: { boi: 'chua' }, lopNgoai: [lop(5, h(16), { ten: 'Học bơi', loai: 'tap_luyen', bienThe: 'HD01-06:hoc' })] });
  assert.equal(xepLich(yeuCau([hoc])).goiYLop.length, 0);
  assert.equal(xepLich(yeuCau([con(4)])).goiYLop.length, 0);
});
test('cuối tuần: tối đa 5 việc lớp 1–5, 6 việc từ lớp 6, tính cả lớp ngoài; có giờ học buổi tối', () => {
  for (const [l, tran] of [[1, 5], [4, 5], [6, 6], [10, 6]] as const) {
    const c = con(l, { lopNgoai: [lop(5, h(9))] }), k = xepLich(yeuCau([c]));
    for (const d of [5, 6]) {
      assert.ok(ngay(k, c.id, d).filter((x) => ['hoat_dong', 'buoi_dot', 'lop_ngoai'].includes(x.loai)).length <= tran);
      assert.ok(ngay(k, c.id, d).some((x) => x.loai === 'bai_tap' && x.tu >= 1050), `lớp ${l} ngày ${d}`);
    }
  }
});
test('xem trước bài: có vào tối trước ngày đi học, không có tối thứ Sáu, thứ Bảy; bố mẹ tắt thì thôi', () => {
  const xem = (k: KetQua, d: number) => ngay(k, 'c4', d).some((x) => x.noiDung?.some((y) => y.startsWith('Xem trước bài')));
  const k = xepLich(yeuCau([con(4)]));
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((d) => xem(k, d)), [true, true, true, true, false, false, true]);
  const tat = xepLich(yeuCau([con(4, { xemTruocBai: false })]));
  assert.ok([0, 1, 2, 3, 4, 5, 6].every((d) => !xem(tat, d)));
});
test('việc 5 phút mỗi ngày của đợt: có ngày thường, bỏ ngày đã Đầy, hết đợt thì thôi', () => {
  const c = con(4, { mucTieu: { boMe: ['UT-B03'], dotDaHoc: [], utDaDat: [] }, lopNgoai: [lop(0, h(17, 15))], baiTap: { ngayHoc: 20, cuoiTuan: 30 } });
  const k = xepLich(yeuCau([c], { soTuan: 12 })), the = (w: number) => [0, 1, 2, 3, 4, 5, 6].filter((d) => ngay(k, 'c4', d, w).some((x) => x.ten === 'Thẻ hỏi đáp'));
  assert.ok(!the(0).includes(0) && the(0).length >= 5);
  assert.deepEqual(the(10), []);
});
test('họp gia đình mỗi tuần có kỹ năng chưa biết trước, có tiền và ý kiến của con; mọi kỹ năng bắt buộc có chỗ trên lịch', () => {
  const k = xepLich(yeuCau([con(4, { kyNang: { boi: 'roi', thoat_chay: 'chua', khi_lac: 'roi' } })]));
  const hop = (w: number) => [5, 6].flatMap((d) => ngay(k, 'c4', d, w)).find((x) => x.bienThe?.startsWith('HD05-12'))!;
  assert.match(hop(0).noiDung![1], /cháy/);
  assert.notEqual(hop(0).noiDung![1], hop(1).noiDung![1]);
  assert.ok(hop(0).noiDung!.some((x) => /tiền/.test(x)) && hop(0).noiDung!.some((x) => /ý kiến/.test(x)));
  assert.ok(k.kyNang[0].trenLich.length === 5 && k.kyNang[0].trenLich.every((x) => x.o));
  const hai = xepLich(yeuCau([con(2), con(6)], { giaDinh: nha() }));
  const tu = (id: string) => [5, 6].flatMap((d) => ngay(hai, id, d).filter((x) => x.bienThe?.startsWith('HD05-12')).map((x) => `${d}-${x.tu}`));
  assert.deepEqual(tu('c2'), tu('c6'));
});
