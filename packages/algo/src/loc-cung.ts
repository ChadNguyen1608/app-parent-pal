/** Lớp cứng và chế độ trông. */
import { kho, type BienThe } from './du-lieu.ts';
import { giaThangDau } from './chi-phi.ts';
import { phienToiDa } from './chung.ts';
import type { CheDoTrong, GiaDinh, HoSoCon } from './types.ts';

export interface UngVien { bt: BienThe; dieuKien?: string }

const coChu = (s: string, tu: string) => new RegExp(`(^|[^\\p{L}])(${tu})($|[^\\p{L}])`, 'iu').test(s);
/** [suy ra] Kho chưa có cờ "dụng cụ sắc"; đoán từ mô tả dụng cụ. */
const coDungCuSac = (b: BienThe) => coChu(b.equipment ?? '', 'dao|kéo|kim|cưa|búa|đục') || ['HD04-03', 'HD04-04'].includes(b.ma_hd);
const coBep = (b: BienThe) => (b.ma_hd === 'HD05-02' || b.ma_hd === 'HD05-16') && !b.ma.endsWith(':khong_bep');
const noi = (b: BienThe) => (b.location ?? 'o_nha').split(',').map((x) => x.trim());
export const trongNha = (b: BienThe) => noi(b).some((x) => x === 'o_nha' || x === 'trong_nha');
export const ngoaiTroi = (b: BienThe) => noi(b).includes('ngoai_troi');

/** Anh chị em trong nhà. Kho chưa có trường "cần có anh chị em" nên đọc theo tên biến thể. */
const anhEm = new WeakMap<HoSoCon, { co: boolean; emNho: boolean; hat: string }>();
export function ghiAnhEm(cacCon: HoSoCon[], ngayBatDau: string): void {
  for (const c of cacCon) anhEm.set(c, { co: cacCon.length > 1, emNho: cacCon.some((x) => x !== c && x.tuoi < c.tuoi), hat: `${c.id}|${c.tuoi}|${c.lop}|${c.thich.join(',')}|${ngayBatDau}` });
}

