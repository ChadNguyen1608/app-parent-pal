/**
 * Mục tiêu kèm (QD-91): rèn qua một hoạt động, đo bằng bài test của chính hoạt động đó. Chạy cùng mục tiêu chính (đợt kỹ năng mềm).
 * Trong năm học: thêm một, chỉ cuối tuần, kéo dài cả học kỳ. Mùa hè: tổng bốn mục tiêu (ba với lớp 2 trở xuống).
 */
import { baiCuaHoatDong } from './cham-diem.ts';
import { ganSoThich, khoUngVien, thoiLuong } from './chon-hoat-dong.ts';
import { kho, monDai, type BaiTest, type BienThe } from './du-lieu.ts';
import { bam, phuHop } from './loc-cung.ts';
import { ngan } from './ten-ngan.ts';
import { bacNangLuc, daDatTot } from './theo-diem.ts';
import type { GiaDinh, HoSoCon, MucTieuKem } from './types.ts';

type Nhom = MucTieuKem['nhom'];
export type Ky = 'hk1' | 'hk2' | 'he';
export const TEN_NHOM: Record<Nhom, string> = { the_chat: 'Thể chất', doi_song: 'Đời sống', tri_tue: 'Trí tuệ, sáng tạo' };
/** [MĐ] Số mục tiêu chạy cùng lúc, tính cả mục tiêu chính. */
const SO_NAM_HOC = 2, SO_HE = 4, SO_HE_NHO = 3;
/** [MĐ] Buổi mỗi tuần của một mục tiêu kèm trong hè. */
const NHIP_HE: Record<Nhom, number> = { the_chat: 3, doi_song: 2, tri_tue: 2 };
/** [MĐ] Một buổi ít nhất 20 phút thì mới đủ làm một mục tiêu. */
const PHUT_IT = 20;

export const kyCua = (ngay: string): Ky => { const t = ngay.slice(5); return t >= '09-04' ? 'hk1' : t >= '05-29' ? 'he' : 'hk2'; };

/** Vận động toàn thân là Thể chất; việc ngồi một chỗ xếp theo phần bài test đo chính; kỹ năng mềm (TAM, GT, TQ, DUC) đã có đợt giáo trình lo nên trả null. */
function nhomCua(bt: BienThe, b: BaiTest): Nhom | null {
  if (bt.loai_tai === 'the_chat') return 'the_chat';
  const ma = Object.entries(b.diem_toi_da).sort((x, y) => y[1] - x[1])[0]?.[0] ?? '';
  if (ma.startsWith('CMP-')) return ma <= 'CMP-0009' ? null : ma <= 'CMP-0021' ? 'doi_song' : 'tri_tue';
  return /^(DS|THAN)-/.test(ma) ? 'doi_song' : ma.startsWith('TD-') ? 'tri_tue' : null;
}

const thuong = (x: string) => x[0].toLowerCase() + x.slice(1);
/** Đích bố mẹ nhìn thấy được, lấy từ yêu cầu của bài test ở tuổi con. */
function dichCua(b: BaiTest, tuoi: number): string {
  const o = <T extends { tu: number; den: number }>(ds: T[] = []) => ds.find((x) => tuoi >= x.tu && tuoi <= x.den);
  const v = o(b.viec), y = o(b.yeu_cau_tuoi), m = o(b.moc_theo_tuoi) as { moc: number[] } | undefined;
  if (v) return `Con tự làm được: ${v.viec.map(thuong).join('; ')}.`;
  if (y) return `${y.muc_3}.`;
  return m ? `${b.ten}: ${b.thap_hon_tot ? 'tối đa' : 'từ'} ${String(m.moc[2]).replace('.', ',')} ${b.don_vi}.` : b.ten;
}

