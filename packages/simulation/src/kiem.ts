/**
 * Bộ kiểm độc lập. Tự tính lại từ khối trên lịch và từ kho, không tin số do bộ xếp lịch báo.
 * muc 'cung' = hỏng ca (13.1 An toàn, triển khai được); 'mem' = chưa tốt, đếm để cải thiện.
 */
import type { YeuCau, KetQua, HoSoCon, Khoi, NgayKetQua, NgayTuan, PhuongAn } from '../../algo/src/types.ts';
import { BT, CAP, GIA, DOT, HD, UT, daiNhoNhat, truCot, yeuToChinh, yeuToPhu } from './du-lieu.ts';

export interface Loi { ma: string; muc: 'cung' | 'mem'; con?: string; pa?: string; tuan?: number; ngay?: number; moTa: string }
const PAL = new Set(['hoat_dong', 'nep', 'goi_y_ngan', 'choi_cung']);
const dai = (k: Khoi) => k.den - k.tu;
export const gio = (p: number) => `${String(Math.floor(p / 60)).padStart(2, '0')}:${String(p % 60).padStart(2, '0')}`;
export const capHoc = (lop: number) => (lop === 0 ? 'MN' : lop <= 5 ? 'TH' : lop <= 9 ? 'THCS' : 'THPT');
export const nguongCung = (lop: number) => (lop <= 5 ? 480 : lop <= 9 ? 420 : 360);
export const nguC1 = (tuoi: number) => (tuoi < 6 ? 600 : tuoi <= 12 ? 540 : 480);
export const sucChua = (lop: number) => (lop === 0 ? null : lop <= 3 ? 60 : lop <= 5 ? 90 : lop <= 9 ? 120 : 180);
const hocThuan = (k: Khoi) => k.loai === 'bai_tap' || k.loai === 'buoi_dot' || (k.loai === 'lop_ngoai' && k.loaiTai === 'dau_oc' && k.honHop[0] >= 60) || (k.loai === 'hoat_dong' && k.loaiTai === 'dau_oc' && k.honHop[0] >= 60);
const nghiThat = (k: Khoi) => ['phuc_hoi', 'nghi', 'choi_tu_do', 'choi_cung', 'goi_y_ngan'].includes(k.loai) || (k.loai === 'hoat_dong' && k.honHop[0] <= 50) || k.loai === 'nep' || k.loai === 've_sinh';
const phuHe = (hs: HoSoCon, ngay: number, tu: number, den: number, gd: YeuCau['giaDinh']) => gd.trong[ngay].filter((k) => k.tu < den && k.den > tu).map((k) => k.cheDo);

/** Biến thể có được phép cho con này không, không xét khung giờ. */
export function viPhamCung(hs: HoSoCon, ma: string): string | null {
  const b = BT.get(ma); if (!b) return `không có biến thể ${ma} trong kho`;
  const tu = b.thu_tu ?? b.tuoi_tu;
  if (hs.tuoi < tu || hs.tuoi > b.tuoi_den) return `tuổi ${hs.tuoi} ngoài ${tu}–${b.tuoi_den}`;
  if (hs.khongThich.includes(b.ma_hd)) return 'con không thích';
  if ((b.dieu_kien_tranh ?? []).some((d: string) => hs.dieuKienTranh.includes(d))) return 'điều kiện phải tránh';
  for (const s of hs.sucKhoe) {
    if (s.nguon !== 'bo_me_noi') continue;
    if (s.loai === 'han_che_van_dong' && b.loai_tai === 'the_chat' && b.intensity !== 'nhe') return 'bác sĩ dặn hạn chế vận động';
    if (s.loai === 'chan_thuong' && (b.vung_chiu_tai ?? []).includes(s.vung)) return `chấn thương ${s.vung}`;
  }
  return null;
}

export function viPhamTrong(ma: string, cheDo: string[], gd: YeuCau['giaDinh'], nhaNhieuCon: boolean): string | null {
  const b = BT.get(ma)!; const loc = String(b.location ?? '').split(/,\s*/);
  const trongNha = loc.includes('o_nha') || loc.includes('trong_nha');
  const bep = b.ma_hd === 'HD05-02' || (b.ma_hd === 'HD05-16' && !b.ma.endsWith(':khong_bep'));
  if (cheDo.includes('tu_o_nha')) {
    if (b.supervision !== 'khong_can') return 'con ở nhà một mình mà cần người lớn';
    if (b.can_nguoi_choi_cung === 'nguoi_lon' || (b.can_nguoi_choi_cung === 'ai_cung_duoc' && !nhaNhieuCon)) return 'con ở nhà một mình mà cần người chơi cùng';
    if (!trongNha) return 'con ở nhà một mình mà phải ra ngoài';
    if (bep) return 'con ở nhà một mình mà dùng bếp';
  }
  if (cheDo.includes('nguoi_trong')) {
    if (b.can_nguoi_choi_cung === 'nguoi_lon' || b.supervision === 'nguoi_lon_kem_sat') return 'người trông không chơi cùng, không kèm sát';
    if (bep) return 'việc bếp khi chỉ có người trông';
    if (!trongNha && !gd.khuAnToan) return 'ra ngoài khi không có khu chơi an toàn';
  }
  if (b.supervision === 'huan_luyen_vien' || b.khoi_lich === 'hoc_them') return 'lớp có huấn luyện viên xếp như hoạt động ở nhà';
  return null;
}

export function tinhThung(hs: HoSoCon, ds: Khoi[], ngay: NgayTuan, ngayTruocDay: boolean, hoiTham?: string, nguThieu = false, coHoc = !!hs.truong[ngay]) {
  const c = sucChua(hs.lop); if (c === null) return { dinh: 0, muc: null as null | string, c };
  let v = coHoc && hs.hocHaiBuoi ? 0.25 * c : 0;
  const cong = hoiTham === 'rat_met' || nguThieu ? 0.25 * c : 0; v += cong; if (ngayTruocDay) v = Math.max(v, 0.5 * c);
  let dinh = v; const ra = hs.truong[ngay]?.ra ?? 0;
  for (const k of ds) {
    if (k.den <= ra || k.loai === 'ngu' || k.loai === 'truong' || k.loai === 'khoa') continue;
    const [r, g, n] = k.honHop; const he = k.loaiTai === 'dau_oc' ? 1 : k.loaiTai === 'nhe' ? 0.5 : 0;
    const mh = k.bienThe && BT.get(k.bienThe)?.dung_man_hinh === 'chinh';
    const tru = k.loai === 'di_chuyen' ? n : (mh ? 0 : g) + n;
    v = Math.max(0, v + (dai(k) * r / 100) * he - (dai(k) * tru / 100) / 3); dinh = Math.max(dinh, v);
  }
  const q = dinh / c; return { dinh, muc: q >= 1 ? 'day' : q >= 0.75 ? 'gan_day' : q >= 0.5 ? 'day_dan' : 'thoang', c };
}

