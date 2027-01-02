/**
 * Kiểm hồ sơ đã đủ để xếp lịch chưa (HĐ-4 của algo.hop-dong-pal-thuat-toan.md, trường DV- và thứ tự hỏi ở algo.dau-vao-goi-y-xep-lich.md mục 3, 4).
 * Số câu hỏi không cố định: hỏi tới khi đủ trường bắt buộc thì dừng, mỗi lượt tối đa 3 câu.
 * Bắt buộc (QD-77): tuổi, sức khỏe, giờ học, lớp học thêm, con ở với ai. Trường khác hỏi rồi mà bố mẹ chưa rõ thì ghi mã
 * vào `chuaRo`: không hỏi lại, vẫn xếp lịch bằng mặc định. Bốn câu phải hỏi một lần trước khi xếp: bơi từ 6 tuổi (QD-63), con thích gì, bố mẹ lo điều gì, mục tiêu muốn rèn (QD-86).
 */
import { readFileSync } from 'node:fs';
import { nguongNgu, PHUT_DI_TAM } from './chung.ts';
import { danhSach } from './ky-nang.ts';
import { goiYMucTieu } from './muc-tieu.ts';
import type { GoiYMucTieu, GiaDinh, HoSoCon, LopNgoai, YeuCau } from './types.ts';

/** DV-A16: điều bố mẹ đang lo. Biết hay gặp lúc nào thì mới chọn kỹ năng để rèn. */
export interface VanDe { loai: keyof typeof VAN_DE; khiNao?: 'viec_kho' | 'khong_thich' | 'met' | 'co_man_hinh' | 'chua_ro' }
const VAN_DE = { mat_tap_trung: ['mất tập trung', 'UT-B04'], bo_do: ['hay bỏ dở', 'UT-B03'], nhut_nhat: ['nhút nhát', 'UT-B06'], nong_gian: ['dễ nóng giận', 'UT-B05'],
  me_man_hinh: ['mê điện thoại, game', 'UT-B04'], hoc_qua_tai: ['học quá tải, chán học', 'UT-B05'] } as const;
const KHI_NAO = ['Khi việc khó', 'Khi không thích việc đó', 'Khi mệt, buồn ngủ', 'Khi có màn hình, đồ chơi bên cạnh', 'Chưa rõ'];
/** Mệt thì sửa giờ ngủ, giờ nghỉ, không thêm kỹ năng; việc khó thì rèn cách chia nhỏ và kiên trì; chán học vì không thích thì rèn tự học. */
const utCua = (v: VanDe): string | undefined => (v.khiNao === 'met' ? undefined : v.khiNao === 'viec_kho' && (v.loai === 'mat_tap_trung' || v.loai === 'hoc_qua_tai') ? 'UT-B03' : v.khiNao === 'khong_thich' && v.loai === 'hoc_qua_tai' ? 'UT-B01' : VAN_DE[v.loai][1]);

/** Chuyên đề bố mẹ tự nhắc tới (LT-11): du học, chuyển cấp (vào lớp 6 trường chất lượng cao…). Pal không tự hỏi có chuyên đề không. */
export type MaChuyenDe = 'CDE-01' | 'CDE-02';
interface CauChuyenDe { truong: string; ma: string; cau: string; nut: string[]; mot_lan: boolean }
let cauChuyenDe: Record<MaChuyenDe, CauChuyenDe[]> | undefined;
const hoiChuyenDe = (m: MaChuyenDe): CauChuyenDe[] => (cauChuyenDe ??= JSON.parse(readFileSync(new URL('../data/hoi-chuyen-de.v1.json', import.meta.url), 'utf8')) as Record<MaChuyenDe, CauChuyenDe[]>)[m] ?? [];

