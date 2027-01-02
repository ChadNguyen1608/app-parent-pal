/** Lớp gợi ý: mục cần xếp cho một con trong một chặng 4 tuần. */
import { tenHienThi } from './ten.ts';
import { capHoc, phienToiDa } from './chung.ts';
import { kho, type BienThe, type GiaiDoan, giaoAnTuoi } from './du-lieu.ts';
import { bacHoSo, bam, tranhManHinh, trongNha, lyDoLoai, ngoaiTroi, phuHop, thuTuBienThe, tuXepDuoc } from './loc-cung.ts';
import { bacNangLuc, daDatTot } from './theo-diem.ts';
import { capTuongDong } from './tuong-dong.ts';
import type { Muc } from './dat-khoi.ts';
import type { MucTieuTrong } from './muc-tieu.ts';
import type { DeSau, GiaDinh, HoSoCon } from './types.ts';

/** `thay` = phương án thử lần lượt khi mục chính không đặt được (sở thích). */
export interface MucTuan extends Muc { /** Con thích và cũng rèn mục tiêu đang theo (QD-78). */ thichVaRen?: boolean; /** Mục tiêu kèm trong năm học (QD-91). */ chiCuoiTuan?: boolean; nhip: number; nhipMin: number; thay?: MucTuan[] }

/** Giai đoạn đang chạy ở tuần `tuan`: hết giai đoạn thì sang giai đoạn kế của kho (chưa qua mốc tìm hiểu thì giữ). */
export function giaiDoanO(h: HoSoCon['dangChay'][number], tuan: number, tuoi = 8): { ma?: string; nhip?: number } {
  const ds = kho().giaiDoan.get(h.bienThe) ?? [];
  let i = Math.max(0, ds.findIndex((x) => x.ma === h.giaiDoan || String(x.thu_tu) === h.giaiDoan));
  if (!ds.length) return {};
  const tuanChang = giaoAnTuoi(h.bienThe, tuoi)?.tuan_moi_chang;
  // [suy ra] soBuoiDaLam đếm trong giai đoạn hiện tại.
  const moc = kho().bienThe.get(h.bienThe)?.moc_tim_hieu ?? 3;
  let lam = h.soBuoiDaLam + tuan * ds[i].nhip_mac_dinh;
  while (i + 1 < ds.length) {
    const can = Math.max(moc, ds[i].nhip_mac_dinh * (tuanChang ?? ds[i].thoi_luong_du_kien ?? 4));
    if (lam < can) break;
    lam -= can;
    i++;
  }
  return { ma: ds[i].ma, nhip: ds[i].nhip_mac_dinh };
}

/** Cấp gần nhất so với sở thích của con (nhỏ là gần). */
export const ganSoThich = (c: HoSoCon, bt: BienThe) => Math.min(7, ...c.thich.filter((t) => kho().bienThe.has(t)).map((t) => capTuongDong(t, bt.ma)));

/** Đợt đang chạy thì việc trùng cách rèn để sau (4.5, 5.12). */
const TRUNG_DOT: Record<string, string[]> = { 'UT-B03': ['HD05-08', 'HD05-25', 'HD05-13'], 'UT-B04': ['HD05-08', 'HD05-26'], 'UT-B05': ['HD02-32'] };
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
export function thoiLuong(c: HoSoCon, bt: BienThe, giaiDoan?: string, cuoiTuan = false): { dai: number; toiThieu: number } {
  // QD-93: có giáo án thì theo phút của giáo án, đã gồm bày và dọn. Buổi chia 5 phần ngắn nên không cắt theo F4.
  const ga = giaoAnTuoi(bt.ma, c.tuoi);
  if (ga) return { dai: ga.phut, toiThieu: ga.phut_it_nhat };
  const ds = kho().giaiDoan.get(bt.ma) ?? [];
  const g = ds.find((x) => x.ma === giaiDoan || String(x.thu_tu) === giaiDoan) ?? ds[0];
  const phu = (g?.thoi_gian_chuan_bi ?? 0) + (g?.thoi_gian_don_dep ?? 0) + (bt.phut_tam_sau ?? 0);
  const p = phutGiaiDoan(c, g);
  const it = Math.max(p ? p[0] : 0, bt.s_min);
  const thuong = cuoiTuan ? Math.min(bt.s_max ?? bt.s_min, 90) : p ? p[1] ?? p[0] : Math.min(bt.s_max ?? bt.s_min, Math.max(bt.s_min, 30));
  const lam = (x: number) => Math.ceil((x + phu) / 5) * 5;
  // Việc cần tập trung không kéo dài quá một phiên học ở nhà của lớp (F4).
  const tran = bt.loai_tai === 'dau_oc' && (bt.hon_hop_ren_luyen ?? 0) >= 50 ? phienToiDa(c) : 999;
  return { dai: lam(Math.max(Math.min(thuong, tran), it)), toiThieu: lam(it) };
}

