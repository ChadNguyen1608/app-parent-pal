/** Lớp gợi ý: mục cần xếp cho một con trong một chặng 4 tuần. */
import { capHoc } from './chung.ts';
import { kho, type BienThe, type GiaiDoan } from './du-lieu.ts';
import { lyDoLoai, ngoaiTroi, thuTuBienThe, tuXepDuoc } from './loc-cung.ts';
import { capTuongDong } from './tuong-dong.ts';
import type { Muc } from './dat-khoi.ts';
import type { MucTieuTrong } from './muc-tieu.ts';
import type { DeSau, GiaDinh, HoSoCon } from './types.ts';

export interface MucTuan extends Muc { nhip: number; nhipMin: number }

/** Giai đoạn đang chạy ở tuần `tuan`: hết giai đoạn thì sang giai đoạn kế của kho (chưa qua mốc tìm hiểu thì giữ). */
export function giaiDoanO(h: HoSoCon['dangChay'][number], tuan: number): { ma?: string; nhip?: number } {
  const ds = kho().giaiDoan.get(h.bienThe) ?? [];
  let i = Math.max(0, ds.findIndex((x) => x.ma === h.giaiDoan || String(x.thu_tu) === h.giaiDoan));
  if (!ds.length) return {};
  // [suy ra] soBuoiDaLam đếm trong giai đoạn hiện tại.
  const moc = kho().bienThe.get(h.bienThe)?.moc_tim_hieu ?? 3;
  let lam = h.soBuoiDaLam + tuan * ds[i].nhip_mac_dinh;
  while (i + 1 < ds.length) {
    const can = Math.max(moc, ds[i].nhip_mac_dinh * (ds[i].thoi_luong_du_kien ?? 4));
    if (lam < can) break;
    lam -= can;
    i++;
  }
  return { ma: ds[i].ma, nhip: ds[i].nhip_mac_dinh };
}

/** Cấp gần nhất so với sở thích của con (nhỏ là gần). */
const ganSoThich = (c: HoSoCon, bt: BienThe) => Math.min(7, ...c.thich.filter((t) => kho().bienThe.has(t)).map((t) => capTuongDong(t, bt.ma)));

/** Đợt đang chạy thì việc trùng cách rèn để sau (4.5, 5.12). */
const TRUNG_DOT: Record<string, string[]> = { 'UT-B03': ['HD05-08', 'HD05-25', 'HD05-13'], 'UT-B04': ['HD05-08', 'HD05-26'] };
export const trungVoiDot = (mt: MucTieuTrong): Set<string> =>
  new Set(mt.dots.flatMap((d) => d?.ut.flatMap((u) => TRUNG_DOT[u] ?? []) ?? []));

function phutGiaiDoan(c: HoSoCon, g: GiaiDoan | undefined): number[] | null {
  const cap = capHoc(c);
  const x = !g ? null : cap === 'THCS' ? g.phut_thcs : cap === 'THPT' ? g.phut_thpt : g.phut_th;
  if (x === null || x === undefined) return null;
  const so = String(x).match(/\d+/g)?.map(Number);
  return so?.length ? so : null;
}

/** Thời lượng một buổi = phần làm + chuẩn bị + dọn dẹp + tắm. */
export function thoiLuong(c: HoSoCon, bt: BienThe, giaiDoan?: string): { dai: number; toiThieu: number } {
  const ds = kho().giaiDoan.get(bt.ma) ?? [];
  const g = ds.find((x) => x.ma === giaiDoan || String(x.thu_tu) === giaiDoan) ?? ds[0];
  const phu = (g?.thoi_gian_chuan_bi ?? 0) + (g?.thoi_gian_don_dep ?? 0) + (bt.phut_tam_sau ?? 0);
  const p = phutGiaiDoan(c, g);
  const it = Math.max(p ? p[0] : 0, bt.s_min);
  const thuong = p ? p[1] ?? p[0] : Math.min(bt.s_max ?? bt.s_min, Math.max(bt.s_min, 30));
  const lam = (x: number) => Math.ceil((x + phu) / 5) * 5;
  return { dai: lam(Math.max(thuong, it)), toiThieu: lam(it) };
}

