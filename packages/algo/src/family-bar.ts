/**
 * Family Bar (QD-70, QD-71): ngủ và sinh hoạt đứng riêng; phần còn lại của ngày là 100%, chia Học tập / Rèn luyện / Giải trí
 * theo ba loại ngày. Tỷ lệ mặc định chủ sản phẩm duyệt 26/12/2026, chưa có nguồn nghiên cứu.
 */
import type { FamilyBar, HoSoCon, Khoi, TyLe, YeuCau } from './types.ts';

export type LoaiNgay = 'ngayHoc' | 'cuoiTuan' | 'he';
export type PhanBar = 'ngu' | 'sinh_hoat' | 'hoc_tap' | 'ren_luyen' | 'giai_tri';

/** Mầm non chưa có tỷ lệ mặc định. */
export const barMacDinh = (lop: number): Record<LoaiNgay, TyLe> | null => (lop <= 0 ? null : {
  ngayHoc: lop <= 3 ? { hocTap: 75, renLuyen: 5, giaiTri: 20 } : { hocTap: 80, renLuyen: 5, giaiTri: 15 },
  cuoiTuan: { hocTap: 20, renLuyen: 45, giaiTri: 35 },
  he: { hocTap: 35, renLuyen: 30, giaiTri: 35 },
});

export const barCua = (yc: YeuCau): FamilyBar | undefined => (yc.taiKhoan === 'subscribe' ? yc.giaDinh.familyBar : undefined);
export const tyLe = (yc: YeuCau, c: HoSoCon, loai: LoaiNgay): TyLe | null => (yc.taiKhoan === 'subscribe' ? barCua(yc)?.[loai] ?? barMacDinh(c.lop)?.[loai] ?? null : null);
/** QD-66: bố mẹ tự đặt Rèn luyện của loại ngày này cao hơn mức mặc định từ 5 điểm phần trăm. Đặt giải trí từ 45% thì không tính. */
export const renLuyenCao = (yc: YeuCau, c: HoSoCon, loai: LoaiNgay): boolean => {
  const dat = barCua(yc)?.[loai], goc = barMacDinh(c.lop)?.[loai];
  return !!dat && !!goc && dat.renLuyen >= goc.renLuyen + 5 && dat.giaiTri < 45;
};
/** [suy ra] Thứ Bảy, Chủ nhật trong hè dùng tỷ lệ cuối tuần. */
export const loaiNgay = (d: number, diHoc: boolean, loaiTuan: string): LoaiNgay => (diHoc ? 'ngayHoc' : loaiTuan === 'he' && d < 5 ? 'he' : 'cuoiTuan');

/** Mỗi khối thuộc phần nào. Cả giờ ở trường là học tập, kể cả ăn trưa và nghỉ trưa ở trường; học thêm là rèn luyện. */
export function phanBar(k: Pick<Khoi, 'loai' | 'diaDiem' | 'ten'>): PhanBar {
  switch (k.loai) {
    case 'ngu': return 'ngu';
    case 'truong': case 'bai_tap': return 'hoc_tap';
    case 'an': return k.diaDiem === 'truong' ? 'hoc_tap' : 'sinh_hoat';
    case 've_sinh': case 'di_chuyen': case 'khoa': case 'nep': return 'sinh_hoat';
    case 'hoat_dong': case 'buoi_dot': case 'lop_ngoai': return 'ren_luyen';
    // Chơi 10–15' riêng với bố mẹ là giải trí; hoạt động tập thể cuối tuần là rèn luyện.
    case 'choi_cung': return /^(Chơi tập thể$|Cả nhà: |Cùng người thân: )/.test(k.ten) ? 'ren_luyen' : 'giai_tri';
    default: return 'giai_tri';
  }
}

/** Phút từng phần; khoảng chưa có khối tính là giải trí. */
export function phutBar(ds: Pick<Khoi, 'loai' | 'diaDiem' | 'ten' | 'tu' | 'den'>[]): Record<PhanBar, number> {
  const ra: Record<PhanBar, number> = { ngu: 0, sinh_hoat: 0, hoc_tap: 0, ren_luyen: 0, giai_tri: 0 };
  let co = 0;
  for (const k of ds) { ra[phanBar(k)] += k.den - k.tu; co += k.den - k.tu; }
  ra.giai_tri += 1440 - co;
  return ra;
}

/**
 * Phút nên có của từng phần. Ngày đi học: giờ trường và bài tập là cố định, phần còn lại chia Rèn luyện và Giải trí theo tỷ lệ
 * (đúng cả khi con học một buổi) [suy ra].
 */
export function mucBar(ds: Parameters<typeof phutBar>[0], tl: TyLe, diHoc: boolean): { hocTap: number; renLuyen: number; giaiTri: number } {
  const p = phutBar(ds), nen = 1440 - p.ngu - p.sinh_hoat;
  if (!diHoc) return { hocTap: Math.round(nen * tl.hocTap / 100), renLuyen: Math.round(nen * tl.renLuyen / 100), giaiTri: Math.round(nen * tl.giaiTri / 100) };
  const con = Math.max(0, nen - p.hoc_tap), ren = Math.round(con * tl.renLuyen / Math.max(1, tl.renLuyen + tl.giaiTri));
  return { hocTap: p.hoc_tap, renLuyen: ren, giaiTri: con - ren };
}

/** Giờ học thật ở trường, dùng làm mức cao nhất cho học ở nhà ngày nghỉ: 7 tiết × 35' tiểu học, 7 tiết × 45' từ lớp 6. */
export const tranHocNha = (c: HoSoCon) => (c.lop <= 5 ? 245 : 315);

/** Việc trong giờ học ban ngày của ngày nghỉ: con chọn thứ tự, không dạy thêm văn hóa cho tiểu học. */
const VIEC = {
  doc: { ten: 'đọc sách', honHop: [50, 40, 10] }, anh: { ten: 'tiếng Anh', honHop: [60, 40, 0] },
  du_an: { ten: 'dự án nhỏ', honHop: [50, 50, 0] }, on: { ten: 'ôn nhẹ', honHop: [80, 20, 0] },
} as const;
export const viecHoc = (c: HoSoCon, d: number, i: number) => {
  const ds = c.lop <= 9 ? [VIEC.doc, VIEC.anh, VIEC.du_an, VIEC.on] : [VIEC.on, VIEC.anh, VIEC.doc, VIEC.du_an];
  // Môn khó ôn ở phiên đầu tiên của ngày, lúc con tỉnh táo nhất (DV-A15); vẫn là ôn nhẹ, không dạy thêm.
  if (c.monKho?.length && i === 0) return { ...VIEC.on, kho: `Ôn môn khó: ${c.monKho.join(', ')}` };
  return { ...ds[(d + i) % 4], kho: undefined };
};
