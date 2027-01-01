/**
 * Chấm điểm theo dải từ bài test của hoạt động (QD-88, QD-90, D-125). Quy tắc: algo.cham-diem-theo-dai.md.
 * Kết quả gốc của bài test luôn được giữ; điểm tính lại theo tuổi và theo thời gian ngừng rèn luyện. Điểm chỉ dùng bên trong bộ xếp lịch.
 */
import { kho, type BaiTest } from './du-lieu.ts';
import type { DiemComponent, HoSoCon, KetQuaTest } from './types.ts';

const NGAY = 864e5, THANG = 30.44;
/** Điểm ước tính không tự giảm xuống dưới mức này khi chưa đo lại. */
const SAN = 3;
/** Kết quả quá số ngày này thì nhắc đo lại. */
const HAN_DO = 183;
/** Hao hụt khi ngừng rèn: số ngày đầu chưa giảm, điểm mất mỗi tháng, mất tối đa. [MĐ, quy đổi từ nghiên cứu] */
const HAO: Record<string, [number, number, number]> = { 'CMP-0001': [14, 0.3, 1], 'CMP-0002': [91, 0.1, 0.5], 'CMP-0005': [30, 0.1, 0.5] };
const HAO_KY_NANG: [number, number, number] = [30, 0.1, 1], HAO_KIEN_THUC: [number, number, number] = [30, 0.15, 1];
/** Kỹ năng vận động CMP-0001..0009; ngôn ngữ, toán, logic CMP-0022..0031. An toàn, tự lo, thói quen, quan sát không hao hụt: hết hạn thì làm lại. */
const haoCua = (ma: string) => HAO[ma] ?? (ma >= 'CMP-0001' && ma <= 'CMP-0009' ? HAO_KY_NANG : ma >= 'CMP-0022' && ma <= 'CMP-0031' ? HAO_KIEN_THUC : null);
/** Chưa đạt việc an toàn bắt buộc thì điểm không quá mức này. */
const TRAN_AN_TOAN = 2.9;
/** Ít nhất bao nhiêu phần việc phải quan sát được thì mới chấm danh sách; số lần quan sát ít nhất. */
const DU_VIEC = 0.6, DU_LAN = 3;
/** Component vận động: phần duy nhất bộ xếp lịch đang dùng điểm. */
export const laThan = (ma: string) => ma >= 'CMP-0001' && ma <= 'CMP-0009';
const tron = (x: number) => Math.round((x + Number.EPSILON) * 10) / 10;

/** Tuổi lẻ theo tháng ở một ngày; chưa có tháng sinh thì dùng tuổi nguyên trong hồ sơ. */
function tuoiLe(c: Pick<HoSoCon, 'tuoi' | 'ngaySinh'>, ngay: string): number {
  if (!c.ngaySinh) return c.tuoi;
  const [y, m] = c.ngaySinh.split('-').map(Number), [Y, M] = ngay.split('-').map(Number);
  return Y - y + (M - m) / 12;
}

/** Bốn mốc (2, 3, 4, 5 điểm) ở một tuổi, chuyển dần giữa hai tuổi kề nhau. Ngoài phạm vi có mốc thì null, không tự đoán. */
function mocO(b: BaiTest, tuoi: number): number[] | null {
  const ds = (b.moc_theo_tuoi ?? []).flatMap((m) => [[m.tu, m.moc], [m.den, m.moc]] as [number, number[]][]);
  const i = ds.findLastIndex(([t]) => t <= tuoi);
  if (i < 0) return null;
  const [t0, a] = ds[i], sau = ds[i + 1];
  if (sau && sau[0] - t0 <= 2 || sau?.[1] === a) return a.map((x, j) => x + (sau[1][j] - x) * (tuoi - t0) / (sau[0] - t0));
  return tuoi < t0 + 1 ? a : null;
}

