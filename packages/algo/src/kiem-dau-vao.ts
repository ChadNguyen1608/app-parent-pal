/**
 * Kiểm hồ sơ đã đủ để xếp lịch chưa (HĐ-4 của algo.hop-dong-pal-thuat-toan.md, trường DV- và thứ tự hỏi ở algo.dau-vao-goi-y-xep-lich.md mục 3, 4).
 * Số câu hỏi không cố định: hỏi tới khi đủ trường bắt buộc thì dừng, mỗi lượt tối đa 3 câu.
 * `undefined` = chưa hỏi; `null` ở thời gian đi lại = đã hỏi mà bố mẹ chưa biết (khoảng hở bị khóa, DV-R12).
 */
import { nguongNgu } from './chung.ts';
import { danhSach } from './ky-nang.ts';
import type { GiaDinh, HoSoCon, LopNgoai, YeuCau } from './types.ts';

export interface GioNgu { ngu: number; day: number }
export type LopNhap = Omit<LopNgoai, 'batDau' | 'ketThuc' | 'diDen' | 'diVe'> & { batDau?: number; ketThuc?: number; diDen?: number | null; diVe?: number | null };
export type ConNhap = Partial<Omit<HoSoCon, 'id' | 'thucDay' | 'lopNgoai'>> & { id: string; lopNgoai?: LopNhap[]; gioNgu?: { ngayHoc: GioNgu; ngayNghi: GioNgu } };
export type NhaNhap = Partial<Omit<GiaDinh, 'trong'>> & { tinh?: string; trong?: { ngayHoc?: GiaDinh['trong'][number]; cuoiTuan?: GiaDinh['trong'][number] } };
export interface HoSoNhap { ngayBatDau: string; soTuan?: number; cacCon: ConNhap[]; giaDinh: NhaNhap }

export interface CauHoi { truong: string; con?: string; cau: string; nut: string[]; batBuoc: boolean }
export interface KetQuaKiem {
  ketQua: 'du' | 'du_voi_gia_dinh' | 'thieu';
  /** Trường bắt buộc còn thiếu. */
  thieu: { truong: string; con?: string }[];
  /** Lượt hỏi kế tiếp, tối đa 3 câu; rỗng khi đã đủ. */
  cauHoiTiep: CauHoi[];
  /** Đã đủ để xếp nhưng biết thêm thì lịch sát hơn; hỏi dần, không chặn. */
  nenHoiThem: CauHoi[];
  giaDinh: { truong: string; con?: string; giaTri: unknown; lyDo: string }[];
  /** Chỉ có khi đã đủ. */
  yeuCau?: YeuCau;
}

const NGUOI = ['Bố mẹ', 'Người trông: ông bà, người giúp việc, anh chị lớn', 'Con tự ở nhà'];
const DI = ['Dưới 10 phút', '10–20 phút', '20–40 phút', 'Trên 40 phút', 'Chưa biết'];
const lopTheoTuoi = (tuoi: number) => Math.max(0, Math.min(12, tuoi - 5));
const phutNgu = (g: GioNgu) => 1440 - g.ngu + g.day;

