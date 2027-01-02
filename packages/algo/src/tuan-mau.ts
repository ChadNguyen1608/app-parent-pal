/** Dựng một "tuần mẫu" cho cả nhà (chưa lấp khoảng trống); các tuần cùng loại, cùng chặng dùng chung. */
import { giuKhungTapThe } from './choi-tap-the.ts';
import { CHO_TAP_THE, chen, khoangHo, khoi, laViec, nguKhuyenNghi, phutChoi, tron5, viecCuoiTuan, viPhamC3, NGAY, TEN_NGAY, type KhoiTrong } from './chung.ts';
import { buComponent, chonMuc, mucHoatDong, thoiLuong, khoUngVien, trungVoiDot, vanDongNen, type MucTuan } from './chon-hoat-dong.ts';
import { datBaiTap, datHocNgay, datMuc, khungTod, tinhGioiHan, type Ngay } from './dat-khoi.ts';
import { kho, type Dot } from './du-lieu.ts';
import { soCua } from './chi-phi.ts';
import { dungKhung, type LoaiTuan } from './khung.ts';
import { barCua, loaiNgay, mucBar, phutBar, renLuyenCao, tyLe } from './family-bar.ts';
import { danhSach, HOP } from './ky-nang.ts';
import { bacHoSo, bam, cheDo, ngoaiTroi, phuHop, thuTuBienThe, tuXepDuoc } from './loc-cung.ts';
import { taoLuaChon } from './lua-chon.ts';
import { bacNangLuc, canBu, daDatTot, SO_BU } from './theo-diem.ts';
import type { MucTieuTrong } from './muc-tieu.ts';
import { sucChua, tinhThung } from './thung.ts';
import type { DeSau, GiaDinh, HoSoCon, NgayTuan, TrangThai, YeuCau } from './types.ts';

/** `tuanGd` chỉ khác 0 khi có hoạt động đang chạy đổi giai đoạn. */
export interface KhoaTuan { loai: LoaiTuan; chang: number; hoiTham: boolean; viecNhe: boolean; tuanGd: number; /** Xếp thử: không cần lựa chọn thay thế. */ boLuaChon?: boolean; /** Xếp thử cho riêng con này: dừng khi xong lịch của con, vì con xếp sau không làm đổi lịch con xếp trước. */ chiCon?: string }
export const khoaMuc = (k: { dot?: { ma: string }; bienThe?: string; ten: string }) => (k.dot ? `dot:${k.dot.ma}` : k.bienThe ?? `ten:${k.ten}`);

export interface YeuCauBuoi { khoa: string; ten: string; nhip: number; nhipMin: number; uuTien: number; dot?: Dot }
export interface ConTuan {
  ngay: Ngay[];
  can: YeuCauBuoi[];
  truCotTrong: { truCot: string; lyDo: string }[];
  deSau: DeSau[];
  trangThai: TrangThai[];
}

/** [suy ra] Nghỉ trưa cuối tuần: 45' đến lớp 5, 30' từ lớp 6. */
function nghiTrua(c: HoSoCon, n: Ngay): void {
  const an = n.ds.find((k) => k.ten === 'Ăn trưa');
  const dai = c.lop <= 5 ? 45 : 30;
  if (an && khoangHo(n.ds).some((g) => g.o === 'nha' && g.tu === an.den && g.den >= an.den + dai + 30))
    chen(n.ds = [...n.ds], khoi(an.den, an.den + dai, 'nghi', 'Nghỉ trưa', { o: 'nha', lyDo: 'Nghỉ sau bữa trưa để buổi chiều còn sức.' }));
}

/** Việc 5' mỗi ngày của đợt, đặt liền sau giờ học tối; ngày đã Đầy hoặc sát giờ chơi thì bỏ (QD-61b). */
function datHangNgay(gd: GiaDinh, c: HoSoCon, n: Ngay, dots: MucTieuTrong['dots']): void {
  const dot = dots.find((d) => d?.hang_ngay);
  const sc = sucChua(c);
  if (!dot || (sc && tinhThung(n.ds, n.khoiDiem).dinh >= sc)) return;
  const { ten, phut } = dot.hang_ngay!;
  if (phutChoi(n.ds) - phut < (n.diHoc ? 45 : 120)) return;
  const sau = n.ds.filter((k) => k.loai === 'bai_tap').pop() ?? n.ds.find((k) => k.ten === 'Ăn tối');
  const g = sau && khoangHo(n.ds).find((x) => x.o === 'nha' && x.tu === sau.den && x.den - x.tu >= phut);
  // Tiểu học và mầm non làm cùng bố mẹ.
  if (!g || (c.lop <= 5 && cheDo(gd, n.d, g.tu, g.tu + phut) !== 'bo_me')) return;
  const moi = [...n.ds];
  chen(moi, khoi(g.tu, g.tu + phut, 'nep', ten, { o: 'nha', honHop: [50, 30, 20], loaiTai: 'nhe', vaiTro: 'muc_tieu_chinh', cuaDot: dot.ma, coNguoiLon: c.lop <= 5, lyDo: `Việc nhỏ mỗi ngày của đợt "${dot.ten}".` }));
  if (viPhamC3(moi).length <= viPhamC3(n.ds).length) n.ds = moi;
}

const nghiDai = (l: LoaiTuan) => l === 'nghi_tet' || l === 'di_xa';

function khungCon(yc: YeuCau, c: HoSoCon, khoa: KhoaTuan, dots: MucTieuTrong['dots']): { ngay: Ngay[]; trangThai: TrangThai[] } {
  const sc = sucChua(c);
  const tt: TrangThai[] = [];
  let dayTruoc = false, ngaySau = false;
  const soDay: number[] = [];
  const ngay = NGAY.map((d): Ngay => {
    const dung = (lui: number): Ngay => ({ ...dungKhung(yc, c, d, khoa.loai, lui), d, khoiDiem: 0, daCo: new Set(c.lopNgoai.filter((l) => l.ngay === d && l.bienThe && (!l.chiHe || khoa.loai === 'he')).map((l) => l.bienThe!.split(':')[0])), soCauTruc: 0, loaiTuan: khoa.loai, chang: khoa.chang, botViec: c.botViec?.includes(d) && khoa.loai !== 'he', themViec: renLuyenCao(yc, c, loaiNgay(d, !!c.truong[d] && khoa.loai !== 'he', khoa.loai)) });
    const khoiDiem = (n: Ngay) => {
      if (!sc) return;
      let kd = n.diHoc && c.hocHaiBuoi ? 0.25 * sc : 0;
      const thieuNgu = ngaySau;
      if ((khoa.hoiTham && c.hoiTham?.[d] === 'rat_met') || thieuNgu) kd += 0.25 * sc;
      if (dayTruoc) kd = Math.max(kd, 0.5 * sc);
      n.khoiDiem = kd;
    };
    const lam = (lui: number) => { const n = dung(lui); khoiDiem(n); const nghi = !n.diHoc && !nghiDai(khoa.loai); if (nghi) nghiTrua(c, n); datBaiTap(c, n); if (nghi) giuGioChoi(n);
      const tl = nghi && c.lop > 0 ? tyLe(yc, c, loaiNgay(d, false, khoa.loai)) : null;
      if (tl) datHocNgay(c, n, mucBar(n.ds, tl, false).hocTap);
      return n; };
    // Thiếu: bài tập chưa đủ chỗ, hoặc ngày học không còn 30' chơi cộng 10' chơi cùng bố mẹ.
    const thieu = (n: Ngay) => (n.trangThai.some((t) => t.ma === 'thieu_cho_bai_tap') ? 1000 : 0) + (n.diHoc ? Math.max(0, 40 - phutChoi(n.ds)) : 0);
    let n = lam(0);
    // D4: lùi giờ ngủ tối đa 30' cho riêng ngày này, vẫn không dưới mức khuyến nghị.
    const toiDa = Math.min(30, n.nguDem - nguKhuyenNghi(c));
    let lui = 0;
    for (let x = 10; x <= toiDa && thieu(n); x += 10) {
      const thu = lam(x);
      if (thieu(thu) < thieu(n)) { n = thu; lui = x; }
    }
    if (lui) n.trangThai.push({ muc: 'cam', ma: 'lui_gio_ngu', con: c.id, ngay: d, noiDung: `${TEN_NGAY[d]}: lùi giờ đi ngủ ${lui} phút cho ${thieu(n) >= 1000 ? 'thêm giờ làm bài tập' : thieu(n) ? 'đủ giờ làm bài tập' : 'vừa bài tập và giờ chơi'}; con vẫn ngủ đủ mức khuyến nghị.` });
    const dinh = tinhThung(n.ds, n.khoiDiem).dinh;
    dayTruoc = !!sc && dinh >= sc;
    ngaySau = n.nguDem < (c.tuoi < 6 ? 600 : c.tuoi <= 12 ? 540 : 480);
    if (dayTruoc) soDay.push(d);
    if (!nghiDai(khoa.loai)) datHangNgay(yc.giaDinh, c, n, dots);
    tt.push(...n.trangThai);
    return n;
  });
  if (soDay.length > 2 || soDay.some((d) => soDay.includes(d + 1)))
    tt.push({ muc: 'cam', ma: 'qua_nhieu_ngay_day', con: c.id, noiDung: 'Lịch cố định làm con có nhiều ngày đầy tải (hơn 2 ngày hoặc liền nhau); Pal không thêm gì vào các ngày đó.', phuongAn: ['Dời một lớp sang ngày nhẹ hơn', 'Giảm một buổi trong tuần'] });
  return { ngay, trangThai: tt };
}