export interface GioNgu { ngu: number; day: number }
export type LopNhap = Omit<LopNgoai, 'batDau' | 'ketThuc' | 'diDen' | 'diVe'> & { batDau?: number; ketThuc?: number; diDen?: number | null; diVe?: number | null };
export type ConNhap = Partial<Omit<HoSoCon, 'id' | 'thucDay' | 'lopNgoai'>> & { id: string; lopNgoai?: LopNhap[]; gioNgu?: { ngayHoc: GioNgu; ngayNghi: GioNgu }; /** null = bố mẹ không lo điều gì. */ vanDe?: VanDe | null; /** DV-A10. */ chuyenDe?: MaChuyenDe[]; /** DV-A17: câu trả lời của chuyên đề, theo mã câu trong data/hoi-chuyen-de.v1.json. */ chuyenDeTl?: Record<string, string>; /** Mã trường đã hỏi mà bố mẹ chưa rõ, ví dụ DV-C05. */ chuaRo?: string[] };
export type NhaNhap = Partial<Omit<GiaDinh, 'trong'>> & { tinh?: string; chuaRo?: string[]; trong?: { ngayHoc?: GiaDinh['trong'][number]; cuoiTuan?: GiaDinh['trong'][number] } };
export interface HoSoNhap { ngayBatDau: string; soTuan?: number; cacCon: ConNhap[]; giaDinh: NhaNhap }

export interface CauHoi { truong: string; con?: string; cau: string; nut: string[]; batBuoc: boolean; /** Ở `nenHoiThem`: điền thì lịch tốt hơn ở điểm nào, để app hiện cạnh ô điền (DV-R15). */ loiIch?: string; /** Chỉ với DV-A12: mục tiêu ứng với từng nút, trừ nút cuối "Pal cứ chọn giúp" (ghi DV-A12 vào `chuaRo`). */ chon?: GoiYMucTieu[] }
export interface KetQuaKiem {
  ketQua: 'du' | 'du_voi_gia_dinh' | 'thieu';
  /** Trường bắt buộc còn thiếu. */
  thieu: { truong: string; con?: string }[];
  /** Lượt hỏi kế tiếp, tối đa 3 câu; rỗng khi đã đủ. */
  cauHoiTiep: CauHoi[];
  /** Mục "Thông tin nên bổ sung" (DV-R15): đã đủ để xếp nhưng biết thêm thì lịch sát hơn. App hiện để bố mẹ điền dần, không chặn, không hỏi dồn. */
  nenHoiThem: CauHoi[];
  giaDinh: { truong: string; con?: string; giaTri: unknown; lyDo: string }[];
  /** Chỉ có khi đã đủ. */
  yeuCau?: YeuCau;
}

const NGUOI = ['Bố mẹ', 'Người trông: ông bà, người giúp việc, anh chị lớn', 'Con tự ở nhà'];
/** Điền mục này thì lịch tốt hơn ở điểm nào (DV-R15). */
const LOI_ICH: Record<string, string> = {
  'DV-A03': 'Lịch theo đúng ngày nghỉ, ngày thi của tỉnh.', 'DV-A13': 'App bỏ qua việc con đã biết, rèn đúng việc con chưa làm được.', 'DV-A15': 'Giờ học ở nhà được chia đúng môn con thấy khó.',
  'DV-A16': 'App chọn đúng lúc và cách giúp con.', 'DV-B03': 'Có thêm hoạt động ngoài trời.', 'DV-B05': 'Giờ đi lại đúng thật, không còn là tạm tính.', 'DV-B06': 'App chỉ gợi ý đồ, lớp vừa với mức chi của nhà.',
  'DV-B07': 'App gợi ý đúng việc nhà mình có chỗ và có đồ.', 'DV-B12': 'Cuối tuần có sẵn giờ cả nhà chơi cùng.', 'DV-B13': 'App biết việc nào gần nhau để gợi ý gom vào một chuyến, đỡ đi lại.',
  'DV-C05': 'Giờ ngủ, giờ dậy đúng nếp của nhà.', 'DV-C06': 'Buổi tối chừa đúng giờ học bài.',
};
const DI = ['Dưới 10 phút', '10–20 phút', '20–40 phút', 'Trên 40 phút', 'Chưa biết'];
const lopTheoTuoi = (tuoi: number) => Math.max(0, Math.min(12, tuoi - 5));
const tuoiCua = (c: ConNhap) => c.tuoi ?? (c.lop ? c.lop + 5 : undefined);
const phutNgu = (g: GioNgu) => 1440 - g.ngu + g.day;

