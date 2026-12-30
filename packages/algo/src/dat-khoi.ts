/** Đặt khối vào chỗ trống theo 5.7, 5.11, C3, C5, C6. */
import { CHO_TAP_THE, chen, khoangHo, khoi, laHocThuan, laViec, phienToiDa, phutChoi, phutXemTruoc, tron5, viecCuoiTuan, viPhamC3, type KhoiTrong, type Khoang } from './chung.ts';
import type { BienThe } from './du-lieu.ts';
import { soCua } from './chi-phi.ts';
import { tranHocNha, viecHoc } from './family-bar.ts';
import { tenHienThi } from './ten.ts';
import { choDat, cheDo, ngoaiTroi, trongNha } from './loc-cung.ts';
import { sucChua, tinhThung } from './thung.ts';
import type { Khung, LoaiTuan } from './khung.ts';
import type { GiaDinh, HoSoCon, Khoi, NgayTuan } from './types.ts';

export interface Ngay extends Khung {
  d: NgayTuan;
  khoiDiem: number;
  /** Hoạt động gốc đã có trong ngày (lớp ngoài và khối Pal). */
  daCo: Set<string>;
  soCauTruc: number;
  loaiTuan: LoaiTuan;
  /** Chặng 4 tuần, cũng là tháng tính ngân sách. */
  chang: number;
  /** Giờ tự chơi giữ riêng (cuối tuần): không đặt hoạt động vào đây. */
  giu?: [number, number][];
  /** Bố mẹ đã duyệt bớt việc ngày này (QD-75). */
  botViec?: boolean;
  /** Bố mẹ đặt rèn luyện cao cho loại ngày này: nhận thêm một việc (QD-66). */
  themViec?: boolean;
}

export interface Muc {
  loai: Khoi['loai'];
  ten: string;
  bt?: BienThe;
  dot?: { ma: string; buoi: number };
  dai: number;
  daiToiThieu: number;
  honHop: [number, number, number];
  loaiTai: Khoi['loaiTai'];
  uuTien: 2 | 3 | 4 | 5;
  vaiTro: NonNullable<Khoi['vaiTro']>;
  lyDo: string;
  /** Cần bố mẹ cùng chơi (nguoiCungChoi = bo_me). */
  canBoMe?: boolean;
  /** Cho việc vốn dành cho cuối tuần được đặt vào ngày thường. */
  ngayThuong?: boolean;
  /** Khung giờ bắt đầu mong muốn (hè, việc nhẹ). */
  trongKhung?: [number, number];
  /** Nghỉ ít nhất bấy nhiêu phút trước và sau một hoạt động khác. */
  dem?: number;
  /** Nếp: không đặt vào giờ tự chơi giữ riêng. */
  tranhGiu?: boolean;
}

/** Vận động nền buổi ngắn (≤ 20') không tính vào giới hạn hoạt động có cấu trúc [suy ra]. */
export const tinhGioiHan = (k: { loai: Khoi['loai']; vaiTro?: string; tu: number; den: number; loaiTai: string }) =>
  k.loai === 'hoat_dong' && !(k.vaiTro === 'nen' && k.loaiTai === 'the_chat' && k.den - k.tu <= 20);

/** Các đoạn giờ bắt đầu hợp với `tod` của kho. */
const nhoTod = new Map<string, [number, number][]>();
export function khungTod(tod: string | null | undefined): readonly [number, number][] {
  const khoa = tod ?? '';
  let ra = nhoTod.get(khoa);
  if (!ra) { ra = tinhTod(khoa); nhoTod.set(khoa, ra); }
  return ra;
}
function tinhTod(tod: string): [number, number][] {
  if (!tod) return [[0, 1440]];
  const co = tod.split(',').map((x) => x.trim());
  const ra: [number, number][] = [];
  if (co.includes('sang')) ra.push([0, 660]);
  if (co.includes('chieu') || co.includes('giua_gio')) ra.push([660, 1080]);
  if (co.includes('toi') || co.includes('truoc_ngu')) ra.push([1080, 1440]);
  return ra.length ? ra : [[0, 1440]];
}

export const laCauTruc = (l: Khoi['loai']) => l === 'hoat_dong';