/** Điểm theo dải 1,0–5,0 của một kết quả, chưa giới hạn bởi điểm tối đa của bài. null = bài không có mốc cho tuổi này. */
export function diemBai(b: BaiTest, giaTri: number, tuoi: number): number | null {
  const moc = mocO(b, tuoi);
  if (!moc) return null;
  const d = b.thap_hon_tot ? -1 : 1, v = giaTri * d, m = moc.map((x) => x * d);
  if (v >= m[3]) return 5;
  for (let i = 2; i >= 0; i--) if (v >= m[i]) return i + 2 + (v - m[i]) / (m[i + 1] - m[i]);
  const buoc = m[1] - m[0];
  return Math.max(1, buoc > 0 ? 2 - (m[0] - v) / buoc : 1);
}

const trongTuoi = <T extends { tu: number; den: number }>(ds: T[] | undefined, tuoi: number) => ds?.find((x) => tuoi >= x.tu && tuoi < x.den + 1);
const kep = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Điểm 1,0–5,0 của một lần làm bài ở một tuổi, chưa giới hạn bởi điểm tối đa. null = không chấm được (chỉ mô tả, ngoài tuổi, thiếu dữ liệu). */
export function diemLan(b: BaiTest, r: KetQuaTest, tuoi: number): number | null {
  const so = (r.chiTiet ?? []).filter((x): x is number => typeof x === 'number' && Number.isFinite(x)), tb = so.reduce((s, x) => s + x, 0) / (so.length || 1);
  const coSo = r.giaTri !== undefined && Number.isFinite(r.giaTri);
  switch (b.cach) {
    case 'bai_do': return coSo ? diemBai(b, r.giaTri!, tuoi) : null;
    case 'thoi_quen': return coSo && tuoi >= b.tu! && tuoi < b.den! + 1 ? 1 + 4 * kep(r.giaTri! / b.can_trong_4_tuan!, 0, 1) : null;
    case 'danh_sach': {
      const v = trongTuoi(b.viec, tuoi);
      if (!v || so.length < v.viec.length * DU_VIEC) return null;
      const d = 1 + 4 * kep(tb, 0, 1);
      // Việc bắt buộc chưa thấy cũng coi như chưa đạt: an toàn phải chắc.
      return v.bat_buoc.some((i) => r.chiTiet![i] !== 1) ? Math.min(d, TRAN_AN_TOAN) : d;
    }
    case 'quan_sat': return trongTuoi(b.viec, tuoi) && so.length >= DU_LAN ? Math.round(kep(tb, 1, 5) * 2) / 2 : null;
    case 'san_pham': return trongTuoi(b.yeu_cau_tuoi, tuoi) && so.length === b.tieu_chi!.length ? kep(tb, 1, 5) : null;
    default: return null;
  }
}

function hao(c: HoSoCon, cmp: string, ngayDo: string, nay: string): number {
  const tap = c.tapGanNhat?.[cmp], muc = haoCua(cmp);
  if (!tap || !muc) return 0;
  const [tre, moiThang, toiDa] = muc, nghi = (Date.parse(nay) - Math.max(Date.parse(tap), Date.parse(ngayDo))) / NGAY;
  return Math.min(toiDa, Math.max(0, nghi - tre) / THANG * moiThang);
}

