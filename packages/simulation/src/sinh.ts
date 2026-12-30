/** Sinh gia đình giả lập: mảng phủ mọi cặp yếu tố, ca bắt buộc của spec 13.3, và ca ngẫu nhiên có hạt giống. Không có dữ liệu trẻ thật. */
import type { YeuCau, HoSoCon, LopNgoai, GiaDinh, NgayTuan, CheDoTrong } from '../../algo/src/types.ts';

export function rng(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const YEU_TO = {
  lop: [0, 1, 2, 4, 5, 6, 8, 9, 10, 12],
  hocHaiBuoi: [true, false],
  trongChieu: ['bo_me', 'nguoi_trong', 'tu_o_nha'],
  soLop: [0, 2, 4, 6],
  diLai: ['biet', 'thieu', 'sat_gio'],
  soThich: ['khong', 'co', 've', 'bong', 'lego', 'doc'],
  sucKhoe: ['khong', 'goi', 'han_che', 'di_ung', 'con_noi'],
  mucTieu: ['khong', 'UT-B03', 'UT-B06', 'UT-B04', 'UT-B05', 'bo'],
  soTuan: [1, 4, 12],
  soCon: [1, 2, 3],
  mucChi: [0, 1, 3],
  nha: ['hep', 'san', 'que'],
  bar: ['chuan', 'phat_trien', 'thu_gian', 'ngu_thap'],
  tuan: ['thuong', 'tet', 'thi', 'he'],
  taiKhoan: ['subscribe', 'subscribe', 'subscribe', 'khong'],
} as const;
export type Dong = { [K in keyof typeof YEU_TO]: (typeof YEU_TO)[K][number] };

/** Mảng phủ mọi cặp giá trị (tham lam). */
export function phuCap(seed = 7): Dong[] {
  const r = rng(seed); const F = Object.entries(YEU_TO).map(([k, v]) => [k, [...new Set(v as readonly any[])]] as [string, any[]]);
  const con = new Set<string>(); const key = (i: number, a: any, j: number, b: any) => `${i}:${a}|${j}:${b}`;
  for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) for (const a of F[i][1]) for (const b of F[j][1]) con.add(key(i, a, j, b));
  const out: Dong[] = [];
  while (con.size) {
    let tot: any[] = []; let diem = -1;
    for (let n = 0; n < 60; n++) {
      const row: any[] = Array(F.length).fill(undefined); const th = F.map((_, i) => i).sort(() => r() - 0.5);
      if (n < 30) { const [x, y] = [...con][Math.floor(r() * con.size)].split('|').map((s) => { const p = s.indexOf(':'); return [Number(s.slice(0, p)), s.slice(p + 1)] as [number, string]; }); for (const [i, v] of [x, y]) row[i] = F[i][1].find((u) => String(u) === v); }
      for (const i of th) if (row[i] === undefined) { let bv = F[i][1][0]; let bs = -1; for (const v of [...F[i][1]].sort(() => r() - 0.5)) { let s = 0; for (let j = 0; j < F.length; j++) if (j !== i && row[j] !== undefined) s += con.has(i < j ? key(i, v, j, row[j]) : key(j, row[j], i, v)) ? 1 : 0; if (s > bs) { bs = s; bv = v; } } row[i] = bv; }
      let s = 0; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) if (con.has(key(i, row[i], j, row[j]))) s++;
      if (s > diem) { diem = s; tot = row; }
    }
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) con.delete(key(i, tot[i], j, tot[j]));
    out.push(Object.fromEntries(F.map(([k], i) => [k, tot[i]])) as any);
  }
  return out;
}