/** 10–15' riêng từng con với bố mẹ; một người lớn không chơi riêng hai con cùng lúc. */
function datChoiCung(yc: YeuCau, cons: HoSoCon[], tuan: Map<string, ConTuan>, chuaSauAn: number): void {
  for (const d of NGAY) {
    const ban: { tu: number; den: number }[] = [];
    const thuTu = cons.map((_, i) => cons[(i + d) % cons.length]);
    for (const c of thuTu) {
      const ct = tuan.get(c.id)!, n = ct.ngay[d];
      const khung = yc.giaDinh.choiCung ? yc.giaDinh.choiCung[d] : undefined;
      if (khung === null) continue;
      // Chừa 5' liền sau bữa tối cho việc nhẹ gắn với bữa ăn.
      const an = n.ds.find((k) => k.ten === 'Ăn tối')?.den;
      const tuToiThieu = khung?.tu ?? (an === undefined ? 1140 : an + chuaSauAn);
      const denToiDa = khung?.den ?? n.diNgu;
      let xong = false;
      for (const dai of [15, 10]) {
        for (const g of khoangHo(n.ds)) {
          if (xong || g.o !== 'nha') continue;
          for (let t = tron5(Math.max(g.tu, tuToiThieu)); t + dai <= Math.min(g.den, denToiDa); t += 5) {
            if (cheDo(yc.giaDinh, d, t, t + dai) !== 'bo_me' || ban.some((b) => t < b.den && t + dai > b.tu)) continue;
            const k = khoi(t, t + dai, 'choi_cung', 'Chơi cùng bố mẹ, con chọn trò', { coNguoiLon: true, o: 'nha', lyDo: 'Thời gian riêng của con với bố mẹ mỗi ngày.' });
            const moi = [...n.ds];
            chen(moi, k);
            if (viPhamC3(moi).length > viPhamC3(n.ds).length) continue;
            n.ds = moi;
            ban.push(k);
            xong = true;
            break;
          }
        }
        if (xong) break;
      }
      if (!xong && cons.length > 1 && ban.length) ct.trangThai.push({ muc: 'cam', ma: 'luan_phien_choi_cung', con: c.id, ngay: d, noiDung: `${TEN_NGAY[d]}: không đủ giờ chơi riêng cho từng con, hôm nay luân phiên con khác.` });
    }
  }
}

type DaDat = { con: HoSoCon; d: NgayTuan; k: KhoiTrong }[];

const coViec = (n: Ngay) => n.ds.some((k) => k.loai === 'hoat_dong' || k.loai === 'buoi_dot');
/** Chừa ít nhất `chua` ngày học trong tuần không có hoạt động nào của Pal. */
const duocMoThem = (ngay: Ngay[], n: Ngay, chua: number) => !n.diHoc || coViec(n) || ngay.filter((x) => x.diHoc && !coViec(x)).length > chua;
/** Một buổi vận động phải từ 20'. */
const laVanDong = (k: KhoiTrong) => k.loaiTai === 'the_chat' && k.den - k.tu >= 20 && (k.loai === 'lop_ngoai' || k.loai === 'hoat_dong' || k.loai === 'nep');
/** Số ngày trong tuần đã có hoạt động gốc này. */
const soHd = (ngay: Ngay[], ma: string) => ngay.filter((n) => n.daCo.has(ma)).length;
const soViec = (n: Ngay) => n.ds.filter((k) => k.loai === 'hoat_dong').length;
const soViecCuoiTuan = (n: Ngay) => n.ds.filter(laViec).length;

/** Ngày nghỉ (D-107): giữ riêng một giờ tự chơi buổi sáng và một giờ buổi chiều; phần còn lại có hoạt động. */
function giuGioChoi(n: Ngay): void {
  const giu: [number, number][] = [];
  const an = n.ds.find((k) => k.ten === 'Ăn trưa')?.tu ?? 690;
  const gap = khoangHo(n.ds).filter((g) => g.o === 'nha');
  // Nhà đặt rèn luyện cao: chỉ giữ khoảng sau bữa trưa, buổi sáng nhường cho hoạt động (QD-66).
  if (!n.themViec) for (const dai of [60, 50, 45, 30]) {
    const g = gap.filter((x) => Math.min(x.den, an) - Math.max(x.tu, n.thucDay + 45) >= dai).pop();
    if (g) { const den = Math.min(g.den, an); giu.push([den - dai, den]); break; }
  }
  for (const dai of [60, 50, 45, 30]) {
    const g = gap.find((x) => Math.min(x.den, 1110) - Math.max(x.tu, an + 30) >= dai);
    if (g) { const tu = tron5(Math.max(g.tu, an + 30)); giu.push([tu, tu + dai]); break; }
  }
  n.giu = giu;
}

