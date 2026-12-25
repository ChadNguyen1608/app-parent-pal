/** Rà các điều cứng trên một kết quả. Trả về danh sách vi phạm. */
import { laHocThuan, viPhamC3 } from '../src/chung.ts';
import { kho } from '../src/du-lieu.ts';
import { cheDo } from '../src/loc-cung.ts';
import type { HoSoCon, KetQua, NgayKetQua, YeuCau } from '../src/index.ts';

const PAL = new Set(['hoat_dong', 'nep', 'buoi_dot']);

export function kiemNgay(yc: YeuCau, c: HoSoCon, n: NgayKetQua, kq: KetQua, loaiTuan: string): string[] {
  const loi: string[] = [];
  const o = (s: string) => loi.push(`${c.id} d${n.ngay}: ${s}`);
  let den = 0;
  for (const k of n.khoi) {
    if (k.tu !== den || !(k.den > k.tu)) o(`hở/chồng tại ${k.tu}-${k.den} ${k.ten} (trước đó ${den})`);
    den = k.den;
  }
  if (den !== 1440) o(`không kín ${den}`);
  // Ngủ: đoạn tối của ngày + đoạn sáng cùng ngày
  const san = c.lop <= 5 ? 480 : c.lop <= 9 ? 420 : 360;
  const ngu = n.khoi.filter((k) => k.loai === 'ngu').reduce((s, k) => s + k.den - k.tu, 0);
  if (ngu < san) o(`ngủ ${ngu} < ${san}`);
  const diNgu = n.khoi.find((k) => k.loai === 'ngu' && k.tu > 720)?.tu ?? 1440;
  const co = (ma: string) => kq.trangThai.some((t) => t.ma === ma && t.con === c.id);
  const pal = n.khoi.filter((k) => PAL.has(k.loai));
  const goc = pal.filter((k) => k.bienThe).map((k) => k.bienThe!.split(':')[0]);
  if (new Set(goc).size !== goc.length) o(`trùng hoạt động ${goc}`);
  for (const l of c.lopNgoai) if (l.ngay === n.ngay && l.bienThe && goc.includes(l.bienThe.split(':')[0])) o('trùng với lớp ngoài');
  for (const k of pal) {
    const cd = cheDo(yc.giaDinh, n.ngay, k.tu, k.den);
    if (!k.lyDo || /stress/i.test(k.lyDo)) o(`lyDo ${k.ten}`);
    if (!k.bienThe) { if (c.lop <= 5 && cd !== 'bo_me') o('buổi đợt tiểu học không có bố mẹ'); continue; }
    const b = kho().bienThe.get(k.bienThe)!;
    if (b.tuoi_den !== null && c.tuoi > b.tuoi_den) o(`quá tuổi ${k.bienThe}`);
    if (b.tuoi_tu !== null && c.tuoi < b.tuoi_tu && !(b.thu_co_dieu_kien_tu !== null && c.tuoi >= b.thu_co_dieu_kien_tu && k.lyDo!.includes('Điều kiện'))) o(`chưa đủ tuổi ${k.bienThe}`);
    if (c.khongThich.includes(b.ma_hd)) o(`không thích ${k.bienThe}`);
    for (const s of c.sucKhoe.filter((s) => s.nguon === 'bo_me_noi')) {
      if (s.loai === 'chan_thuong' && b.vung_chiu_tai.includes(s.vung!)) o(`chấn thương ${k.bienThe}`);
      if (s.loai === 'han_che_van_dong' && (b.intensity !== 'nhe' || b.loai_tai === 'the_chat')) o(`hạn chế vận động ${k.bienThe}`);
    }
    if (b.dieu_kien_tranh.some((x) => c.dieuKienTranh.includes(x))) o(`điều kiện tránh ${k.bienThe}`);
    if (b.can_nguoi_choi_cung === 'nguoi_lon' && cd !== 'bo_me') o(`cần người lớn ngoài khung bố mẹ ${k.bienThe}`);
    if (cd === 'tu_o_nha' && (b.supervision !== 'khong_can' || b.can_nguoi_choi_cung !== 'khong' || k.diaDiem !== 'nha' || /^HD05-(02|16)/.test(k.bienThe) && !k.bienThe.endsWith('khong_bep'))) o(`tự ở nhà ${k.bienThe}`);
    if (cd === 'nguoi_trong' && (b.supervision === 'nguoi_lon_kem_sat' || k.diaDiem === 'noi_khac' && !yc.giaDinh.khuAnToan)) o(`người trông ${k.bienThe}`);
    if (b.intensity === 'manh' && diNgu - k.den < 60) o(`tập mạnh sát giờ ngủ ${k.bienThe}`);
    if (b.dung_man_hinh === 'chinh' && diNgu - k.den < 60) o(`màn hình sát giờ ngủ ${k.bienThe}`);
    for (const lc of k.luaChon ?? []) {
      const x = kho().bienThe.get(lc.bienThe)!;
      if (lc.kieu === 'gan_giong' ? lc.cap > 3 : lc.cap < 4) o(`cấp lựa chọn ${lc.bienThe}`);
      if (lc.phut > k.den - k.tu) o(`lựa chọn dài hơn khung ${lc.bienThe}`);
      if (x.can_nguoi_choi_cung === 'nguoi_lon' && cd !== 'bo_me') o(`lựa chọn cần người lớn ${lc.bienThe}`);
      if (c.khongThich.includes(x.ma_hd)) o('lựa chọn con không thích');
    }
  }
  if (!co('thieu_phuc_hoi')) {
    const ra = Math.max(0, ...n.khoi.filter((k) => k.loai === 'truong').map((k) => k.den));
    if (ra) {
      for (const k of n.khoi.filter((k) => k.tu >= ra && (laHocThuan(k) || k.loai === 'lop_ngoai'))) {
        const ph = n.khoi.filter((x) => x.loai === 'phuc_hoi' && x.tu >= ra && x.den <= k.tu).reduce((s, x) => s + x.den - x.tu, 0);
        if (ph < 15) o(`thiếu phục hồi trước ${k.ten}`);
      }
    }
  }
  if (viPhamC3(n.khoi).length && !co('hoc_sat_nhau')) o('hai khối học thuần sát nhau');
  if (!co('thieu_bua')) {
    const bua = n.khoi.filter((k) => k.loai === 'an');
    if (bua.length < 3 || bua.some((k) => k.den - k.tu < 20)) o(`bữa ăn ${bua.length}`);
  }
  // Khoảng khóa không bị xếp
  for (const b of kq.kiem.khoangBiKhoa.filter((b) => b.con === c.id && b.ngay === n.ngay && loaiTuan === 'thuong')) {
    if (n.khoi.some((k) => k.loai !== 'khoa' && k.tu < b.den && b.tu < k.den)) o(`xếp vào khoảng khóa ${b.tu}-${b.den}`);
  }
  // Chơi tự do
  const choi = n.khoi.filter((k) => k.loai === 'choi_tu_do').reduce((s, k) => s + k.den - k.tu, 0);
  const di = n.khoi.some((k) => k.loai === 'truong');
  if (!co('thieu_choi_tu_do') && !co('khoa_di_chuyen') && choi < (di ? 30 : 120) && pal.length) o(`chơi tự do ${choi}`);
  return loi;
}

export function kiem(yc: YeuCau, kq: KetQua): string[] {
  const loi: string[] = [];
  for (const pa of kq.phuongAn) {
    for (const t of pa.tuan) {
      for (const c of yc.cacCon) for (const n of t.con[c.id]) loi.push(...kiemNgay(yc, c, n, kq, t.loai).map((x) => `${pa.ten} t${t.tuan} ${x}`));
    }
    // Tối đa 2 ngày Đầy, không liền nhau (trừ khi lịch cố định đã vượt).
    for (const t of pa.tuan) for (const c of yc.cacCon) {
      const day = t.con[c.id].filter((n) => n.thung.muc === 'day').map((n) => n.ngay);
      if ((day.length > 2 || day.some((d) => day.includes((d + 1) as any))) && !kq.trangThai.some((x) => x.ma === 'qua_nhieu_ngay_day' && x.con === c.id)) loi.push(`${c.id} ngày đầy ${day}`);
    }
  }
  return loi;
}