export function mucHoatDong(c: HoSoCon, bt: BienThe, vaiTro: MucTuan['vaiTro'], uuTien: MucTuan['uuTien'], lyDo: string, nhip = 1, giaiDoan?: string, dieuKien?: string): MucTuan {
  const t = thoiLuong(c, bt, giaiDoan);
  dieuKien ??= bt.tuoi_tu !== null && c.tuoi < bt.tuoi_tu ? bt.dieu_kien_thu ?? undefined : undefined;
  return {
    loai: bt.la_nep ? 'nep' : 'hoat_dong', ten: bt.mac_dinh ? bt.tenHd : bt.ten, bt, dai: t.dai, daiToiThieu: t.toiThieu,
    honHop: [bt.hon_hop_ren_luyen ?? 30, bt.hon_hop_giai_tri ?? 60, bt.hon_hop_nghi ?? 10], loaiTai: (bt.loai_tai ?? 'nhe') as Muc['loaiTai'],
    vaiTro, uuTien, nhip, nhipMin: bt.w_min ?? 1, lyDo: dieuKien ? `${lyDo} Điều kiện khi thử: ${dieuKien}` : lyDo,
  };
}

/** Mọi biến thể đại diện (một cho mỗi hoạt động gốc) Pal tự xếp được cho con. */
export function khoUngVien(c: HoSoCon, g: GiaDinh): { bt: BienThe; dieuKien?: string }[] {
  const ra: { bt: BienThe; dieuKien?: string }[] = [];
  for (const ma of [...kho().theoHd.keys()].sort()) {
    const u = thuTuBienThe(c, g, ma).find((x) => tuXepDuoc(g, x.bt));
    if (u) ra.push(u);
  }
  return ra;
}

const coChung = (a: Set<string> | undefined, b: Set<string>) => !!a && [...a].some((x) => b.has(x));
export const renMucTieu = (mt: MucTieuTrong, maHd: string) => coChung(kho().primary.get(maHd), mt.yeuTo);

/** Mọi biến thể Pal tự xếp được (kể cả biến thể không mặc định, để hợp chế độ trông). */
const moiBienThe = (c: HoSoCon, g: GiaDinh) =>
  [...kho().theoHd.keys()].sort().flatMap((ma) => thuTuBienThe(c, g, ma).filter((u) => tuXepDuoc(g, u.bt)));
const canRaNgoai = (b: BienThe) => /bảo tàng|siêu thị|đi chợ/i.test(b.ten);

/** Ứng viên vận động nền: gần sở thích trước, rồi ít tốn, ít cần chỗ; xoay theo chặng. */
export function vanDongNen(c: HoSoCon, g: GiaDinh, chang: number, nha: Set<string>): MucTuan[] {
  const ds = moiBienThe(c, g).filter((u) => u.bt.loai_tai === 'the_chat' && !u.bt.la_nep && !nha.has(u.bt.ma_hd))
    .map((u) => ({ ...u, diem: [ganSoThich(c, u.bt), u.bt.loai_ngay === 'cuoi_tuan' ? 1 : 0, u.bt.cost_level ?? 0, ngoaiTroi(u.bt) ? 1 : 0, u.bt.s_min] }))
    .sort((a, b) => a.diem.reduce((r, x, i) => r || x - b.diem[i], 0) || a.bt.ma.localeCompare(b.bt.ma));
  const goc = [...new Set(ds.map((u) => u.bt.ma_hd))];
  const xoay = goc.length ? (chang * 2) % goc.length : 0;
  const thuTu = [...goc.slice(xoay), ...goc.slice(0, xoay)];
  return thuTu.flatMap((ma) => ds.filter((u) => u.bt.ma_hd === ma))
    .map((u) => mucHoatDong(c, u.bt, 'nen', 3, 'Vận động nền để con đủ buổi vận động trong tuần.', 1, undefined, u.dieuKien));
}