/** Đoạn dùng được trong một khoảng hở, sau khi trừ đệm chuyển tiếp và nghỉ sau việc học. */
export function dungDuoc(g: Khoang, hocThuan: boolean): [number, number] {
  const p = g.truoc, s = g.sau;
  const dauHoc = p && (laHocThuan(p) || p.loai === 'lop_ngoai' || p.loai === 'truong');
  const dau = !p ? 0 : dauHoc ? 15 : p.loai === 'phuc_hoi' || p.loai === 'nghi' ? 0 : 5;
  const cuoi = !s || s.loai === 'ngu' || s.loai === 've_sinh' ? 0 : hocThuan && laHocThuan(s) ? 15 : 5;
  return [g.tu + dau, g.den - cuoi];
}

/** Việc gắn với bữa tối thì đặt sát bữa; nghi thức đi ngủ đặt ngay trước giờ ngủ. Không được thì bỏ. */
function gioNeo(n: Ngay, bt: BienThe, dai: number): number[] | null {
  if (/bữa tối|bữa cơm/i.test(bt.ten)) {
    const an = n.ds.find((k) => k.ten === 'Ăn tối');
    return !an ? [] : /sau bữa/i.test(bt.ten) ? [an.den] : [an.den, an.tu - dai];
  }
  if (/đi ngủ|cuối ngày/i.test(bt.ten)) {
    const vs = n.ds.find((k) => k.ten === 'Tắm, vệ sinh tối');
    return [...(vs ? [vs.tu - dai] : []), n.diNgu - dai];
  }
  return null;
}

interface SoLieuNgay { so: number; khoiDiem: number; dinh: number; choi: number; ho: Khoang[]; c3: number }
const nhoNgay = new WeakMap<KhoiTrong[], SoLieuNgay>();
/** Số liệu của một ngày, dùng lại cho mọi mục thử đặt khi ngày chưa đổi (mỗi lần đặt được là một mảng khối mới). */
function soLieu(n: Ngay): SoLieuNgay {
  let x = nhoNgay.get(n.ds);
  if (!x || x.so !== n.ds.length || x.khoiDiem !== n.khoiDiem) {
    x = { so: n.ds.length, khoiDiem: n.khoiDiem, dinh: tinhThung(n.ds, n.khoiDiem).dinh, choi: phutChoi(n.ds), ho: khoangHo(n.ds), c3: viPhamC3(n.ds).length };
    nhoNgay.set(n.ds, x);
  }
  return x;
}