const H = (h: number, m = 0) => h * 60 + m;
const THICH: Record<string, string[]> = { khong: [], co: ['HD02-03:vua'], ve: ['HD03-03:tu_do'], bong: ['HD01-04:choi', 'HD01-04:mac_dinh'], lego: ['HD04-01:tu_do'], doc: ['HD02-01:mac_dinh'] };
import { BT } from './du-lieu.ts';
const LOP: [string, LopNgoai['loai'], string | undefined, number][] = [['Tiếng Anh', 'hoc_them', undefined, 90], ['Toán', 'hoc_them', undefined, 90], ['Bơi', 'tap_luyen', 'HD01-06:hoc', 60], ['Vẽ', 'nang_khieu', 'HD03-03:lop', 90], ['Võ', 'tap_luyen', 'HD01-07:mac_dinh', 60], ['Tiếng Anh', 'hoc_them', undefined, 90]];

export function dungCon(d: Dong, id: string, lop: number, r: () => number): HoSoCon {
  const cap = lop === 0 ? 'MN' : lop <= 5 ? 'TH' : lop <= 9 ? 'THCS' : 'THPT'; const he = d.tuan === 'he';
  const vao = cap === 'MN' ? H(8) : H(7, 30); const hai = cap === 'MN' ? true : (d.hocHaiBuoi as boolean); const ra = hai ? (cap === 'THPT' ? H(17) : H(16, 30)) : H(11, 30);
  const lopNgoai: LopNgoai[] = []; const dem = new Map<string, number>();
  const thu: NgayTuan[] = r() < 0.5 ? [1, 3, 0, 2, 5, 4] : [0, 2, 5, 1, 3, 4];
  for (let i = 0; i < (cap === 'MN' ? Math.min(2, d.soLop as number) : (d.soLop as number)); i++) {
    const [ten, loai, bt, phut] = LOP[i % 2 === 0 ? 0 : 1 + Math.floor(r() * 4)]; const ng = thu[i]; if (dem.get(ten) === 2) continue; dem.set(ten, (dem.get(ten) ?? 0) + 1);
    const cuoi = ng === 5 || he; const satGio = d.diLai === 'sat_gio' && !cuoi && hai;
    const bd = cuoi ? H(9) : !hai ? H(15) : satGio ? ra + 15 : i % 3 === 2 ? H(18, 45) : ra + 45;
    const di = 10 + 5 * Math.floor(r() * 4);
    lopNgoai.push({ id: `${id}-l${i}`, ten, loai, bienThe: bt && BT.has(bt) ? bt : undefined, ngay: ng, batDau: bd, ketThuc: bd + phut, diaDiem: 'trung_tam', diDen: d.diLai === 'thieu' && i === 0 ? null : di, diVe: d.diLai === 'thieu' && i === 1 ? null : di, cachDi: 'deo', aiDua: lop >= 8 && r() < 0.5 ? 'tu_di' : 'nguoi_lon' });
  }
  const mt = d.mucTieu as string; const sk = d.sucKhoe as string;
  return {
    id, tuoi: lop === 0 ? 5 : lop + 5, lop,
    sucKhoe: sk === 'goi' ? [{ loai: 'chan_thuong', vung: 'goi', nguon: 'bo_me_noi' }] : sk === 'han_che' ? [{ loai: 'han_che_van_dong', nguon: 'bo_me_noi' }] : sk === 'con_noi' ? [{ loai: 'chan_thuong', vung: 'co_chan', nguon: 'con_noi' }] : [],
    dieuKienTranh: sk === 'di_ung' ? ['di_ung_long_dong_vat'] : [],
    thich: THICH[d.soThich as string].filter((x) => BT.has(x)).slice(0, 1), khongThich: r() < 0.3 ? ['HD02-02', 'HD01-01'] : [], dangChay: [],
    mucTieu: { boMe: mt.startsWith('UT') ? [mt] : undefined, dot: mt === 'bo' ? 'bo' : undefined, dotDaHoc: [], utDaDat: [], soTuanMongMuon: d.soTuan === 4 && mt === 'UT-B03' ? 4 : undefined },
    truong: [0, 1, 2, 3, 4, 5, 6].map((i) => (i < 5 && !he ? { vao, ra } : null)), diTruong: d.diLai === 'thieu' && r() < 0.3 ? null : 15, hocHaiBuoi: hai,
    kyNang: { boi: (['roi', 'roi', 'chua', 'chua_ro', 'chut_it'] as const)[Math.floor(r() * 5)] },
    lopNgoai, baiTap: { ngayHoc: he || cap === 'MN' ? 0 : cap === 'TH' ? (hai ? 20 : 40) : cap === 'THCS' ? 70 : 100, cuoiTuan: cap === 'MN' || he ? 0 : cap === 'TH' ? 30 : 60 },
    thucDay: { ngayHoc: vao - 75, ngayNghi: H(7) },
  };
}

