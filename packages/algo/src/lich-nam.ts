/**
 * Lịch năm đầu và mục tiêu tới 18 tuổi (QD-87). Nối nhiều lần `xepLich`: mỗi mục tiêu của lộ trình một đoạn, mỗi đoạn dùng lớp, tuổi và loại tuần của thời điểm đó.
 * Đoạn đầu là lịch để làm theo; các đoạn sau là dự kiến, xếp lại khi có thông tin mới.
 */
import { kho } from './du-lieu.ts';
import { loTrinh, type LoTrinh } from './lo-trinh.ts';
import { mucTieu } from './muc-tieu.ts';
import { chonMucTieuKem, kyCua } from './muc-tieu-kem.ts';
import type { HoSoCon, KetQua, MuaSam, MucTieuKem, NgayKetQua, SuKienTuan, YeuCau } from './types.ts';
import { xepLich } from './xep-lich.ts';

const NGAY = 864e5, TUAN = 7 * NGAY;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
/** Mùng 1 Tết theo dương lịch; tuần có mùng 1 và tuần liền sau không xếp. */
const TET = ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-02', '2031-01-23', '2032-02-11'];
/** [suy ra] Tuần kiểm tra cuối kỳ, bố mẹ sửa theo lịch của trường. */
const THI = ['12-28', '05-05'];
export function loaiTuanCua(thuHai: string): SuKienTuan | undefined {
  const t = Date.parse(thuHai), ngay = thuHai.slice(5);
  if (TET.some((m) => Date.parse(m) - t < TUAN && Date.parse(m) - t >= -TUAN)) return 'nghi_tet';
  if (ngay >= '05-29' && ngay < '09-04') return 'he';
  return THI.some((x) => [t, t + 6 * NGAY].some((y) => { const d = Date.parse(`${iso(y).slice(0, 4)}-${x}`); return d >= t && d < t + 7 * NGAY; })) ? 'thi' : undefined;
}

export interface DoanNam { tu: number; den: number; yeuCau: YeuCau; ketQua: KetQua; dot: Record<string, { ma: string; ten: string } | null>; /** Mục tiêu kèm đang chạy của từng con (QD-91). */ kem: Record<string, MucTieuKem[]> }
export interface LichNam {
  /** 52 tuần liền nhau; `doan` trỏ vào đoạn đã sinh ra tuần đó. */
  tuan: { tuan: number; bd: string; loai: 'thuong' | SuKienTuan; doan: number; con: Record<string, NgayKetQua[]> }[];
  doan: DoanNam[];
  loTrinh: Record<string, LoTrinh>;
  muaSam: MuaSam[];
  giaDinh: string[];
}

const khoaKy = (con: string, ngay: string) => `${con}|${kyCua(ngay)}|${ngay.slice(0, 4)}`;
/** Bố mẹ chọn hai mục tiêu thì mục tiêu thứ hai đã có. */
const soChinh = (c: HoSoCon, doan: number) => (doan ? 1 : Math.max(1, c.mucTieu.boMe?.length ?? 0));
const giaoTruong = (c: HoSoCon, l: HoSoCon['lopNgoai'][number]) => { const t = c.truong[l.ngay]; return !!t && l.batDau < t.ra && l.ketThuc > t.vao; };