export function mucHoatDong(c: HoSoCon, bt: BienThe, vaiTro: MucTuan['vaiTro'], uuTien: MucTuan['uuTien'], lyDo: string, nhip = 1, giaiDoan?: string, dieuKien?: string): MucTuan {
  const t = thoiLuong(c, bt, giaiDoan);
  dieuKien ??= bt.tuoi_tu !== null && c.tuoi < bt.tuoi_tu ? bt.dieu_kien_thu ?? undefined : undefined;
  return {
    loai: bt.la_nep ? 'nep' : 'hoat_dong', ten: tenHienThi(bt), bt, dai: t.dai, daiToiThieu: t.toiThieu,
    honHop: [bt.hon_hop_ren_luyen ?? 30, bt.hon_hop_giai_tri ?? 60, bt.hon_hop_nghi ?? 10], loaiTai: (bt.loai_tai ?? 'nhe') as Muc['loaiTai'],
    vaiTro, uuTien, nhip, nhipMin: bt.w_min ?? 1, lyDo: dieuKien ? `${lyDo} Điều kiện khi thử: ${dieuKien}` : lyDo,
  };
}

/** Mọi biến thể đại diện (một cho mỗi hoạt động gốc) Pal tự xếp được cho con. */
export function khoUngVien(c: HoSoCon, g: GiaDinh): { bt: BienThe; dieuKien?: string }[] {
  const ra: { bt: BienThe; dieuKien?: string }[] = [];
  for (const ma of [...kho().theoHd.keys()].sort()) {
    const u = thuTuBienThe(c, g, ma).find((x) => tuXepDuoc(g, x.bt) && !tranhManHinh(c, x.bt));
    if (u) ra.push(u);
  }
  return ra;
}

const coChung = (a: Set<string> | undefined, b: Set<string>) => !!a && [...a].some((x) => b.has(x));
export const renMucTieu = (mt: MucTieuTrong, maHd: string) => coChung(kho().primary.get(maHd), mt.yeuTo);

/** Hoạt động rèn chính một Component cần có buổi (QD-88): hợp tuổi, gần sở thích trước, xoay theo chặng. */
export function buComponent(c: HoSoCon, g: GiaDinh, cmp: string, chang: number): MucTuan[] {
  const ds = hopTuoi(c, moiBienThe(c, g)).filter((u) => kho().compChinh.get(u.bt.ma_hd)?.has(cmp) && !u.bt.la_nep && !canRaNgoai(u.bt))
    .map((u) => ({ ...u, d: [phuHop(c, u.bt), bacNangLuc(c, u.bt), bacThich(c, u.bt), bacHoSo(c, u.bt), (bam(c, u.bt.ma_hd) + chang * 0x5bd1e995) >>> 0] }))
    .sort((a, b) => soSanh(a.d, b.d) || a.bt.ma.localeCompare(b.bt.ma));
  return ds.map((u) => mucHoatDong(c, u.bt, 'ho_tro', 3, (c.diemThan?.[cmp] ?? 0) < 3 ? 'Bài test cho thấy con cần rèn thêm phần này.' : 'Con đã đạt mức cơ bản, tập đều để vững hơn.', 1, undefined, u.dieuKien));
}

/** Mọi biến thể Pal tự xếp được (kể cả biến thể không mặc định, để hợp chế độ trông). */
const moiBienThe = (c: HoSoCon, g: GiaDinh) =>
  [...kho().theoHd.keys()].sort().flatMap((ma) => thuTuBienThe(c, g, ma).filter((u) => tuXepDuoc(g, u.bt) && !tranhManHinh(c, u.bt)));
const canRaNgoai = (b: BienThe) => !trongNha(b) && !ngoaiTroi(b);
/** So hai dãy khóa. */
const soSanh = (a: number[], b: number[]) => a.reduce((r, x, i) => r || x - b[i], 0);
/** App chỉ tự gợi ý trong Tuổi Phù Hợp (QD-59). */
const hopTuoi = <T extends { bt: BienThe }>(c: HoSoCon, ds: T[]): T[] => ds.filter((u) => phuHop(c, u.bt) < 2);
/** Gần sở thích (cấp 1–3) được ưu tiên; còn lại ngang nhau. */
const bacThich = (c: HoSoCon, b: BienThe) => (ganSoThich(c, b) <= 3 ? 0 : 1);