export function kiemHoSo(hs: HoSoNhap): KetQuaKiem {
  const g = hs.giaDinh, hoi: (CauHoi & { luot: number; thu: number })[] = [];
  const them = (luot: number, truong: string, thieu: boolean, batBuoc: boolean, cau: string, nut: string[] = [], con?: string, chon?: GoiYMucTieu[]) => {
    const ro = con ? hs.cacCon.find((x) => x.id === con)?.chuaRo : g.chuaRo;
    if (thieu && (batBuoc || !ro?.includes(truong))) hoi.push({ luot, thu: hoi.length, truong, ...(con ? { con } : {}), cau, nut, batBuoc, ...(chon ? { chon } : {}) });
  };
  hs.cacCon.forEach((c) => {
    const tuoi = tuoiCua(c), lop = c.lop ?? (c.tuoi === undefined ? undefined : lopTheoTuoi(c.tuoi));
    them(1, 'DV-A01', tuoi === undefined, true, 'Con năm nay mấy tuổi?', [], c.id);
    // Lớp lệch tuổi quá 1 năm thì hỏi lại, không tự chọn bên nào.
    them(1, 'DV-A02', c.tuoi !== undefined && c.lop !== undefined && Math.abs(c.lop - lopTheoTuoi(c.tuoi)) > 1, true, `Con ${c.tuoi} tuổi mà đang học lớp ${c.lop}, bố mẹ xem lại giúp tuổi hoặc lớp nhé?`, [], c.id);
    // Hỏi một lần (QD-86): bố mẹ nói chưa rõ thì thôi, không hỏi lại.
    const chuaHoi = (ma: string) => !c.chuaRo?.includes(ma);
    them(1, 'DV-A05', c.thich === undefined && chuaHoi('DV-A05'), true, 'Con đang thích làm gì nhất lúc rảnh?', [], c.id);
    them(1, 'DV-A04', c.sucKhoe === undefined, true, 'Có điều gì về sức khỏe cần lưu ý khi chọn hoạt động không?', ['Không có gì cần lưu ý', 'Cận thị hoặc mắt yếu', 'Đang chấn thương', 'Bác sĩ dặn hạn chế vận động', 'Khác'], c.id);
    them(1, 'DV-A04', !!c.sucKhoe?.some((s) => s.loai === 'chan_thuong' && !s.vung), true, 'Con đang đau hoặc chấn thương ở vùng nào?', ['Cổ chân', 'Gối', 'Cổ tay', 'Vai', 'Lưng', 'Khác'], c.id);
    them(3, 'DV-C01', !c.truong, true, 'Con vào học lúc mấy giờ, thường được đón lúc mấy giờ? Bố mẹ có thể gửi ảnh thời khóa biểu.', [], c.id);
    them(3, 'DV-C02', !c.lopNgoai, true, 'Con có đi học thêm hay CLB nào không?', ['Không có', 'Có, để thêm'], c.id);
    for (const l of c.lopNgoai ?? []) {
      them(3, 'DV-C02', l.batDau === undefined || l.ketThuc === undefined, true, `Lớp "${l.ten}" bắt đầu và kết thúc lúc mấy giờ?`, [], c.id);
      them(4, 'DV-B05', l.diaDiem !== 'nha' && (l.diDen === undefined || l.diVe === undefined), false, `Đi đến lớp "${l.ten}" và về nhà mất khoảng bao lâu, tính cả lúc chờ đón?`, DI, c.id);
    }
    // DV-B13: luôn ở lượt cuối để không chen vào các câu đang hỏi; bố mẹ điền dần (DV-R15).
    for (const l of (c.lopNgoai ?? []).filter((x, i, ds) => x.diaDiem !== 'nha' && ds.findIndex((y) => y.ten === x.ten) === i)) {
      const khac = [...new Map(hs.cacCon.flatMap((k) => k.lopNgoai ?? []).filter((x) => x.id !== l.id && x.ten !== l.ten && x.diaDiem !== 'nha').map((x) => [x.ten, `Gần lớp "${x.ten}"`])).values()];
      them(9, 'DV-B13', l.ganVoi === undefined, false, `Lớp "${l.ten}" gần nơi nào?`, ['Gần nhà', 'Gần trường', ...khac, 'Không gần nơi nào'], c.id);
    }
    them(4, 'DV-B05', !!c.truong?.some(Boolean) && c.diTruong === undefined, false, 'Từ nhà đến trường mất khoảng bao lâu, tính cả lúc chờ đón?', DI, c.id);
    if (tuoi !== undefined && lop !== undefined) {
      const ds = danhSach({ lop, tuoi } as HoSoCon);
      for (const k of ds.filter((x) => x.bat_buoc_hoi && tuoi >= x.hoi_tu_tuoi)) them(5, 'DV-A13', c.kyNang?.[k.ma] === undefined && !(c.chuaRo?.includes('DV-A13')), true, `Con đã ${k.ten.toLowerCase()} chưa?`, ['Được rồi', 'Biết chút ít', 'Chưa biết', 'Chưa rõ'], c.id);
      them(5, 'DV-A13', ds.some((k) => !k.bat_buoc_hoi && c.kyNang?.[k.ma] === undefined), false, 'Con đã tự làm được việc nào dưới đây?', ds.filter((k) => !k.bat_buoc_hoi).map((k) => k.ten), c.id);
    }
    them(5, 'DV-A15', !c.monKho, false, 'Con học môn nào nhẹ nhàng, môn nào thấy khó?', [], c.id);
    const chuaChon = !c.mucTieu?.boMe?.length && !c.mucTieu?.dot;
    them(5, 'DV-A16', c.vanDe === undefined && chuaHoi('DV-A16'), chuaChon, 'Gần đây bố mẹ có lo điều gì ở con không?', ['Không', ...Object.values(VAN_DE).map(([t]) => t[0].toUpperCase() + t.slice(1)), 'Khác'], c.id);
    them(5, 'DV-A16', !!c.vanDe && !c.vanDe.khiNao && c.vanDe.loai !== 'me_man_hinh', false, `Con ${c.vanDe ? VAN_DE[c.vanDe.loai][0] : ''} nhiều nhất lúc nào?`, KHI_NAO, c.id);
    // Mục tiêu hỏi sau cùng, khi đã biết điều con thích và điều bố mẹ lo, để đề xuất có lý do riêng của con (QD-86).
    if (chuaChon && chuaHoi('DV-A12') && !(c.vanDe && utCua(c.vanDe)) && lop !== undefined && tuoi !== undefined && tuoi >= 3 && c.lopNgoai && c.truong && g.trong?.ngayHoc?.length && (c.thich || !chuaHoi('DV-A05')) && (c.vanDe !== undefined || !chuaHoi('DV-A16'))) {
      const chon = goiYMucTieu({ lop, tuoi, thich: c.thich ?? [], lopNgoai: c.lopNgoai as LopNgoai[], mucTieu: c.mucTieu ?? {} }, hs.ngayBatDau, c.truong.some(Boolean) && g.trong.ngayHoc.some((x) => x.cheDo === 'tu_o_nha' && x.den > 660));
      if (chon.length) them(6, 'DV-A12', true, true, 'Kỳ này bố mẹ muốn con rèn kỹ năng nào trước?', [...chon.map((x) => `${x.ten}. ${x.lyDo}`), 'Pal cứ chọn giúp'], c.id, chon);
    }
    for (const x of (c.chuyenDe ?? []).flatMap(hoiChuyenDe)) them(5, x.truong, !(c.chuaRo?.includes(x.truong) || (x.truong === 'DV-A03' ? g.tinh || g.chuaRo?.includes('DV-A03') : c.chuyenDeTl?.[x.ma])), x.mot_lan, x.cau, x.nut, c.id);
    const duoi = c.gioNgu && lop !== undefined && Math.min(phutNgu(c.gioNgu.ngayHoc), phutNgu(c.gioNgu.ngayNghi)) < nguongNgu({ lop } as HoSoCon);
    them(6, 'DV-C05', !c.gioNgu, false, 'Con thường đi ngủ và dậy lúc mấy giờ, ngày đi học và ngày nghỉ?', [], c.id);
    them(6, 'DV-C05', !!duoi, true, 'Giờ ngủ này ngắn quá so với tuổi của con, bố mẹ xem lại giúp nhé?', [], c.id);
    them(6, 'DV-C06', !c.baiTap, false, 'Con thường học buổi tối khoảng bao lâu?', ['Không có', '15 phút', '30 phút', '1 giờ', 'Hơn 1 giờ'], c.id);
  });
  them(2, 'DV-B02', !g.trong?.ngayHoc?.length, true, 'Ngày đi học, từ lúc tan trường tới tối con ở với ai?', NGUOI);
  them(2, 'DV-B03', g.khuAnToan === undefined, false, 'Gần nhà có khu vui chơi an toàn mà con tự ra chơi được không?', ['Có', 'Không']);
  them(3, 'DV-A03', !g.tinh && !hs.cacCon.some((c) => c.chuyenDe?.includes('CDE-02')), false, 'Con học ở tỉnh, thành nào?');
  them(6, 'DV-B02', !g.trong?.cuoiTuan?.length, true, 'Cuối tuần con ở với ai?', NGUOI);
  them(7, 'DV-B12', g.choiTapThe === undefined, false, 'Cuối tuần bố mẹ chơi cùng con 1–2 lần, mỗi lần 40–60 phút được không?', ['Được', 'Tuần được tuần không', 'Đi làm xa']);
  them(7, 'DV-B06', g.nganSachThang === undefined && g.mucChi === undefined, false, 'Mỗi tháng nhà mình dành khoảng bao nhiêu cho hoạt động của các con?', []);
  them(7, 'DV-B07', g.doDaCo === undefined && g.coSanChoi === undefined, false, 'Nhà mình có sẵn chỗ hoặc đồ nào sau đây?', ['Sân, công viên gần', 'Xe đạp', 'Bàn cờ, board game', 'Dụng cụ vẽ']);

  const xep = hoi.sort((a, b) => a.luot - b.luot || Number(b.batBuoc) - Number(a.batBuoc) || a.thu - b.thu);
  const bo = ({ luot: _l, thu: _t, ...x }: (typeof hoi)[number]): CauHoi => x;
  const can = xep.filter((x) => x.batBuoc), thieu = can.map(({ truong, con }) => ({ truong, ...(con ? { con } : {}) }));
  // Lượt kế tiếp: các câu bắt buộc sớm nhất, còn chỗ thì hỏi luôn câu tùy chọn cùng lượt; không hỏi lượt chỉ toàn câu tùy chọn.
  const dau = can.slice(0, 3), cuoi = dau.at(-1)?.luot ?? 0;
  const tuyChon = xep.filter((x) => !x.batBuoc && dau.some((y) => y.luot === x.luot) && (dau.length === can.length || x.luot <= cuoi));
  const cauHoiTiep = [...dau, ...tuyChon.slice(0, 3 - dau.length)].sort((a, b) => a.luot - b.luot || a.thu - b.thu).map(bo);
  const nenHoiThem = xep.filter((x) => !x.batBuoc).map(bo).map((x) => ({ ...x, ...(LOI_ICH[x.truong] ? { loiIch: LOI_ICH[x.truong] } : {}) }));
  if (thieu.length) return { ketQua: 'thieu', thieu, cauHoiTiep, nenHoiThem: [], giaDinh: [] };

  const giaDinh: KetQuaKiem['giaDinh'] = [];
  const gia = <T>(truong: string, giaTri: T, lyDo: string, con?: string): T => { giaDinh.push({ truong, ...(con ? { con } : {}), giaTri, lyDo }); return giaTri; };
  const cacCon = hs.cacCon.map((c): HoSoCon => {
    const tuoi = c.tuoi ?? gia('DV-A01', tuoiCua(c)!, 'Bố mẹ mới nêu lớp nên suy ra tuổi.', c.id);
    const lop = c.lop ?? gia('DV-A02', lopTheoTuoi(c.tuoi!), 'Bố mẹ chưa nêu lớp nên suy từ tuổi.', c.id);
    const chuaBiet = (x: number | null | undefined) => x ?? null;
    if ((c.diTruong ?? null) === null || c.lopNgoai?.some((l) => l.diaDiem !== 'nha' && ((l.diDen ?? null) === null || (l.diVe ?? null) === null))) gia('DV-B05', PHUT_DI_TAM, `Chưa rõ thời gian đi lại nên tạm tính ${PHUT_DI_TAM} phút mỗi chiều, nhắc bố mẹ sửa lại.`, c.id);
    const batBuoc = danhSach({ lop, tuoi } as HoSoCon).filter((k) => k.bat_buoc_hoi && tuoi >= k.hoi_tu_tuoi && c.kyNang?.[k.ma] === undefined);
    const kyNang = { ...c.kyNang, ...Object.fromEntries(batBuoc.map((k) => [k.ma, 'chua_ro' as const])) };
    if (Object.values(kyNang).includes('chua_ro')) gia('DV-A13', 'chua', 'Kỹ năng bố mẹ chưa rõ thì xếp như con chưa biết.', c.id);
    const baiTap = c.baiTap ?? gia('DV-C06', { ngayHoc: lop * 10, cuoiTuan: lop * 10 }, 'Chưa rõ giờ học buổi tối nên lấy 10 phút nhân với số lớp.', c.id);
    // Chưa rõ giờ ngủ: dậy trước giờ rời nhà 60 phút nhưng không muộn hơn 7:00 (con học ca chiều vẫn dậy buổi sáng), ngày nghỉ muộn hơn 45 phút; số giờ ngủ theo mức của tuổi.
    const vao = Math.min(...c.truong!.flatMap((t) => (t ? [t.vao] : []))), day = Number.isFinite(vao) ? Math.min(420, Math.floor((vao - (c.diTruong ?? PHUT_DI_TAM) - 60) / 15) * 15) : 405;
    if (!c.gioNgu) gia('DV-C05', { ngayHoc: day, ngayNghi: day + 45 }, 'Chưa rõ giờ ngủ nên tính theo tuổi và giờ vào học.', c.id);
    const utVanDe = c.vanDe && !c.mucTieu?.boMe?.length && !c.mucTieu?.dot ? utCua(c.vanDe) : undefined;
    return {
      ...c, kyNang, tuoi, lop, sucKhoe: c.sucKhoe!, dieuKienTranh: c.dieuKienTranh ?? [], khongThich: c.khongThich ?? [], dangChay: c.dangChay ?? [],
      thich: c.thich ?? gia('DV-A05', [], 'Chưa rõ con thích gì nên tháng đầu cho con thử nhiều nhóm.', c.id),
      mucTieu: { dotDaHoc: [], utDaDat: [], ...c.mucTieu, ...(utVanDe ? { boMe: [utVanDe], lyDoBoMe: `Bố mẹ lo con ${VAN_DE[c.vanDe!.loai][0]} nên rèn kỹ năng này trước.` } : {}) }, truong: c.truong!, diTruong: chuaBiet(c.diTruong), hocHaiBuoi: c.hocHaiBuoi ?? c.truong!.some((t) => t && t.ra > 780),
      lopNgoai: c.lopNgoai!.map((l) => ({ ...l, batDau: l.batDau!, ketThuc: l.ketThuc!, diDen: l.diaDiem === 'nha' ? 0 : chuaBiet(l.diDen), diVe: l.diaDiem === 'nha' ? 0 : chuaBiet(l.diVe) })),
      baiTap, thucDay: c.gioNgu ? { ngayHoc: c.gioNgu.ngayHoc.day, ngayNghi: c.gioNgu.ngayNghi.day } : { ngayHoc: day, ngayNghi: day + 45 },
      ...(c.gioNgu ? { ngu: { ngayHoc: phutNgu(c.gioNgu.ngayHoc), ngayNghi: phutNgu(c.gioNgu.ngayNghi) } } : {}),
    };
  });
  for (const c of cacCon) for (const k of ['gioNgu', 'vanDe', 'chuaRo', 'chuyenDe', 'chuyenDeTl'] as const) delete (c as Partial<ConNhap>)[k];
  if (!g.tinh) gia('DV-A03', null, 'Chưa rõ tỉnh, thành nên dùng lịch năm học chung.');
  const { tinh: _tinh, chuaRo: _ro, trong, ...nha } = g;
  const yeuCau: YeuCau = {
    hopDong: 'v2', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: hs.ngayBatDau, soTuan: hs.soTuan ?? 8, cacCon,
    giaDinh: {
      soNguoiDua: 1, tuanDacBiet: [], choTrongNha: 6, ...nha,
      khuAnToan: g.khuAnToan ?? gia('DV-B03', false, 'Chưa rõ khu chơi gần nhà nên coi là chưa có.'),
      mucChi: g.mucChi ?? (g.nganSachThang === undefined ? gia('DV-B06', 1 as const, 'Chưa rõ mức chi nên chỉ chọn hoạt động ít tốn kém.') : 1),
      coSanChoi: g.coSanChoi ?? gia('DV-B07', false, 'Chưa rõ nhà có sân hay công viên gần không nên ưu tiên hoạt động trong nhà.'),
      trong: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? trong!.ngayHoc! : trong!.cuoiTuan!)),
    },
  };
  return { ketQua: giaDinh.length ? 'du_voi_gia_dinh' : 'du', thieu: [], cauHoiTiep: [], nenHoiThem, giaDinh, yeuCau };
}
