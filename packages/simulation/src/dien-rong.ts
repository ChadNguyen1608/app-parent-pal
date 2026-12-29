/**
 * Thử diện rộng (chỉ khi chủ sản phẩm yêu cầu, D-107): sinh hồ sơ ở mức LỜI KHAI của bố mẹ, đi qua bước hỏi lại (`kiemHoSo`) rồi mới xếp lịch.
 * Tổ hợp phủ mọi cặp điều kiện, phần còn lại chọn để phủ thêm nhiều bộ ba nhất. Mọi gia đình là giả lập.
 * node … src/dien-rong.ts <số ca> [thư mục ra] [file câu hỏi bố mẹ .json] → ket-qua-500.json
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { kiemHoSo, xepLich, type CauHoi, type ConNhap, type HoSoNhap, type LopNhap } from '../../algo/src/index.ts';
import type { KetQua, NgayTuan, YeuCau, CheDoTrong } from '../../algo/src/types.ts';
import { BT, HD } from './du-lieu.ts';
import { kiem, type Loi } from './kiem.ts';
import { rng } from './sinh.ts';

const H = (h: number, m = 0) => h * 60 + m;
export const YT = {
  lop: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  gioTruong: ['hai_buoi', 'hai_buoi_som', 'don_muon', 'sang', 'chieu', 'sang_t7'],
  soLop: [0, 1, 2, 3, 5, 7],
  lopKieu: ['chieu', 'toi', 'cuoi_tuan', 'tron'],
  diLai: [5, 15, 40, 'chua_biet'],
  thich: ['khong', 'co_vua', 've', 'bong_da', 'cau_long', 'lego', 'doc', 'truyen_tranh', 'lap_trinh', 'nhay', 'nhac', 'nau_an', 'khoa_hoc', 'vat_nuoi', 'xe_dap', 'ba_thu'],
  choiVoi: ['chua_ro', 'bo_me', 'anh_chi_em', 'ban', 'mot_minh'],
  sucKhoe: ['khong', 'can_thi', 'goi', 'co_chan', 'han_che', 'nang_cao', 'di_ung', 'dang_om'],
  vanDe: ['khong', 'mat_tap_trung', 'tap_trung_met', 'bo_do', 'nhut_nhat', 'nong_gian'],
  mucTieu: ['khong', 'UT-B01', 'UT-B02', 'UT-B03', 'UT-B04', 'UT-B05', 'UT-B06', 'UT-B07', 'UT-B08', 'UT-B09', 'UT-B10', 'hai', 'bo'],
  boi: ['roi', 'chut_it', 'chua', 'chua_ro'],
  gioNgu: ['chua_ro', 'chuan', 'muon', 'qua_ngan'],
  baiTap: ['chua_ro', 'khong', 'vua', 'nhieu'],
  soCon: ['1', '2', '3', 'sinh_doi'],
  chieuVoi: ['bo_me', 'nguoi_trong', 'tu_o_nha'],
  boMeVe: [H(17), H(18), H(19, 30)],
  cuoiTuanVoi: ['bo_me', 'nguoi_trong', 'tu_o_nha'],
  choiTapThe: ['duoc', 'hoi_moi_tuan', 'chua_ro'],
  tien: ['chua_ro', 0, 100, 500, 2000],
  nha: ['hep', 'san', 'que'],
  bar: ['mac_dinh', 'ren_cao', 'thu_gian', 'hoc_nhieu'],
  mua: ['hk1', 'tet', 'hk2', 'thi', 'he', 'he_co_lop'],
  soTuan: [1, 4, 8, 12],
  khai: ['du', 'thieu_it', 'thieu_nhieu', 'hay_chua_ro'],
  chuyenDe: ['khong', 'CDE-01', 'CDE-02'],
  ngayLe: ['khong', 'mua', 'rat_met'],
} as const;
type K = keyof typeof YT;
export type Dong = Record<K, any>;

/** Tham lam: phủ hết mọi cặp trước, rồi chọn dòng thêm nhiều bộ ba mới nhất. */
export function toHop(n: number, seed = 28): { dong: Dong[]; cap: [number, number]; ba: [number, number]; duCapTai: number } {
  const r = rng(seed), F = Object.keys(YT) as K[], L = F.map((k) => YT[k].length), m = F.length;
  const mau = F.map((_, i) => L.slice(0, i).reduce((a, b) => a + b, 0)), T = mau[m - 1] + L[m - 1];
  const id = (i: number, a: number) => mau[i] + a, thieu = new Uint8Array(T * T); let con = 0;
  const cap = (i: number, a: number, j: number, b: number) => (i < j ? id(i, a) * T + id(j, b) : id(j, b) * T + id(i, a));
  for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) for (let a = 0; a < L[i]; a++) for (let b = 0; b < L[j]; b++) { thieu[cap(i, a, j, b)] = 1; con++; }
  const tongCap = con, coBa = new Set<number>(), ra: number[][] = []; let duCapTai = 0;
  const them = (row: number[]) => { for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) { const c = cap(i, row[i], j, row[j]); if (thieu[c]) { thieu[c] = 0; con--; } for (let q = j + 1; q < m; q++) coBa.add((id(i, row[i]) * T + id(j, row[j])) * T + id(q, row[q])); } ra.push(row); };
  while (ra.length < n || con) {
    let tot: number[] = [], diem = -1;
    for (let t = 0; t < (con ? 40 : 12); t++) {
      const row = Array<number>(m).fill(-1), th = F.map((_, i) => i).sort(() => r() - 0.5);
      if (con) for (const i of th) { let bv = 0, bs = -1; const o = Math.floor(r() * L[i]); for (let x = 0; x < L[i]; x++) { const v = (x + o) % L[i]; let s = 0; for (let j = 0; j < m; j++) if (row[j] >= 0) s += thieu[cap(i, v, j, row[j])]; if (row.every((y) => y < 0)) { for (let j = 0; j < m; j++) if (j !== i) for (let b = 0; b < L[j]; b++) s += thieu[cap(i, v, j, b)]; } if (s > bs) { bs = s; bv = v; } } row[i] = bv; }
      else for (let i = 0; i < m; i++) row[i] = Math.floor(r() * L[i]);
      let s = 0; if (con) { for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) s += thieu[cap(i, row[i], j, row[j])]; } else for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) for (let q = j + 1; q < m; q++) s += coBa.has((id(i, row[i]) * T + id(j, row[j])) * T + id(q, row[q])) ? 0 : 1;
      if (s > diem) { diem = s; tot = row; }
    }
    them(tot); if (!con && !duCapTai) duCapTai = ra.length;
  }
  let tongBa = 0; for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) for (let q = j + 1; q < m; q++) tongBa += L[i] * L[j] * L[q];
  return { dong: ra.map((row) => Object.fromEntries(F.map((k, i) => [k, YT[k][row[i]]])) as Dong), cap: [tongCap - con, tongCap], ba: [coBa.size, tongBa], duCapTai };
}

