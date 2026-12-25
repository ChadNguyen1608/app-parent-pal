import type { GiaDinh, HoSoCon, Khoi, NgayTuan } from './types.ts';

export const NGAY: NgayTuan[] = [0, 1, 2, 3, 4, 5, 6];
export const TEN_NGAY = ['thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy', 'Chủ nhật'];

/** Khối nội bộ: `o` = con đang ở đâu sau khối này (quyết định khoảng hở kế tiếp có ở nhà không). */
/** `cuaDot` = việc hằng ngày của đợt nào, hết đợt thì bỏ. */
export type KhoiTrong = Khoi & { o?: 'nha' | 'ngoai'; cuaDot?: string };

export type Cap = 'MN' | 'TH' | 'THCS' | 'THPT';
export const capHoc = (c: HoSoCon): Cap => (c.lop <= 0 ? 'MN' : c.lop <= 5 ? 'TH' : c.lop <= 9 ? 'THCS' : 'THPT');
export const nguongNgu = (c: HoSoCon): number => ({ MN: 480, TH: 480, THCS: 420, THPT: 360 })[capHoc(c)];
/** Mức tối thiểu khuyến nghị; dưới 6 tuổi [suy ra] 10 giờ. */
export const nguKhuyenNghi = (c: HoSoCon): number => (c.tuoi < 6 ? 600 : c.tuoi <= 12 ? 540 : 480);

export const phutDai = (k: { tu: number; den: number }) => k.den - k.tu;
export const tron5 = (p: number) => Math.ceil(p / 5) * 5;
export const thangCua = (ngay: string, tuan = 0): number => new Date(Date.parse(`${ngay}T00:00:00Z`) + tuan * 7 * 864e5).getUTCMonth() + 1;

export function khoi(tu: number, den: number, loai: Khoi['loai'], ten: string, them: Partial<KhoiTrong> = {}): KhoiTrong {
  const macDinh: Record<string, [Khoi['honHop'], Khoi['loaiTai']]> = {
    bai_tap: [[90, 10, 0], 'dau_oc'], buoi_dot: [[70, 20, 10], 'dau_oc'], truong: [[90, 10, 0], 'dau_oc'],
    choi_tu_do: [[0, 100, 0], 'nhe'], choi_cung: [[0, 80, 20], 'nhe'], di_chuyen: [[0, 75, 25], 'nhe'], khoa: [[0, 75, 25], 'nhe'],
  };
  const [honHop, loaiTai] = macDinh[loai] ?? [[0, 0, 100], 'nhe'];
  return { tu, den, loai, ten, diaDiem: 'nha', honHop: [...honHop] as Khoi['honHop'], loaiTai, ...them };
}

export const giaoNhau = (a: { tu: number; den: number }, b: { tu: number; den: number }) => a.tu < b.den && b.tu < a.den;
export function chen(ds: KhoiTrong[], k: KhoiTrong): void {
  let i = 0;
  while (i < ds.length && ds[i].tu < k.tu) i++;
  ds.splice(i, 0, k);
}

export interface Khoang { tu: number; den: number; truoc?: KhoiTrong; sau?: KhoiTrong; o: 'nha' | 'ngoai' }
/** Các khoảng chưa có khối. */
export function khoangHo(ds: KhoiTrong[]): Khoang[] {
  const ra: Khoang[] = [];
  let den = 0, truoc: KhoiTrong | undefined, o: 'nha' | 'ngoai' = 'nha';
  for (const k of ds) {
    if (k.tu > den) ra.push({ tu: den, den: k.tu, truoc, sau: k, o });
    if (k.den > den) { den = k.den; truoc = k; }
    if (k.o) o = k.o;
  }
  if (den < 1440) ra.push({ tu: den, den: 1440, truoc, o });
  return ra;
}

export const laHocThuan = (k: Khoi) =>
  k.loai === 'bai_tap' || k.loai === 'buoi_dot' || (k.loai === 'lop_ngoai' && k.honHop[0] >= 60 && k.loaiTai === 'dau_oc')
  || ((k.loai === 'hoat_dong' || k.loai === 'nep') && k.honHop[0] >= 60 && k.loaiTai === 'dau_oc');

const NGHI_THAT = new Set(['nghi', 'choi_tu_do', 'choi_cung', 'phuc_hoi', 'goi_y_ngan']);
/** F4: độ dài tối đa một phiên học ở nhà. */
/** QD-61: số việc tối đa một ngày cuối tuần (tính cả buổi của đợt, họp gia đình và lớp ngoài). */
export const viecCuoiTuan = (c: HoSoCon, g: GiaDinh) => (c.lop <= 5 ? 5 : 6) + (nghiengRen(g) ? 1 : 0);
/** QD-66 (chờ duyệt): bố mẹ đặt phần rèn luyện từ 40% thì ngày đi học và cuối tuần nhận thêm một việc; sàn chơi, ngủ, nghỉ giữ nguyên. */
export const nghiengRen = (g: GiaDinh) => (g.familyBar?.renLuyen ?? 0) >= 40 && g.familyBar!.thuGian < 45;
/** Tên tạm của khung chơi tập thể trong tuần mẫu (QD-68); tên thật điền theo từng tuần. */
export const CHO_TAP_THE = 'Chơi tập thể';
export const laViec = (k: Khoi) => k.loai === 'hoat_dong' || k.loai === 'buoi_dot' || k.loai === 'lop_ngoai';
/** QD-62 [suy ra]: phút xem trước bài hôm sau. */
export const phutXemTruoc = (c: HoSoCon) => (c.lop <= 0 || c.xemTruocBai === false ? 0 : c.lop <= 3 ? 5 : c.lop <= 5 ? 10 : 15);
export const phienToiDa = (c: HoSoCon) => (c.lop <= 3 ? 30 : c.lop <= 5 ? 40 : 45);
/** Số cặp khối học thuần liên tiếp không có 15' nghỉ thật liền mạch (di chuyển, bữa ăn không tính). */
export function viPhamC3(ds: KhoiTrong[]): [KhoiTrong, KhoiTrong][] {
  const ra: [KhoiTrong, KhoiTrong][] = [];
  let truoc: KhoiTrong | undefined, nghi = 0, dai = 0, den = 0;
  for (const k of ds) {
    if (truoc && k.tu > den) nghi += k.tu - den;
    den = Math.max(den, k.den);
    if (laHocThuan(k)) {
      if (truoc && Math.max(dai, nghi) < (truoc.loai === 'bai_tap' && k.loai === 'bai_tap' ? 5 : 15)) ra.push([truoc, k]);
      truoc = k; nghi = 0; dai = 0;
    } else if (NGHI_THAT.has(k.loai)) nghi += k.den - k.tu;
    else { dai = Math.max(dai, nghi); nghi = 0; }
  }
  return ra;
}

/** Phút chơi tự do còn lại: các khoảng hở ở nhà từ 15' trở lên. */
export const phutChoi = (ds: KhoiTrong[]) => khoangHo(ds).filter((g) => g.o === 'nha' && g.den - g.tu >= 15).reduce((s, g) => s + g.den - g.tu, 0);