/** Ứng viên vận động nền (buổi từ 20'): hợp tuổi, gần sở thích, còn lại xoay theo hồ sơ và theo chặng. */
export function vanDongNen(c: HoSoCon, g: GiaDinh, chang: number, nha: Set<string>): MucTuan[] {
  const tatCa = moiBienThe(c, g).filter((u) => u.bt.loai_tai === 'the_chat' && !u.bt.la_nep && !nha.has(u.bt.ma_hd) && thoiLuong(c, u.bt).dai >= 20);
  const ds = hopTuoi(c, tatCa)
    .map((u) => ({ ...u, diem: [u.bt.loai_ngay === 'cuoi_tuan' ? 1 : 0, phuHop(c, u.bt), bacThich(c, u.bt), bam(c, u.bt.ma_hd)] }))
    .sort((a, b) => soSanh(a.diem, b.diem) || a.bt.ma.localeCompare(b.bt.ma));
  const goc = [...new Set(ds.map((u) => u.bt.ma_hd))];
  const xoay = goc.length ? (chang * 3) % goc.length : 0;
  // Xoay trước rồi mới xếp theo hồ sơ, để chặng sau vẫn đổi môn trong cùng bậc.
  const bacGoc = new Map(goc.map((ma) => [ma, Math.min(...ds.filter((u) => u.bt.ma_hd === ma).map((u) => bacNangLuc(c, u.bt) * 10 + bacHoSo(c, u.bt)))]));
  const thuTu = [...goc.slice(xoay), ...goc.slice(0, xoay)].sort((a, b) => bacGoc.get(a)! - bacGoc.get(b)!);
  // Mỗi gốc một biến thể đứng trước; biến thể khác để dành khi biến thể đầu không đặt được.
  const theoGoc = thuTu.map((ma) => ds.filter((u) => u.bt.ma_hd === ma).sort((a, b) => bacHoSo(c, a.bt) - bacHoSo(c, b.bt) || bam(c, a.bt.ma) - bam(c, b.bt.ma)));
  return [...theoGoc.map((x) => x[0]), ...theoGoc.flatMap((x) => x.slice(1))].map((u) => {
    const m = mucHoatDong(c, u.bt, 'nen', 3, 'Vận động nền để con đủ buổi vận động trong tuần.', 1, undefined, u.dieuKien);
    return { ...m, dai: Math.max(m.dai, 20), daiToiThieu: Math.max(m.daiToiThieu, 20) };
  });
}

/** Hoạt động rèn một mục tiêu: primary trước, supporting sau; mỗi chặng lấy cửa sổ kế tiếp, xếp từ dễ đến khó. */
export function renMotMucTieu(c: HoSoCon, g: GiaDinh, yeuTo: Set<string>, bo: Set<string>, chang: number): MucTuan[] {
  const k = kho();
  const tatCa = [...k.theoHd.keys()].sort().flatMap((ma) => {
    if (bo.has(ma)) return [];
    const muc = coChung(k.primary.get(ma), yeuTo) ? 0 : coChung(k.supporting.get(ma), yeuTo) ? 1 : -1;
    const u = muc < 0 ? undefined : thuTuBienThe(c, g, ma).find((x) => tuXepDuoc(g, x.bt) && !canRaNgoai(x.bt) && !tranhManHinh(c, x.bt));
    return u ? [{ ...u, muc }] : [];
  });
  const kho3 = (b: BienThe) => [b.hon_hop_ren_luyen ?? 0, b.tuoi_tu ?? 0, b.s_min];
  const cuaSo = (muc: number) => {
    const ds = hopTuoi(c, tatCa.filter((u) => u.muc === muc))
      .sort((a, b) => soSanh([phuHop(c, a.bt), bacThich(c, a.bt), bacHoSo(c, a.bt), bam(c, a.bt.ma_hd)], [phuHop(c, b.bt), bacThich(c, b.bt), bacHoSo(c, b.bt), bam(c, b.bt.ma_hd)]));
    const tu = ds.length ? (chang * 2) % ds.length : 0;
    return [...ds.slice(tu), ...ds.slice(0, tu)].slice(0, 3).sort((a, b) => soSanh(kho3(a.bt), kho3(b.bt)));
  };
  return [...cuaSo(0), ...cuaSo(1)].slice(0, 4).map((u) => mucHoatDong(c, u.bt, 'ho_tro', 3, u.muc === 0 ? 'Hoạt động này rèn chính mục tiêu đang theo.' : 'Hoạt động này hỗ trợ mục tiêu đang theo.',
    Math.min(k.giaiDoan.get(u.bt.ma)?.[0]?.nhip_mac_dinh ?? u.bt.w_min ?? 1, 3), undefined, u.dieuKien));
}