export const THICH: Record<string, string[]> = { khong: [], co_vua: ['HD02-03:vua'], ve: ['HD03-03:tu_do'], bong_da: ['HD01-04:mac_dinh'], cau_long: ['HD01-05:choi'], lego: ['HD04-01:tu_do'], doc: ['HD02-01:mac_dinh'], truyen_tranh: ['HD03-07:mac_dinh'], lap_trinh: ['HD04-06:tu_lam'], nhay: ['HD03-10:video'], nhac: ['HD03-01:mac_dinh'], nau_an: ['HD05-02:mac_dinh'], khoa_hoc: ['HD02-05:mac_dinh'], vat_nuoi: ['HD06-06:mac_dinh'], xe_dap: ['HD01-12:mac_dinh'], ba_thu: ['HD02-04:uno', 'HD01-19:nhom', 'HD03-04:mac_dinh'] };
const cap = (l: number) => (l === 0 ? 0 : l <= 5 ? 1 : l <= 9 ? 2 : 3);
const GIO: Record<string, [number, number]> = { hai_buoi: [H(7, 30), H(16, 15)], hai_buoi_som: [H(7), H(16, 45)], don_muon: [H(7, 30), H(17, 45)], sang: [H(7), H(11, 15)], chieu: [H(13), H(17, 15)], sang_t7: [H(7), H(11, 30)] };

function lopThem(d: Dong, lop: number, r: () => number, id: string): LopNhap[] {
  const n = lop === 0 ? Math.min(2, d.soLop) : d.soLop, ra: LopNhap[] = [], gt = lop === 0 ? 'hai_buoi' : d.gioTruong, ngayHoc = gt === 'sang_t7' ? 6 : 5, ban = d.mua === 'he_co_lop' || d.mua === 'he';
  const mon: [string, LopNhap['loai'], string?][] = [['Tiếng Anh', 'hoc_them'], ['Toán', 'hoc_them'], [['Bơi', 'Võ', 'Vẽ', 'Đàn'][Math.floor(r() * 4)], 'nang_khieu'], ['Ngữ văn', 'hoc_them'], ['Toán', 'hoc_them'], ['Tiếng Anh', 'hoc_them'], ['Khoa học tự nhiên', 'hoc_them']];
  const MA: Record<string, [string, LopNhap['loai']]> = { Bơi: ['HD01-06:hoc', 'tap_luyen'], Võ: ['HD01-07:mac_dinh', 'tap_luyen'], Vẽ: ['HD03-03:lop', 'nang_khieu'], Đàn: ['HD03-01:mac_dinh', 'nang_khieu'] };
  const thu = [1, 3, 5, 0, 2, 6, 4].map((x) => x as NgayTuan);
  for (let i = 0; i < n; i++) {
    const ngay = d.lopKieu === 'cuoi_tuan' ? ([5, 6][i % 2] as NgayTuan) : thu[i], [ten, loai] = mon[i], dai = loai === 'hoc_them' ? 90 : 60, nghi = ngay >= ngayHoc || ban;
    let tu = nghi ? [H(8, 30), H(14, 30), H(10, 15), H(16, 15)][d.lopKieu === 'cuoi_tuan' ? Math.floor(i / 2) : 0] : d.lopKieu === 'toi' || (d.lopKieu === 'tron' && i % 2) ? H(19) : gt === 'sang' || gt === 'sang_t7' ? H(14) : gt === 'chieu' ? H(8, 30) : GIO[gt][1] + (d.diLai === 'chua_biet' ? 45 : Math.max(30, d.diLai * 2 + 5));
    if (!nghi && gt === 'don_muon') tu = Math.max(tu, H(18, 30));
    const x = MA[ten]; ra.push({ id: `${id}l${i}`, ten, loai: x?.[1] ?? loai, ...(x ? { bienThe: x[0] } : {}), ngay, batDau: tu, ketThuc: tu + dai, diaDiem: 'trung_tam', diDen: d.diLai === 'chua_biet' ? null : d.diLai, diVe: d.diLai === 'chua_biet' ? null : d.diLai, cachDi: 'deo', aiDua: cap(lop) >= 2 && r() < 0.5 ? 'tu_di' : 'nguoi_lon', ...(d.mua === 'he_co_lop' ? { chiHe: true } : {}) });
  }
  return ra;
}