/** Hoạt động hợp nhất của một nhóm: phần con còn yếu, điều con thích, rồi xoay theo kỳ. */
function chon(c: HoSoCon, g: GiaDinh, ngay: string, nhom: Nhom, ky: Ky, tranh: Set<string>): MucTieuKem | undefined {
  const ds = khoUngVien(c, g).flatMap(({ bt }) => {
    // QD-94: môn dài để dành cho hè và học dày hơn; năm học chỉ mở môn học xong trong một học kỳ.
    const dai = monDai(bt.ma), nhip = ky === 'he' ? Math.max(NHIP_HE[nhom], dai?.nhipHe ?? 0) : 1;
    if (ky !== 'he' && dai) return [];
    if (bt.la_nep || tranh.has(bt.ma_hd) || (bt.w_max ?? 7) < nhip || thoiLuong(c, bt, undefined, true).dai < PHUT_IT || phuHop(c, bt) >= 2 || daDatTot(c, bt)) return [];
    const bai = baiCuaHoatDong(bt.ma_hd, c, ngay).filter((b) => ['bai_do', 'danh_sach', 'san_pham'].includes(b.cach) && nhomCua(bt, b) === nhom && !tranh.has(b.ma) && b.ai_cham.startsWith('Bố mẹ') && !b.ten.startsWith('An toàn'))
      .sort((a, b) => a.do_chac.localeCompare(b.do_chac) || a.hoat_dong.length - b.hoat_dong.length || a.ma.localeCompare(b.ma))[0];
    return bai ? [{ bt, bai, nhip, dai, yeu: bacNangLuc(c, bt) < 0, thich: c.thich.some((t) => t.split(':')[0] === bt.ma_hd) }] : [];
  }).map((x) => ({ ...x, d: [x.yeu ? 0 : 1, x.thich ? 0 : ganSoThich(c, x.bt) <= 3 ? 1 : 2, x.dai ? 0 : 1, phuHop(c, x.bt), x.bai.do_chac === 'C' ? 1 : 0, bam(c, `${ky}${ngay.slice(0, 4)}${x.bt.ma_hd}`)] }))
    .sort((a, b) => a.d.reduce((r, v, i) => r || v - b.d[i], 0) || a.bt.ma.localeCompare(b.bt.ma));
  const x = ds[0];
  if (!x) return undefined;
  const ten = ngan(x.bt.tenHd);
  return { nhom, maHd: x.bt.ma_hd, ten, bai: x.bai.ma, dich: dichCua(x.bai, c.tuoi), nhip: x.nhip, cuoiTuan: ky !== 'he',
    lyDo: (x.yeu ? 'Bài test cho thấy con cần rèn thêm phần này.' : x.thich ? 'Con thích hoạt động này.' : `Để con phát triển thêm phần ${TEN_NHOM[nhom].toLowerCase()}.`)
      + (x.dai ? ` Môn này ${x.dai.soBuoi} buổi nên học hè cho liền mạch.` : '') };
}

/** Các mục tiêu kèm của một kỳ. `soChinh` = số mục tiêu chính đang chạy; `tranh` = mã hoạt động và mã bài test đã làm mục tiêu trong năm; `truoc` = nhóm đã dùng ở học kỳ trước. */
export function chonMucTieuKem(c: HoSoCon, g: GiaDinh, ngay: string, soChinh = 1, tranh: Iterable<string> = [], truoc?: Nhom): MucTieuKem[] {
  const ky = kyCua(ngay), ra: MucTieuKem[] = [], bo = new Set(tranh);
  // Mùa ôn thi cuối cấp không mở mục tiêu mới.
  if (c.tuoi < 4 || (ky === 'hk2' && (c.lop === 9 || c.lop === 12))) return [];
  const can = (ky !== 'he' ? SO_NAM_HOC : c.lop <= 2 ? SO_HE_NHO : SO_HE) - soChinh;
  const yeu = Object.values(c.diemThan ?? {}).some((x) => x < 3);
  const thich = c.thich.flatMap((t) => { const bt = kho().bienThe.get(t) ?? kho().theoHd.get(t.split(':')[0])?.[0]; return bt ? baiCuaHoatDong(bt.ma_hd, c, ngay).map((b) => nhomCua(bt, b)) : []; }).find(Boolean) as Nhom | undefined;
  const thuTu = [...new Set<Nhom>([...(ky === 'he' ? ['the_chat' as const] : []), ...(yeu ? ['the_chat' as const] : []), ...(thich ? [thich] : []), 'doi_song', 'tri_tue', 'the_chat'])];
  const ds = ky === 'he' || !truoc ? thuTu : [...thuTu.filter((x) => x !== truoc), truoc];
  // Mỗi nhóm một mục tiêu; nhóm nào không có hoạt động hợp thì lấy thêm ở nhóm khác, trừ Thể chất vì đã có ba buổi.
  for (const n of [...ds, ...ds.filter((x) => x !== 'the_chat')]) {
    if (ra.length >= can) break;
    const m = chon(c, g, ngay, n, ky, bo);
    if (m) { ra.push(m); bo.add(m.maHd).add(m.bai); }
  }
  return ra;
}