export function chonMuc(c: HoSoCon, g: GiaDinh, mt: MucTieuTrong, chang: number, tuan: number, deSau: DeSau[], daCo = new Set<string>()): { can: MucTuan[]; khamPha: MucTuan[]; soKhamPha: number; hoTro: MucTuan[][] } {
  const k = kho();
  const can: MucTuan[] = [];
  const daLay = new Set<string>([...daCo, ...c.lopNgoai.flatMap((l) => (l.bienThe ? [l.bienThe.split(':')[0]] : []))]);
  const trung = trungVoiDot(mt);
  const boQua = (ma: string, ten: string, muc: number, lyDo: string) => deSau.push({ con: c.id, bienThe: ma, ten, mucUuTien: muc, lyDo });

  const dungDuocBt = (b: BienThe) => lyDoLoai(c, g, b) === null && tuXepDuoc(g, b) && !trung.has(b.ma_hd);
  const nguoiDung = (ma: string, vaiTro: 'ho_tro' | 'so_thich', uu: 3 | 4, giaiDoan?: string, nhipGd?: number) => {
    const goc = k.bienThe.get(ma);
    if (!goc || daLay.has(goc.ma_hd)) return;
    if (trung.has(goc.ma_hd)) return boQua(goc.ma, goc.ten, uu, 'Trùng việc với buổi của đợt đang chạy nên để sau.');
    // Thử lần lượt: đúng biến thể → biến thể khác cùng gốc → loại rất gần (cấp 1–2, chỉ với sở thích).
    const cungGoc = [goc, ...thuTuBienThe(c, g, goc.ma_hd).map((u) => u.bt).filter((b) => b.ma !== goc.ma)].filter(dungDuocBt);
    const gan = uu !== 4 ? [] : k.dsBienThe.filter((b) => b.ma_hd !== goc.ma_hd && !b.la_nep && !daLay.has(b.ma_hd) && capTuongDong(goc.ma, b.ma) <= 2 && dungDuocBt(b) && !canRaNgoai(b))
      .sort((a, b) => soSanh([capTuongDong(goc.ma, a.ma), phuHop(c, a), bam(c, a.ma)], [capTuongDong(goc.ma, b.ma), phuHop(c, b), bam(c, b.ma)])).slice(0, 4);
    const boMe = uu === 4 && c.nguoiCungChoi === 'bo_me';
    if (boMe) cungGoc.sort((a, b) => Number(b.can_nguoi_choi_cung === 'nguoi_lon') - Number(a.can_nguoi_choi_cung === 'nguoi_lon'));
    const ds = [...cungGoc, ...gan];
    if (!ds.length) {
      const loai = lyDoLoai(c, g, goc);
      return boQua(goc.ma, goc.ten, uu, loai ? `Chưa xếp vì ${loai}; chưa có loại gần giống hợp với nhà.` : 'Cần đăng ký lớp hoặc đi đến nơi tổ chức; bố mẹ thêm vào lịch cố định khi đã có.');
    }
    daLay.add(goc.ma_hd);
    const [m, ...thay] = ds.map((bt) => {
      const nhip = (bt.ma === goc.ma ? nhipGd : undefined) ?? k.giaiDoan.get(bt.ma)?.[0]?.nhip_mac_dinh ?? bt.w_min ?? 1;
      const lyDo = uu === 3 ? 'Con đang làm dở giai đoạn này nên giữ nhịp.' : bt.ma_hd !== goc.ma_hd ? `Gần giống hoạt động con thích (${goc.tenHd}), hợp điều kiện của nhà.`
        : boMe && bt.can_nguoi_choi_cung === 'nguoi_lon' ? 'Con thích hoạt động này và muốn chơi cùng bố mẹ.' : 'Con thích hoạt động này.';
      const x = mucHoatDong(c, bt, vaiTro, uu, lyDo, Math.min(nhip, uu === 3 ? 5 : 2), bt.ma === goc.ma ? giaiDoan : undefined);
      if (boMe && bt.can_nguoi_choi_cung === 'nguoi_lon') x.canBoMe = true;
      return x;
    });
    // Sở thích phải thay hoặc chưa hợp: ghi lý do thật của chính hoạt động con thích.
    const viSao = uu === 4 && m.bt!.ma_hd !== goc.ma_hd ? lyDoLoai(c, g, goc) ?? 'cần đăng ký lớp hoặc đi đến nơi tổ chức' : null;
    if (viSao) boQua(goc.ma, goc.tenHd, 4, `Chưa xếp vì ${viSao}; thử thay bằng loại gần giống (${m.ten}).`);
    can.push({ ...m, thay });
  };
  for (const h of c.dangChay) { const gd = giaiDoanO(h, tuan, c.tuoi); nguoiDung(h.bienThe, 'ho_tro', 3, gd.ma, gd.nhip); }
  for (const t of c.thich) nguoiDung(t, 'so_thich', 4);
  // Mục tiêu kèm có giờ riêng rồi, không lấy lại làm việc hỗ trợ hay khám phá (QD-91).
  for (const x of mt.raNgoai.kem) daLay.add(x.maHd);
  // Con thích mà cũng rèn mục tiêu đang theo thì đứng trước việc hỗ trợ khác (QD-78).
  const renCa = (ma: string) => renMucTieu(mt, ma) || coChung(k.supporting.get(ma), mt.yeuTo);
  for (const m of can) if (m.uuTien === 4 && renCa(m.bt!.ma_hd)) { m.thichVaRen = true; m.lyDo += ' Việc này cũng rèn mục tiêu đang theo.'; }

  // Mỗi mục tiêu chính: hoạt động primary trước, supporting sau; hoạt động sau chỉ một buổi mỗi tuần.
  const hoTro = mt.raNgoai.chinh.map((x) => {
    const ds = renMotMucTieu(c, g, new Set(k.ut.get(x.ut)?.yeu_to ?? []), new Set([...daLay, ...trung]), chang);
    for (const m of ds) daLay.add(m.bt!.ma_hd);
    return ds.map((m, i) => (i ? { ...m, nhip: 1 } : m));
  });

  // Khám phá: không lấy hoạt động rèn chính mục tiêu (đó là hỗ trợ mục tiêu).
  const tatCa = khoUngVien(c, g).filter((u) => !u.bt.la_nep && !trung.has(u.bt.ma_hd) && !daLay.has(u.bt.ma_hd) && !canRaNgoai(u.bt) && !renMucTieu(mt, u.bt.ma_hd) && !daDatTot(c, u.bt));
  const diem = (u: { bt: BienThe }) => [phuHop(c, u.bt), bacThich(c, u.bt), bacHoSo(c, u.bt), bam(c, u.bt.ma_hd)];
  const xep = hopTuoi(c, tatCa).sort((a, b) => soSanh(diem(a), diem(b)) || a.bt.ma.localeCompare(b.bt.ma));

  const nemThu = c.tuoi >= 1 && c.lop <= 3 && !c.thich.length;
  const soKhamPha = c.tuoi < 1 ? 0 : nemThu ? 3 : 1;
  // Xoay theo nhóm trải nghiệm (nếm thử) hoặc nhóm hoạt động, để chặng sau đổi nhóm.
  const theoNhom = new Map<string, typeof xep>();
  for (const u of xep) {
    const nhom = nemThu ? u.bt.nhom_trai_nghiem?.[0] : u.bt.group;
    if (nhom) theoNhom.set(nhom, [...(theoNhom.get(nhom) ?? []), u]);
  }
  const nhom = [...theoNhom.keys()].sort((a, b) => bam(c, a) - bam(c, b));
  const khamPha: MucTuan[] = [];
  for (let vong = 0; vong < 5; vong++) {
    for (let i = 0; i < nhom.length; i++) {
      const ds = theoNhom.get(nhom[(i + chang * Math.max(1, soKhamPha)) % nhom.length])!;
      const u = ds[(Math.floor(chang / nhom.length) + vong) % ds.length];
      if (khamPha.some((x) => x.bt!.ma === u.bt.ma)) continue;
      khamPha.push(mucHoatDong(c, u.bt, 'kham_pha', 5, nemThu ? 'Con chưa có sở thích rõ nên nếm thử một nhóm trải nghiệm mới.' : 'Một trải nghiệm mới để con thử.', 1, undefined, u.dieuKien));
    }
  }
  return { can, khamPha, soKhamPha, hoTro };
}