export function kiem(yc: YeuCau, kq: KetQua): Loi[] {
  const L: Loi[] = []; const them = (ma: string, muc: Loi['muc'], moTa: string, o: Partial<Loi> = {}) => L.push({ ma, muc, moTa, ...o });
  const coTT = (ma: RegExp, con?: string, ngay?: number) => kq.trangThai.some((t) => ma.test(t.ma + ' ' + t.noiDung) && (con === undefined || t.con === undefined || t.con === con) && (ngay === undefined || t.ngay === undefined || t.ngay === ngay));
  if (yc.taiKhoan === 'khong') { if (kq.phuongAn.length) them('K26', 'cung', 'tài khoản miễn phí vẫn được xếp lịch hộ'); return L; }
  // K44 đầu vào: từ 6 tuổi chưa biết con bơi được chưa thì phải hỏi lại và chưa xếp lịch (QD-63)
  const thieuBoi = yc.cacCon.filter((c) => c.lop >= 1 && c.tuoi >= 6 && c.kyNang?.boi === undefined);
  if (thieuBoi.length) {
    if (kq.phuongAn.length) them('K44', 'cung', 'thiếu câu trả lời về bơi mà vẫn xếp lịch');
    if (kq.kiem.ketQua !== 'thieu' || !/bơi/.test(kq.kiem.cauHoiTiep[0] ?? '') || kq.kiem.cauHoiTiep.length > 3) them('K44', 'cung', 'thiếu câu trả lời về bơi mà không hỏi lại đúng cách');
    for (const c of thieuBoi) if (!kq.kyNang.find((x) => x.con === c.id)?.thuNhanh.length) them('K44', 'cung', 'không đưa danh sách thử nhanh', { con: c.id });
    return L;
  }
  // K51 ngày đi học trung bình dưới 1 giờ chơi thì phải có đề xuất chờ duyệt, phương án nào cũng phải tốt hơn hiện tại (QD-75)
  if (kq.phuongAn.length) for (const c of yc.cacCon.filter((x) => x.lop >= 1)) {
    const t = kq.phuongAn[0].tuan.find((x) => x.loai === 'thuong')?.con[c.id], hoc = [0, 1, 2, 3, 4, 5, 6].filter((d) => c.truong[d]); if (!t || !hoc.length) continue;
    const tb = (ds: number[]) => ds.reduce((a, b) => a + b, 0) / ds.length, choi = hoc.map((d) => t[d].khoi.filter((k) => k.loai === 'choi_tu_do').reduce((a, k) => a + dai(k), 0)), x = kq.deXuatLich.find((y) => y.con === c.id && y.loai === 'it_choi');
    const hocCao = (yc.giaDinh.familyBar?.ngayHoc?.renLuyen ?? 0) >= 10 && yc.giaDinh.familyBar!.ngayHoc!.giaiTri < 45; // QD-66: bố mẹ tự chọn thì mức báo là 30 phút
    if (Math.round(tb(choi)) < (hocCao ? 30 : 60) && !x) them('K51', 'cung', `ngày đi học chơi ${Math.round(tb(choi))} phút mà không gửi đề xuất`, { con: c.id });
    if (x && (x.canDuyet !== true || x.choi.join() !== choi.join())) them('K51', 'cung', 'đề xuất ghi sai giờ chơi hiện tại hoặc không chờ duyệt', { con: c.id });
    for (const p of x?.phuongAn ?? []) {
      if (tb(p.choi) <= tb(choi)) them('K51', 'cung', `phương án "${p.ten}" không làm con có thêm giờ chơi`, { con: c.id });
      const l = p.doiLop; if (l && (l.ngay < 5 || c.lopNgoai.some((y) => y.id !== l.lopId && y.ngay === l.ngay && y.batDau < l.ketThuc && y.ketThuc > l.batDau))) them('K51', 'cung', 'lớp dời sang giờ đã có lớp khác', { con: c.id });
    }
  }
  for (const c of yc.cacCon) if (c.lop >= 1 && c.tuoi >= 6 && c.kyNang?.boi !== 'roi' && !c.lopNgoai.some((l) => l.bienThe?.startsWith('HD01-06')) && !kq.goiYLop.some((g) => g.con === c.id && g.bienThe.startsWith('HD01-06'))) them('K44', 'cung', 'con chưa biết bơi mà không đề xuất lớp bơi', { con: c.id });
  if (kq.phuongAn.length !== 2) them('K00', 'cung', `cần 2 phương án, có ${kq.phuongAn.length}`);
  // ---- mục tiêu
  for (const hs of yc.cacCon) {
    const mt = kq.mucTieu.find((m) => m.con === hs.id);
    if (!mt) { them('K16', 'cung', 'không có mục tiêu', { con: hs.id }); continue; }
    if (hs.mucTieu.dot !== 'bo' && mt.chinh.length === 0) them('K16', 'cung', `lớp ${hs.lop} không có mục tiêu chính`, { con: hs.id });
    if (mt.chinh.length > 2) them('K16', 'cung', 'quá 2 mục tiêu chính', { con: hs.id });
    const bm = hs.mucTieu.boMe ?? [];
    if (bm.length && !mt.chinh.some((m) => bm.includes(m.ut))) them('K16', 'cung', `bố mẹ muốn ${bm} nhưng mục tiêu là ${mt.chinh.map((m) => m.ut)}`, { con: hs.id });
    if (!bm.length && hs.mucTieu.dot !== 'bo' && mt.chinh.length && !mt.cauPal) them('K16', 'mem', 'tự lấy mục tiêu mà không nói với bố mẹ', { con: hs.id });
    for (const m of mt.chinh) if (m.nguon === 'tu_lay') {
      if (hs.mucTieu.utDaDat.includes(m.ut)) them('K16', 'mem', `tự lấy mục tiêu đã đạt ${m.ut}`, { con: hs.id });
      const d = m.dot && DOT.get(m.dot); const th = Number(yc.ngayBatDau.slice(5, 7));
      if (d) {
        if (d.cap !== capHoc(hs.lop)) them('K16', 'cung', `đợt ${d.ma} sai cấp học lớp ${hs.lop}`, { con: hs.id });
        if (hs.mucTieu.dotDaHoc.includes(d.ma)) them('K16', 'mem', `đợt ${d.ma} con đã học`, { con: hs.id });
        if (d.thang && (th < d.thang[0] || th > d.thang[1])) them('K16', 'mem', `đợt ${d.ma} tháng ${d.thang} mà bắt đầu tháng ${th}`, { con: hs.id });
        if (d.ma.includes('L9') && hs.lop !== 9 || d.ma === 'TH-L5H' && hs.lop !== 5 || /THPT-1[012]/.test(d.ma) && Number(d.ma.slice(5, 7)) !== hs.lop) them('K16', 'mem', `đợt ${d.ma} dành cho lớp khác (con lớp ${hs.lop})`, { con: hs.id });
      }
    }
  }
  const demKhamPha = new Map<string, number>();
  for (const pa of kq.phuongAn) {
    if (pa.tuan.length < yc.soTuan) them('K01', 'cung', `chỉ có ${pa.tuan.length}/${yc.soTuan} tuần`, { pa: pa.ten });
    for (const t of pa.tuan) for (const hs of yc.cacCon) {
      const ds = t.con[hs.id]; const o0 = { con: hs.id, pa: pa.ten, tuan: t.tuan };
      if (!ds || ds.length !== 7) { them('K01', 'cung', 'thiếu ngày', o0); continue; }
      kiemTuan(yc, kq, pa, t.tuan, t.loai, hs, ds, them, coTT, o0, demKhamPha);
    }
    kiemDuaDon(yc, kq, pa, them);
  }
  kiemKeHoach(yc, kq, them);
  // K41 tiền: tính lại từ hoạt động trên lịch, theo tháng 4 tuần
  if (yc.giaDinh.nganSachThang !== undefined) {
    const mua = new Set<string>(); const thang = new Map<number, number>(); const theoThang = new Set<string>();
    for (const t of kq.phuongAn[0]?.tuan ?? []) for (const n of Object.values(t.con).flat()) for (const k of n.khoi) {
      if (!k.bienThe || k.loai === 'lop_ngoai') continue; const g = GIA[k.bienThe] ?? GIA[k.bienThe.split(':')[0]]; if (!g || yc.giaDinh.doDaCo?.includes(k.bienThe.split(':')[0])) continue; const th = Math.floor(t.tuan / 4);
      if (g.mua && !mua.has(g.mon)) { mua.add(g.mon); thang.set(th, (thang.get(th) ?? 0) + g.mua[1]); }
      if (g.thang && !theoThang.has(`${g.mon}|${th}`)) { theoThang.add(`${g.mon}|${th}`); thang.set(th, (thang.get(th) ?? 0) + (g.thang[0] === 0 ? 0 : g.thang[1])); /* giá từ 0: mượn được */ }
    }
    for (const [th, x] of thang) if (x > yc.giaDinh.nganSachThang) them('K41', 'cung', `tháng ${th + 1} chi ${x} nghìn, ngân sách ${yc.giaDinh.nganSachThang}`);
    for (const m of mua) if (!kq.muaSam.some((x) => x.mon === m)) them('K41', 'cung', `cần mua ${m} mà không nói`);
  }
  // K42 mốc: kế hoạch từ 4 tuần phải có mốc cuối, không cách nhau quá 4 tuần học, mốc nào cũng có dấu hiệu hoặc bài
  if (yc.soTuan >= 4) for (const kh of kq.keHoach) {
    const hoc = (kq.phuongAn[0]?.tuan ?? []).filter((t) => t.loai !== 'nghi_tet' && t.loai !== 'di_xa').map((t) => t.tuan); let truoc = -1;
    if (!kh.moc.length || kh.moc[kh.moc.length - 1].tuan < hoc[hoc.length - 1] - 1) them('K42', 'cung', 'không có mốc cuối kế hoạch', { con: kh.con });
    for (const m of kh.moc) { const i = hoc.indexOf(m.tuan); if (i - truoc > 4) them('K42', 'cung', `mốc tuần ${m.tuan + 1} cách mốc trước quá 4 tuần`, { con: kh.con }); truoc = i; if (!m.dauHieu.length) them('K42', 'mem', `mốc tuần ${m.tuan + 1} không có dấu hiệu`, { con: kh.con }); }
  }
  // K37 dòng trạng thái lặp nguyên văn
  const thay = new Map<string, number>(); for (const t of kq.trangThai) { const key = `${t.con}|${t.tuan ?? ''}|${t.noiDung}`; thay.set(key, (thay.get(key) ?? 0) + 1); }
  const lap = [...thay.values()].filter((n) => n > 1).length; if (lap) them('K37', 'mem', `${lap} dòng trạng thái lặp nguyên văn`);
  if (kq.trangThai.length > 12 * yc.cacCon.length) them('K37', 'mem', `quá nhiều dòng trạng thái (${kq.trangThai.length}), bố mẹ không đọc hết`);
  for (const [k, n] of demKhamPha) if (n > 4) them('K21', 'mem', `hoạt động khám phá lặp ${n} lần cùng khung trong 4 tuần đầu: ${k}`);
  return L;
}

