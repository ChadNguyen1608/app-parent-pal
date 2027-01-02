/** Nạp dữ liệu kho một lần; mọi nơi đọc qua đây. Giá trị biến thể = biến thể ghép lên hoạt động gốc (Phụ lục A.2). */
import { readdirSync, readFileSync } from 'node:fs';

export interface BienThe {
  ma: string; ma_hd: string; ten: string; tenHd: string; mac_dinh: boolean; group: string;
  participants: string; can_nguoi_choi_cung: string; supervision: string; khoi_lich: string; location: string;
  s_min: number; s_max: number; w_min: number | null; w_max: number | null; per_month_max: number | null;
  hon_hop_ren_luyen: number | null; hon_hop_giai_tri: number | null; hon_hop_nghi: number | null;
  loai_tai: string | null; intensity: string; van_dong_nhe: boolean | null; phut_tam_sau: number | null; dung_man_hinh: string;
  net: string[] | null; net_chinh: string[] | null; la_nep: boolean | null; phuong_an_mua: string | null; tod: string | null; loai_ngay: string;
  tuoi_tu: number | null; tuoi_den: number | null; thu_co_dieu_kien_tu: number | null; dieu_kien_thu: string | null;
  lam_chung_anh_chi_em: string | null; chenh_tuoi_toi_da: number | null;
  vung_chiu_tai: string[]; dieu_kien_tranh: string[]; contra: string; equipment: string; cost_level: number; space: number;
  moc_tim_hieu: number | null; nhom_trai_nghiem: string[] | null; to_chuc: string | null; tinh_chat: string | null; dong_tinh: string | null; age_min: number; age_max: number | null;
  /** Tuổi Phù Hợp (QD-59): khoảng tuổi app tự gợi ý; biến thể có tuổi riêng thì theo biến thể. */
  hop_tu: number; hop_den: number;
}
export interface GiaiDoan { ma: string; ma_bien_the: string; thu_tu: number; ten: string; cach_nhan_biet_xong: string | null; nhip_mac_dinh: number; thoi_luong_du_kien: number | null; phut_th: string | number | null; phut_thcs: string | number | null; phut_thpt: string | number | null; thoi_gian_chuan_bi: number | null; thoi_gian_don_dep: number | null }
export interface Dot { ma: string; cap: 'MN' | 'TH' | 'THCS' | 'THPT'; ten: string; thang: [number, number] | null; so_tuan: number; phut: [number, number]; buoi_moi_tuan: number; ut: string[]; he: boolean; nhom_b: boolean; dau_hieu?: string[]; bai?: [number, string][]; lop: number[]; hang_ngay?: { ten: string; phut: number } }
export interface Ut { ma_UT: string; nhom: string; ten: string; yeu_to: string[]; muc_theo_cap: Record<string, string> }

export interface KyNang { ma: string; ut: string; ten: string; cach_thu: string; neu_chua: string; bat_buoc_hoi: boolean; hoi_tu_tuoi: number }

/** QD-94, [MĐ]: môn dài là giáo án có nhiều buổi hơn số tuần một học kỳ xếp được, khi mỗi tuần một buổi cuối tuần. */
const BUOI_MOT_KY = 16, TUAN_HE = 12;
/** Môn dài: số buổi cả cấp và nhịp học hè (2–3 buổi mỗi tuần cho gọn trong hè). Không dài thì undefined. */
export const monDai = (bienThe: string): { soBuoi: number; nhipHe: number } | undefined => {
  const n = kho().giaoAn.get(bienThe)?.buoi.length ?? 0;
  return n > BUOI_MOT_KY ? { soBuoi: n, nhipHe: Math.min(3, Math.max(2, Math.ceil(n / TUAN_HE))) } : undefined;
};
/** Thời gian theo giáo án ở tuổi của con; không có giáo án thì undefined. */
export const giaoAnTuoi = (bienThe: string, tuoi: number) => kho().giaoAn.get(bienThe)?.thoi_gian.find((x) => tuoi >= x.tu && tuoi <= x.den);