/** Hồ sơ đầy đủ: mọi điều bố mẹ có thể trả lời khi được hỏi. */
export function hoSoDu(d: Dong, seed: number): HoSoNhap {
  const r = rng(seed * 7919 + 5), c0 = d.lop as number, he = d.mua === 'he' || d.mua === 'he_co_lop';
  const dsLop = d.soCon === '1' ? [c0] : d.soCon === '2' ? [c0, c0 >= 4 ? c0 - 3 : c0 + 3] : d.soCon === '3' ? [c0, Math.max(0, c0 - 4), Math.min(12, c0 + 3)] : [c0, c0];
  const cacCon = dsLop.map((lop, i): ConNhap => {
    const p = i === 0, gt = lop === 0 ? 'hai_buoi' : d.gioTruong, [vao, ra] = lop === 0 ? [H(8), H(16, 30)] : GIO[gt], cc = cap(lop);
    const nguTb = [600, 570, 540, 480][cc], day = Math.min(vao - 60, H(6, 45)), muon = [540, 510, 450, 390][cc], ngan = [470, 460, 400, 330][cc];
    const thich = p ? THICH[d.thich].filter((m) => BT.has(m)) : [];
    return {
      id: `c${i + 1}`, tuoi: lop === 0 ? 5 : lop + 5, lop,
      sucKhoe: !p ? [] : d.sucKhoe === 'can_thi' ? [{ loai: 'can_thi', nguon: 'bo_me_noi' }] : d.sucKhoe === 'goi' || d.sucKhoe === 'co_chan' ? [{ loai: 'chan_thuong', vung: d.sucKhoe, nguon: 'bo_me_noi' }] : d.sucKhoe === 'han_che' ? [{ loai: 'han_che_van_dong', nguon: 'bo_me_noi' }] : d.sucKhoe === 'nang_cao' ? [{ loai: 'can_nang_cao', nguon: 'bo_me_noi' }] : [],
      dieuKienTranh: !p ? [] : d.sucKhoe === 'di_ung' ? ['di_ung_long_dong_vat'] : d.sucKhoe === 'dang_om' ? ['dang_om'] : d.sucKhoe === 'nang_cao' ? ['can_nang_cao'] : [],
      thich, khongThich: r() < 0.25 ? ['HD02-02', 'HD01-08'].filter((x) => !thich.some((t) => t.startsWith(x))) : [], ...(p && d.choiVoi !== 'chua_ro' ? { nguoiCungChoi: d.choiVoi } : {}),
      dangChay: p && thich.length && r() < 0.25 && BT.get(thich[0])?.khoi_lich !== 'hoc_them' ? [{ bienThe: thich[0], soBuoiDaLam: 2 }] : [],
      mucTieu: { dotDaHoc: [], utDaDat: [], ...(p && d.mucTieu === 'bo' ? { dot: 'bo' } : p && d.mucTieu === 'hai' ? { boMe: ['UT-B03', 'UT-B06'] } : p && String(d.mucTieu).startsWith('UT') ? { boMe: [d.mucTieu] } : {}) },
      ...(p && d.vanDe === 'me_man_hinh' ? { vanDe: { loai: 'me_man_hinh' } } : p && d.vanDe === 'hoc_qua_tai' ? { vanDe: { loai: 'hoc_qua_tai', khiNao: 'chua_ro' } } : p && d.vanDe === 'chan_hoc' ? { vanDe: { loai: 'hoc_qua_tai', khiNao: 'khong_thich' } } : p && d.vanDe !== 'khong' ? { vanDe: d.vanDe === 'tap_trung_met' ? { loai: 'mat_tap_trung', khiNao: 'met' } : { loai: d.vanDe, khiNao: (['viec_kho', 'khong_thich', 'co_man_hinh', 'chua_ro'] as const)[Math.floor(r() * 4)] } } : {}),
      kyNang: { boi: p ? d.boi : 'roi' }, monKho: r() < 0.4 ? ['Toán'] : [],
      truong: [0, 1, 2, 3, 4, 5, 6].map((i2) => (he ? null : i2 < (gt === 'sang_t7' ? 6 : 5) ? { vao, ra } : null)), diTruong: d.diLai === 'chua_biet' ? null : d.diLai, hocHaiBuoi: ra - vao > 360,
      lopNgoai: p ? lopThem(d, lop, r, `c${i + 1}`) : lopThem({ ...d, soLop: Math.min(1, d.soLop) }, lop, r, `c${i + 1}`),
      ...(d.gioNgu === 'chua_ro' ? {} : (() => { const n = d.gioNgu === 'chuan' ? nguTb : d.gioNgu === 'muon' ? muon : ngan; return { gioNgu: { ngayHoc: { ngu: 1440 + day - n, day }, ngayNghi: { ngu: 1440 + day + 45 - n, day: day + 45 } } }; })()),
      ...(d.baiTap === 'chua_ro' ? {} : { baiTap: d.baiTap === 'khong' || lop === 0 ? { ngayHoc: 0, cuoiTuan: 0 } : d.baiTap === 'vua' ? { ngayHoc: [0, 25, 60, 90][cc], cuoiTuan: [0, 30, 60, 90][cc] } : { ngayHoc: [0, 60, 120, 180][cc], cuoiTuan: [0, 60, 120, 180][cc] } }),
      ...(p && d.chuyenDe !== 'khong' ? { chuyenDe: [d.chuyenDe], chuyenDeTl: { tuoi: '18', nuoc: 'Chưa rõ', hinh_thuc: 'Chưa rõ', truong_nham: 'Chưa rõ' } } : {}),
    };
  });
  const bv = d.boMeVe as number, cv = d.chieuVoi as CheDoTrong;
  // Bố mẹ làm xa cả tuần (boMeVe = 1440): cả ngày con ở với người trông.
  const ngayHoc = bv >= 1440 ? [{ tu: 0, den: 1440, cheDo: cv }] : [{ tu: 0, den: H(7, 45), cheDo: 'bo_me' as const }, { tu: H(7, 45), den: bv, cheDo: cv }, { tu: bv, den: 1440, cheDo: 'bo_me' as const }];
  const bar = d.bar === 'ren_cao' ? { ngayHoc: { hocTap: 75, renLuyen: 12, giaiTri: 13 }, cuoiTuan: { hocTap: 20, renLuyen: 55, giaiTri: 25 } } : d.bar === 'thu_gian' ? { ngayHoc: { hocTap: 75, renLuyen: 3, giaiTri: 22 }, cuoiTuan: { hocTap: 15, renLuyen: 30, giaiTri: 55 }, he: { hocTap: 20, renLuyen: 25, giaiTri: 55 } } : d.bar === 'hoc_nhieu' ? { ngayHoc: { hocTap: 85, renLuyen: 5, giaiTri: 10 }, cuoiTuan: { hocTap: 40, renLuyen: 30, giaiTri: 30 }, he: { hocTap: 45, renLuyen: 25, giaiTri: 30 } } : undefined;
  const dau = { hk1: '2026-09-14', tet: '2027-01-11', hk2: '2027-02-22', thi: '2027-04-26', he: '2027-06-07', he_co_lop: '2027-06-07' }[d.mua as string]!;
  const n = d.soTuan as number, tuanDacBiet = he ? Array.from({ length: n }, (_, i) => ({ tuan: i, loai: 'he' as const })) : d.mua === 'tet' ? [3, 4].filter((x) => x < n).map((tuan) => ({ tuan, loai: 'nghi_tet' as const })) : d.mua === 'thi' ? [{ tuan: 0, loai: 'thi' as const }] : r() < 0.15 && n > 2 ? [{ tuan: 2, loai: 'di_xa' as const }] : [];
  return { ngayBatDau: dau, soTuan: n, cacCon, giaDinh: {
    tinh: ['Hà Nội', 'TP.HCM', 'Nghệ An', 'Cần Thơ'][seed % 4], khuAnToan: d.nha !== 'hep', coSanChoi: d.nha !== 'hep', choTrongNha: d.nha === 'hep' ? 4 : 12, oQue: d.nha === 'que', doDaCo: d.thich === 'lego' ? ['HD04-01'] : [], soNguoiDua: d.soCon === '3' ? 2 : 1, tuanDacBiet,
    ...(d.choiTapThe === 'chua_ro' ? {} : { choiTapThe: d.choiTapThe }), ...(d.tien === 'chua_ro' ? {} : { nganSachThang: d.tien }), ...(bar ? { familyBar: bar } : {}),
    trong: { ngayHoc, cuoiTuan: [{ tu: 0, den: 1440, cheDo: d.cuoiTuanVoi }] },
  } };
}