/** Phá hòa tất định theo hồ sơ (FNV-1a); không băm giờ giấc để lịch ổn định khi đổi giờ. */
export function bam(c: HoSoCon, khoa: string): number {
  let h = 2166136261;
  for (const x of `${anhEm.get(c)?.hat}|${khoa}`) h = Math.imul(h ^ x.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519);
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * [suy ra] Độ hợp tuổi: 0 giữa khoảng, 1 sát mép, 2 lệch (vùng thử, hoặc hoạt động trẻ nhỏ với con lớn).
 * Kho phần lớn để trống tuổi trên, nên hoạt động bắt đầu từ ≤ 4 tuổi coi là hợp đến 11, từ 5 tuổi đến 14.
 */
export function phuHop(c: HoSoCon, b: BienThe): number {
  const tu = b.tuoi_tu ?? 3;
  if (c.tuoi < tu) return 2;
  const den = b.tuoi_den ?? (tu <= 4 ? 11 : tu === 5 ? 14 : 99);
  if (c.tuoi > den) return 2;
  return c.tuoi === tu || (b.tuoi_den !== null && c.tuoi === den) ? 1 : 0;
}

export const VUOT_CHI = 'vượt mức chi của nhà';
/** F4 mở rộng: việc cần tập trung không dài hơn một phiên học ở nhà của lớp (30/40/45 phút). */
const qua = (c: HoSoCon, b: BienThe) => b.loai_tai === 'dau_oc' && (b.hon_hop_ren_luyen ?? 0) >= 50 && b.s_min > phienToiDa(c);

/** null = bị loại bởi lớp cứng; chuỗi = lý do. */
export function lyDoLoai(c: HoSoCon, g: GiaDinh, b: BienThe): string | null {
  const thu = b.thu_co_dieu_kien_tu;
  if (/anh chị em/i.test(b.ten) && !anhEm.get(c)?.co) return 'cần có anh chị em cùng chơi';
  if (/chuẩn bị vào lớp 1/i.test(b.ten) && c.lop >= 1) return 'đã vào lớp 1';
  if (/\(lớp 1\)/i.test(b.ten) && c.lop > 1) return 'dành cho lớp 1';
  if (/em nhỏ/i.test(b.ten) && !anhEm.get(c)?.emNho) return 'cần có em nhỏ trong nhà';
  if (b.tuoi_den !== null && c.tuoi > b.tuoi_den) return 'ngoài độ tuổi của biến thể';
  if (b.tuoi_tu !== null && c.tuoi < b.tuoi_tu && !(thu !== null && c.tuoi >= thu && b.dieu_kien_thu)) return 'chưa đến tuổi';
  const sk = c.sucKhoe.filter((s) => s.nguon === 'bo_me_noi');
  for (const s of sk) {
    if (s.loai === 'chan_thuong') {
      if (s.vung && b.vung_chiu_tai.includes(s.vung)) return `chịu tải vùng đang chấn thương (${s.vung})`;
      if (b.loai_tai === 'the_chat' && (!s.vung || (!b.vung_chiu_tai.length && /chấn thương/i.test(b.contra ?? '')))) return 'không hợp khi đang chấn thương';
    }
    if (s.loai === 'han_che_van_dong' && (b.intensity !== 'nhe' || b.loai_tai === 'the_chat')) return 'bác sĩ dặn hạn chế vận động';
    if (s.loai === 'can_nang_cao' && b.dieu_kien_tranh.includes('can_nang_cao')) return 'nhiều va đập, chưa hợp lúc này';
  }
  if (b.dieu_kien_tranh.some((x) => c.dieuKienTranh.includes(x))) return 'thuộc điều kiện cần tránh';
  if (c.khongThich.includes(b.ma_hd) || c.khongThich.includes(b.ma)) return 'con không thích';
  if (qua(c, b)) return 'một buổi dài hơn sức tập trung của lớp con';
  if (g.nganSachThang === undefined ? (b.cost_level ?? 0) > g.mucChi && !g.doDaCo?.includes(b.ma_hd) : giaThangDau(g, b) > g.nganSachThang) return VUOT_CHI;
  return null;
}

/** Mỗi hoạt động một biến thể hợp tuổi: mặc định → biến thể phù hợp khác → vùng thử có điều kiện (4.2). */
export function thuTuBienThe(c: HoSoCon, g: GiaDinh, maHd: string): UngVien[] {
  const hop = (kho().theoHd.get(maHd) ?? []).filter((b) => lyDoLoai(c, g, b) === null);
  const hang = (b: BienThe) => (b.tuoi_tu !== null && c.tuoi < b.tuoi_tu ? 2 : b.mac_dinh ? 0 : 1);
  return hop.sort((a, b) => hang(a) - hang(b) || a.ma.localeCompare(b.ma))
    .map((bt) => ({ bt, dieuKien: hang(bt) === 2 ? bt.dieu_kien_thu ?? undefined : undefined }));
}

/** Pal tự xếp được: không phải lớp có huấn luyện viên, không cần đi xa, không kéo dài giờ học (A5). */
export function tuXepDuoc(g: GiaDinh, b: BienThe): boolean {
  if (b.khoi_lich === 'hoc_them' || b.supervision === 'huan_luyen_vien' || b.ma_hd === 'HD02-14') return false;
  if (trongNha(b) && (b.space ?? 0) <= g.choTrongNha) return true;
  return ngoaiTroi(b) && (g.coSanChoi || g.khuAnToan);
}

/** Chế độ chặt nhất trong đoạn [tu, den]; giờ không khai coi là con tự ở nhà [suy ra]. */
export function cheDo(g: GiaDinh, ngay: number, tu: number, den: number): CheDoTrong {
  const muc = { bo_me: 0, nguoi_trong: 1, tu_o_nha: 2 } as const;
  let den2 = tu, ra: CheDoTrong = 'bo_me';
  for (const k of [...(g.trong[ngay] ?? [])].sort((a, b) => a.tu - b.tu)) {
    if (k.den <= tu || k.tu >= den) continue;
    if (k.tu > den2) return 'tu_o_nha';
    den2 = Math.max(den2, k.den);
    if (muc[k.cheDo] > muc[ra]) ra = k.cheDo;
  }
  return den2 >= den ? ra : 'tu_o_nha';
}

/** Địa điểm đặt được trong chế độ trông này, null = không hợp. */
export function choDat(g: GiaDinh, cd: CheDoTrong, b: BienThe): 'nha' | 'noi_khac' | null {
  const nha = trongNha(b) && (b.space ?? 0) <= g.choTrongNha;
  const ngoai = ngoaiTroi(b) && (g.coSanChoi || g.khuAnToan);
  if (cd !== 'bo_me') {
    if (b.can_nguoi_choi_cung === 'nguoi_lon' || coBep(b) || coDungCuSac(b)) return null;
    if (b.supervision === 'nguoi_lon_kem_sat' || b.supervision === 'huan_luyen_vien') return null;
  }
  if (cd === 'tu_o_nha') return nha && b.supervision === 'khong_can' && b.can_nguoi_choi_cung === 'khong' && b.participants === 'mot_minh' ? 'nha' : null;
  if (cd === 'nguoi_trong') return nha ? 'nha' : ngoai && g.khuAnToan ? 'noi_khac' : null;
  return nha ? 'nha' : ngoai ? 'noi_khac' : null;
}