/** Bài test của hoạt động (QD-88, QD-90). Khóa của `diem_toi_da` là mã Component, hoặc mã yếu tố khi yếu tố chưa chia Component. */
export interface BaiTest {
  ma: string; ten: string; cach: 'bai_do' | 'danh_sach' | 'thoi_quen' | 'quan_sat' | 'san_pham' | 'mo_ta'; hoat_dong: string[]; diem_toi_da: Record<string, number>; ai_cham: string; do_chac: 'A' | 'B' | 'C';
  /** bai_do: `moc` là kết quả cần đạt để được 2, 3, 4, 5 điểm. */
  don_vi?: string; thap_hon_tot?: boolean; moc_theo_tuoi?: { tu: number; den: number; moc: number[] }[];
  /** danh_sach, quan_sat: việc theo tuổi; `bat_buoc` là thứ tự các việc an toàn phải đạt. */
  viec?: { tu: number; den: number; viec: string[]; bat_buoc: number[] }[];
  /** san_pham: tiêu chí, và mức 3 nghĩa là gì ở từng tuổi. */
  tieu_chi?: string[]; yeu_cau_tuoi?: { tu: number; den: number; muc_3: string }[];
  /** thoi_quen: số lần cần có trong 4 tuần. */
  can_trong_4_tuan?: number; tu?: number; den?: number;
}

/** Giáo án theo buổi của một biến thể (QD-93): phút và số tuần mỗi chặng theo tuổi, lấy từ khóa học thật. */
export interface GiaoAn { ma: string; bien_the: string; ten: string; thoi_gian: { tu: number; den: number; phut: number; phut_it_nhat: number; tuan_moi_chang: number; buoi_hoc_tuan: number; buoi_choi_tuan: number }[]; /** Mỗi phần tử một buổi học. */ buoi: unknown[] }

export interface Kho {
  giaoAn: Map<string, GiaoAn>;
  kyNang: Record<'TH' | 'THCS' | 'THPT', KyNang[]>;
  bienThe: Map<string, BienThe>;
  dsBienThe: BienThe[];
  theoHd: Map<string, BienThe[]>;
  giaiDoan: Map<string, GiaiDoan[]>;
  /** Yếu tố của Target primary / supporting theo hoạt động. */
  primary: Map<string, Set<string>>;
  supporting: Map<string, Set<string>>;
  /** Component của Target primary theo hoạt động. */
  compChinh: Map<string, Set<string>>;
  baiTest: Map<string, BaiTest>;
  /** Mã yếu tố → mã trụ cột (7 trụ). */
  truCotCuaYeuTo: Map<string, string>;
  truCot: string[];
  ut: Map<string, Ut>;
  dot: Dot[];
}

const doc = (duong: string): any => JSON.parse(readFileSync(new URL(duong, import.meta.url), 'utf8'));
const KHO = '../../../app-design-document/Database-design-document/ai-data-gen/knowledge.';
const HOAT_DONG = new URL('../../../app-design-document/Database-design-document/activities/ai-data-gen/', import.meta.url);
/** Mỗi giáo án một file .json, sinh từ file .md ở activities/ (D-134, D-135). Khung chưa duyệt thì chưa dùng để xếp lịch (D-136). */
const docGiaoAn = (): GiaoAn[] => readdirSync(HOAT_DONG).filter((t) => t.startsWith('ACT.') && t.endsWith('.json')).sort()
  .map((t) => JSON.parse(readFileSync(new URL(t, HOAT_DONG), 'utf8'))).filter((g) => g.khung_trang_thai === 'da_duyet');
let luu: Kho | null = null;