function lapCuoiTuan(b: Boi, n: Ngay, ds: MucTuan[], chang: number, soThu = SO_THU_HE): void {
  const { yc, c, ngay, daDat } = b;
  const nhomCua = (k: KhoiTrong) => (k.bienThe ? kho().bienThe.get(k.bienThe)!.group : '');
  // Phần không đổi trong cả ngày: tính một lần.
  const coSan = yc.giaDinh.coSanChoi || yc.giaDinh.khuAnToan;
  const ung = ds.filter((m) => m.loai === 'hoat_dong' && m.dai >= 25).map((m) => ({ m, ngoai: ngoaiTroi(m.bt!), hop: phuHop(c, m.bt!), bac: bacHoSo(c, m.bt!), bam: bam(c, `ct${chang}${n.d}${m.bt!.ma_hd}`) }));
  for (const [tu, den, toiDa] of [[480, 690, 2], [780, 1110, (c.lop <= 5 ? 3 : 4) + (n.themViec ? 1 : 0)], [1140, n.diNgu - 20, 1]] as [number, number, number][]) {
    const soTrong = () => n.ds.filter((k) => k.loai === 'hoat_dong' && k.tu >= tu && k.tu < den).length;
    while (soTrong() < toiDa && soViecCuoiTuan(n) < viecCuoiTuan(c, n.themViec)) {
      // Đủ phần Rèn luyện của Family Bar thì dừng, phần còn lại để con chơi.
      const ren = renNgay(yc, c, n);
      if (ren && ren.co >= ren.muc - 15) return;
      // Còn thiếu nhiều mà chỉ được ít việc nữa thì ưu tiên việc dài.
      const canDai = !!ren && (ren.muc - ren.co) / (viecCuoiTuan(c, n.themViec) - soViecCuoiTuan(n)) >= 40;
      const coNgoai = n.ds.some((k) => k.loai === 'hoat_dong' && k.bienThe && ngoaiTroi(kho().bienThe.get(k.bienThe)!));
      const nhom = n.ds.filter((k) => k.loai === 'hoat_dong').map(nhomCua);
      const duVanDong = n.ds.filter(laVanDong).length >= 2;
      const thu: { m: MucTuan; d: number[] }[] = [];
      for (const { m, ngoai, hop, bac, bam: thuTu } of ung) {
        if (n.daCo.has(m.bt!.ma_hd) || (duVanDong && m.loaiTai === 'the_chat') || (ren && ren.co + m.daiToiThieu > ren.muc + 30)) continue;
        const so = soHd(ngay, m.bt!.ma_hd);
        if (m.vaiTro === 'kham_pha' && hetThu(ngay, m, soThu)) continue;
        if (so >= Math.min(m.bt!.w_max ?? 7, Math.max(n.loaiTuan === 'he' ? 3 : 2, m.nhip)) || (m.vaiTro === 'kham_pha' && !soCua(yc.giaDinh).duocThu(m.bt!, chang))) continue;
        thu.push({ m, d: [tu === 780 && !coNgoai && coSan && ngoai ? 0 : 1, so, nhom.filter((x) => x === m.bt!.group).length >= 2 ? 1 : 0, canDai && m.dai < 40 ? 1 : 0,
          m.vaiTro === 'so_thich' ? 0 : m.vaiTro === 'ho_tro' || bacNangLuc(c, m.bt!) < 0 ? 1 : 2, hop, bac, thuTu] });
      }
      thu.sort((x, y) => x.d.reduce((r, v, i) => r || v - y.d[i], 0));
      let co = false;
      for (const { m } of thu) {
        const k = datMuc(yc.giaDinh, c, n, { ...m, dem: 15, trongKhung: [tu, den - m.daiToiThieu] })
          ?? (m.dai > m.daiToiThieu + 10 ? datMuc(yc.giaDinh, c, n, { ...m, dai: Math.max(25, m.daiToiThieu), dem: 15, trongKhung: [tu, den - m.daiToiThieu] }) : null);
        if (k) { daDat.push({ con: c, d: n.d, k }); co = true; break; }
      }
      if (!co) break;
    }
  }
}

/** Cuối tuần ít việc hơn nhưng mỗi việc dài hơn (QD-61): kéo tới thời lượng cuối tuần của kho, vẫn chừa giờ tự chơi, nghỉ 15' và tải. */
function keoDai(b: Boi, n: Ngay): void {
  const sc = sucChua(b.c), ren = renNgay(b.yc, b.c, n);
  let con = ren ? ren.muc + 10 - ren.co : 999;
  for (const k of [...n.ds]) {
    if (con < 5) return;
    if (k.loai !== 'hoat_dong' || !k.bienThe || k.bienThe.startsWith(HOP)) continue;
    const muon = k.tu + thoiLuong(b.c, kho().bienThe.get(k.bienThe)!, undefined, true).dai;
    const ke = n.ds.find((x) => x.tu >= k.den);
    let den = Math.min(muon, (ke?.tu ?? 1440) - 15, k.tu < 720 ? 1440 : 1095);
    for (const [x, y] of n.giu ?? []) if (x >= k.den && y > k.tu) den = Math.min(den, x);
    den = Math.floor(Math.min(den, k.den + con) / 5) * 5;
    for (; den > k.den; den -= 5) {
      const moi: KhoiTrong = { ...k, den }, ds = n.ds.map((x) => (x === k ? moi : x));
      if (phutChoi(ds) < 135 || viPhamC3(ds).length > viPhamC3(n.ds).length || (sc && tinhThung(ds, n.khoiDiem).dinh >= sc) || (k.coNguoiLon && cheDo(b.yc.giaDinh, n.d, k.tu, den) !== cheDo(b.yc.giaDinh, n.d, k.tu, k.den))) continue;
      n.ds = ds;
      con -= den - k.den;
      const x = b.daDat.find((y) => y.k === k); if (x) x.k = moi;
      break;
    }
  }
}

/** Giãn đều các việc buổi chiều cuối tuần, nghỉ 15–30' giữa hai việc, để chiều không dồn một chỗ. */
function gianChieu(b: Boi, n: Ngay): void {
  const ds = n.ds.filter((k) => k.loai === 'hoat_dong' && k.tu >= 780 && k.tu < 1080 && !k.bienThe?.startsWith(HOP));
  if (ds.length < 2 || ds.some((k) => k.cungCon)) return;
  const sc = sucChua(b.c), tong = ds.reduce((s, k) => s + k.den - k.tu, 0);
  const cuoi = Math.min(1065, (n.ds.find((k) => k.tu >= ds.at(-1)!.den && k.loai !== 'nep')?.tu ?? 1440) - 15);
  for (let nghi = Math.min(30, Math.floor((cuoi - ds[0].tu - tong) / (ds.length - 1) / 5) * 5); nghi >= 15; nghi -= 5) {
    let t = ds[0].tu;
    const doi = new Map<KhoiTrong, KhoiTrong>();
    for (const k of ds) { doi.set(k, { ...k, tu: t, den: t + k.den - k.tu }); t += k.den - k.tu + nghi; }
    const moi = n.ds.map((k) => doi.get(k) ?? k).sort((x, y) => x.tu - y.tu);
    if (moi.some((k, i) => i && k.tu < moi[i - 1].den) || moi.some((k) => k.ten === CHO_TAP_THE && moi.some((x) => x.loai === 'hoat_dong' && x.tu < k.den + 15 && x.den + 15 > k.tu)) || viPhamC3(moi).length > viPhamC3(n.ds).length || (sc && tinhThung(moi, n.khoiDiem).dinh >= sc)) continue;
    if ([...doi].some(([k, m]) => cheDo(b.yc.giaDinh, n.d, k.tu, k.den) !== cheDo(b.yc.giaDinh, n.d, m.tu, m.den) || !khungTod(kho().bienThe.get(k.bienThe!)!.tod).some(([x, y]) => m.tu >= x && m.tu < y))) continue;
    n.ds = moi;
    for (const [k, m] of doi) { const x = b.daDat.find((y) => y.k === k); if (x) x.k = m; }
    return;
  }
}