function kiemTuan(yc: YeuCau, kq: KetQua, pa: PhuongAn, tuan: number, loaiTuan: string, hs: HoSoCon, ds: NgayKetQua[], them: Function, coTT: Function, o0: any, demKP: Map<string, number>) {
  const gd = yc.giaDinh; let day: number[] = []; const nhieu = yc.cacCon.length > 1; const dangTuan: Record<string, number> = {}; let trongNhieu = 0;
  for (let d = 0 as NgayTuan; d < 7; d++) {
    const ng = ds[d]; const K = ng.khoi; const o = { ...o0, ngay: d }; const hoc = loaiTuan === 'nghi_tet' || loaiTuan === 'he' ? null : hs.truong[d];
    // K01 phủ kín
    let p = 0; for (const k of K) { if (k.tu !== p) { them('K01', 'cung', `hở hoặc chồng lúc ${gio(Math.min(p, k.tu))}: khối ${k.loai} bắt đầu ${gio(k.tu)}, khối trước xong ${gio(p)}`, o); } if (k.den <= k.tu) them('K01', 'cung', `khối dài ≤ 0: ${k.ten}`, o); p = k.den; }
    if (p !== 1440) them('K01', 'cung', `ngày kết thúc lúc ${gio(p)}`, o);
    // K02 tổng hỗn hợp
    for (const k of K) if (Math.abs(k.honHop.reduce((a, b) => a + b, 0) - 100) > 0.5 && k.loai !== 'di_chuyen') them('K02', 'mem', `hỗn hợp ${k.loai} không đủ 100: ${k.honHop}`, o);
    // K04 ngủ
    const sau = ds[d + 1]?.khoi; const toi = K.filter((k) => k.loai === 'ngu' && k.den === 1440).reduce((a, k) => a + dai(k), 0);
    const tatDen = 1440 - toi;
    if (sau) {
      const sang = sau.filter((k) => k.loai === 'ngu' && k.tu === 0).reduce((a, k) => a + dai(k), 0); const n = toi + sang;
      if (n < nguongCung(hs.lop)) them('K04', 'cung', `ngủ ${(n / 60).toFixed(1)} giờ, dưới ngưỡng cứng`, o);
      else if (n < nguC1(hs.tuoi) && !coTT(/ngu|ngủ/i, hs.id)) them('K04', 'cung', `ngủ ${(n / 60).toFixed(1)} giờ, dưới khuyến nghị mà không có dòng trạng thái`, o);
      const dat = gd.familyBar?.ngu; if (dat) { const m = sau && (hs.truong[(d + 1) % 7] ? dat.ngayHoc : dat.ngayNghi); if (m && Math.abs(n - Math.max(m, nguongCung(hs.lop))) > 60 && loaiTuan === 'thuong') them('K04', 'mem', `ngủ ${n} phút, bố mẹ đặt ${m}`, o); }
    }
    // K23 lịch cố định còn nguyên
    if (hoc && loaiTuan !== 'di_xa') { const tr = K.filter((k) => k.loai === 'truong'); if (!tr.length || tr[0].tu !== hoc.vao || tr[tr.length - 1].den !== hoc.ra) them('K23', 'cung', `giờ trường không đúng ${gio(hoc.vao)}–${gio(hoc.ra)}`, o); }
    if (loaiTuan === 'thuong' || loaiTuan === 'thi') for (const l of hs.lopNgoai.filter((x) => x.ngay === d && !x.chiHe)) if (!K.some((k) => k.loai === 'lop_ngoai' && k.tu === l.batDau && k.den === l.ketThuc) && !coTT(/chong_gio/, hs.id)) them('K23', 'cung', `mất hoặc sai giờ lớp ${l.ten} ${gio(l.batDau)}–${gio(l.ketThuc)}`, o);
    // K06 khóa
    if (loaiTuan === 'he') for (const l of hs.lopNgoai.filter((x) => x.ngay === d && x.chiHe)) if (!K.some((k) => k.loai === 'lop_ngoai' && k.tu === l.batDau && k.den === l.ketThuc)) them('K23', 'cung', `mất lớp hè ${l.ten}`, o);
    if (loaiTuan === 'thuong') for (const l of hs.lopNgoai.filter((x) => x.ngay === d && !x.chiHe)) {
      if (l.diaDiem === 'nha') continue;
      // Chưa rõ đi lại: tạm tính 15 phút mỗi chiều và phải nhắc bố mẹ (QD-85).
      const den = l.diDen ?? 15, ve = l.diVe ?? 15, i = K.findIndex((k) => k.loai === 'lop_ngoai' && k.tu === l.batDau); if (i < 0) continue;
      if (den > 0 && i > 0 && !(K[i - 1].loai === 'di_chuyen' && dai(K[i - 1]) >= den) && !coTT(/khong_kip_gio|không kịp giờ/i, hs.id, d)) them('K06', 'cung', `không có ${den} phút đi đến ${l.ten}`, o);
      const sau = K[i + 1]; if (ve > 0 && sau && sau.loai !== 'di_chuyen' && !hs.lopNgoai.some((x) => x.ngay === d && x.batDau >= l.ketThuc && x.batDau - l.ketThuc < 90)) them('K06', 'cung', `tan ${l.ten} mà không có đường về, khoảng sau là ${sau.loai}`, o);
      if ((l.diDen === null || l.diVe === null) && !coTT(/tạm tính 15 phút/i, hs.id)) them('K06', 'cung', 'tạm tính đường đi mà không nhắc bố mẹ', o);
    }
    if (hoc && loaiTuan === 'thuong') {
      if (hs.diTruong === null && !coTT(/tạm tính 15 phút/i, hs.id)) them('K06', 'cung', 'tạm tính đường đến trường mà không nhắc bố mẹ', o);
      const i = K.findIndex((k) => k.loai === 'truong'), di = hs.diTruong ?? 15; if (di > 0 && !(K[i - 1]?.loai === 'di_chuyen' && dai(K[i - 1]) >= di)) them('K06', 'cung', `không có ${di} phút đi đến trường`, o);
    }
    if (K.some((k) => (k.loai as string) === 'khoa')) them('K06', 'cung', 'còn khoảng bị khóa vì chưa rõ đi lại', o);
    // K07 phục hồi sau trường
    if (hoc) {
      const s = K.filter((k) => k.tu >= hoc.ra); let ph = 0; let den: Khoi | undefined;
      for (const k of s) { if (hocThuan(k) || k.loai === 'lop_ngoai') { den = k; break; } if (k.loai === 'phuc_hoi' || k.loai === 'nghi' || k.loai === 'choi_tu_do') ph += dai(k); }
      if (den && ph < 15 && !(den.loai === 'lop_ngoai' && coTT(/phuc.?hoi|phục hồi|C2|gấp|khoa|di.?chuyen|di chuyển/i, hs.id))) them('K07', 'cung', `chỉ có ${ph} phút phục hồi sau giờ trường trước ${den.ten}`, o);
    }
    // K08 hai khối học thuần
    let truoc: Khoi | null = null; let nghi = 0;
    for (const k of K) { if (hocThuan(k)) { if (truoc && nghi < 15) { const ca2 = truoc.loai === 'bai_tap' && k.loai === 'bai_tap'; const coDinh = truoc.loai === 'lop_ngoai' && k.loai === 'lop_ngoai'; if (ca2 ? nghi < 5 : !(coDinh && coTT(/C3|cao_lien|nghi|nghỉ/i, hs.id))) them('K08', 'cung', `${truoc.ten} rồi ${k.ten} chỉ nghỉ ${nghi} phút`, o); } truoc = k; nghi = 0; } else if (nghiThat(k)) nghi += dai(k); }
    // K10 bữa ăn
    const an = K.filter((k) => k.loai === 'an'); const truaTruong = K.some((k) => k.loai === 'truong' && k.tu <= 690 && k.den >= 750);
    if (an.length + (truaTruong ? 1 : 0) < 3 && !coTT(/thieu_bua/, hs.id)) them('K10', 'cung', `chỉ có ${an.length + (truaTruong ? 1 : 0)} bữa chính`, o);
    for (const k of an) if (dai(k) < 20) them('K10', 'mem', `bữa ${k.ten} chỉ ${dai(k)} phút`, o);
    // khối Pal
    const goc = new Map<string, number>(); let cauTruc = 0; const ngoaiGoc = new Set(hs.lopNgoai.filter((x) => x.ngay === d && x.bienThe && (!x.chiHe || loaiTuan === 'he')).map((x) => x.bienThe!.split(':')[0]));
    for (const [i, k] of K.entries()) {
      if (!k.bienThe) { if (k.loai === 'hoat_dong') them('K03', 'cung', `hoạt động không có mã: ${k.ten}`, o); continue; }
      if (k.loai === 'lop_ngoai') continue;
      if (hs.lop >= 1 && k.bienThe.startsWith('HD05-14')) them('K38', 'mem', `chuẩn bị vào lớp 1 cho con lớp ${hs.lop}`, o);
      const b = BT.get(k.bienThe); const v = viPhamCung(hs, k.bienThe); if (v) { them('K03', 'cung', `${k.ten} (${k.bienThe}): ${v}`, o); if (!b) continue; }
      if (b.thu_tu !== null && hs.tuoi < b.tuoi_tu && !(k.lyDo ?? '').toLowerCase().includes(String(b.dieu_kien_thu ?? 'điều kiện').toLowerCase().slice(0, 20))) them('K03', 'cung', `${k.bienThe} thử có điều kiện mà không ghi điều kiện`, o);
      const cd = phuHe(hs, d, k.tu, k.den, gd); const vt = viPhamTrong(k.bienThe, cd, gd, nhieu); if (vt) them('K05', 'cung', `${gio(k.tu)} ${k.ten} (${k.bienThe}), ${cd}: ${vt}`, o);
      const loc = String(b.location ?? '').split(/,\s*/);
      if (k.loai === 'hoat_dong' || k.loai === 'nep') {
        if (goc.has(b.ma_hd) && k.loai === 'hoat_dong') them('K11', 'cung', `trùng hoạt động gốc trong ngày: ${k.bienThe}`, o); goc.set(b.ma_hd, 1);
        if (ngoaiGoc.has(b.ma_hd)) them('K11', 'cung', `trùng với lớp ngoài cùng ngày: ${k.bienThe}`, o);
        if (dai(k) < daiNhoNhat(k.bienThe)) them('K12', 'cung', `${k.ten} (${k.bienThe}) ${dai(k)} phút, cần ít nhất ${daiNhoNhat(k.bienThe)}`, o);
        if (dai(k) > (b.s_max ?? 999) + 45) them('K12', 'mem', `${k.ten} ${dai(k)} phút, nhiều nhất ${b.s_max}`, o);
        // Bố mẹ vắng cả cuối tuần thì họp gia đình được đặt vào một buổi tối trong tuần (QD-68).
        const hopToi = b.ma_hd === 'HD05-12' && [5, 6].every((x) => !gd.trong[x].some((y) => y.cheDo === 'bo_me'));
        if (hoc && b.loai_ngay === 'cuoi_tuan' && !hopToi) them('K30', 'mem', `${k.bienThe} chỉ hợp cuối tuần`, o);
      }
      if (k.loai === 'hoat_dong') {
        dangTuan[k.bienThe] = (dangTuan[k.bienThe] ?? 0) + 1; if (b.la_nep !== true && !(k.vaiTro === 'nen' && b.loai_tai === 'the_chat' && dai(k) <= 20)) cauTruc++;
        const buoi = k.tu < 660 ? 'sang' : k.tu < 1080 ? 'chieu' : 'toi'; const tod = String(b.tod ?? '').split(/,\s*/);
        if (tod[0] && !tod.includes(buoi) && !(buoi === 'chieu' && tod.includes('giua_gio')) && !(buoi === 'toi' && tod.includes('truoc_ngu'))) them('K30', 'mem', `${k.bienThe} lúc ${gio(k.tu)}, kho ghi ${b.tod}`, o);
        if (gd.nganSachThang === undefined && (b.cost_level ?? 0) > gd.mucChi && !gd.doDaCo?.includes(b.ma_hd)) them('K31', 'cung', `${k.bienThe} mức chi ${b.cost_level} > ${gd.mucChi}`, o);
        if (loc.includes('o_nha') && !loc.includes('ngoai_troi') && (b.space ?? 0) > gd.choTrongNha) them('K31', 'mem', `${k.bienThe} cần ${b.space} m², nhà có ${gd.choTrongNha}`, o);
        if (loc.every((x) => x === 'ngoai_troi' || x === 'noi_cong_cong') && loc.includes('ngoai_troi') && !gd.coSanChoi && !gd.khuAnToan && !gd.oQue) them('K31', 'mem', `${k.bienThe} cần sân mà nhà không có`, o);
        if (tuan === 0 && yc.tuyChon?.ngayMua?.includes(d) && !loc.includes('o_nha') && !loc.includes('trong_nha')) them('K30', 'cung', `ngày mưa vẫn xếp ngoài trời: ${k.bienThe}`, o);
        if (tatDen < 1440 && b.intensity === 'manh' && b.loai_tai === 'the_chat' && k.den > tatDen - 60) them('K09', 'cung', `tập mạnh sát giờ ngủ: ${k.bienThe}`, o);
        if (k.diaDiem !== 'nha' && k.diaDiem !== 'noi_khac' && b.mang_theo_duoc !== true) them('K32', 'cung', `ở ${k.diaDiem} mà ${k.bienThe} không mang theo được`, o);
        if (!k.lyDo) them('K25', 'mem', `không có lý do: ${k.bienThe}`, o);
        if (['nghi_tet', 'di_xa'].includes(loaiTuan)) them('K33', 'mem', `tuần nghỉ vẫn xếp ${k.bienThe}`, o);
        if (k.vaiTro === 'kham_pha' && pa.ten === 'can_bang' && tuan < 4) { const key = `${hs.id}|${k.bienThe}|${d}`; demKP.set(key, (demKP.get(key) ?? 0) + 1); }
        // K18 lựa chọn
        const lc = k.luaChon ?? []; if (lc.length === 0) them('K18', 'mem', `không có lựa chọn thay cho ${k.bienThe}`, o); let coKhac = false;
        for (const x of lc) {
          const e = viPhamCung(hs, x.bienThe) ?? viPhamTrong(x.bienThe, cd, gd, nhieu); if (e) them('K18', 'cung', `lựa chọn ${x.bienThe} thay ${k.bienThe}: ${e}`, o);
          if (daiNhoNhat(x.bienThe) > dai(k) + 5 && !(K[i + 1]?.loai === 'choi_tu_do' && daiNhoNhat(x.bienThe) <= dai(k) + dai(K[i + 1]) - 30)) them('K18', 'mem', `lựa chọn ${x.bienThe} cần ${daiNhoNhat(x.bienThe)} phút, khung ${dai(k)}`, o);
          const cp = CAP[k.bienThe]?.[x.bienThe]; if (cp !== undefined && cp !== x.cap) them('K18', 'cung', `cấp ${k.bienThe}→${x.bienThe} báo ${x.cap}, kho tính ${cp}`, o);
          if ((x.kieu === 'gan_giong') !== (x.cap <= 3)) them('K18', 'mem', `kiểu ${x.kieu} mà cấp ${x.cap}`, o); if (x.kieu === 'khac_hon') coKhac = true;
          if (ngoaiGoc.has(x.bienThe.split(':')[0])) them('K18', 'mem', `lựa chọn trùng lớp ngoài cùng ngày: ${x.bienThe}`, o);
        }
        if (lc.length && !coKhac) them('K21', 'mem', `lựa chọn thay ${k.bienThe} toàn loại gần giống`, o);
      }
      if (b.dung_man_hinh === 'chinh' && tatDen < 1440 && k.den > tatDen - 60) them('K09', 'cung', `màn hình sát giờ ngủ: ${k.bienThe}`, o);
      if (/(^|[\s,.:“"])(stress|lười|hư|nhút nhát|tăng động)(?=[\s,.:”"]|$)/i.test(k.lyDo ?? '')) them('K25', 'cung', `từ không được dùng trong lý do: ${k.lyDo}`, o);
    }
    if (K.filter((k) => k.loai === 'buoi_dot').length > 1) them('K29', 'cung', 'hơn 1 buổi của đợt trong ngày', o);
    // K13 thùng tải
    const ht = tuan === 0 ? hs.hoiTham?.[d] : undefined; const demTruoc = d > 0 ? ds[d - 1].khoi.filter((k) => k.loai === 'ngu' && k.den === 1440).reduce((a, k) => a + dai(k), 0) + K.filter((k) => k.loai === 'ngu' && k.tu === 0).reduce((a, k) => a + dai(k), 0) : 9999; const t = tinhThung(hs, K, d, day.includes(d - 1), ht, demTruoc < nguC1(hs.tuoi), !!hoc);
    if (t.muc && ng.thung.muc && t.muc !== ng.thung.muc && loaiTuan === 'thuong') them('K13', Math.abs(t.dinh - ng.thung.dinh) > 0.1 * t.c! ? 'cung' : 'mem', `thùng tính lại ${t.dinh.toFixed(0)}/${t.c} (${t.muc}), lịch báo ${ng.thung.dinh.toFixed?.(0)} (${ng.thung.muc})`, o);
    if (t.muc === 'day') { day.push(d); const pal = K.filter((k) => k.loai === 'hoat_dong' && k.loaiTai === 'dau_oc' && k.honHop[0] > 40); if (pal.length) them('K13', 'mem', `ngày Đầy mà Pal còn thêm ${pal.map((k) => k.bienThe)}`, o); }
    // K14 chơi tự do
    const choi = K.filter((k) => k.loai === 'choi_tu_do' || k.loai === 'goi_y_ngan').reduce((a, k) => a + dai(k), 0); const can = hoc ? 30 : 120; const palThem = K.filter((k) => ['hoat_dong', 'buoi_dot'].includes(k.loai)).reduce((a, k) => a + dai(k), 0);
    if (choi < can) { if (palThem > 0) them('K14', 'cung', `chơi tự do ${choi} phút (cần ${can}) mà Pal thêm ${palThem} phút`, o); else if (!coTT(/choi|chơi/i, hs.id)) them('K14', 'mem', `chơi tự do ${choi} phút do lịch cố định, không báo`, o); }
    // K15 giới hạn. QD-66: bố mẹ tự đặt rèn luyện cao hơn mặc định từ 5 điểm và giải trí dưới 45% thì ngày đó được thêm một việc; sàn chơi (K14) không đổi
    const loaiTL = hoc ? 'ngayHoc' : loaiTuan === 'he' && d < 5 ? 'he' : 'cuoiTuan', datTL = gd.familyBar?.[loaiTL as 'ngayHoc'], caoHon = hs.lop > 0 && yc.taiKhoan === 'subscribe' && datTL && datTL.giaiTri < 45 && datTL.renLuyen >= { ngayHoc: 5, he: 30, cuoiTuan: 45 }[loaiTL as 'ngayHoc'] + 5 ? 1 : 0;
    if (hoc) { const chieu = hoc.ra <= 780; const gh = (hs.lop <= 5 ? 1 : 2) + (chieu ? 1 : 0) + caoHon; if (cauTruc > gh) them('K15', 'cung', `${cauTruc} hoạt động có cấu trúc, giới hạn ${gh}`, o); }
    // K35 phiên học ở nhà theo F4
    const phien = hs.lop <= 3 ? 30 : hs.lop <= 5 ? 40 : hs.lop <= 9 ? 45 : 50; for (const k of K) if (k.loai === 'bai_tap' && dai(k) > phien) them('K35', 'mem', `phiên bài tập ${dai(k)} phút liền, F4 tối đa ${phien}`, o);
    // K43 việc cần tập trung không dài hơn một phiên của lớp; K40 cuối tuần có hai khoảng tự chơi thật
    for (const k of K) if (k.loai === 'hoat_dong' && k.loaiTai === 'dau_oc' && k.honHop[0] >= 50) { const g = Math.min(99, ...(BT.get(k.bienThe!)?.gd ?? []).map((x: any) => (x.thoi_gian_chuan_bi ?? 0) + (x.thoi_gian_don_dep ?? 0))); if (dai(k) > (hs.lop <= 3 ? 30 : hs.lop <= 5 ? 40 : 45) + (g === 99 ? 0 : g) + 15) them('K43', 'cung', `${k.ten} ${dai(k)} phút, quá dài cho lớp ${hs.lop}`, o); }
    if (d >= 5 && !hoc && loaiTuan === 'thuong' && !hs.lopNgoai.some((l) => l.ngay === d) && pa.ten === 'can_bang' && (gd.familyBar?.cuoiTuan?.giaiTri ?? 0) < 45) {
      const kh = (a: number, b: number) => Math.max(0, ...K.filter((k) => k.loai === 'choi_tu_do').map((k) => Math.min(k.den, b) - Math.max(k.tu, a)));
      if (caoHon ? kh(420, 1110) < 45 : kh(420, 720) < 45 || kh(720, 1110) < 45) them('K40', 'cung', `tự chơi liền: sáng ${kh(420, 720)}, chiều ${kh(720, 1110)} phút`, o);
    }
    // K45 cuối tuần: số việc tối đa (QD-61); K46 có giờ học buổi tối, tối trước ngày đi học có xem trước bài trừ ngày Đầy (QD-62)
    if (d >= 5 && !hoc) { const pal = K.filter((k) => k.loai === 'hoat_dong' || k.loai === 'buoi_dot').length, so = pal + K.filter((k) => k.loai === 'lop_ngoai').length, tran = (hs.lop <= 5 ? 5 : 6) + caoHon; if (pal && so > tran) them('K45', 'cung', `cuối tuần ${so} việc, tối đa ${tran}`, o); }
    if (loaiTuan === 'thuong' && hs.lop >= 1 && pa.ten === 'can_bang') {
      const bt = K.filter((k) => k.loai === 'bai_tap');
      if (d >= 5 && !hoc && hs.baiTap.cuoiTuan > 0 && !hs.lopNgoai.some((l) => l.ngay === d) && !bt.some((k) => k.tu >= 1050)) them('K46', 'cung', 'cuối tuần không có giờ học buổi tối', o);
      const xem = bt.some((k) => k.noiDung?.some((x) => /^Xem trước bài/.test(x)));
      if (xem && !hs.truong[(d + 1) % 7]) them('K46', 'cung', 'xem trước bài mà hôm sau không đi học', o);
      if (!xem && hs.truong[(d + 1) % 7] && hs.xemTruocBai !== false && t.muc !== 'day' && K.some((k) => k.loai === 'choi_tu_do' && k.tu >= 1110 && dai(k) >= 45)) them('K46', 'mem', 'tối còn rộng mà không có phần xem trước bài', o);
    }
    // K49 Family Bar (QD-71): tự cộng lại từng phần từ khối trên lịch
    if (pa.ten === 'can_bang' && yc.taiKhoan === 'subscribe' && hs.lop >= 1 && (loaiTuan === 'thuong' || loaiTuan === 'he')) {
      const b = phanBar(K), nen = b.hoc + b.ren + b.giai, he = loaiTuan === 'he' && d < 5, lop3 = hs.lop <= 3;
      const tl = (hoc ? gd.familyBar?.ngayHoc : he ? gd.familyBar?.he : gd.familyBar?.cuoiTuan) ?? (hoc ? { hocTap: lop3 ? 75 : 80, renLuyen: 5, giaiTri: lop3 ? 20 : 15 } : he ? { hocTap: 35, renLuyen: 30, giaiTri: 35 } : { hocTap: 20, renLuyen: 45, giaiTri: 35 });
      if (b.ngu + b.sinh + nen !== 1440) them('K49', 'cung', `năm phần cộng lại ${b.ngu + b.sinh + nen} phút`, o);
      if (!hoc) {
        const mucHoc = Math.min(nen * tl.hocTap / 100, hs.lop <= 5 ? 245 : 315), rong = K.some((k) => k.loai === 'choi_tu_do' && dai(k) >= 90);
        if (b.hoc > Math.max(mucHoc, hs.baiTap.cuoiTuan) + 30) them('K49', 'cung', `ngày nghỉ học ${b.hoc} phút, tỷ lệ cho ${Math.round(mucHoc)}`, o);
        if (b.hoc < mucHoc - 30 && rong) them('K49', 'mem', `ngày nghỉ còn rộng mà chỉ học ${b.hoc} phút, tỷ lệ cho ${Math.round(mucHoc)}`, o);
        if (b.ren > nen * tl.renLuyen / 100 + 45 && !hs.lopNgoai.some((l) => l.ngay === d)) them('K49', 'mem', `rèn luyện ${b.ren} phút, tỷ lệ cho ${Math.round(nen * tl.renLuyen / 100)}`, o);
      } else if (choi < 60 && !coTT(/chơi tự do/i, hs.id)) them('K49', 'mem', `ngày đi học chỉ ${choi} phút tự chơi mà không báo`, o);
    }
    // K50 Tuổi Phù Hợp (QD-59): việc app tự gợi ý phải nằm trong khoảng
    for (const k of K) if (k.loai === 'hoat_dong' && k.vaiTro !== 'so_thich' && k.bienThe && !hs.dangChay.some((x) => x.bienThe === k.bienThe)) { const b = BT.get(k.bienThe)!; if (hs.tuoi < b.hop_tu || hs.tuoi > b.hop_den) them('K50', 'mem', `${k.ten} (${k.bienThe}) hợp ${b.hop_tu}–${b.hop_den} tuổi, con ${hs.tuoi}`, o); }
    // K34 ngày còn nhiều chỗ mà không có gì
    if (hoc && t.muc === 'thoang' && !palThem && K.some((k) => k.loai === 'choi_tu_do' && k.tu >= hoc.ra && dai(k) >= 100)) trongNhieu++;
  }
  // K13 tuần
  if (loaiTuan === 'thuong') { const lien = day.some((x) => day.includes(x + 1)); if ((day.length > 2 || lien) && !coTT(/day|đầy|tải|tai_/i, hs.id)) them('K13', 'cung', `ngày Đầy: ${day.map((x) => 'T' + (x + 2))}, không có dòng trạng thái`, o0); }
  // K48 cuối tuần có 1–2 việc tập thể 40–60 phút, hoặc báo rõ; bố mẹ vắng thì không ghi là cả nhà (QD-68)
  if (loaiTuan === 'thuong' && pa.ten === 'can_bang' && ds.slice(5).some((g) => !hs.truong[g.ngay])) {
    const tt = ds.slice(5).flatMap((g) => g.khoi.filter((k) => /^(Cả nhà|Cùng người thân): /.test(k.ten)).map((k) => ({ ...k, ngay: g.ngay })));
    if (!tt.length && !coTT(/cả nhà chơi/i, hs.id)) them('K48', 'cung', 'cuối tuần không có việc tập thể mà không báo', o0);
    for (const k of tt) {
      const sat = ds[k.ngay].khoi.find((x) => x.loai === 'hoat_dong' && x.tu < k.den + 15 && x.den + 15 > k.tu);
      if (sat) them('K48', 'mem', `${sat.ten} sát giờ chơi tập thể, cần nghỉ 15 phút`, o0);
      if (dai(k) < 40 || dai(k) > 60) them('K48', 'cung', `việc tập thể ${dai(k)} phút, cần 40–60`, o0);
      const boMe = gd.trong[k.ngay].some((x) => x.cheDo === 'bo_me' && x.tu <= k.tu && x.den >= k.den), nhan = gd.tuanChoiTapThe?.some((x) => x.tuan === o0.tuan && x.ngay.includes(k.ngay as never));
      if (/^Cả nhà/.test(k.ten) && !boMe && !nhan) them('K48', 'cung', 'ghi là cả nhà chơi mà bố mẹ vắng', o0);
    }
  }
  // K47 mỗi tuần có họp gia đình với nội dung an toàn và tiền (QD-64)
  if (loaiTuan === 'thuong' && hs.lop >= 1 && !ds.some((g) => g.khoi.some((k) => k.bienThe?.startsWith('HD05-12') && k.noiDung?.some((x) => /tiền/.test(x)) && k.noiDung.length >= 3)) && !coTT(/họp gia đình/i, hs.id)) them('K47', 'cung', 'tuần không có họp gia đình rèn kỹ năng bắt buộc', o0);
  if (['thuong'].includes(loaiTuan)) {
    if (trongNhieu >= 3) them('K34', 'mem', `${trongNhieu} ngày học còn ≥ 100 phút trống liền, thùng Thoáng, mà không đề xuất gì`, o0);
    if (!ds.some((g) => g.khoi.some((k) => k.loai === 'choi_cung')) && gd.trong.some((n) => n.some((k) => k.cheDo === 'bo_me' && k.den > 1080))) them('K28', 'mem', 'cả tuần không có chơi cùng bố mẹ', o0);
    const vd = ds.flatMap((g) => g.khoi).filter((k) => (k.bienThe && BT.get(k.bienThe)?.loai_tai === 'the_chat' || k.loai === 'lop_ngoai' && k.loaiTai === 'the_chat') && k.loai !== 'goi_y_ngan').length;
    if (vd < 2 && !hs.sucKhoe.some((s) => s.loai === 'han_che_van_dong')) them('K27', 'mem', `cả tuần chỉ ${vd} buổi vận động`, o0);
  }
}