/** Thử đặt một mục vào ngày; trả về khối đã đặt hoặc null. `dung` = buộc đúng giờ bắt đầu (làm chung). */
export function datMuc(g: GiaDinh, c: HoSoCon, n: Ngay, m: Muc, dung?: { tu: number; den: number }): KhoiTrong | null {
  // Cuối tuần nghỉ 15' giữa hai việc khi còn chỗ (QD-61).
  if (m.loai === 'hoat_dong' && !n.diHoc && m.dem === undefined && !dung) return datMuc(g, c, n, { ...m, dem: 15 }) ?? datMuc(g, c, n, { ...m, dem: 0 });
  // Nếp cũng tránh cắt đôi giờ tự chơi giữ riêng; chỉ việc 5' được chen vào khi hết chỗ khác.
  if (m.loai === 'nep' && n.giu?.length && !m.tranhGiu && !dung) { const k = datMuc(g, c, n, { ...m, tranhGiu: true }); if (k || m.daiToiThieu > 5) return k; }
  const bt = m.bt;
  if (n.botViec && m.loai === 'hoat_dong') return null;
  if (bt && n.daCo.has(bt.ma_hd)) return null;
  if (bt && (!soCua(g).duoc(bt, n.chang) || (['kham_pha', 'nen'].includes(m.vaiTro) && !soCua(g).duocThu(bt, n.chang)))) return null;
  if (bt?.loai_ngay === 'cuoi_tuan' && n.d < 5 && !m.ngayThuong) return null;
  const hocThuan = m.loai === 'buoi_dot' || (m.honHop[0] >= 60 && m.loaiTai === 'dau_oc');
  const manHinh = bt?.dung_man_hinh === 'chinh';
  const sc = sucChua(c);
  const cu = soLieu(n);
  // Ngày đi học: việc khám phá chỉ thêm khi vẫn còn 1 giờ tự chơi (QD-73); nhà đặt rèn luyện cao thì giữ sàn 30 phút (QD-53, QD-66).
  const san = n.d >= 5 || !n.diHoc ? 120 : m.loai === 'nep' ? 30 : m.uuTien >= 5 && c.lop > 0 ? (n.themViec ? 30 : 60) : m.uuTien >= 4 ? 45 : 30;
  if (cu.choi < san) return null;
  if (bt && m.loai === 'hoat_dong' && n.daCo.has(bt.ma_hd)) return null;
  if (m.loai === 'buoi_dot' && n.ds.some((k) => k.loai === 'buoi_dot')) return null;
  if (m.loai !== 'nep' && !n.diHoc && n.ds.filter(laViec).length >= viecCuoiTuan(c, n.themViec)) return null;
  // Ngày đã Đầy: chỉ còn phục hồi và nếp.
  if (sc && cu.dinh >= sc && m.loai !== 'nep') return null;
  const soC3 = cu.c3;
  // Buổi sáng ngày đi học không đặt gì của Pal; cuối tuần bắt đầu từ 8:00.
  let somNhat = n.thucDay + 45;
  if (n.diHoc) somNhat = Math.max(...n.ds.filter((k) => k.loai === 'truong').map((k) => k.den));
  else somNhat = Math.max(somNhat, 480);
  const neo = bt ? gioNeo(n, bt, m.dai) : null;
  if (neo && dung && !neo.includes(dung.tu)) return null;
  // Hè: ngoài trời tránh 10:00–16:00.
  const tranhNang = !!bt && n.loaiTuan === 'he' && ngoaiTroi(bt);
  const tod = khungTod(bt?.tod);
  // Tính một lần cho mọi giờ thử: việc cần nghỉ trước sau, bữa ăn, chơi tập thể.
  const canNghi = m.dem ? n.ds.filter((k) => k.loai === 'hoat_dong' || k.loai === 'buoi_dot' || k.loai === 'bai_tap' || k.ten === CHO_TAP_THE) : [];
  const buaAn = m.loaiTai === 'the_chat' ? n.ds.filter((k) => k.loai === 'an') : [];
  const tapThe = m.loai !== 'nep' ? n.ds.filter((k) => k.ten === CHO_TAP_THE) : [];

  for (const kh of cu.ho) {
    if (kh.o !== 'nha' || kh.den <= somNhat) continue;
    const [a, b] = neo ? [kh.tu, kh.den] : dungDuoc(kh, hocThuan);
    let lo = neo ? Math.max(a, somNhat) : tron5(Math.max(a, somNhat)), hi = b;
    if (manHinh || bt?.intensity === 'manh') hi = Math.min(hi, n.diNgu - 60);
    const usable = hi - lo;
    const canDung = m.loai === 'hoat_dong' ? Math.max(m.loaiTai === 'the_chat' ? 45 : 30, m.daiToiThieu) : m.daiToiThieu;
    if (usable < canDung) continue;
    const dai = Math.min(m.dai, Math.floor(usable / 5) * 5);
    if (dai < m.daiToiThieu) continue;
    // Khung giờ mong muốn không chạm khoảng hở này thì khỏi thử.
    if (!dung && !neo && m.trongKhung && (m.trongKhung[1] < lo || m.trongKhung[0] > hi)) continue;
    const thu = new Set<number>(dung ? [dung.tu] : neo ?? []);
    if (!dung && !neo) {
      // Chỉ giữ giờ nằm trong khoảng hở và trong khung mong muốn; giờ trùng chỉ thử một lần.
      const som = Math.max(lo, m.trongKhung?.[0] ?? 0), muon = Math.min(hi - dai, m.trongKhung?.[1] ?? 1440);
      const them = (t: number) => { if (t >= som && t <= muon) thu.add(t); };
      for (const [ta, tb] of tod) {
        const s = Math.max(lo, ta);
        // Ngày hè ở nhà: ưu tiên nhịp một việc buổi sáng, một việc buổi chiều.
        if (n.loaiTuan === 'he' && !m.trongKhung && m.loai === 'hoat_dong') { them(540); them(900); them(960); }
        them(m.trongKhung ? Math.max(s, m.trongKhung[0]) : !n.diHoc && s < 570 ? 570 : s);
        them(s); them(s + 15); them(s + 30); them(s + 60);
        for (const k of buaAn) them(tron5(k.den + 30));
        them(870); them(960); them(1140); them(1200);
        for (const [x, y] of n.giu ?? []) { them(y); them(y + 5); them(x - dai); them(y - dai); }
        for (const k of canNghi) { them(tron5(k.den + m.dem!)); them(k.tu - m.dem! - dai); }
        them(tron5(Math.min(tb, hi - dai) - 4));
      }
    }
    for (const tu of thu) {
      const den = dung ? dung.den : tu + dai;
      if (tu < lo || den > hi || den - tu < m.daiToiThieu || !tod.some(([x, y]) => tu >= x && tu < y)) continue;
      // Không vận động ngay sau bữa ăn [suy ra].
      if (!dung && buaAn.some((k) => tu >= k.tu && tu < k.den + 30)) continue;
      if ((m.loai !== 'nep' || m.tranhGiu) && n.giu?.some(([x, y]) => tu < y && den > x)) continue;
      // Việc 5' phải chen vào giờ tự chơi thì đặt ở mép, chừa ít nhất 45' liền.
      if (m.loai === 'nep' && n.giu?.some(([x, y]) => tu < y && den > x && y - x >= 45 && Math.max(tu - x, y - den) < 45)) continue;
      if (canNghi.some((k) => tu < k.den + m.dem! && den + m.dem! > k.tu)) continue;
      // Chơi tập thể luôn có 15' nghỉ trước và sau, kể cả khi ngày đã chật (QD-68).
      if (tapThe.some((k) => tu < k.den + 15 && den + 15 > k.tu)) continue;
      if (!neo && dung && m.trongKhung && (tu < m.trongKhung[0] || tu > m.trongKhung[1])) continue;
      if (tranhNang && tu < 960 && den > 600 && !(trongNha(bt!) && !ngoaiTroi(bt!))) {
        if (!trongNha(bt!)) continue;
      }
      let diaDiem: 'nha' | 'noi_khac' | null = 'nha';
      const cd = cheDo(g, n.d, tu, den);
      if (m.canBoMe && cd !== 'bo_me') continue;
      if (bt) diaDiem = choDat(g, cd, bt);
      else if (m.loai === 'buoi_dot' && c.lop <= 5 && cd !== 'bo_me') diaDiem = null;
      if (!diaDiem) continue;
      const k = khoi(tu, den, m.loai, m.ten, {
        diaDiem, honHop: [...m.honHop], loaiTai: m.loaiTai, vaiTro: m.vaiTro, lyDo: m.lyDo, o: 'nha',
        ...(bt ? { bienThe: bt.ma } : {}), ...(m.dot ? { dot: m.dot } : {}), ...(m.loai !== 'nep' ? { uuTien: m.uuTien } : {}),
        ...((m.canBoMe || (bt ? bt.can_nguoi_choi_cung === 'nguoi_lon' : c.lop <= 5)) ? { coNguoiLon: true } : {}),
      });
      const moi = [...n.ds];
      chen(moi, k);
      if (sc) {
        const tai = tinhThung(n.ds, n.khoiDiem, tu).tai;
        if (tai >= sc * 0.75 && m.honHop[1] < m.honHop[0]) continue;
        const dinh = tinhThung(moi, n.khoiDiem).dinh;
        if (cu.dinh >= sc ? dinh > cu.dinh : dinh >= sc) continue;
      }
      if (phutChoi(moi) < san || viPhamC3(moi).length > soC3) continue;
      n.ds = moi;
      if (bt) { n.daCo.add(bt.ma_hd); soCua(g).ghi(bt, n.chang, c.id, tenHienThi(bt), false, true, ['kham_pha', 'nen'].includes(m.vaiTro)); }
      if (tinhGioiHan(k)) n.soCauTruc++;
      return k;
    }
  }
  return null;
}