/** [MĐ] QD-92: trong hè, số việc thử khác nhau mỗi tuần; và số buổi tối đa mỗi tuần của một mục tiêu kèm. */
const SO_THU_HE = 4, SO_THU_HE_TOI_DA = 6, BUOI_HE = { the_chat: 5, doi_song: 4, tri_tue: 4 } as const;
/** Hè đã đủ số việc thử thì không mở thêm việc thử mới trong tuần; việc thử đã có vẫn được lặp lại. */
const hetThu = (ngay: Ngay[], m: MucTuan, toiDa = SO_THU_HE): boolean => {
  if (ngay[0].loaiTuan !== 'he' || !m.bt || soHd(ngay, m.bt.ma_hd)) return false;
  return new Set(ngay.flatMap((n) => n.ds.filter((k) => k.loai === 'hoat_dong' && k.vaiTro === 'kham_pha' && k.bienThe).map((k) => k.bienThe!.split(':')[0]))).size >= toiDa;
};

interface Boi { yc: YeuCau; c: HoSoCon; ngay: Ngay[]; gioiHan: number[]; daDat: DaDat; chua: number }

/** Xếp `nhip` buổi của một mục vào các ngày khác nhau, ưu tiên ngày còn thoáng và giãn đều. */
function xepBuoi(b: Boi, m: MucTuan): number {
  const { yc, c, ngay, gioiHan, daDat } = b;
  const dung = new Set<number>();
  let xong = 0;
  const conCho = (n: Ngay) => !dung.has(n.d) && (!m.chiCuoiTuan || n.d >= 5) && (m.loai === 'nep' || !m.bt || soHd(ngay, m.bt.ma_hd) < Math.max(m.bt.w_max ?? 7, m.nhip)) && (m.loai === 'nep' || duocMoThem(ngay, n, b.chua))
    && (m.loai !== 'hoat_dong' || n.soCauTruc < gioiHan[n.d] || !tinhGioiHan({ loai: 'hoat_dong', vaiTro: m.vaiTro, loaiTai: m.loaiTai, tu: 0, den: m.dai }));
  const ghi = (n: Ngay, k: KhoiTrong) => { dung.add(n.d); xong++; daDat.push({ con: c, d: n.d, k }); };
  if (m.bt && m.bt.lam_chung_anh_chi_em !== 'khong') {
    for (const x of daDat.filter((y) => y.con !== c && y.k.bienThe?.split(':')[0] === m.bt!.ma_hd)) {
      const n = ngay[x.d];
      if (xong >= m.nhip || !conCho(n) || Math.abs(x.con.tuoi - c.tuoi) > (m.bt.chenh_tuoi_toi_da ?? 99)) continue;
      const k = datMuc(yc.giaDinh, c, n, m, x.k);
      if (!k) continue;
      k.cungCon = [x.con.id];
      x.k.cungCon = [...new Set([...(x.k.cungCon ?? []), c.id])];
      ghi(n, k);
    }
  }
  while (xong < m.nhip) {
    const ke = ngay.filter(conCho)
      .map((n) => ({ n, diem: [soViec(n), dung.has(n.d - 1) || dung.has(n.d + 1) ? 1 : 0, -Math.floor(phutChoi(n.ds) / 120), tinhThung(n.ds, n.khoiDiem).dinh, n.d] }))
      .sort((a, z) => a.diem.reduce((r, x, i) => r || x - z.diem[i], 0));
    let duoc = false;
    for (const { n } of ke) {
      const k = datMuc(yc.giaDinh, c, n, m);
      if (k) { ghi(n, k); duoc = true; break; }
    }
    if (!duoc) break;
  }
  return xong;
}

/** Phút Rèn luyện của một ngày theo Family Bar: phần nên có và phần đã xếp. null = không có tỷ lệ (mầm non, tuần nghỉ dài). */
function renNgay(yc: YeuCau, c: HoSoCon, n: Ngay): { muc: number; co: number } | null {
  const tl = nghiDai(n.loaiTuan) ? null : tyLe(yc, c, loaiNgay(n.d, n.diHoc, n.loaiTuan));
  return tl && { muc: mucBar(n.ds, tl, n.diHoc).renLuyen, co: phutBar(n.ds).ren_luyen };
}

/** Lấy thêm một hoạt động chưa có trong tuần cho ngày `n`. */
function themMot(b: Boi, n: Ngay, ds: MucTuan[], daDung: Set<string>, them: Partial<MucTuan> = {}): boolean {
  const ren = renNgay(b.yc, b.c, n);
  for (const m of ds) {
    if (daDung.has(m.bt!.ma_hd) || m.loai !== 'hoat_dong' || (m.vaiTro === 'kham_pha' && hetThu(b.ngay, m))) continue;
    // Lấp thêm: cùng một hoạt động gốc không quá 2 buổi/tuần và không quá w_max của kho.
    if (b.ngay.filter((x) => x.daCo.has(m.bt!.ma_hd)).length >= Math.min(2, m.bt!.w_max ?? 2)) continue;
    if (n.soCauTruc >= b.gioiHan[n.d] || (ren && ren.co + m.daiToiThieu > ren.muc + 30)) continue;
    const k = datMuc(b.yc.giaDinh, b.c, n, { ...m, ...them });
    if (k) { daDung.add(m.bt!.ma_hd); b.daDat.push({ con: b.c, d: n.d, k }); return true; }
  }
  return false;
}

function gioiHanNgay(yc: YeuCau, c: HoSoCon, n: Ngay): number {
  const tl = tyLe(yc, c, loaiNgay(n.d, n.diHoc, n.loaiTuan));
  let gh = c.lop <= 5 || (n.diHoc && tl && tl.renLuyen < 5) ? 1 : 2;
  // Cuối tuần có nhiều giờ nên nhận được nhiều việc hơn; phần còn lại lapCuoiTuan lo.
  if (!n.diHoc) gh = Math.max(gh + 1, tl && tl.giaiTri >= 45 ? 2 : 4);
  else {
    const trong = khoangHo(n.ds).filter((g) => g.o === 'nha').reduce((s, g) => s + Math.max(0, Math.min(g.den, 1140) - Math.max(g.tu, 720)), 0);
    const sc = sucChua(c);
    if (trong >= 240 && (!sc || tinhThung(n.ds, n.khoiDiem).dinh < sc * 0.75)) gh += 1;
  }
  return gh + (n.themViec ? 1 : 0);
}