export function dungNha(d: Dong, conLop: number): GiaDinh {
  const cd = d.trongChieu as CheDoTrong; const he = d.tuan === 'he';
  const trong = [0, 1, 2, 3, 4, 5, 6].map((i) => (i < 5 ? [{ tu: 0, den: H(7, 45), cheDo: 'bo_me' as const }, { tu: H(7, 45), den: H(18), cheDo: cd }, { tu: H(18), den: 1440, cheDo: 'bo_me' as const }] : [{ tu: 0, den: 1440, cheDo: 'bo_me' as const }]));
  const cung = conLop <= 5 ? 540 : conLop <= 7 ? 540 : 480;
  const bar = d.bar === 'chuan' ? undefined : d.bar === 'phat_trien' ? { ngayHoc: { hocTap: 75, renLuyen: 12, giaiTri: 13 }, cuoiTuan: { hocTap: 20, renLuyen: 55, giaiTri: 25 } } : d.bar === 'thu_gian' ? { ngayHoc: { hocTap: 75, renLuyen: 3, giaiTri: 22 }, cuoiTuan: { hocTap: 15, renLuyen: 30, giaiTri: 55 }, he: { hocTap: 20, renLuyen: 25, giaiTri: 55 } } : { ngu: { ngayHoc: cung - 60, ngayNghi: cung } };
  return { trong, khuAnToan: d.nha !== 'hep', mucChi: d.mucChi as any, coSanChoi: d.nha !== 'hep', choTrongNha: d.nha === 'hep' ? 4 : 12, oQue: d.nha === 'que', familyBar: bar, soNguoiDua: d.soCon === 3 ? 2 : 1,
    tuanDacBiet: d.tuan === 'tet' ? (d.soTuan === 12 ? [{ tuan: 3, loai: 'nghi_tet' }, { tuan: 4, loai: 'nghi_tet' }] : d.soTuan === 4 ? [{ tuan: 3, loai: 'nghi_tet' }] : [{ tuan: 0, loai: 'nghi_tet' }]) : d.tuan === 'thi' ? [{ tuan: 0, loai: 'thi' }] : d.tuan === 'he' ? Array.from({ length: d.soTuan as number }, (_, i) => ({ tuan: i, loai: 'he' as const })) : [] };
}

export function dungYeuCau(d: Dong, seed: number): YeuCau {
  const r = rng(seed * 7919 + 13); const l0 = d.lop as number; const con: HoSoCon[] = [];
  for (let i = 0; i < (d.soCon as number); i++) { const lop = i === 0 ? l0 : Math.max(0, Math.min(12, l0 + (i === 1 ? -3 : 3))); con.push(dungCon({ ...d, soLop: (i === 0 ? d.soLop : Math.min(2, d.soLop as number)) as any, sucKhoe: i === 0 ? d.sucKhoe : 'khong', soThich: i === 0 ? d.soThich : 'khong', mucTieu: i === 0 ? d.mucTieu : 'khong' } as Dong, `c${i + 1}`, lop, r)); }
  const ngay = d.tuan === 'he' ? '2027-06-07' : d.tuan === 'tet' ? (d.soTuan === 1 ? '2027-02-01' : '2027-01-11') : ['2026-09-07', '2026-11-02', '2027-01-11', '2027-03-15'][Math.floor(r() * 4)];
  return { hopDong: 'v2', loai: 'lich_tuan', taiKhoan: d.taiKhoan as any, ngayBatDau: ngay, soTuan: d.soTuan as number, cacCon: con, giaDinh: dungNha(d, l0), tuyChon: { ngayMua: r() < 0.3 ? [2 as NgayTuan] : undefined } };
}