/** Điểm hiện tại của từng Component (hoặc yếu tố chưa chia Component) đã đo. Chưa đo thì không có mã trong kết quả. */
export function chamDiem(c: HoSoCon, nay: string): Record<string, DiemComponent> {
  const ra: Record<string, DiemComponent> = {}, tuoi = tuoiLe(c, nay), theoBai = new Map<string, KetQuaTest[]>();
  for (const r of c.ketQuaTest ?? []) if (kho().baiTest.has(r.bai) && r.ngay <= nay) theoBai.set(r.bai, [...(theoBai.get(r.bai) ?? []), r]);
  for (const [ma, ds] of theoBai) {
    const b = kho().baiTest.get(ma)!;
    // Hai lần đo gần nhất, lấy lần tốt hơn: điểm chỉ hạ khi hai lần liên tiếp đều thấp.
    for (const r of ds.sort((x, y) => x.ngay.localeCompare(y.ngay)).slice(-2)) {
      const tuoiDo = tuoiLe(c, r.ngay), luc = diemLan(b, r, tuoiDo);
      if (luc === null) continue;
      // Bài đo đọc lại theo mốc tuổi mới. Các cách khác đổi bộ câu theo tuổi nên giữ điểm cũ và nhắc làm lại.
      const cungBo = b.cach === 'danh_sach' || b.cach === 'quan_sat' ? trongTuoi(b.viec, tuoi) === trongTuoi(b.viec, tuoiDo) : b.cach !== 'san_pham' || trongTuoi(b.yeu_cau_tuoi, tuoi) === trongTuoi(b.yeu_cau_tuoi, tuoiDo);
      const gio = b.cach === 'bai_do' ? diemBai(b, r.giaTri!, tuoi) : cungBo ? luc : null;
      for (const [cmp, toiDa] of Object.entries(b.diem_toi_da)) {
        const goc = Math.min(luc, toiDa), theoTuoi = Math.min(gio ?? luc, toiDa), diem = tron(Math.max(theoTuoi - hao(c, cmp, r.ngay, nay), Math.min(SAN, goc)));
        // Bài chỉ đo gián tiếp thì chỉ nâng điểm, không kết luận là yếu.
        if (toiDa < 4 && diem < SAN) continue;
        if (ra[cmp] && ra[cmp].diem >= diem) continue;
        ra[cmp] = { diem, diemDo: tron(goc), bai: ma, ngay: r.ngay, uocTinh: diem !== tron(goc), doLai: gio === null || (Date.parse(nay) - Date.parse(r.ngay)) / NGAY > HAN_DO || (diem <= SAN && goc > SAN) };
      }
    }
  }
  return ra;
}

/** Bài có dùng được ở tuổi này không. */
const hopTuoiBai = (b: BaiTest, tuoi: number) => b.cach === 'bai_do' ? !!mocO(b, tuoi) : b.cach === 'thoi_quen' || b.cach === 'mo_ta' ? tuoi >= b.tu! && tuoi < b.den! + 1 : !!(trongTuoi(b.viec, tuoi) ?? trongTuoi(b.yeu_cau_tuoi, tuoi));

/** Mọi bài test của một hoạt động dùng được ở tuổi của con. */
export const baiCuaHoatDong = (maHd: string, c: Pick<HoSoCon, 'tuoi' | 'ngaySinh'>, nay: string): BaiTest[] => [...kho().baiTest.values()].filter((b) => b.hoat_dong.includes(maHd) && hopTuoiBai(b, tuoiLe(c, nay)));

/** Một bài vận động nên làm tiếp: đo được nhiều phần còn thiếu nhất, ưu tiên bài có số trực tiếp từ nguồn. */
export function baiNenLam(c: HoSoCon, nay: string): { bai: string; ten: string; component: string[] } | null {
  const d = chamDiem(c, nay), tuoi = tuoiLe(c, nay), hang = { A: 0, B: 1, C: 2 };
  const ds = [...kho().baiTest.values()].filter((b) => b.cach === 'bai_do' && b.do_chac !== 'C' && b.ai_cham.startsWith('Bố mẹ, ở nhà') && mocO(b, tuoi))
    .map((b) => ({ b, cmp: Object.entries(b.diem_toi_da).filter(([m, x]) => x >= 4 && laThan(m) && (!d[m] || d[m].doLai)).map(([m]) => m) })).filter((x) => x.cmp.length)
    .sort((x, y) => hang[x.b.do_chac] - hang[y.b.do_chac] || y.cmp.length - x.cmp.length || x.b.ma.localeCompare(y.b.ma));
  return ds.length ? { bai: ds[0].b.ma, ten: ds[0].b.ten, component: ds[0].cmp } : null;
}