export function dungTuan(yc: YeuCau, mucTieu: Map<string, MucTieuTrong>, khoa: KhoaTuan): Map<string, ConTuan> {
  const tuan = new Map<string, ConTuan>();
  for (const c of yc.cacCon) {
    const { ngay, trangThai } = khungCon(yc, c, khoa, yc.taiKhoan === 'subscribe' ? mucTieu.get(c.id)!.dots : []);
    tuan.set(c.id, { ngay, can: [], truCotTrong: [], deSau: [], trangThai });
  }
  if (yc.taiKhoan !== 'subscribe') { baoChoi(yc, tuan); return tuan; }
  const cons = [...yc.cacCon].sort((a, b) => a.tuoi - b.tuoi || a.id.localeCompare(b.id));
  datChoiCung(yc, cons, tuan, khoa.viecNhe ? 5 : 0);
  if (!nghiDai(khoa.loai) && !giuKhungTapThe(yc, (c) => tuan.get(c.id)!.ngay)) tuan.get(cons[0].id)!.trangThai.push({ muc: 'cam', ma: 'thieu_choi_tap_the',
    noiDung: 'Cuối tuần chưa có khung nào để cả nhà chơi cùng nhau.', phuongAn: ['Đổi giờ một lớp cuối tuần', 'Bố mẹ chọn một khung 40–60 phút'] });
  const daDat: DaDat = [];
  const k = kho();

  for (const c of cons) {
    const ct = tuan.get(c.id)!, ngay = ct.ngay, mt = mucTieu.get(c.id)!;
    // Gia đình đặt giải trí ngày nghỉ từ 45%: ít việc hẳn.
    const thuGian = (tyLe(yc, c, khoa.loai === 'he' ? 'he' : 'cuoiTuan')?.giaiTri ?? 0) >= 45;
    const boi: Boi = { yc, c, ngay, gioiHan: ngay.map((n) => gioiHanNgay(yc, c, n)), daDat, chua: thuGian ? 2 : 1 };
    const them = (m: MucTuan, nhip = m.nhip) => xepBuoi(boi, { ...m, nhip });
    /** 5.13: chỉ hứa nhịp đã kiểm là đủ chỗ; thấp hơn thì hạ, nhưng không dưới nhịp tối thiểu của kho. */
    const ghiCan = (m: MucTuan, xong: number) => ct.can.push({ khoa: m.bt!.ma, ten: m.ten, nhip: Math.max(xong, Math.min(m.nhip, m.nhipMin)), nhipMin: m.nhipMin, uuTien: m.uuTien });
    /** Việc con đang làm hay đang thích cũng là mục tiêu kèm: chỉ xếp thêm phần buổi còn thiếu (QD-91). */
    const phanThieu = (m: MucTuan): MucTuan => {
      const co = mt.raNgoai.kem.some((x) => x.maHd === m.bt?.ma_hd) ? soHd(ngay, m.bt!.ma_hd) : 0;
      return co ? { ...m, nhip: m.nhip - co, thay: [] } : m;
    };
    /** Sở thích: thử mục chính rồi các phương án thay; không được mới để sau. */
    const thich = (goc: MucTuan) => {
      const m = phanThieu(goc);
      if (m.nhip <= 0) return;
      for (const x of [m, ...(m.thay ?? [])]) {
        let xong = them(x);
        if (!xong && x.canBoMe) xong = them({ ...x, canBoMe: false });
        if (xong) {
          if (x.loai !== 'nep') ghiCan(x, xong);
          // Con thích một việc mà lịch lại hiện việc khác thì nói rõ vì sao.
          if (x.bt!.ma_hd !== m.bt!.ma_hd) ct.deSau.push({ con: c.id, bienThe: m.bt!.ma, ten: m.bt!.tenHd, mucUuTien: m.uuTien, lyDo: `Tuần này không còn khung hợp giờ và chế độ trông; tạm thay bằng loại gần giống (${x.ten}).` });
          return;
        }
      }
      hua(m);
    };
    /** Ghi một mục đã hứa vào kế hoạch; không xếp được thì vẫn tính là cần và nói rõ. */
    const hua = (m: MucTuan) => {
      const xong = them(m);
      if (m.loai !== 'nep') ghiCan(m, xong);
      if (!xong) ct.deSau.push({ con: c.id, bienThe: m.bt!.ma, ten: m.ten, mucUuTien: m.uuTien, lyDo: 'Tuần này không còn khung đủ dài, hợp giờ, chế độ trông và tải trong ngày.' });
      return xong;
    };

    if (!nghiDai(khoa.loai)) {
      // Mức 2: buổi của đợt, mỗi tuần theo giáo trình.
      mt.dots.forEach((dot, i) => {
        if (!dot) return;
        const m: MucTuan = {
          loai: 'buoi_dot', ten: `Buổi "${dot.ten}" (${dot.ma})`, dot: { ma: dot.ma, buoi: 1 },
          dai: tron5(dot.phut[1]), daiToiThieu: tron5(dot.phut[0]), honHop: [70, 20, 10], loaiTai: 'dau_oc', uuTien: 2, vaiTro: i === 0 ? 'muc_tieu_chinh' : 'ho_tro',
          nhip: dot.buoi_moi_tuan, nhipMin: 1, lyDo: `Buổi theo giáo trình của mục tiêu "${mt.raNgoai.chinh[i].ten}".`,
        };
        them(m);
        ct.can.push({ khoa: `dot:${dot.ma}`, ten: m.ten, nhip: m.nhip, nhipMin: 1, uuTien: 2, dot });
      });

      // Họp gia đình cuối tuần: chỗ rèn kỹ năng bắt buộc chưa có giờ riêng (an toàn, tiền), QD-64.
      const hop = danhSach(c).length ? thuTuBienThe(c, yc.giaDinh, HOP).find((x) => tuXepDuoc(yc.giaDinh, x.bt)) : undefined;
      if (hop) {
        const m = mucHoatDong(c, hop.bt, 'nen', 3, 'Cả nhà xem bảng tuần và tập một kỹ năng cần có theo tuổi.');
        const chung = daDat.find((x) => x.k.bienThe?.startsWith(HOP));
        for (const [n, khung] of [...(chung ? [[ngay[chung.d], undefined] as const] : []), [ngay[6], [1020, 1170]], [ngay[5], [1020, 1170]], [ngay[6], undefined], [ngay[5], undefined],
          // Cuối tuần bố mẹ vắng thì họp vào một buổi tối trong tuần.
          ...[4, 3, 1, 2, 0].map((d) => [ngay[d], [1110, 1290]] as const)] as [Ngay, [number, number] | undefined][]) {
          const kk = datMuc(yc.giaDinh, c, n, { ...m, ...(khung ? { trongKhung: khung } : {}), ...(n.d < 5 ? { ngayThuong: true, dai: m.daiToiThieu } : {}) }, chung && n.d === chung.d && !khung ? chung.k : undefined);
          if (!kk) continue;
          if (chung && chung.k.tu === kk.tu && chung.d === n.d) { kk.cungCon = [chung.con.id]; chung.k.cungCon = [...new Set([...(chung.k.cungCon ?? []), c.id])]; }
          daDat.push({ con: c, d: n.d, k: kk });
          ct.can.push({ khoa: hop.bt.ma, ten: m.ten, nhip: 1, nhipMin: 1, uuTien: 3 });
          break;
        }
        if (!nghiDai(khoa.loai) && !ngay.some((n) => n.ds.some((k) => k.bienThe?.startsWith(HOP)))) ct.trangThai.push({ muc: 'cam', ma: 'thieu_hop_gia_dinh', con: c.id, noiDung: 'Tuần này chưa có giờ họp gia đình để tập kỹ năng an toàn, tiền.', phuongAn: ['Bố mẹ gọi video họp cùng con 20 phút', 'Bố mẹ chọn một buổi tối trong tuần'] });
      }

      // Mục tiêu kèm (QD-91): trong năm học chỉ cuối tuần và mỗi buổi dài hơn; hè thì rải cả tuần.
      for (const x of mt.raNgoai.kem) for (const u of thuTuBienThe(c, yc.giaDinh, x.maHd).filter((y) => tuXepDuoc(yc.giaDinh, y.bt))) {
        const m = { ...mucHoatDong(c, u.bt, 'muc_tieu_chinh', 3, `Mục tiêu "${x.ten}". ${x.lyDo}`, x.nhip, undefined, u.dieuKien), ...(x.cuoiTuan ? { chiCuoiTuan: true } : {}) };
        const dai = Math.max(m.dai, thoiLuong(c, u.bt, undefined, true).dai), con = () => x.nhip - soHd(ngay, x.maHd);
        for (const d of [dai, m.dai]) if (con() > 0) xepBuoi(boi, { ...m, dai: d, nhip: con() });
        if (!con()) break;
      }

      const chon = chonMuc(c, yc.giaDinh, mt, khoa.chang, khoa.tuanGd, ct.deSau, new Set(hop ? [HOP] : []));
      for (const m of chon.can.filter((x) => x.uuTien === 3)) { const x = phanThieu(m); if (x.nhip > 0) hua(x); }
      // Sở thích là vận động thì xếp trước vận động nền để buổi nền không chiếm chỗ.
      const laNen = (m: MucTuan) => m.loaiTai === 'the_chat';
      for (const m of chon.can.filter((x) => x.uuTien === 4 && laNen(x))) thich(m);

      // QD-88: phần chưa đạt ở bài test có đủ buổi rèn chính trong tuần (buổi đã có sẵn cũng tính), rồi tới phần ở mức giữa.
      const bu = canBu(c, khoa.chang), chonBu: typeof bu = [];
      const coBuoi = (cmp: string) => ngay.reduce((s, n) => s + n.ds.filter((x) => x.bienThe && (x.loai === 'hoat_dong' || x.loai === 'lop_ngoai') && k.compChinh.get(x.bienThe.split(':')[0])?.has(cmp)).length, 0);
      const themBuoi = (cmp: string, can: number) => {
        const ung = coBuoi(cmp) < can ? buComponent(c, yc.giaDinh, cmp, khoa.chang) : [];
        for (const m of [...ung, ...ung]) {
          if (coBuoi(cmp) >= can) break;
          const n = ngay.filter((x) => !x.daCo.has(m.bt!.ma_hd) && x.soCauTruc < boi.gioiHan[x.d] && duocMoThem(ngay, x, boi.chua) && soHd(ngay, m.bt!.ma_hd) < Math.min(2, m.bt!.w_max ?? 7))
            .filter((x) => { const r = renNgay(yc, c, x); return !r || r.co + m.daiToiThieu <= r.muc + 30; })
            .sort((p, q) => soViec(p) - soViec(q) || p.d - q.d).find((x) => datMuc(yc.giaDinh, c, x, m));
          if (n) daDat.push({ con: c, d: n.d, k: n.ds.find((x) => x.bienThe === m.bt!.ma)! });
        }
      };
      for (const b of bu) {
        if (chonBu.length >= SO_BU) break;
        themBuoi(b.cmp, b.it);
        // Nhà không có hoạt động nào hợp thì nhường chỗ cho phần kế tiếp.
        if (coBuoi(b.cmp)) chonBu.push(b);
      }
      for (const b of chonBu) themBuoi(b.cmp, b.nen);

      // Nền vận động: ít nhất 3 ngày/tuần, kể cả lớp ngoài có tải thể chất.
      if (!c.sucKhoe.some((x) => x.loai === 'han_che_van_dong' && x.nguon === 'bo_me_noi') && c.tuoi >= 2) {
        const nha = new Set(chon.can.map((m) => m.bt!.ma_hd));
        const ung = vanDongNen(c, yc.giaDinh, khoa.chang, nha);
        const coVanDong = () => ngay.filter((n) => n.ds.some(laVanDong)).length;
        const thieu = Math.max(0, 3 - coVanDong());
        const lan = new Map<string, number>();
        for (let i = 0; i < thieu; i++) {
          // Ngày chưa có vận động và không sát ngày đã có đi trước.
          const ke = ngay.filter((n) => !n.ds.some(laVanDong))
            .map((n) => ({ n, diem: [ngay[n.d - 1]?.ds.some(laVanDong) || ngay[n.d + 1]?.ds.some(laVanDong) ? 1 : 0, soViec(n), -Math.floor(phutChoi(n.ds) / 120), n.d] }))
            .sort((a, z) => a.diem.reduce((r, x, j) => r || x - z.diem[j], 0));
          const thu = ung.filter((m) => soHd(ngay, m.bt!.ma_hd) < (m.bt!.w_max ?? 7)).sort((a, z) => Math.floor((lan.get(a.bt!.ma_hd) ?? 0) / 2) - Math.floor((lan.get(z.bt!.ma_hd) ?? 0) / 2));
          let duoc: MucTuan | undefined;
          for (const { n } of ke) {
            duoc = thu.find((m) => {
              const cauTruc = tinhGioiHan({ loai: 'hoat_dong', vaiTro: 'nen', loaiTai: 'the_chat', tu: 0, den: m.dai });
              if (cauTruc && n.soCauTruc >= boi.gioiHan[n.d]) return false;
              if (!duocMoThem(ngay, n, boi.chua)) return false;
              const k = datMuc(yc.giaDinh, c, n, m);
              if (k) daDat.push({ con: c, d: n.d, k });
              return !!k;
            });
            if (duoc) break;
          }
          if (!duoc) break;
          lan.set(duoc.bt!.ma_hd, (lan.get(duoc.bt!.ma_hd) ?? 0) + 1);
        }
        // Nhà có sân hoặc công viên: ít nhất một buổi ngoài trời cuối tuần, chiều muộn.
        const ngoaiCuoiTuan = ngay.slice(5).some((n) => n.ds.some((k) => k.loai === 'lop_ngoai' && laVanDong(k) || k.loai === 'hoat_dong' && k.bienThe && ngoaiTroi(kho().bienThe.get(k.bienThe)!)));
        if (!thuGian && !ngoaiCuoiTuan && (yc.giaDinh.coSanChoi || yc.giaDinh.khuAnToan)) {
          const ngoaiDs = ung.filter((m) => ngoaiTroi(m.bt!));
          datChieu: for (const n of [...ngay.slice(5)].sort((a, z) => soViec(a) - soViec(z) || bam(c, `n${a.d}`) - bam(c, `n${z.d}`))) {
            for (const m of ngoaiDs) {
              if (n.soCauTruc >= boi.gioiHan[n.d] || soHd(ngay, m.bt!.ma_hd) >= (m.bt!.w_max ?? 7)) continue;
              const x = datMuc(yc.giaDinh, c, n, { ...m, trongKhung: [930, 1140] });
              if (x) { daDat.push({ con: c, d: n.d, k: x }); lan.set(m.bt!.ma_hd, (lan.get(m.bt!.ma_hd) ?? 0) + 1); break datChieu; }
            }
          }
        }
        for (const [hd, so] of lan) {
          const m = ung.find((x) => x.bt!.ma_hd === hd)!;
          for (const bt of new Set(daDat.filter((x) => x.con === c && x.k.vaiTro === 'nen' && x.k.bienThe?.startsWith(hd)).map((x) => x.k.bienThe!)))
            ct.can.push({ khoa: bt, ten: m.ten, nhip: daDat.filter((x) => x.con === c && x.k.bienThe === bt).length, nhipMin: 1, uuTien: 3 });
          void so;
        }
        const thieuCuoi = 3 - coVanDong();
        if (thieuCuoi > 0) ct.trangThai.push({ muc: 'cam', ma: 'thieu_van_dong', con: c.id, noiDung: `Tuần này mới có ${3 - thieuCuoi} ngày vận động, chưa đủ 3.`, phuongAn: ['Thêm một buổi vận động cuối tuần cùng con', 'Bớt một việc khác để có khung vận động'] });
      }

      // Hoạt động rèn mục tiêu: tối đa hai, primary đứng trước.
      const thichVaRen = chon.can.filter((x) => x.uuTien === 4 && !laNen(x) && x.thichVaRen);
      for (const m of thichVaRen) thich(m);
      for (const ds of chon.hoTro) {
        let so = thichVaRen.length ? 1 : 0;
        for (const m of ds) { if (so >= (ds.length > 1 ? 2 : 1)) break; const xong = them(m); if (xong) { so++; if (m.loai !== 'nep') ghiCan(m, xong); } }
        if (!so && ds[0]) hua(ds[0]);
      }
      for (const m of chon.can.filter((x) => x.uuTien === 4 && !laNen(x) && !x.thichVaRen)) thich(m);

      // Hè (QD-92): giờ rèn luyện còn lại dành thêm buổi cho mục tiêu kèm trước, lần lượt từng mục tiêu, rồi mới tới việc thử.
      if (khoa.loai === 'he') {
        const bo = new Set<string>();
        for (let vong = 0; vong < 5; vong++) for (const x of mt.raNgoai.kem) {
          const so = soHd(ngay, x.maHd);
          if (bo.has(x.maHd) || so > x.nhip + vong) continue;
          const dat = so < BUOI_HE[x.nhom] && thuTuBienThe(c, yc.giaDinh, x.maHd).filter((y) => tuXepDuoc(yc.giaDinh, y.bt) && so < (y.bt.w_max ?? 7) + (y.bt.intensity === 'manh' ? 0 : 1)).some((u) => {
            const m = mucHoatDong(c, u.bt, 'muc_tieu_chinh', 3, `Mục tiêu "${x.ten}". Hè có nhiều giờ nên thêm buổi.`, 1, undefined, u.dieuKien);
            const ke = ngay.filter((n) => !n.daCo.has(x.maHd) && n.soCauTruc < boi.gioiHan[n.d] && !(m.loaiTai === 'the_chat' && n.ds.filter(laVanDong).length >= 2))
              .filter((n) => { const q = renNgay(yc, c, n); return !q || q.co + m.daiToiThieu <= q.muc + 30; })
              .sort((p, q) => soViec(p) - soViec(q) || p.d - q.d);
            const n = ke.find((y) => datMuc(yc.giaDinh, c, y, m));
            if (n) daDat.push({ con: c, d: n.d, k: n.ds.find((k) => k.bienThe === u.bt.ma)! });
            return !!n;
          });
          if (!dat) bo.add(x.maHd);
        }
      }

      // Mức 5: khám phá. Hoạt động anh chị em đã có thì thử trước để làm chung.
      const coChung = (m: MucTuan) => (phuHop(c, m.bt!) === 0 && daDat.some((y) => y.k.bienThe?.split(':')[0] === m.bt!.ma_hd) ? 0 : 1);
      const khamPha = [...chon.khamPha].sort((a, b) => coChung(a) - coChung(b));
      const daDung = new Set(daDat.filter((x) => x.con === c && x.k.bienThe).map((x) => x.k.bienThe!.split(':')[0]));
      let daKhamPha = 0;
      for (const m of khamPha) {
        if (daKhamPha >= (thuGian ? 1 : chon.soKhamPha)) break;
        // Việc khám phá chỉ thêm khi phần Rèn luyện của ngày đó còn chỗ.
        const ren = ngay.map((n) => renNgay(yc, c, n));
        if (daDung.has(m.bt!.ma_hd)) continue;
        if (ren.some(Boolean)) {
          const n = ngay.find((x) => (!ren[x.d] || ren[x.d]!.co + m.daiToiThieu <= ren[x.d]!.muc + 30) && x.soCauTruc < boi.gioiHan[x.d] && duocMoThem(ngay, x, boi.chua) && datMuc(yc.giaDinh, c, x, m));
          if (n) { daKhamPha++; daDung.add(m.bt!.ma_hd); daDat.push({ con: c, d: n.d, k: n.ds.find((k) => k.bienThe === m.bt!.ma)! }); }
        } else if (them(m)) { daKhamPha++; daDung.add(m.bt!.ma_hd); }
      }
      if (daKhamPha < Math.min(1, chon.soKhamPha) && khamPha[0]) ct.deSau.push({ con: c.id, bienThe: khamPha[0].bt!.ma, ten: khamPha[0].ten, mucUuTien: 5, lyDo: 'Các ngày trong tuần đã đủ việc nên phần nếm thử thêm để sau.' });

      // Ngày còn rộng mà chưa có gì thì đề xuất một việc, vẫn chừa ngày trống hẳn.
      const themRen = (vi: string) => chon.hoTro.flat().filter((m) => phuHop(c, m.bt!) < 2).map((m) => ({ ...m, nhip: 1, uuTien: 5 as const, lyDo: `${vi} nên thêm một buổi. ${m.lyDo}` }));
      const duPhong = [...khamPha, ...themRen('Con còn nhiều giờ trống')];
      // Nhà đặt rèn luyện cao: việc thêm ưu tiên hoạt động rèn mục tiêu, rồi mới tới việc mới (QD-66).
      const duPhongRen = [...themRen('Nhà mình đặt phần rèn luyện cao'), ...khamPha];
      for (const n of ngay) {
        const sc = sucChua(c);
        const rong = khoangHo(n.ds).some((g) => g.o === 'nha' && g.den - g.tu >= 75 && g.den > 720);
        if (n.diHoc && !coViec(n) && rong && (!sc || tinhThung(n.ds, n.khoiDiem).dinh < sc * 0.5) && duocMoThem(ngay, n, boi.chua)) themMot(boi, n, duPhong, daDung);
        // Gia đình ưu tiên phát triển: thêm đến sát phần đã đặt và giới hạn.
        const ren = renNgay(yc, c, n), tl = tyLe(yc, c, 'ngayHoc');
        while (n.diHoc && ren && tl && tl.renLuyen >= 10 && duocMoThem(ngay, n, boi.chua) && renNgay(yc, c, n)!.co < ren.muc - 30 && themMot(boi, n, n.themViec ? duPhongRen : duPhong, n.themViec ? new Set(n.daCo) : daDung));
      }

      // Cuối tuần: nếu gia đình không đặt thư giãn cao thì có một việc cùng nhau hoặc ngoài trời sau 15:30.
      const chieuMuon = () => ngay.slice(5).some((n) => n.ds.some((x) => x.loai === 'hoat_dong' && x.tu >= 930));
      if (!thuGian && !chieuMuon()) {
        const caNha = duPhong.filter((m) => ngoaiTroi(m.bt!) || m.bt!.participants !== 'mot_minh')
          .map((m) => ({ ...m, canBoMe: true, trongKhung: [930, 1140] as [number, number] }));
        for (const n of [...ngay.slice(5)].sort((a, z) => soViec(a) - soViec(z) || bam(c, `n${a.d}`) - bam(c, `n${z.d}`))) if (themMot(boi, n, caNha, new Set(n.daCo))) break;
      }

      // Ngày nghỉ, cả hè: xếp tới đủ phần Rèn luyện của Family Bar, giữ hai khoảng tự chơi sáng, chiều (D-107, QD-71).
      if (!thuGian) {
        const thich4 = chon.can.filter((m) => m.uuTien === 4).map((m) => [m, ...(m.thay ?? [])].find((x) => ngay.some((n) => n.daCo.has(x.bt!.ma_hd))) ?? m);
        const dai = (m: MucTuan): MucTuan => ({ ...m, dai: Math.max(m.dai, thoiLuong(c, m.bt!, undefined, true).dai) });
        const co = new Set([...thich4, ...duPhong].map((m) => m.bt!.ma_hd));
        const khac = khoUngVien(c, yc.giaDinh).filter((u) => !co.has(u.bt.ma_hd) && !u.bt.la_nep && phuHop(c, u.bt) < 2 && !trungVoiDot(mt).has(u.bt.ma_hd) && !daDatTot(c, u.bt))
          .map((u) => mucHoatDong(c, u.bt, 'kham_pha', 5, 'Hoạt động cuối tuần cho cả nhà hoặc cho con thử.', 1, undefined, u.dieuKien));
        const tatCa = [...thich4, ...duPhong, ...vanDongNen(c, yc.giaDinh, khoa.chang, co).filter((m) => !daDatTot(c, m.bt!)).map((m) => ({ ...m, uuTien: 5 as const, vaiTro: 'kham_pha' as const, lyDo: 'Vận động cuối tuần.' })), ...khac].map(dai);
        const nghi = ngay.filter((n) => !n.diHoc && (n.d >= 5 || c.lop > 0));
        for (const n of nghi) lapCuoiTuan(boi, n, tatCa, khoa.chang);
        // Lặp lại vẫn còn thiếu nhiều thì mới mở thêm việc thử (QD-92).
        if (khoa.loai === 'he') for (const n of nghi) { const q = renNgay(yc, c, n); if (q && q.co < q.muc - 45) lapCuoiTuan(boi, n, tatCa, khoa.chang, SO_THU_HE_TOI_DA); }
        for (const n of nghi) { keoDai(boi, n); if (khoa.loai !== 'he') gianChieu(boi, n); }
      }

      // Hè: mỗi ngày ở nhà có một việc buổi sáng và một việc buổi chiều.
      if (khoa.loai === 'he') {
        const tuan_ = [...duPhong, ...vanDongNen(c, yc.giaDinh, khoa.chang, new Set()).filter((m) => !daDatTot(c, m.bt!))];
        for (const n of ngay) {
          for (const [ten, khung] of [['sáng', [480, 660]], ['chiều', [840, 1080]]] as const) {
            if (n.ds.some((k) => (k.loai === 'hoat_dong' || k.loai === 'lop_ngoai') && k.tu >= khung[0] && k.tu <= khung[1])) continue;
            const m = tuan_.map((x) => ({ ...x, lyDo: `Nhịp ${ten} ngày hè. ${x.lyDo}`, trongKhung: khung as [number, number] }));
            themMot(boi, n, m, new Set(n.daCo));
          }
        }
      }
    }

    // Nếp hằng ngày (mục tiêu nhóm A).
    for (const n of ngay) {
      const thu = n.d % 2 ? ['HD05-15', 'HD05-01'] : ['HD05-01', 'HD05-15'];
      for (const ma of thu) {
        const u = thuTuBienThe(c, yc.giaDinh, ma).find((x) => tuXepDuoc(yc.giaDinh, x.bt));
        if (!u || phuHop(c, u.bt) === 2) continue;
        const m = mucHoatDong(c, u.bt, 'nen', 3, 'Nếp tự lo cho bản thân mỗi ngày.');
        const kk = datMuc(yc.giaDinh, c, n, { ...m, dai: m.daiToiThieu });
        if (kk) { daDat.push({ con: c, d: n.d, k: kk }); break; }
      }
    }

    // Mỗi trụ cột một việc nhẹ (kế hoạch từ 12 tuần).
    if (khoa.viecNhe && !nghiDai(khoa.loai)) {
      const phu = new Set<string>();
      const ghiPhu = (ma: string) => { for (const y of k.primary.get(ma) ?? []) phu.add(k.truCotCuaYeuTo.get(y)!); };
      for (const n of ngay) for (const x of n.ds) if (x.bienThe) ghiPhu(x.bienThe.split(':')[0]);
      for (const truCot of k.truCot) {
        if (phu.has(truCot)) continue;
        const ung = k.dsBienThe.filter((b) => [...(k.primary.get(b.ma_hd) ?? [])].some((y) => k.truCotCuaYeuTo.get(y) === truCot)
          && thuTuBienThe(c, yc.giaDinh, b.ma_hd).some((u) => u.bt.ma === b.ma) && tuXepDuoc(yc.giaDinh, b) && thoiLuong(c, b).toiThieu <= 15)
          .sort((a, b) => Number(!!b.la_nep) - Number(!!a.la_nep) || phuHop(c, a) - phuHop(c, b) || bam(c, a.ma) - bam(c, b.ma));
        let duoc = false;
        for (const bt of ung) {
          const m = mucHoatDong(c, bt, 'viec_nhe', 5, 'Một việc nhẹ để trụ cột này không bị bỏ trống.');
          const nhe: MucTuan = { ...m, loai: 'nep', dai: m.daiToiThieu };
          if (them({ ...nhe, trongKhung: [1020, 1440] }, 1) || them(nhe, 1)) { duoc = true; ghiPhu(bt.ma_hd); break; }
        }
        if (!duoc) ct.truCotTrong.push({ truCot, lyDo: ung.length ? 'Có việc nhẹ hợp tuổi nhưng tuần này không còn khung phù hợp.' : 'Kho chưa có việc nhẹ tối đa 15 phút hợp tuổi và điều kiện của nhà.' });
      }
    }

    // So theo trung bình của từng loại ngày, chỉ khi bố mẹ tự đặt tỷ lệ.
    const fb = barCua(yc);
    const lech = fb && (fb.ngayHoc || fb.cuoiTuan || fb.he) && !nghiDai(khoa.loai) ? ([['ngày đi học', (n: Ngay) => n.diHoc], ['ngày nghỉ', (n: Ngay) => !n.diHoc]] as const).flatMap(([ten, loc]) => {
      const r = ngay.filter(loc).flatMap((n) => renNgay(yc, c, n) ?? []), tb = r.reduce((s, x) => s + x.co - x.muc, 0) / Math.max(1, r.length);
      return Math.abs(tb) > 30 ? [`${ten} ${tb > 0 ? 'nhiều hơn' : 'ít hơn'} khoảng ${Math.round(Math.abs(tb) / 5) * 5} phút`] : [];
    }) : [];
    if (lech.length) ct.trangThai.push({ muc: 'cam', ma: 'lech_family_bar', con: c.id, noiDung: `Phần Rèn luyện lệch so với tỷ lệ bố mẹ đặt: ${lech.join('; ')}.`, phuongAn: ['Chỉnh lại tỷ lệ cho sát lịch thật', 'Đổi số lớp hoặc hoạt động'] });

    if (khoa.chiCon === c.id) break;
    if (khoa.boLuaChon) continue;
    const pool = khoUngVien(c, yc.giaDinh);
    for (const n of ngay) for (const x of n.ds) if (x.loai === 'hoat_dong') x.luaChon = taoLuaChon(yc.giaDinh, c, mt, pool, n, x);
  }
  baoChoi(yc, tuan);
  return tuan;
}

/** Tính sau khi đã xếp xong, để khớp với lịch cuối. */
function baoChoi(yc: YeuCau, tuan: Map<string, ConTuan>): void {
  for (const c of yc.cacCon) {
    const ct = tuan.get(c.id)!, it: string[] = [];
    for (const n of ct.ngay) {
      const san = n.diHoc ? 30 : 120, choi = phutChoi(n.ds);
      if (choi < san) ct.trangThai.push({ muc: 'cam', ma: 'thieu_choi_tu_do', con: c.id, ngay: n.d, noiDung: `${TEN_NGAY[n.d]}: lịch cố định không còn đủ ${san} phút chơi tự do.`, phuongAn: ['Bớt một lớp hoặc đổi giờ lớp'] });
      else if (n.diHoc && choi < 60) it.push(TEN_NGAY[n.d]);
    }
    if (it.length) ct.trangThai.push({ muc: 'cam', ma: 'it_choi_ngay_hoc', con: c.id, noiDung: `Chơi tự do dưới 1 giờ: ${it.join(', ')}.`, phuongAn: ['Xem đề xuất xếp lại và duyệt', 'Giữ nguyên lịch'] });
  }
}
