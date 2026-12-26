/** Lựa chọn kèm theo một đề xuất (QD-50): khoảng 2 gần giống (cấp 1–3) và 1 khác hơn (cấp ≥ 4). */
import { tenHienThi } from './ten.ts';
import { khoUngVien, renMucTieu, thoiLuong, trungVoiDot } from './chon-hoat-dong.ts';
import { kho, type BienThe } from './du-lieu.ts';
import { khungTod, type Ngay } from './dat-khoi.ts';
import { choDat, cheDo, phuHop, thuTuBienThe, tranhManHinh, tuXepDuoc } from './loc-cung.ts';
import type { MucTieuTrong } from './muc-tieu.ts';
import { sucChua, tinhThung } from './thung.ts';
import { capTuongDong } from './tuong-dong.ts';
import type { GiaDinh, HoSoCon, Khoi, LuaChon } from './types.ts';

export function taoLuaChon(g: GiaDinh, c: HoSoCon, mt: MucTieuTrong, pool: ReturnType<typeof khoUngVien>, n: Ngay, k: Khoi): LuaChon[] {
  const goc = kho().bienThe.get(k.bienThe!)!;
  const trung = trungVoiDot(mt);
  const cungGoc = thuTuBienThe(c, g, goc.ma_hd).filter((u) => u.bt.ma !== goc.ma && tuXepDuoc(g, u.bt) && !tranhManHinh(c, u.bt));
  const sc = sucChua(c);
  const tai = sc ? tinhThung(n.ds, n.khoiDiem, k.tu).tai : 0;
  const cd = cheDo(g, n.d, k.tu, k.den);
  const dai = k.den - k.tu;
  // [suy ra] Lựa chọn dài hơn được lấn vào khối chơi tự do liền sau, miễn khối đó còn ≥ 30'.
  const sau = n.ds[n.ds.indexOf(k) + 1];
  const cho = dai + (sau?.loai === 'choi_tu_do' && sau.tu === k.den ? Math.max(0, sau.den - sau.tu - 30) : 0);
  const hop = (b: BienThe) => {
    if (b.ma_hd !== goc.ma_hd && n.daCo.has(b.ma_hd)) return false;
    if (trung.has(b.ma_hd) || (b.loai_ngay === 'cuoi_tuan' && n.d < 5) || !choDat(g, cd, b)) return false;
    if (thoiLuong(c, b).toiThieu > cho || (b.loai_tai === 'the_chat' && cho < 45)) return false;
    if ((b.dung_man_hinh === 'chinh' || b.intensity === 'manh') && n.diNgu - (k.tu + Math.max(dai, thoiLuong(c, b).toiThieu)) < 60) return false;
    return !sc || tai < sc * 0.75 || (b.hon_hop_giai_tri ?? 0) >= (b.hon_hop_ren_luyen ?? 0);
  };
  const ds = [...cungGoc, ...pool.filter((u) => u.bt.ma_hd !== goc.ma_hd && !u.bt.la_nep && phuHop(c, u.bt) < 2)]
    .filter((u) => hop(u.bt))
    .map((u) => ({ ...u, cap: capTuongDong(goc.ma, u.bt.ma), ren: renMucTieu(mt, u.bt.ma_hd) }))
    .sort((a, b) => Number(b.ren) - Number(a.ren) || a.cap - b.cap || a.bt.ma.localeCompare(b.bt.ma));
  const gocRen = renMucTieu(mt, goc.ma_hd);
  const ra = (u: (typeof ds)[number], kieu: LuaChon['kieu']): LuaChon => ({
    bienThe: u.bt.ma, ten: tenHienThi(u.bt), phut: Math.min(Math.max(dai, thoiLuong(c, u.bt).toiThieu), thoiLuong(c, u.bt).dai), kieu, cap: u.cap, renMucTieu: u.ren,
    lyDo: (kieu === 'gan_giong' ? 'Gần giống hoạt động đề xuất.' : 'Khác hơn để con đổi gió.')
      + (gocRen && !u.ren ? ' Lựa chọn này không rèn mục tiêu chính.' : '') + (u.dieuKien ? ` Điều kiện khi thử: ${u.dieuKien}` : ''),
  });
  // Khung giờ của kho chỉ là ưu tiên: lựa chọn hợp giờ đứng trước, sắp ổn định.
  const hopGio = (b: BienThe) => Number(khungTod(b.tod).some(([x, y]) => k.tu >= x && k.tu < y));
  ds.sort((a, b) => hopGio(b.bt) - hopGio(a.bt));
  const gan: typeof ds = [];
  for (const u of ds) if (u.cap <= 3 && gan.length < 2 && !gan.some((x) => x.bt.ma_hd === u.bt.ma_hd)) gan.push(u);
  const khac = ds.find((u) => u.cap >= 4);
  return [...gan.map((u) => ra(u, 'gan_giong')), ...(khac ? [ra(khac, 'khac_hon')] : [])];
}