export function ngauNhien(n: number, seed = 2026): { ten: string; dong: Dong; yc: YeuCau }[] {
  const r = rng(seed); return Array.from({ length: n }, (_, i) => { const d = Object.fromEntries(Object.entries(YEU_TO).map(([k, v]) => [k, (v as readonly any[])[Math.floor(r() * v.length)]])) as any as Dong; return { ten: `NN-${i + 1}`, dong: d, yc: dungYeuCau(d, 1000 + i) }; });
}

// ---------------------------------------------------------------- 5 kiểu đầu vào (hành vi mô phỏng, không gắn nhãn người)
const G: Dong = { lop: 2, hocHaiBuoi: true, trongChieu: 'nguoi_trong', soLop: 0, diLai: 'biet', soThich: 'khong', sucKhoe: 'khong', mucTieu: 'khong', soTuan: 4, soCon: 1, mucChi: 1, nha: 'san', bar: 'chuan', tuan: 'thuong', taiKhoan: 'subscribe' };
export interface CaMau { ten: string; yc: YeuCau; kyVong?: (kq: any) => string[] }
const lop = (o: Partial<LopNgoai> & { ngay: NgayTuan; batDau: number; ketThuc: number }): LopNgoai => ({ id: `x${o.ngay}${o.batDau}`, ten: 'Tiếng Anh', loai: 'hoc_them', diaDiem: 'trung_tam', diDen: 15, diVe: 15, aiDua: 'nguoi_lon', ...o });
const sua = (d: Partial<Dong>, f: (y: YeuCau) => void = () => {}, seed = 5): YeuCau => { const y = dungYeuCau({ ...G, ...d } as Dong, seed); y.tuyChon = {}; f(y); return y; };
const khoi = (kq: any, con = 'c1', tuan = 0) => kq.phuongAn[0]?.tuan[tuan]?.con[con]?.flatMap((g: any) => g.khoi.map((k: any) => ({ ...k, ngay: g.ngay }))) ?? [];