/** 1–3 hoạt động rèn một mục tiêu (primary trước, supporting sau), xếp từ dễ đến khó. */
export function renMotMucTieu(c: HoSoCon, g: GiaDinh, yeuTo: Set<string>, bo: Set<string>): MucTuan[] {
  const k = kho();
  const ds = [...k.theoHd.keys()].sort().flatMap((ma) => {
    if (bo.has(ma)) return [];
    const muc = coChung(k.primary.get(ma), yeuTo) ? 0 : coChung(k.supporting.get(ma), yeuTo) ? 1 : -1;
    const u = muc < 0 ? undefined : thuTuBienThe(c, g, ma).find((x) => tuXepDuoc(g, x.bt) && !canRaNgoai(x.bt));
    return u ? [{ ...u, muc, gan: ganSoThich(c, u.bt) }] : [];
  }).sort((a, b) => a.muc - b.muc || a.gan - b.gan || Number(a.bt.loai_ngay === 'cuoi_tuan') - Number(b.bt.loai_ngay === 'cuoi_tuan') || a.bt.ma.localeCompare(b.bt.ma));
  const kho3 = (b: BienThe) => [b.hon_hop_ren_luyen ?? 0, b.tuoi_tu ?? 0, b.s_min];
  return ds.slice(0, 6).map((u) => mucHoatDong(c, u.bt, 'ho_tro', 3, u.muc === 0 ? 'Hoạt động này rèn chính mục tiêu đang theo.' : 'Hoạt động này hỗ trợ mục tiêu đang theo.',
    Math.min(k.giaiDoan.get(u.bt.ma)?.[0]?.nhip_mac_dinh ?? u.bt.w_min ?? 1, 3), undefined, u.dieuKien))
    .sort((a, b) => kho3(a.bt!).reduce((r, x, i) => r || x - kho3(b.bt!)[i], 0));
}