/** Bố mẹ kể lần đầu: bỏ bớt trường theo kiểu khai. */
export function loiKe(du: HoSoNhap, kieu: string, r: () => number): HoSoNhap {
  const h = structuredClone(du); if (kieu === 'du') return h;
  const bo = kieu === 'thieu_it' ? 0.25 : kieu === 'thieu_nhieu' ? 0.8 : 0.5;
  for (const c of h.cacCon) { const b = (k: keyof ConNhap) => { if (r() < bo) delete c[k]; }; for (const k of ['sucKhoe', 'thich', 'truong', 'lopNgoai', 'kyNang', 'diTruong', 'gioNgu', 'baiTap', 'vanDe', 'monKho', 'mucTieu'] as const) b(k); if (c.lop && r() < bo) delete c.tuoi; }
  for (const k of ['tinh', 'khuAnToan', 'coSanChoi', 'choiTapThe', 'nganSachThang', 'doDaCo'] as const) if (r() < bo) delete h.giaDinh[k];
  if (r() < bo) delete h.giaDinh.trong!.cuoiTuan; if (r() < bo) delete h.giaDinh.trong!.ngayHoc;
  return h;
}

/** Bố mẹ trả lời một câu: lấy từ hồ sơ đủ, hoặc "chưa rõ" với câu tùy chọn. */
function traLoi(h: HoSoNhap, du: HoSoNhap, q: CauHoi, chuaRo: boolean) {
  const g = h.giaDinh, gd = du.giaDinh, c = h.cacCon.find((x) => x.id === q.con), cd = du.cacCon.find((x) => x.id === q.con);
  if (chuaRo && (!q.batBuoc || q.truong === 'DV-A16')) { const o = c ?? g; (o.chuaRo ??= []).push(q.truong); return; }
  const chep = (k: keyof ConNhap, md?: unknown) => { (c as any)[k] = structuredClone((cd as any)[k] ?? md); if ((c as any)[k] === undefined) (c!.chuaRo ??= []).push(q.truong); };
  switch (q.truong) {
    case 'DV-A01': chep('tuoi'); chep('lop'); break;
    case 'DV-A02': c!.tuoi = c!.lop! + 5; break;
    case 'DV-A03': g.tinh = gd.tinh ?? 'Hà Nội'; break;
    case 'DV-A04': chep('sucKhoe', []); break;
    case 'DV-A05': chep('thich', []); break;
    case 'DV-A12': {
      // Bố mẹ có sẵn ý thì theo ý đó; không thì chọn một trong các mục tiêu app đề xuất, hoặc để Pal chọn (giả lập, cố định theo hồ sơ).
      const y = cd!.mucTieu; let n = 7; for (const x of JSON.stringify(cd)) n = (n * 31 + x.charCodeAt(0)) % 100003;
      const chon = y?.boMe?.length || y?.dot ? undefined : q.chon?.[n % ((q.chon?.length ?? 0) + 1)];
      c!.mucTieu = { dotDaHoc: [], utDaDat: [], ...y, ...(chon ? { boMe: [chon.ut] } : {}) };
      if (!c!.mucTieu.boMe?.length && !c!.mucTieu.dot) (c!.chuaRo ??= []).push('DV-A12');
      break;
    }
    case 'DV-A13': c!.kyNang = { ...cd!.kyNang, ...c!.kyNang }; if (/việc nào/.test(q.cau)) (c!.chuaRo ??= []).push('DV-A13'); break;
    case 'DV-A15': chep('monKho', []); break;
    case 'DV-A16': chep('vanDe'); break;
    case 'DV-A17': c!.chuyenDeTl = { ...cd!.chuyenDeTl }; break;
    case 'DV-B02': g.trong = { ...g.trong, [/Cuối tuần/.test(q.cau) ? 'cuoiTuan' : 'ngayHoc']: structuredClone(gd.trong![/Cuối tuần/.test(q.cau) ? 'cuoiTuan' : 'ngayHoc']) }; break;
    case 'DV-B03': g.khuAnToan = gd.khuAnToan; break;
    case 'DV-B05': chep('diTruong', null); c!.lopNgoai?.forEach((l, i) => { l.diDen ??= cd!.lopNgoai![i]?.diDen ?? null; l.diVe ??= cd!.lopNgoai![i]?.diVe ?? null; }); if (c!.diTruong === null) (c!.chuaRo ??= []).push('DV-B05'); break;
    case 'DV-B06': case 'DV-B07': case 'DV-B12': (g.chuaRo ??= []).push(q.truong); if (q.truong === 'DV-B07') { g.coSanChoi = gd.coSanChoi; g.doDaCo = gd.doDaCo; } break;
    case 'DV-C01': chep('truong'); chep('hocHaiBuoi'); break;
    case 'DV-C02': chep('lopNgoai', []); break;
    case 'DV-C05': if (/ngắn quá/.test(q.cau)) { const s = c!.gioNgu!, them = [130, 80, 60, 60][cap(c!.lop!)]; for (const x of [s.ngayHoc, s.ngayNghi]) x.ngu -= them; } else chep('gioNgu'); break;
    case 'DV-C06': chep('baiTap'); break;
  }
}