/**
 * Khối học buổi tối (mức 1), chia phiên theo F4, nghỉ 10' giữa hai phiên. Không tự rút ngắn khi còn chỗ đủ dài.
 * Cuối tuần cũng có giờ học tối cho phiếu và học bổ sung; tối trước ngày đi học thêm phần xem trước bài (QD-62), trừ ngày đã Đầy.
 */
export function datBaiTap(c: HoSoCon, n: Ngay): void {
  const dai = n.baiTap, xem = n.maiDiHoc ? phutXemTruoc(c) : 0;
  if (!dai && !xem) return;
  const goc = n.ds;
  const toi = n.ds.find((k) => k.ten === 'Ăn tối');
  const ph = n.ds.filter((k) => k.loai === 'phuc_hoi').pop();
  const raTruong = Math.max(0, ...n.ds.filter((k) => k.loai === 'truong').map((k) => k.den));
  const san = Math.max(ph?.den ?? 0, raTruong, n.thucDay + (n.diHoc ? 0 : 60));
  let moc = n.diHoc ? [toi?.den ?? 1140, san] : [toi?.den ?? 1140, 480, 540, 840, san];
  const phien = (tong: number): number[] => {
    const so = Math.ceil(tong / phienToiDa(c));
    const ra: number[] = [];
    for (let i = 0, con = tong; i < so; i++) { const x = Math.min(con, Math.ceil(tong / so / 5) * 5); ra.push(x); con -= x; }
    return ra.filter((x) => x > 0);
  };
  const lyDo = 'Giờ học ở nhà gia đình đã khai.';
  const viec = [`${n.diHoc ? 'Bài tập, việc cô giao' : 'Phiếu cuối tuần, học bổ sung'} ${dai}′`, ...(c.monKho?.length ? [`Mở đầu bằng một việc dễ khoảng 5′, rồi tới môn khó: ${c.monKho.join(', ')}`] : [])];
  /** Đặt một phiên vào chỗ sớm nhất theo thứ tự mốc; `sau` = phiên trước đã xong lúc nào. */
  const dat = (l: number, sau: number): number | null => {
    const soC3 = viPhamC3(n.ds).length;
    for (const mong of sau ? [sau + 10, sau + 5] : moc) {
      for (const kh of khoangHo(n.ds)) {
        if (kh.o !== 'nha') continue;
        for (let t = tron5(Math.max(kh.tu, mong, san)); t + l <= kh.den; t += 5) {
          const moi = [...n.ds];
          chen(moi, khoi(t, t + l, 'bai_tap', t < 1020 ? 'Giờ học: bài tập' : 'Giờ học buổi tối', { o: 'nha', uuTien: 1, lyDo, ...(dai && !sau ? { noiDung: viec } : {}) }));
          if (viPhamC3(moi).length > soC3) continue;
          n.ds = moi;
          return t + l;
        }
      }
    }
    return null;
  };
  const thu = (tong: number): boolean => {
    const cu = n.ds;
    let sau = 0;
    for (const l of phien(tong)) {
      if (sau) {
        const g = khoangHo(n.ds).find((x) => x.tu === sau && x.den >= sau + 10 + l);
        if (g) chen(n.ds = [...n.ds], khoi(sau, sau + 10, 'nghi', 'Nghỉ giữa hai phiên học', { o: 'nha', lyDo: 'Nghỉ ngắn giữa hai phiên học.' }));
      }
      const xong = dat(l, sau);
      if (xong === null) { n.ds = cu; return false; }
      sau = xong;
    }
    return true;
  };
  const sc = sucChua(c), day = () => !!sc && tinhThung(n.ds, n.khoiDiem).dinh >= sc;
  /** Ngày nghỉ, buổi tối không đủ cho cả khối: giữ phần vừa buổi tối, phần còn lại làm ban ngày (QD-62). */
  const chia = (tong: number): boolean => {
    if (n.diHoc) return thu(tong);
    const cu = n.ds, ca = moc, tuToi = toi?.den ?? 1140, cuoiToi = Math.min(1440, ...cu.filter((k) => k.tu >= tuToi).map((k) => k.tu));
    moc = [tuToi];
    if (thu(tong)) { moc = ca; return true; }
    for (let l = Math.floor(Math.min(tong - 15, cuoiToi - tuToi) / 5) * 5; l >= 20; l -= 5) {
      moc = [tuToi];
      if (!thu(l)) continue;
      moc = ca.slice(1);
      if (thu(tong - l)) { moc = ca; return true; }
      n.ds = cu;
    }
    moc = ca;
    return thu(tong);
  };
  if (xem && phutChoi(goc) - dai - xem >= (n.diHoc ? 45 : 120) && chia(dai + xem)) {
    if (!day()) {
      const k = n.ds.filter((x) => x.loai === 'bai_tap').pop()!;
      n.ds = n.ds.map((x) => (x === k ? { ...k, noiDung: [...(k.noiDung ?? []), `Xem trước bài ngày mai ${xem}′`] } : x));
      return;
    }
    n.ds = goc;
  }
  if (!dai || chia(dai)) return;
  // Sau bữa tối không đủ thì bắt đầu từ chiều.
  const mocToi = moc;
  moc = [san];
  if (thu(dai)) return;
  moc = mocToi;
  // Thử lại với tắm tối rút còn 10' sát giờ ngủ.
  const tam = n.ds.find((k) => k.ten === 'Tắm, vệ sinh tối');
  if (tam && tam.den - tam.tu > 10) {
    const cu = n.ds;
    n.ds = cu.filter((k) => k !== tam);
    chen(n.ds, { ...tam, tu: tam.den - 10 });
    if (thu(dai)) return;
    n.ds = cu;
  }
  let duoc = 0;
  for (let l = dai - 5; l >= 10 && !duoc; l -= 5) if (thu(l)) duoc = l;
  n.trangThai.push({ muc: 'cam', ma: 'thieu_cho_bai_tap', con: c.id, ngay: n.d, noiDung: `Khối bài tập ${dai} phút chưa đủ chỗ, mới xếp được ${duoc} phút.`, phuongAn: ['Đổi giờ lớp hoặc dời một phần sang ngày khác', 'Bố mẹ đồng ý rút ngắn khối bài tập'] });
}