export function chonMuc(c: HoSoCon, g: GiaDinh, mt: MucTieuTrong, chang: number, tuan: number, deSau: DeSau[]): { can: MucTuan[]; khamPha: MucTuan[]; soKhamPha: number; hoTro: MucTuan[][] } {
  const k = kho();
  const can: MucTuan[] = [];
  const daLay = new Set<string>(c.lopNgoai.flatMap((l) => (l.bienThe ? [l.bienThe.split(':')[0]] : [])));
  const trung = trungVoiDot(mt);
  const boQua = (ma: string, ten: string, muc: number, lyDo: string) => deSau.push({ con: c.id, bienThe: ma, ten, mucUuTien: muc, lyDo });

  const nguoiDung = (ma: string, vaiTro: 'ho_tro' | 'so_thich', uu: 3 | 4, giaiDoan?: string, nhipGd?: number) => {
    const goc = k.bienThe.get(ma);
    if (!goc || daLay.has(goc.ma_hd)) return;
    const loai = lyDoLoai(c, g, goc);
    let bt = loai === null ? goc : thuTuBienThe(c, g, goc.ma_hd)[0]?.bt;
    if (!bt) return boQua(ma, goc.ten, uu, `Chưa xếp vì ${loai}.`);
    const boMe = uu === 4 && c.nguoiCungChoi === 'bo_me';
    if (boMe) bt = thuTuBienThe(c, g, goc.ma_hd).map((u) => u.bt).find((b) => b.can_nguoi_choi_cung === 'nguoi_lon' && tuXepDuoc(g, b)) ?? bt;
    if (!tuXepDuoc(g, bt)) return boQua(ma, goc.ten, uu, 'Cần đăng ký lớp hoặc đi đến nơi tổ chức; bố mẹ thêm vào lịch cố định khi đã có.');
    if (trung.has(bt.ma_hd)) return boQua(bt.ma, bt.ten, uu, 'Trùng việc với buổi của đợt đang chạy nên để sau.');
    const nhip = nhipGd ?? k.giaiDoan.get(bt.ma)?.[0]?.nhip_mac_dinh ?? bt.w_min ?? 1;
    daLay.add(bt.ma_hd);
    const m = mucHoatDong(c, bt, vaiTro, uu, uu === 3 ? 'Con đang làm dở giai đoạn này nên giữ nhịp.' : boMe ? 'Con thích hoạt động này và muốn chơi cùng bố mẹ.' : 'Con thích hoạt động này.', Math.min(nhip, uu === 3 ? 5 : 2), giaiDoan);
    if (boMe) m.canBoMe = true;
    can.push(m);
  };
  for (const h of c.dangChay) { const gd = giaiDoanO(h, tuan); nguoiDung(h.bienThe, 'ho_tro', 3, gd.ma, gd.nhip); }
  for (const t of c.thich) nguoiDung(t, 'so_thich', 4);

  // Mỗi mục tiêu chính: một hoạt động chính theo chặng, thêm một hoạt động khác mỗi tuần một buổi.
  const hoTro = mt.raNgoai.chinh.map((x) => {
    const ds = renMotMucTieu(c, g, new Set(k.ut.get(x.ut)?.yeu_to ?? []), new Set([...daLay, ...trung])).slice(0, 3);
    const xoay = ds.length ? chang % ds.length : 0;
    const ra = [...ds.slice(xoay), ...ds.slice(0, xoay)];
    for (const m of ra) daLay.add(m.bt!.ma_hd);
    return ra.map((m, i) => (i ? { ...m, nhip: 1 } : m));
  });

  const pool = khoUngVien(c, g).filter((u) => !u.bt.la_nep && !trung.has(u.bt.ma_hd) && !daLay.has(u.bt.ma_hd) && !canRaNgoai(u.bt));
  const diem = (u: { bt: BienThe }) => [renMucTieu(mt, u.bt.ma_hd) ? 0 : coChung(k.supporting.get(u.bt.ma_hd), mt.yeuTo) ? 1 : 2,
    ganSoThich(c, u.bt), u.bt.hon_hop_ren_luyen ?? 0, u.bt.cost_level ?? 0];
  const xep = [...pool].sort((a, b) => { const x = diem(a), y = diem(b); return x.reduce((r, v, i) => r || v - y[i], 0) || a.bt.ma.localeCompare(b.bt.ma); });

  const nemThu = c.tuoi >= 1 && c.lop <= 3 && !c.thich.length;
  const soKhamPha = c.tuoi < 1 ? 0 : nemThu ? 3 : 1;
  const theoNhom = new Map<string, typeof xep>();
  for (const u of xep) {
    const nhom = u.bt.nhom_trai_nghiem?.[0];
    if (nhom) theoNhom.set(nhom, [...(theoNhom.get(nhom) ?? []), u]);
  }
  const nhom = [...theoNhom.keys()].sort();
  const khamPha: MucTuan[] = [];
  for (let vong = 0; vong < 5; vong++) {
    for (let i = 0; i < nhom.length; i++) {
      const ds = theoNhom.get(nhom[(i + chang * Math.max(1, soKhamPha)) % nhom.length])!;
      const u = ds[(chang + vong) % ds.length];
      if (khamPha.some((x) => x.bt!.ma === u.bt.ma)) continue;
      khamPha.push(mucHoatDong(c, u.bt, 'kham_pha', 5, nemThu ? 'Con chưa có sở thích rõ nên nếm thử một nhóm trải nghiệm mới.' : 'Một trải nghiệm mới để con thử.', 1, undefined, u.dieuKien));
    }
  }
  return { can, khamPha, soKhamPha, hoTro };
}