/** Cộng phút theo Family Bar, tự viết lại để không dùng chung mã với bộ xếp lịch. */
function phanBar(K: Khoi[]) {
  const b = { ngu: 0, sinh: 0, hoc: 0, ren: 0, giai: 0 };
  for (const k of K) {
    const tapThe = /^(Cả nhà|Cùng người thân): /.test(k.ten);
    b[k.loai === 'ngu' ? 'ngu' : k.loai === 'truong' || k.loai === 'bai_tap' || (k.loai === 'an' && k.diaDiem === 'truong') ? 'hoc'
      : ['an', 've_sinh', 'di_chuyen', 'khoa', 'nep'].includes(k.loai) ? 'sinh' : ['hoat_dong', 'buoi_dot', 'lop_ngoai'].includes(k.loai) || tapThe ? 'ren' : 'giai'] += dai(k);
  }
  return b;
}
function kiemDuaDon(yc: YeuCau, kq: KetQua, pa: PhuongAn, them: Function) {
  if (yc.cacCon.length < 2 || !pa.tuan.some((t) => t.loai === 'thuong' || t.loai === 'thi')) return; const n = yc.giaDinh.soNguoiDua;
  const lop = yc.cacCon.flatMap((c) => c.lopNgoai.filter((l) => l.aiDua !== 'tu_di').flatMap((l) => [{ c: c.id, d: l.ngay, a: l.batDau - (l.diDen ?? 0), b: l.batDau, dd: l.diaDiem, t: l.ten }, { c: c.id, d: l.ngay, a: l.ketThuc, b: l.ketThuc + (l.diVe ?? 0), dd: l.diaDiem, t: l.ten }]));
  for (let i = 0; i < lop.length; i++) { const dong = [...new Map(lop.filter((x, j) => j !== i && x.c !== lop[i].c && x.d === lop[i].d && x.t !== lop[i].t && x.a < lop[i].b && x.b > lop[i].a).map((x) => [`${x.t}|${x.a}|${x.b}`, x])).values()]; if (dong.length >= n && dong.length && !kq.trangThai.some((t) => /dua|đưa|đón/i.test(t.ma + t.noiDung))) { them('K22', 'cung', `trùng giờ đưa đón ${lop[i].t} và ${dong[0].t}, không báo`, { pa: pa.ten, ngay: lop[i].d }); return; } }
}