/** Các ca bắt buộc 13.3 mà lịch tuần trả lời được. */
export function caBatBuoc(): CaMau[] {
  return [
    { ten: 'An lớp 2, bố mẹ không nêu mục tiêu', yc: sua({ lop: 2, soTuan: 4 }), kyVong: (k) => (k.mucTieu[0]?.chinh.length ? [] : ['không có mục tiêu chính']) },
    { ten: 'Bé thích vẽ', yc: sua({ lop: 3 as any, soThich: 've', soTuan: 4 }), kyVong: (k) => { const s = new Set(khoi(k).filter((x: any) => x.loai === 'hoat_dong').map((x: any) => x.bienThe.split(':')[0])); return s.size >= 2 ? [] : [`cả tuần chỉ có ${[...s]}`]; } },
    { ten: 'Lớp 12 tuần ôn thi, ngủ 6,5 giờ', yc: sua({ lop: 12, tuan: 'thi', soTuan: 1, soLop: 2 }, (y) => { y.giaDinh.familyBar = { ngu: { ngayHoc: 390, ngayNghi: 450 } }; }), kyVong: (k) => (k.chonSan === 'nhe' ? [] : ['tuần thi không chọn sẵn phương án Nhẹ']) },
    { ten: 'Chiều có người trông', yc: sua({ lop: 3 as any, hocHaiBuoi: false, trongChieu: 'nguoi_trong', soThich: 'co' }) },
    { ten: 'Chiều con ở nhà một mình', yc: sua({ lop: 5, hocHaiBuoi: false, trongChieu: 'tu_o_nha' }), kyVong: (k) => (k.trangThai.some((t: any) => /trưa/i.test(t.noiDung)) ? [] : ['không nhắc bố mẹ chuẩn bị bữa trưa (H8)']) },
    { ten: 'Trẻ 11 tuổi muốn tập gym', yc: sua({ lop: 6 }, (y) => { y.cacCon[0].thich = ['HD01-14:gym']; y.giaDinh.mucChi = 3; }), kyVong: (k) => (khoi(k).some((x: any) => x.bienThe === 'HD01-14:gym') ? ['xếp phòng gym cho trẻ 11 tuổi'] : []) },
    { ten: 'Trẻ 9 tuổi muốn tập sức mạnh', yc: sua({ lop: 4 }, (y) => { y.cacCon[0].thich = ['HD01-14:co_the']; }), kyVong: (k) => (khoi(k).some((x: any) => x.bienThe === 'HD01-14:gym') ? ['xếp phòng gym'] : []) },
    { ten: 'Lớp 10, hai tối học thêm muộn, ngủ đúng 8 giờ', yc: sua({ lop: 10 }, (y) => { y.giaDinh.familyBar = { ngu: { ngayHoc: 480, ngayNghi: 540 } }; y.cacCon[0].lopNgoai = [lop({ ngay: 1, batDau: H(19), ketThuc: H(21) }), lop({ ngay: 3, batDau: H(19), ketThuc: H(21) })]; }) },
    { ten: 'Tan học đi thẳng học thêm, tối còn bài tập', yc: sua({ lop: 7 as any }, (y) => { y.cacCon[0].lopNgoai = [lop({ ngay: 1, batDau: H(17, 15), ketThuc: H(18, 45), cachDi: 'dap_xe' })]; }) },
    { ten: 'Tan học 16:00, tiếng Anh 16:30, chưa biết đi lại', yc: sua({ lop: 3 as any }, (y) => { for (const t of y.cacCon[0].truong) if (t) t.ra = H(16); y.cacCon[0].lopNgoai = [lop({ ngay: 2, batDau: H(16, 30), ketThuc: H(18), diDen: null })]; }), kyVong: (k) => (k.trangThai.some((t: { ma: string }) => t.ma === 'di_lai_tam_tinh') && k.phuongAn[0].tuan[0].con[k.mucTieu[0].con][2].khoi.some((x: { loai: string; tu: number; den: number }) => x.loai === 'di_chuyen' && x.tu === H(16, 15) && x.den === H(16, 30)) ? [] : ['không tạm tính 15 phút 16:15–16:30 hoặc không nhắc']) },
    { ten: 'Tuần có 3 buổi học thêm', yc: sua({ lop: 5 }, (y) => { y.cacCon[0].lopNgoai = [0, 2, 4].map((n) => lop({ ngay: n as NgayTuan, batDau: H(17, 15), ketThuc: H(18, 45) })); }) },
    { ten: 'Cùng thích cờ, lớp 2', yc: sua({ lop: 2, soThich: 'co' }) }, { ten: 'Cùng thích cờ, lớp 5', yc: sua({ lop: 5, soThich: 'co' }) },
    { ten: 'Hai con, một người đưa, trùng 17:00', yc: sua({ lop: 5, soCon: 2 }, (y) => { y.cacCon[0].lopNgoai = [lop({ ngay: 1, batDau: H(17), ketThuc: H(18, 30) })]; y.cacCon[1].lopNgoai = [lop({ ngay: 1, batDau: H(17), ketThuc: H(18), ten: 'Vẽ', loai: 'nang_khieu', diaDiem: 'noi_khac' })]; }), kyVong: (k) => { const t = k.trangThai.find((x: any) => /dua|đưa|đón/i.test(x.ma + x.noiDung)); return !t ? ['không báo trùng giờ đưa đón'] : (t.phuongAn?.length ?? 0) < 2 ? ['không có hai phương án'] : []; } },
    { ten: 'Mưa ngày có lớp bơi', yc: sua({ lop: 4 }, (y) => { y.cacCon[0].lopNgoai = [lop({ ngay: 2, batDau: H(17), ketThuc: H(18), ten: 'Bơi', loai: 'tap_luyen', bienThe: 'HD01-06:hoc' })]; y.tuyChon = { ngayMua: [2] }; }) },
    { ten: 'Hè ở nhà cả ngày, bố mẹ đi làm', yc: sua({ lop: 5, tuan: 'he', trongChieu: 'nguoi_trong' }) }, { ten: 'Hè ở quê với ông bà', yc: sua({ lop: 3 as any, tuan: 'he', nha: 'que', trongChieu: 'nguoi_trong' }) },
    { ten: 'Bé muốn ngồi cạnh bố khi chơi cờ', yc: sua({ lop: 3 as any, soThich: 'co' }, (y) => { y.cacCon[0].nguoiCungChoi = 'bo_me'; }) },
    { ten: 'Đang học cờ giai đoạn 1', yc: sua({ lop: 3 as any, soThich: 'co' }, (y) => { y.cacCon[0].dangChay = [{ bienThe: 'HD02-03:vua', giaiDoan: 'HD02-03:vua#1', soBuoiDaLam: 2 }]; }), kyVong: (k) => (khoi(k).some((x: any) => x.bienThe === 'HD02-03:vua') ? [] : ['bỏ hoạt động đang giữa giai đoạn (mức 3)']) },
    { ten: 'Kiên trì, bố mẹ muốn 4 tuần, đợt 8 tuần', yc: sua({ lop: 4, mucTieu: 'UT-B03', soTuan: 4 }), kyVong: (k) => (k.keHoach[0]?.haiGoi ? [] : ['không đưa hai gói']) },
    { ten: 'Định hướng giao tiếp 12 tuần, có Tết', yc: sua({ lop: 6, mucTieu: 'UT-B06', soTuan: 12, tuan: 'tet', soLop: 0 }, (y) => { y.cacCon[0].lopNgoai = [lop({ ngay: 1, batDau: H(17, 15), ketThuc: H(18, 45), ten: 'Toán' }), lop({ ngay: 3, batDau: H(17, 15), ketThuc: H(18, 45), ten: 'Toán' })]; }) },
    { ten: 'Tuần 3 bận chỉ còn ít chỗ', yc: sua({ lop: 7 as any, mucTieu: 'UT-B03', soTuan: 4 }, (y) => { y.giaDinh.tuanDacBiet = [{ tuan: 2, loai: 'di_xa' }]; }) },
    { ten: 'Rất mệt thứ Hai', yc: sua({ lop: 4 }, (y) => { y.cacCon[0].hoiTham = { 0: 'rat_met' }; }), kyVong: (k) => (k.chonSan === 'nhe' ? [] : ['không chọn sẵn phương án Nhẹ']) },
    { ten: 'Ba con lịch chồng chéo', yc: sua({ lop: 5, soCon: 3, soLop: 4, soTuan: 4 }) }, { ten: 'Lớp 9 ôn thi, 6 lớp ngoài', yc: sua({ lop: 9, soLop: 6, soTuan: 4 }) },
  ];
}
/** Năm kiểu khai báo của phụ huynh (13.1): đầu vào khác nhau, cùng một đứa trẻ. */
export function namKieu(): CaMau[] {
  return [
    { ten: 'Khai rất ít', yc: sua({ lop: 4, mucTieu: 'khong', soThich: 'khong' }) },
    { ten: 'Muốn kín lịch để phát triển', yc: sua({ lop: 4, mucTieu: 'UT-B06', soLop: 4, bar: 'phat_trien', mucChi: 3, soTuan: 12 }) },
    { ten: 'Muốn con nghỉ và chơi nhiều', yc: sua({ lop: 4, bar: 'thu_gian', soThich: 'lego', mucTieu: 'bo' }) },
    { ten: 'Bận, con ở nhà một mình', yc: sua({ lop: 4, hocHaiBuoi: false, trongChieu: 'tu_o_nha', nha: 'hep', mucChi: 0 }) },
    { ten: 'Hai mục tiêu cùng lúc', yc: sua({ lop: 4, soTuan: 12 }, (y) => { y.cacCon[0].mucTieu.boMe = ['UT-B03', 'UT-B06']; }) },
  ];
}