/**
 * Giờ học ban ngày của ngày nghỉ (QD-72), để phần Học tập đủ tỷ lệ Family Bar: đọc sách, tiếng Anh, dự án nhỏ, ôn nhẹ.
 * Mỗi cụm tối đa hai phiên (F4) nghỉ 10' ở giữa. Không đủ chỗ thì bớt, phần dư là giờ chơi.
 */
export function datHocNgay(c: HoSoCon, n: Ngay, muc: number): void {
  const mot = phienToiDa(c), sc = sucChua(c);
  const coHoc = () => n.ds.filter((k) => k.loai === 'bai_tap').reduce((s, k) => s + k.den - k.tu, 0);
  let i = 0;
  const cum = (tu: number, den: number): boolean => {
    const can = Math.min(tranHocNha(c), muc) - coHoc();
    if (can < 15) return false;
    const tong = Math.floor(Math.min(can, 2 * mot) / 5) * 5;
    const thu = [...new Set([tong, Math.min(tong, mot)])];
    const soC3 = viPhamC3(n.ds).length, dinhCu = tinhThung(n.ds, n.khoiDiem).dinh;
    for (const t0 of thu) {
      const p1 = t0 <= mot ? t0 : Math.ceil(t0 / 10) * 5, p2 = t0 - p1, dai = t0 + (p2 ? 10 : 0);
      for (const g of khoangHo(n.ds)) {
        if (g.o !== 'nha') continue;
        for (let t = tron5(Math.max(g.tu + (g.truoc && !['phuc_hoi', 'nghi'].includes(g.truoc.loai) ? 5 : 0), tu)); t + dai <= Math.min(g.den - 5, den); t += 5) {
          if (n.giu?.some(([x, y]) => t < y && t + dai > x)) continue;
          const moi = [...n.ds];
          const dat = (a: number, l: number, j: number) => {
            const v = viecHoc(c, n.d, i + j);
            chen(moi, khoi(a, a + l, 'bai_tap', `Giờ học: ${v.ten}`, { o: 'nha', uuTien: 1, honHop: [...v.honHop], ...(v.kho ? { noiDung: [v.kho] } : {}), lyDo: 'Phần Học tập của Family Bar trong ngày nghỉ; con chọn làm việc nào trước.' }));
          };
          dat(t, p1, 0);
          if (p2) { chen(moi, khoi(t + p1, t + p1 + 10, 'nghi', 'Nghỉ giữa hai phiên học', { o: 'nha', lyDo: 'Nghỉ ngắn giữa hai phiên học.' })); dat(t + p1 + 10, p2, 1); }
          if (viPhamC3(moi).length > soC3 || phutChoi(moi) < 120 || (sc && tinhThung(moi, n.khoiDiem).dinh >= Math.max(sc * 0.75, dinhCu + 0.1))) continue;
          n.ds = moi;
          i += p2 ? 2 : 1;
          return true;
        }
      }
    }
    return false;
  };
  for (const [tu, den] of [[480, 690], [780, 960], [1140, n.diNgu - 30], [600, 690], [780, 1080]]) cum(tu, den);
}