/** Chuỗi hỏi đáp tới khi đủ. Quá 12 lượt hoặc hỏi lặp là lỗi. */
export function hoiDap(ke: HoSoNhap, du: HoSoNhap, chuaRo: boolean): { yc?: YeuCau; luot: number; cau: CauHoi[]; loi: Loi[]; giaDinh: number } {
  const h = structuredClone(ke), cau: CauHoi[] = [], loi: Loi[] = [], thay = new Map<string, number>();
  for (let luot = 0; luot <= 12; luot++) {
    const x = kiemHoSo(h); if (x.ketQua !== 'thieu') return { yc: x.yeuCau, luot, cau, loi, giaDinh: x.giaDinh.length };
    if (x.cauHoiTiep.length > 3 || !x.cauHoiTiep.length) loi.push({ ma: 'H01', muc: 'cung', moTa: `một lượt hỏi ${x.cauHoiTiep.length} câu` });
    for (const q of x.cauHoiTiep) { const k = `${q.con}|${q.cau}`; thay.set(k, (thay.get(k) ?? 0) + 1); if (thay.get(k) === 2) loi.push({ ma: 'H02', muc: 'cung', moTa: `hỏi lại câu đã trả lời: ${q.cau}` }); cau.push(q); traLoi(h, du, q, chuaRo); }
  }
  loi.push({ ma: 'H03', muc: 'cung', moTa: 'hỏi quá 12 lượt vẫn chưa đủ' }); return { luot: 13, cau, loi, giaDinh: 0 };
}