export function kiemHoSo(hs: HoSoNhap): KetQuaKiem {
  const g = hs.giaDinh, hoi: (CauHoi & { luot: number; thu: number })[] = [];
  const them = (luot: number, truong: string, thieu: boolean, batBuoc: boolean, cau: string, nut: string[] = [], con?: string) => {
    if (thieu) hoi.push({ luot, thu: hoi.length, truong, ...(con ? { con } : {}), cau, nut, batBuoc });
  };
  hs.cacCon.forEach((c) => {
    const lop = c.lop ?? (c.tuoi === undefined ? undefined : lopTheoTuoi(c.tuoi));
    them(1, 'DV-A01', c.tuoi === undefined, true, 'Con năm nay mấy tuổi?', [], c.id);
    // Lớp lệch tuổi quá 1 năm thì hỏi lại, không tự chọn bên nào.
    them(1, 'DV-A02', c.tuoi !== undefined && c.lop !== undefined && Math.abs(c.lop - lopTheoTuoi(c.tuoi)) > 1, true, `Con ${c.tuoi} tuổi mà đang học lớp ${c.lop}, bố mẹ xem lại giúp tuổi hoặc lớp nhé?`, [], c.id);
    them(1, 'DV-A05', c.thich === undefined, false, 'Con đang thích làm gì nhất lúc rảnh?', [], c.id);
    them(1, 'DV-A04', c.sucKhoe === undefined, true, 'Có điều gì về sức khỏe cần lưu ý khi chọn hoạt động vận động không?', ['Không có gì cần lưu ý', 'Đang chấn thương', 'Bác sĩ dặn hạn chế vận động', 'Khác'], c.id);
    them(1, 'DV-A04', !!c.sucKhoe?.some((s) => s.loai === 'chan_thuong' && !s.vung), true, 'Con đang đau hoặc chấn thương ở vùng nào?', ['Cổ chân', 'Gối', 'Cổ tay', 'Vai', 'Lưng', 'Khác'], c.id);
    them(3, 'DV-C01', !c.truong, true, 'Con vào học lúc mấy giờ, thường được đón lúc mấy giờ? Bố mẹ có thể gửi ảnh thời khóa biểu.', [], c.id);
    them(3, 'DV-C02', !c.lopNgoai, false, 'Con có đi học thêm hay CLB nào không?', ['Không có', 'Có, để thêm'], c.id);
    for (const l of c.lopNgoai ?? []) {
      them(3, 'DV-C02', l.batDau === undefined || l.ketThuc === undefined, true, `Lớp "${l.ten}" bắt đầu và kết thúc lúc mấy giờ?`, [], c.id);
      them(4, 'DV-B05', l.diaDiem !== 'nha' && (l.diDen === undefined || l.diVe === undefined), true, `Đi đến lớp "${l.ten}" và về nhà mất khoảng bao lâu, tính cả lúc chờ đón?`, DI, c.id);
    }
    them(4, 'DV-B05', !!c.truong?.some(Boolean) && c.diTruong === undefined, true, 'Từ nhà đến trường mất khoảng bao lâu, tính cả lúc chờ đón?', DI, c.id);
    if (c.tuoi !== undefined && lop !== undefined) {
      const ds = danhSach({ lop, tuoi: c.tuoi } as HoSoCon);
      for (const k of ds.filter((x) => x.bat_buoc_hoi && c.tuoi! >= x.hoi_tu_tuoi)) them(5, 'DV-A13', c.kyNang?.[k.ma] === undefined, true, `Con đã ${k.ten.toLowerCase()} chưa?`, ['Được rồi', 'Biết chút ít', 'Chưa biết', 'Chưa rõ'], c.id);
      them(5, 'DV-A13', ds.some((k) => !k.bat_buoc_hoi && c.kyNang?.[k.ma] === undefined), false, 'Con đã tự làm được việc nào dưới đây?', ds.filter((k) => !k.bat_buoc_hoi).map((k) => k.ten), c.id);
    }
    them(5, 'DV-A12', !c.mucTieu?.boMe?.length && !c.mucTieu?.dot, false, 'Bố mẹ coi trọng kỹ năng nào nhất lúc này?', [], c.id);
    const duoi = c.gioNgu && lop !== undefined && Math.min(phutNgu(c.gioNgu.ngayHoc), phutNgu(c.gioNgu.ngayNghi)) < nguongNgu({ lop } as HoSoCon);
    them(6, 'DV-C05', !c.gioNgu, true, 'Con thường đi ngủ và dậy lúc mấy giờ, ngày đi học và ngày nghỉ?', [], c.id);
    them(6, 'DV-C05', !!duoi, true, 'Giờ ngủ này ngắn quá so với tuổi của con, bố mẹ xem lại giúp nhé?', [], c.id);
    them(6, 'DV-C06', !c.baiTap, false, 'Con thường học buổi tối khoảng bao lâu?', ['Không có', '15 phút', '30 phút', '1 giờ', 'Hơn 1 giờ'], c.id);
  });
  them(2, 'DV-B02', !g.trong?.ngayHoc?.length, true, 'Ngày đi học, từ lúc tan trường tới tối con ở với ai?', NGUOI);
  them(2, 'DV-B03', g.khuAnToan === undefined, false, 'Gần nhà có khu vui chơi an toàn mà con tự ra chơi được không?', ['Có', 'Không']);
  them(3, 'DV-A03', !g.tinh, true, 'Con học ở tỉnh, thành nào?');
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
  const nenHoiThem = xep.filter((x) => !x.batBuoc).map(bo);
  if (thieu.length) return { ketQua: 'thieu', thieu, cauHoiTiep, nenHoiThem: [], giaDinh: [] };

  const giaDinh: KetQuaKiem['giaDinh'] = [];
  const gia = <T>(truong: string, giaTri: T, lyDo: string, con?: string): T => { giaDinh.push({ truong, ...(con ? { con } : {}), giaTri, lyDo }); return giaTri; };
  const cacCon = hs.cacCon.map((c): HoSoCon => {
    const lop = c.lop ?? gia('DV-A02', lopTheoTuoi(c.tuoi!), 'Bố mẹ chưa nêu lớp nên suy từ tuổi.', c.id);
    const chuaBiet = (x: number | null | undefined) => x ?? null;
    if (c.diTruong === null || c.lopNgoai?.some((l) => l.diaDiem !== 'nha' && (l.diDen === null || l.diVe === null))) gia('DV-B05', null, 'Chưa biết thời gian đi lại nên để trống các khoảng trước và sau, chưa xếp gì.', c.id);
    if (c.kyNang && Object.values(c.kyNang).includes('chua_ro')) gia('DV-A13', 'chua', 'Kỹ năng bố mẹ chưa rõ thì xếp như con chưa biết.', c.id);
    const baiTap = c.baiTap ?? gia('DV-C06', { ngayHoc: lop * 10, cuoiTuan: lop * 10 }, 'Chưa rõ giờ học buổi tối nên lấy 10 phút nhân với số lớp.', c.id);
    return {
      ...c, tuoi: c.tuoi!, lop, sucKhoe: c.sucKhoe!, dieuKienTranh: c.dieuKienTranh ?? [], khongThich: c.khongThich ?? [], dangChay: c.dangChay ?? [],
      thich: c.thich ?? gia('DV-A05', [], 'Chưa rõ con thích gì nên tháng đầu cho con thử nhiều nhóm.', c.id),
      mucTieu: { dotDaHoc: [], utDaDat: [], ...c.mucTieu }, truong: c.truong!, diTruong: chuaBiet(c.diTruong), hocHaiBuoi: c.hocHaiBuoi ?? c.truong!.some((t) => t && t.ra > 780),
      lopNgoai: (c.lopNgoai ?? gia('DV-C02', [], 'Bố mẹ chưa nêu lớp học thêm nào.', c.id)).map((l) => ({ ...l, batDau: l.batDau!, ketThuc: l.ketThuc!, diDen: l.diaDiem === 'nha' ? 0 : chuaBiet(l.diDen), diVe: l.diaDiem === 'nha' ? 0 : chuaBiet(l.diVe) })),
      baiTap, thucDay: { ngayHoc: c.gioNgu!.ngayHoc.day, ngayNghi: c.gioNgu!.ngayNghi.day },
      ngu: { ngayHoc: phutNgu(c.gioNgu!.ngayHoc), ngayNghi: phutNgu(c.gioNgu!.ngayNghi) },
    };
  });
  for (const c of cacCon) delete (c as Partial<ConNhap>).gioNgu;
  const { tinh: _tinh, trong, ...nha } = g;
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