export function lichNam(yc: YeuCau, soTuan = 52): LichNam {
  const t0 = Date.parse(yc.ngayBatDau), giaDinh: string[] = [];
  const nam0 = Number(yc.ngayBatDau.slice(0, 4)) - (Number(yc.ngayBatDau.slice(5, 7)) >= 9 ? 0 : 1);
  const lt: Record<string, LoTrinh> = {};
  for (const c of yc.cacCon) {
    const m = mucTieu(c, yc.ngayBatDau).raNgoai.chinh[0];
    lt[c.id] = loTrinh({ con: { id: c.id, ngaySinh: `${nam0 - c.tuoi}-01`, lop: c.lop > 0 ? c.lop : c.tuoi - 5 }, tuNgay: yc.ngayBatDau, dich: { loai: 'chung', denLop: 12 }, xepLop11: true, ...(m?.dot ? { dau: { ma: m.dot } } : {}) });
  }
  // Đoạn mới bắt đầu khi có con đổi mục tiêu hoặc sang năm học mới.
  const tuanCua = (ngay: string) => Math.round((Date.parse(ngay) - t0) / TUAN), moc = new Set([0]);
  for (const c of yc.cacCon) for (const n of lt[c.id].nam) { for (const d of n.dot) moc.add(tuanCua(d.tu)); if (n.namHoc.slice(0, 4) > String(nam0) && n.dot[0]) moc.add(tuanCua(n.dot[0].tu)); }
  // Hè có nhiều mục tiêu hơn nên mở đoạn riêng, trừ khi đang học dở một đợt (QD-91).
  for (let w = 1; w < soTuan; w++) {
    const ngay = iso(t0 + w * TUAN), vao = loaiTuanCua(ngay) === 'he' && loaiTuanCua(iso(t0 + (w - 1) * TUAN)) !== 'he';
    if (vao && !yc.cacCon.some((c) => lt[c.id].nam.some((n) => n.dot.some((d) => tuanCua(d.tu) < w && d.den >= ngay)))) moc.add(w);
  }
  const dau = [...moc].filter((w) => w >= 0 && w < soTuan).sort((a, b) => a - b);

  const ra: LichNam = { tuan: [], doan: [], loTrinh: lt, muaSam: [], giaDinh };
  const daHoc = new Map(yc.cacCon.map((c) => [c.id, [...c.mucTieu.dotDaHoc]])), doDaCo = new Set(yc.giaDinh.doDaCo ?? []);
  /** Mục tiêu kèm giữ nguyên trong cả kỳ, không lặp lại hoạt động đã làm mục tiêu trong năm. */
  const kemKy = new Map<string, MucTieuKem[]>(), daKem = new Map(yc.cacCon.map((c) => [c.id, [] as MucTieuKem[]]));
  dau.forEach((tu, i) => {
    const den = (dau[i + 1] ?? soTuan) - 1, n = den - tu + 1, bd = iso(t0 + tu * TUAN), dot: DoanNam['dot'] = {}, kem: DoanNam['kem'] = {}, giua = iso(t0 + Math.floor((tu + den) / 2) * TUAN), moi = new Set<string>();
    const lenLop = Number(bd.slice(0, 4)) - (bd.slice(5) >= '09-04' ? 0 : 1) - nam0;
    const dacBiet = Array.from({ length: n }, (_, w) => ({ tuan: w, loai: (tu + w < yc.soTuan ? yc.giaDinh.tuanDacBiet.find((x) => x.tuan === tu + w)?.loai : undefined) ?? loaiTuanCua(iso(t0 + (tu + w) * TUAN)) }))
      .filter((x): x is { tuan: number; loai: SuKienTuan } => !!x.loai && (x.loai !== 'thi' || yc.cacCon.some((c) => c.lop > 0)));
    const nghi = dacBiet.filter((x) => x.loai === 'nghi_tet' || x.loai === 'di_xa').length;
    const cacCon = yc.cacCon.map((c): HoSoCon => {
      const d = lt[c.id].nam.flatMap((x) => x.dot).find((x) => tuanCua(x.tu) === tu);
      const { hoiTham, ...goc } = c, lop = Math.min(12, c.lop + lenLop);
      dot[c.id] = d ? { ma: d.ma, ten: d.ten.split(' — ')[0] } : null;
      const m: HoSoCon = { ...goc, tuoi: c.tuoi + lenLop, lop, mucTieu: i ? { dotDaHoc: daHoc.get(c.id)!.filter((x) => x !== d?.ma), utDaDat: c.mucTieu.utDaDat, dot: d?.ma ?? 'bo' } : c.mucTieu, ...(i === 0 && hoiTham ? { hoiTham } : {}) };
      if (lenLop && c.lop === 0) { m.baiTap = { ngayHoc: 10, cuoiTuan: 10 }; m.kyNang = { boi: 'chua_ro', ...c.kyNang }; }
      if (lenLop && !c.truong.some(Boolean)) {
        m.truong = [0, 1, 2, 3, 4, 5, 6].map((x) => (x < 5 ? { vao: 450, ra: 975 } : null)); m.hocHaiBuoi = true;
        m.lopNgoai = c.lopNgoai.filter((l) => !giaoTruong(m, l)); m.diTruong = c.diTruong;
        giaDinh.push('Năm học mới chưa có thời khóa biểu nên tạm tính học 7:30–16:15, thứ Hai đến thứ Sáu.');
      } else if (lenLop) giaDinh.push('Năm học mới tạm giữ giờ học và lớp học thêm như năm trước.');
      if (d) daHoc.get(c.id)!.push(d.ma);
      const khoa = khoaKy(c.id, giua), cu = daKem.get(c.id)!;
      if (!kemKy.has(khoa)) {
        moi.add(c.id);
        kemKy.set(khoa, chonMucTieuKem(m, yc.giaDinh, giua, soChinh(c, i), cu.flatMap((x) => [x.maHd, x.bai]), cu.at(-1)?.nhom));
      }
      m.mucTieu = { ...m.mucTieu, kem: kemKy.get(khoa)! };
      return m;
    });
    const yeuCau: YeuCau = { ...yc, ngayBatDau: bd, soTuan: n >= 4 && n - nghi >= 4 ? n - nghi : n, cacCon, giaDinh: { ...yc.giaDinh, tuanDacBiet: dacBiet, doDaCo: [...doDaCo] }, tuyChon: { ...(i ? { ...yc.tuyChon, ngayMua: undefined } : yc.tuyChon), changDau: Math.ceil(tu / 4) } };
    let ketQua = xepLich(yeuCau);
    // Mục tiêu kèm không có chỗ thì thử hoạt động khác, tối đa hai lần; rồi giữ nguyên cho cả kỳ.
    for (let thu = 0, loai = new Map<string, string[]>(); moi.size && thu < 2; thu++) {
      let doi = false;
      for (const c of cacCon) {
        const muon = c.mucTieu.kem!, co = ketQua.mucTieu.find((x) => x.con === c.id)!.kem;
        if (!moi.has(c.id) || co.length === muon.length) continue;
        const bo = [...(loai.get(c.id) ?? []), ...muon.filter((x) => !co.some((y) => y.maHd === x.maHd)).map((x) => x.maHd)];
        loai.set(c.id, bo); doi = true;
        c.mucTieu.kem = chonMucTieuKem(c, yc.giaDinh, giua, soChinh(c, i), [...daKem.get(c.id)!.flatMap((x) => [x.maHd, x.bai]), ...bo], daKem.get(c.id)!.at(-1)?.nhom);
      }
      if (!doi) break;
      ketQua = xepLich(yeuCau);
    }
    for (const c of cacCon) if (moi.has(c.id)) {
      const co = ketQua.mucTieu.find((x) => x.con === c.id)!.kem;
      kemKy.set(khoaKy(c.id, giua), c.mucTieu.kem!.filter((x) => co.some((y) => y.maHd === x.maHd)));
      daKem.get(c.id)!.push(...co);
    }
    const pa = ketQua.phuongAn[0].tuan.slice(0, n);
    pa.forEach((t, w) => ra.tuan.push({ tuan: tu + w, bd: iso(t0 + (tu + w) * TUAN), loai: t.loai, doan: i, con: t.con }));
    for (const m of ketQua.muaSam) { ra.muaSam.push(m); if (!m.moiThang && m.trongNganSach) doDaCo.add(kho().bienThe.get(m.bienThe)!.ma_hd); }
    for (const x of ketQua.mucTieu) kem[x.con] = x.kem;
    ra.doan.push({ tu, den, yeuCau, ketQua, dot, kem });
  });
  ra.giaDinh = [...new Set(giaDinh)];
  return ra;
}