export function kho(): Kho {
  if (luu) return luu;
  const hd = new Map<string, any>();
  for (const a of doc(`${KHO}hoat_dong.v5.json`)) if (a.trang_thai !== 'chuyen_sang_cong_cu') hd.set(a.code, a);
  const dsBienThe: BienThe[] = [];
  for (const b of doc(`${KHO}bien_the_hoat_dong.v1.json`)) {
    const a = hd.get(b.ma_hd);
    if (!a) continue;
    const o: any = { ...a };
    for (const [k, v] of Object.entries(b)) if (v !== null && k !== 'trang_thai' && k !== 'ai_suy_ra') o[k] = v;
    // Tuổi chỉ đọc ở cấp biến thể; ô trống của biến thể mặc định lấy age_min của hoạt động.
    o.tuoi_tu = b.tuoi_tu ?? a.tuoi_nho_nhat_bien_the ?? a.age_min ?? null;
    o.tuoi_den = b.tuoi_den ?? a.age_max ?? null;
    o.hop_tu = b.tuoi_tu ?? a.tuoi_phu_hop_tu ?? o.tuoi_tu ?? 3;
    o.hop_den = b.tuoi_den ?? a.tuoi_phu_hop_den ?? o.tuoi_den ?? 18;
    o.tenHd = a.name;
    o.vung_chiu_tai = o.vung_chiu_tai ?? [];
    o.dieu_kien_tranh = o.dieu_kien_tranh ?? [];
    dsBienThe.push(o);
  }
  const theoHd = new Map<string, BienThe[]>();
  for (const b of dsBienThe) theoHd.set(b.ma_hd, [...(theoHd.get(b.ma_hd) ?? []), b]);
  const giaiDoan = new Map<string, GiaiDoan[]>();
  for (const g of doc(`${KHO}giai_doan_bien_the.v1.json`)) giaiDoan.set(g.ma_bien_the, [...(giaiDoan.get(g.ma_bien_the) ?? []), g]);
  for (const ds of giaiDoan.values()) ds.sort((x, y) => x.thu_tu - y.thu_tu);
  const yeuToCuaTarget = new Map<string, string>(doc(`${KHO}target.v1.json`).map((t: any) => [t.ma, t.yeu_to]));
  const compCuaTarget = new Map<string, string | null>(doc(`${KHO}target.v1.json`).map((t: any) => [t.ma, t.component ?? null])), compChinh = new Map<string, Set<string>>();
  const primary = new Map<string, Set<string>>(), supporting = new Map<string, Set<string>>();
  for (const l of doc(`${KHO}hoat_dong_target.v1.json`)) {
    const dich = l.vai_tro === 'primary' ? primary : l.vai_tro === 'supporting' ? supporting : null;
    const yt = yeuToCuaTarget.get(l.ma_target);
    if (!dich || !yt) continue;
    if (!dich.has(l.ma_hd)) dich.set(l.ma_hd, new Set());
    dich.get(l.ma_hd)!.add(yt);
    const cm = l.vai_tro === 'primary' ? compCuaTarget.get(l.ma_target) : null;
    if (cm) compChinh.set(l.ma_hd, (compChinh.get(l.ma_hd) ?? new Set()).add(cm));
  }
  const truCotCuaYeuTo = new Map<string, string>(doc(`${KHO}yeu_to.v5.json`).map((y: any) => [y.code, y.core]));
  const ut = new Map<string, Ut>();
  for (const u of doc(`${KHO}uu_tien_ky_nang.v1.json`).ut) ut.set(u.ma_UT, u);
  luu = {
    giaoAn: new Map(docGiaoAn().map((g) => [g.bien_the, g])),
    bienThe: new Map(dsBienThe.map((b) => [b.ma, b])), dsBienThe, theoHd, giaiDoan, primary, supporting, compChinh, baiTest: new Map(doc(`${KHO}bai_test.v1.json`).map((b: BaiTest) => [b.ma, b])),
    truCotCuaYeuTo, truCot: [...new Set(truCotCuaYeuTo.values())].sort(), ut, dot: doc('../data/dot-giao-trinh.v1.json'), kyNang: doc('../data/kiem-ky-nang.v1.json'),
  };
  return luu;
}