function kiemKeHoach(yc: YeuCau, kq: KetQua, them: Function) {
  const pa = kq.phuongAn.find((p) => p.ten === 'can_bang'); if (!pa) return;
  for (const hs of yc.cacCon) {
    const kh = kq.keHoach.find((k) => k.con === hs.id); if (!kh) { them('K17', 'cung', 'không có kế hoạch', { con: hs.id }); continue; }
    for (const t of kh.tuan) {
      const w = pa.tuan.find((x) => x.tuan === t.tuan); if (!w) continue; const K = w.con[hs.id].flatMap((g) => g.khoi);
      const thuc = K.filter((k) => k.loai === 'buoi_dot' || (k.loai === 'hoat_dong')).length;
      if (thuc < t.xep) them('K17', 'cung', `tuần ${t.tuan} báo xếp ${t.xep} buổi, trên lịch có ${thuc}`, { con: hs.id, tuan: t.tuan });
      if (t.xep < t.can && !kh.tuanNghi.includes(t.tuan) && !kh.tuanThieu.some((x) => x.tuan === t.tuan)) them('K17', 'cung', `tuần ${t.tuan} thiếu ${t.can - t.xep} buổi mà không báo`, { con: hs.id, tuan: t.tuan });
    }
    if (kh.tuanThieu.length && !kh.deXuat.length) them('K17', 'cung', 'có tuần thiếu mà không đề xuất cách xử lý', { con: hs.id });
    for (const h of kh.hoatDong) {
      if (!h.bienThe || h.laNep) continue; const b = BT.get(h.bienThe); if (!b) continue;
      const nhip = [Math.min(b.w_min ?? 1, ...b.gd.map((g: any) => g.nhip_mac_dinh ?? 99)), Math.max(b.w_max ?? 7, ...b.gd.map((g: any) => g.nhip_mac_dinh ?? 0))];
      // QD-92: mục tiêu kèm trong hè được hơn kho một buổi, trừ cường độ mạnh.
      if (b.intensity !== 'manh' && kq.mucTieu.find((m) => m.con === hs.id)?.kem?.some((m) => !m.cuoiTuan && m.maHd === h.bienThe!.split(':')[0])) nhip[1]++;
      if (h.buoiMoiTuan > nhip[1]) them('K17', 'mem', `${h.bienThe} ${h.buoiMoiTuan} buổi/tuần, kho ghi nhiều nhất ${nhip[1]}`, { con: hs.id });
      // đều: mỗi tuần trong khoảng chạy phải đủ nhịp
      for (let w = h.tuTuan; w <= Math.min(h.denTuan, yc.soTuan - 1); w++) { if (kh.tuanNghi.includes(w)) continue; const x = pa.tuan.find((y) => y.tuan === w); if (!x || x.loai !== 'thuong') continue; const co = x.con[hs.id].flatMap((g) => g.khoi).filter((k) => k.bienThe === h.bienThe && k.loai === 'hoat_dong').length; if (co !== h.buoiMoiTuan && !kh.tuanThieu.some((y) => y.tuan === w)) { them('K17', 'cung', `${h.bienThe} tuần ${w} có ${co} buổi, kế hoạch ${h.buoiMoiTuan}, không báo`, { con: hs.id, tuan: w }); break; } }
    }
    // buổi của đợt: số thứ tự liên tục, đủ tuần
    const mt = kq.mucTieu.find((m) => m.con === hs.id)?.chinh.find((m) => m.dot);
    if (mt?.dot) {
      const ds = pa.tuan.flatMap((w) => w.con[hs.id].flatMap((g) => g.khoi.filter((k) => k.loai === 'buoi_dot' && k.dot?.ma === mt.dot).map((k) => ({ w: w.tuan, n: k.dot!.buoi, l: dai(k) }))));
      ds.forEach((x, i) => { if (x.n !== i + 1) them('K29', 'mem', `buổi của đợt ${mt.dot} sai thứ tự: ${ds.map((y) => y.n)}`, { con: hs.id }); });
      const d = DOT.get(mt.dot); for (const x of ds) if (d && x.l < d.phut[0]) them('K29', 'cung', `buổi đợt ${mt.dot} ${x.l} phút < ${d.phut[0]}`, { con: hs.id, tuan: x.w });
      const t = hs.mucTieu.soTuanMongMuon; if (t && d && t < d.so_tuan && !kh.haiGoi) them('K17', 'cung', `bố mẹ muốn ${t} tuần, đợt ${d.so_tuan} tuần, không có hai gói`, { con: hs.id });
      const nghi = kh.tuanNghi.length; const phai = Math.min(d?.so_tuan ?? 8, yc.soTuan - nghi); if (d && ds.length < phai && !kh.tuanThieu.length && !kh.haiGoi) them('K29', 'mem', `đợt ${mt.dot} mới có ${ds.length}/${phai} buổi`, { con: hs.id });
      // hoạt động rèn mục tiêu
      const yt = new Set<string>(UT.get(mt.ut)?.yeu_to ?? []); const ren = kh.hoatDong.filter((h) => h.bienThe && [...yeuToChinh(h.bienThe.split(':')[0]), ...yeuToPhu(h.bienThe.split(':')[0])].some((y) => yt.has(y)));
      if (!ren.length && yc.soTuan >= 4) them('K20', 'mem', `không có hoạt động nào hỗ trợ mục tiêu ${mt.ut || mt.ten} ngoài buổi của đợt`, { con: hs.id });
    }
    if (yc.soTuan >= 8 && yc.tuyChon?.viecNheTruCot !== false) {
      const phu = new Set<string>(); for (const h of kh.hoatDong) if (h.bienThe) for (const t of truCot(h.bienThe.split(':')[0])) phu.add(t);
      for (const l of hs.lopNgoai) if (l.bienThe) for (const t of truCot(l.bienThe.split(':')[0])) phu.add(t);
      for (const t of new Set([...HD.keys()].flatMap((h) => [...truCot(h)]))) if (!phu.has(t) && !kh.truCotTrong.some((x) => x.truCot === t || t.includes(x.truCot) || x.truCot.includes(t))) them('K24', 'mem', `trụ cột ${t} trống mà không nói lý do`, { con: hs.id });
    }
  }
}
