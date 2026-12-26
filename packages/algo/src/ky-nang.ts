/** Kỹ năng bắt buộc theo tuổi (nhóm A bảng UT): con đã có gì, cần hỏi gì, rèn ở đâu (QD-63, QD-64). */
import { capHoc, khoangHo, NGAY } from './chung.ts';
import { kho, type KyNang } from './du-lieu.ts';
import { cheDo } from './loc-cung.ts';
import type { Ngay } from './dat-khoi.ts';
import type { GiaDinh, GoiYLop, HoSoCon, KyNangCon, MucKyNang, NgayKetQua } from './types.ts';

export const HOP = 'HD05-12';
const BOI = 'HD01-06';

export const danhSach = (c: HoSoCon): KyNang[] => { const cap = capHoc(c); return cap === 'MN' ? [] : kho().kyNang[cap]; };
const muc = (c: HoSoCon, k: KyNang): MucKyNang | undefined => c.kyNang?.[k.ma];
export const chuaBietBoi = (c: HoSoCon) => danhSach(c).some((k) => k.ma === 'boi') && c.kyNang?.boi !== 'roi';
const dangHocBoi = (c: HoSoCon) => c.lopNgoai.some((l) => l.bienThe?.startsWith(BOI));

/** Câu phải có trả lời mới xếp lịch. */
export const thieuBatBuoc = (c: HoSoCon): KyNang[] => danhSach(c).filter((k) => k.bat_buoc_hoi && c.tuoi >= k.hoi_tu_tuoi && muc(c, k) === undefined);

/** Kỹ năng xếp vào họp gia đình: chưa biết đứng trước, rồi biết chút ít, rồi cần thử lại. Bơi học ở lớp, không học ở họp. */
function hangDoi(c: HoSoCon): { k: KyNang; thu: boolean }[] {
  const bac = { chua: 0, chut_it: 1, chua_ro: 2 } as Record<string, number>;
  return danhSach(c).filter((k) => muc(c, k) !== 'roi' && k.ma !== 'boi')
    .map((k, i) => ({ k, thu: !['chua', 'chut_it'].includes(muc(c, k) ?? ''), b: bac[muc(c, k) ?? 'chua_ro'] * 100 + (k.ut === 'UT-A04' ? 0 : 50) + i }))
    .sort((a, b) => a.b - b.b).map(({ k, thu }) => ({ k, thu }));
}

/** Nội dung buổi họp gia đình tuần `w`: bảng tuần, một kỹ năng bắt buộc, tiền, một ý kiến có lý do. */
export function noiDungHop(c: HoSoCon, w: number): string[] {
  if (!danhSach(c).length) return [];
  const q = hangDoi(c), x = q.length ? q[w % q.length] : undefined;
  return [
    'Xem bảng tuần, chọn việc tuần tới',
    x ? (x.thu && w < q.length ? `Thử nhanh "${x.k.ten}": ${x.k.cach_thu}` : `Tập "${x.k.ten}": ${x.k.neu_chua}`) : 'Ôn lại một kỹ năng an toàn con đã biết',
    'Xem tiền tiêu vặt tuần này',
    'Con nêu một ý kiến kèm một lý do, rồi nghe một ý khác',
  ];
}

export function tomTat(c: HoSoCon, tuan: NgayKetQua[] | undefined): KyNangCon {
  const ds = danhSach(c), k = kho();
  const khoi = tuan?.flatMap((n) => n.khoi) ?? [];
  const co = (ma: string) => khoi.some((x) => x.bienThe?.startsWith(ma)), hop = co(HOP);
  const vanDong = khoi.filter((x) => x.loaiTai === 'the_chat' && (x.loai === 'hoat_dong' || x.loai === 'lop_ngoai')).reduce((s, x) => s + x.den - x.tu, 0);
  const o: Record<string, string> = {
    'UT-A01': co('HD05-15') ? 'Nếp soạn cặp, tự lo buổi tối' : hop ? 'Họp gia đình' : '',
    'UT-A02': co('HD05-01') ? 'Nếp việc nhà' : hop ? 'Họp gia đình' : '',
    'UT-A03': `Giờ ngủ cố định; ${vanDong} phút vận động đã xếp mỗi tuần`,
    'UT-A04': [dangHocBoi(c) ? 'Lớp bơi' : '', hop ? 'Họp gia đình' : ''].filter(Boolean).join('; '),
    'UT-A05': hop ? 'Họp gia đình' : '',
  };
  return {
    con: c.id, daCo: ds.filter((x) => muc(c, x) === 'roi').map((x) => x.ten),
    thuNhanh: ds.filter((x) => muc(c, x) === undefined || muc(c, x) === 'chua_ro').map((x) => ({ ma: x.ma, ten: x.ten, cachThu: x.cach_thu })),
    canRen: ds.filter((x) => muc(c, x) === 'chua' || muc(c, x) === 'chut_it').map((x) => ({ ma: x.ma, ten: x.ten, viec: x.neu_chua })),
    trenLich: ds.length && tuan ? [...k.ut.values()].filter((u) => u.nhom === 'A').map((u) => ({ ut: u.ma_UT, ten: u.ten, o: o[u.ma_UT] ?? '' })) : [],
  };
}

/** Con chưa biết bơi và chưa học lớp nào: nêu tối đa 3 khung trống từ 110 phút có bố mẹ, ưu tiên cuối tuần. */
export function goiYBoi(g: GiaDinh, c: HoSoCon, khung: Ngay[]): GoiYLop | null {
  if (c.tuoi < 6 || !chuaBietBoi(c) || dangHocBoi(c)) return null;
  const ra: GoiYLop['khungTrong'] = [];
  for (const d of [5, 6, ...NGAY.slice(0, 5)] as const) {
    for (const x of khoangHo(khung[d].ds.filter((k) => ['ngu', 've_sinh', 'an', 'truong', 'di_chuyen', 'lop_ngoai', 'phuc_hoi', 'bai_tap', 'khoa'].includes(k.loai)))) {
      const tu = Math.ceil(Math.max(x.tu + (x.truoc?.loai === 'an' ? 30 : 0), 480) / 15) * 15, den = Math.min(x.den, 1170);
      if (x.o === 'nha' && den - tu >= 110 && cheDo(g, d, tu, den) === 'bo_me') ra.push({ ngay: d, tu, den });
    }
  }
  return { con: c.id, loai: 'boi', ten: 'Học bơi có huấn luyện viên', bienThe: `${BOI}:hoc`, khungTrong: ra.slice(0, 4),
    lyDo: c.kyNang?.boi === 'chua_ro' ? 'Chưa rõ con biết bơi chưa nên mình xếp như chưa biết. Bố mẹ cho con bơi thử ở bể có cứu hộ rồi báo lại.' : 'Con chưa bơi được 25 m. Đây là kỹ năng sinh tồn nên đứng trước sở thích và hoạt động mới.' };
}