const CHOI = (n: { khoi: { loai: string; tu: number; den: number }[] }) => n.khoi.filter((k) => k.loai === 'choi_tu_do').reduce((s, k) => s + k.den - k.tu, 0);
/** Kiểm thêm về độ hợp lý. `cung` khi trái một quy tắc đã chốt, `mem` là điều cần người xem lại. */
export function kiemThem(yc: YeuCau, kq: KetQua): Loi[] {
  const L: Loi[] = [], them = (ma: string, muc: Loi['muc'], moTa: string, o: Partial<Loi> = {}) => L.push({ ma, muc, moTa, ...o });
  const chu: string[] = []; const di = (o: unknown, k = ''): void => { if (typeof o === 'string') { if (!['ma', 'bienThe', 'ut', 'id', 'con', 'dot', 'giaiDoan', 'truCot', 'lopId'].includes(k)) chu.push(o); } else if (Array.isArray(o)) o.forEach((x) => di(x, k)); else if (o && typeof o === 'object') for (const [a, b] of Object.entries(o)) di(b, a); };
  di({ a: kq.trangThai, b: kq.muaSam, c: kq.goiYLop, d: kq.deXuatLich, e: kq.keHoach.map((x) => [x.moc, x.deXuat, x.hoatDong.map((y) => y.ten)]), f: kq.mucTieu.map((x) => x.cauPal), g: kq.phuongAn[0]?.tuan[0]?.con, h: kq.hoiMoiTuan });
  const xau = chu.find((s) => /undefined|NaN|\bnull\b|\[object/.test(s)); if (xau) them('K74', 'cung', `chữ hỏng: ${xau.slice(0, 90)}`);
  const lo = chu.find((s) => /\b(HD\d\d-\d\d|DV-[A-E]\d\d|QD-\d\d|K\d\d)\b/.test(s)); if (lo) them('K74', 'mem', `lộ mã nội bộ: ${lo.slice(0, 90)}`);
  const pa = kq.phuongAn[0]; if (!pa) return L;
  for (const c of yc.cacCon) {
    const can = c.sucKhoe.some((s) => s.loai === 'can_thi'), tuan = pa.tuan.filter((t) => t.loai === 'thuong' || t.loai === 'he'); if (!tuan.length) continue;
    const thayHd = new Set<string>();
    for (const t of tuan) { const lap = new Map<string, number>();
      for (const n of t.con[c.id]) { const o = { con: c.id, tuan: t.tuan, ngay: n.ngay, pa: pa.ten }, hoc = t.loai === 'he' ? null : c.truong[n.ngay];
        const toi = n.khoi.filter((k) => k.loai === 'an').at(-1); if (toi && toi.tu > H(20, 30)) them('K60', 'mem', `ăn tối lúc ${Math.floor(toi.tu / 60)}:${String(toi.tu % 60).padStart(2, '0')}`, o); if (toi && toi.tu < H(17)) them('K60', 'mem', `bữa cuối trong ngày lúc ${Math.floor(toi.tu / 60)}:${String(toi.tu % 60).padStart(2, '0')}`, o);
        const tat = n.khoi.findLast((k) => k.loai === 'ngu' && k.tu > 720)?.tu ?? 1440; if (tat > [H(21, 30), H(22, 15), H(23, 15), H(24)][cap(c.lop)]) them('K61', 'mem', `tắt đèn muộn, ${Math.floor(tat / 60)}:${String(tat % 60).padStart(2, '0')}`, o);
        for (const k of n.khoi) if (k.loai === 'hoat_dong' && k.bienThe) { thayHd.add(k.bienThe.split(':')[0]); lap.set(k.bienThe, (lap.get(k.bienThe) ?? 0) + 1); const b = BT.get(k.bienThe)!, loc = String(b.location ?? '').split(/,\s*/);
          if (loc.every((x) => /ngoai_troi/.test(x)) && (k.tu >= H(18, 45) || k.tu < H(6))) them('K62', 'mem', `ngoài trời lúc tối: ${k.ten} ${Math.floor(k.tu / 60)}h`, o);
          if (t.loai === 'he' && loc.every((x) => /ngoai_troi/.test(x)) && k.tu < H(15) && k.den > H(10, 30)) them('K62', 'mem', `ngoài trời giữa trưa hè: ${k.ten} ${Math.floor(k.tu / 60)}h`, o);
          if (can && b.dung_man_hinh === 'chinh' && k.vaiTro !== 'so_thich' && !c.dangChay.some((x) => x.bienThe === k.bienThe)) them('K64', 'cung', `con cận mà app tự xếp việc nhìn màn hình: ${k.ten}`, o); }
        const lopPhut = n.khoi.filter((k) => k.loai === 'lop_ngoai').reduce((s, k) => s + k.den - k.tu, 0), pal = n.khoi.filter((k) => k.loai === 'hoat_dong' || k.loai === 'buoi_dot');
        if (hoc && lopPhut >= 150 && pal.length) them('K67', 'mem', `đã học thêm ${lopPhut} phút mà còn thêm ${pal.map((k) => k.ten).join(', ')}`, o);
        if (hoc && CHOI(n) > 300) them('K71', 'mem', `ngày đi học trống ${CHOI(n)} phút`, o);
        const soKhoi = n.khoi.filter((k) => k.den - k.tu >= 10 && k.loai !== 'ngu').length; if (soKhoi > 26) them('K65', 'mem', `ngày có ${soKhoi} khối`, o); }
      for (const [m, n] of lap) if (n > 4) them('K73', 'mem', `${BT.get(m)?.tenDayDu ?? m} ${n} buổi một tuần`, { con: c.id, tuan: t.tuan }); }
    for (const t of c.thich) if (!thayHd.has(t.split(':')[0]) && !c.lopNgoai.some((l) => l.bienThe?.split(':')[0] === t.split(':')[0]) && !kq.deSau.some((x) => x.con === c.id && (x.bienThe?.split(':')[0] === t.split(':')[0])) && !kq.trangThai.some((x) => x.con === c.id && x.noiDung.includes(HD.get(t.split(':')[0])?.name ?? '§')) && !kq.muaSam.some((x) => x.con === c.id && x.bienThe.split(':')[0] === t.split(':')[0]) && !kq.goiYLop.some((x) => x.con === c.id && x.bienThe.split(':')[0] === t.split(':')[0])) them('K66', 'cung', `con thích ${HD.get(t.split(':')[0])?.name} mà lịch không có và không nói lý do`, { con: c.id });
    if (yc.soTuan >= 8 && c.lop > 0 && thayHd.size && thayHd.size <= 5) them('K63', 'mem', `${yc.soTuan} tuần chỉ có ${thayHd.size} hoạt động khác nhau`, { con: c.id });
  }
  return L;
}

export interface Ca { ten: string; nhom: string; dong?: Dong; ke: HoSoNhap; du: HoSoNhap; chuaRo: boolean; moTa?: string }
export function caToHop(n: number): { ca: Ca[]; phu: ReturnType<typeof toHop> } {
  const phu = toHop(n); return { phu, ca: phu.dong.map((dong, i) => { const du = hoSoDu(dong, i + 1); return { ten: `TH-${i + 1}`, nhom: 'to_hop', dong, du, ke: loiKe(du, dong.khai, rng(i * 31 + 7)), chuaRo: dong.khai === 'hay_chua_ro' }; }) };
}
/** Ca từ câu hỏi thật của bố mẹ: điều đã kể thì giữ, điều không nói thì giả định theo một gia đình thường gặp. Mỗi tình huống chạy ở hai hoàn cảnh nhà. File nguồn không nằm trong repo. */
export function caThat(file: string): Ca[] {
  const ds = JSON.parse(readFileSync(file, 'utf8')) as { id: string; tom_tat: string; de: Partial<Dong>; khong_ghi?: string }[], ra: Ca[] = [];
  // Hai nỗi lo thêm ở QD-86: đọc từ ghi chú "mẫu hỏi chưa có chỗ" của tình huống.
  const LO: Record<string, string> = { 'mê điện thoại, game': 'me_man_hinh', 'học quá tải': 'hoc_qua_tai', 'chán học, áp lực thi': 'hoc_qua_tai', 'không chịu học, chán học': 'chan_hoc' };
  ds.forEach((goc, i) => [0, 1].forEach((v) => {
    const lo = goc.khong_ghi && LO[goc.khong_ghi], x = lo && !goc.de.vanDe ? { ...goc, de: { ...goc.de, vanDe: lo } } : goc;
    const r = rng(i * 97 + v * 13 + 3), lay = (k: K) => YT[k][Math.floor(r() * YT[k].length)];
    const nen: Dong = { lop: 3, gioTruong: 'hai_buoi', soLop: v ? 2 : 0, lopKieu: 'chieu', diLai: v ? 'chua_biet' : 15, thich: lay('thich'), choiVoi: lay('choiVoi'), sucKhoe: 'khong', vanDe: 'khong', mucTieu: 'khong', boi: lay('boi'), gioNgu: v ? 'chua_ro' : 'chuan', baiTap: v ? 'chua_ro' : 'vua', soCon: '1', chieuVoi: v ? 'nguoi_trong' : 'bo_me', boMeVe: v ? H(18) : H(17), cuoiTuanVoi: 'bo_me', choiTapThe: v ? 'chua_ro' : 'duoc', tien: v ? 'chua_ro' : 500, nha: v ? 'hep' : 'san', bar: 'mac_dinh', mua: v ? 'hk1' : 'hk2', soTuan: v ? 4 : 8, khai: 'thieu_nhieu', chuyenDe: 'khong', ngayLe: 'khong' };
    const dong = { ...nen, ...x.de } as Dong, du = hoSoDu(dong, 1000 + i * 2 + v);
    const ke = loiKe(du, 'thieu_nhieu', r), k0 = ke.cacCon[0], d0 = du.cacCon[0];
    // Điều bố mẹ đã kể trong câu hỏi thì có ngay ở lượt đầu.
    const daKe: Partial<Record<K, (keyof ConNhap)[]>> = { vanDe: ['vanDe'], thich: ['thich'], soLop: ['lopNgoai'], gioNgu: ['gioNgu'], baiTap: ['baiTap'], sucKhoe: ['sucKhoe'] };
    for (const [y, truong] of Object.entries(daKe)) if (y in x.de) for (const t of truong) if (d0[t] !== undefined) (k0 as any)[t] = structuredClone(d0[t]);
    ra.push({ ten: `CH-${x.id}${v ? 'b' : 'a'}`, nhom: 'cau_hoi_that', dong, moTa: x.tom_tat, du, ke, chuaRo: v === 1 });
  }));
  return ra;
}
export interface Dong1Ca { ten: string; nhom: string; dong?: Dong; moTa?: string; luot: number; soCau: number; giaDinh: number; ms: number; loi: Loi[]; con: { id: string; lop: number; mucTieu: string[]; hd: string[]; hd1: string[]; kieu: string[]; vanDong: number; choi: number; coThich: boolean }[]; canh: string[] }
export function chay(ca: Ca[]): Dong1Ca[] {
  return ca.map((c) => {
    const q = hoiDap(c.ke, c.du, c.chuaRo); let loi = [...q.loi]; const ra: Dong1Ca = { ten: c.ten, nhom: c.nhom, dong: c.dong, moTa: c.moTa, luot: q.luot, soCau: q.cau.length, giaDinh: q.giaDinh, ms: 0, loi, con: [], canh: [] };
    if (!q.yc) return ra; const yc = q.yc; if (c.dong?.ngayLe === 'mua') yc.tuyChon = { ngayMua: [2, 5] }; if (c.dong?.ngayLe === 'rat_met') yc.cacCon[0].hoiTham = { 0: 'rat_met' };
    try {
      const goc = JSON.stringify(yc), t0 = performance.now(), k = xepLich(yc); ra.ms = performance.now() - t0;
      loi = [...loi, ...kiem(yc, k), ...kiemThem(yc, k)]; if (JSON.stringify(yc) !== goc) loi.push({ ma: 'K99', muc: 'cung', moTa: 'hàm sửa đầu vào' });
      ra.canh = [...new Set(k.trangThai.map((t) => t.ma))]; ra.loi = loi;
      for (const hs of yc.cacCon) { const ds = k.phuongAn[0]?.tuan.filter((t) => t.loai === 'thuong' || t.loai === 'he') ?? [], K = ds.flatMap((t) => t.con[hs.id].flatMap((n) => n.khoi)), hd = K.filter((x) => x.loai === 'hoat_dong' && x.bienThe), K1 = ds[0]?.con[hs.id].flatMap((n) => n.khoi) ?? [];
        ra.con.push({ id: hs.id, lop: hs.lop, mucTieu: k.mucTieu.find((m) => m.con === hs.id)?.chinh.map((m) => m.ut) ?? [], hd: [...new Set(hd.map((x) => x.bienThe!))], hd1: [...new Set(K1.filter((x) => x.loai === 'hoat_dong').map((x) => x.bienThe!))], kieu: [...new Set(hd.map((x) => x.bienThe!.slice(0, 4)))], vanDong: K1.filter((x) => (x.bienThe && BT.get(x.bienThe)?.loai_tai === 'the_chat' && x.loai === 'hoat_dong') || (x.loai === 'lop_ngoai' && x.loaiTai === 'the_chat')).length, choi: K1.filter((x) => x.loai === 'choi_tu_do').reduce((s, x) => s + x.den - x.tu, 0) / 7, coThich: hs.thich.some((t) => hd.some((x) => x.bienThe!.split(':')[0] === t.split(':')[0])) }); }
    } catch (e: any) { ra.loi.push({ ma: 'LOI', muc: 'cung', moTa: `hỏng khi chạy: ${e.message} @ ${String(e.stack).split('\n')[1]?.trim()}` }); }
    return ra;
  });
}
export const gom = (kq: Dong1Ca[]) => { const m = new Map<string, { ca: Set<string>; n: number; vd: string[] }>(); for (const c of kq) for (const l of c.loi) { const k = `${l.muc}|${l.ma}|${l.moTa.replace(/HD\d\d-\d\d(:\w+)?/g, 'HD').replace(/\d+([.,:]\d+)?/g, '#').slice(0, 80)}`, x = m.get(k) ?? { ca: new Set(), n: 0, vd: [] }; x.ca.add(c.ten); x.n++; if (x.vd.length < 4 && !x.vd.some((v) => v.startsWith(c.ten + ' '))) x.vd.push(`${c.ten} ${l.pa ?? ''} ${l.con ?? ''} tuần ${(l.tuan ?? -1) + 1} T${(l.ngay ?? 0) + 2}: ${l.moTa}`); m.set(k, x); } return [...m].map(([k, v]) => ({ k, ca: v.ca.size, n: v.n, vd: v.vd })).sort((a, b) => (a.k[0] === b.k[0] ? b.ca - a.ca : a.k < b.k ? -1 : 1)); };

if (process.argv[1]?.endsWith('dien-rong.ts')) {
  const n = Number(process.argv[2] ?? 0), ra = process.argv[3] ?? new URL('../.tam', import.meta.url).pathname; if (!n) { console.log('Chỉ chạy khi chủ sản phẩm yêu cầu (D-107). Ghi số ca, ví dụ: src/dien-rong.ts 500'); process.exit(0); }
  mkdirSync(ra, { recursive: true }); const { ca, phu } = caToHop(n); if (process.argv[4]) ca.push(...caThat(process.argv[4])); const kq = chay(ca), hong = kq.filter((c) => c.loi.some((l) => l.muc === 'cung')).length;
  console.log({ ca: kq.length, hong, phuCap: phu.cap, duCapTai: phu.duCapTai, phuBa: phu.ba, conSo: kq.reduce((s, c) => s + c.con.length, 0), msTb: kq.reduce((s, c) => s + c.ms, 0) / kq.length });
  const ds = gom(kq); for (const d of ds.slice(0, 70)) console.log(`${d.ca} ca, ${d.n} lần  ${d.k}\n     ${d.vd.slice(0, 2).join('\n     ')}`);
  writeFileSync(`${ra}/ket-qua-500.json`, JSON.stringify({ phu: { cap: phu.cap, ba: phu.ba, duCapTai: phu.duCapTai }, ds, kq }));
}
