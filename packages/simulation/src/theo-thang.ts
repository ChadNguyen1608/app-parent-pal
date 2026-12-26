/**
 * Lịch dự kiến từng tháng của ca Khang, từ lớp 1 đến 16 tuổi (báo cáo lộ trình dài, D-115).
 * Đợt lấy từ `loTrinh`; mỗi đợt chạy `xepLich` một lần với tuổi, lớp, bài tập, lớp học thêm giả định của năm đó.
 * Hai tháng đầu trùng bản kế hoạch 2 tháng. Các tháng sau chỉ là dự kiến, để xem trước, không phải lịch đã duyệt.
 * node … src/theo-thang.ts [thư mục ra] → tuan.csv, hoat-dong.csv, thang.csv, khang-lo-trinh.json (khuôn app) và số trung bình từng lớp.
 */
import { writeFileSync } from 'node:fs';
import { loTrinh, xepLich, type AppRoadmap } from '../../algo/src/index.ts';
import type { HoSoCon, Khoi, MucKyNang, NgayKetQua, NgayTuan, SuKienTuan, YeuCau } from '../../algo/src/types.ts';
import { kho } from '../../algo/src/du-lieu.ts';
import { barMacDinh, mucBar, phanBar, phutBar } from '../../algo/src/family-bar.ts';
import { laTapThe } from '../../algo/src/choi-tap-the.ts';
import { BOI_CUA, caDaiHan, daDangKyBoi } from './ba-ca.ts';
import { laHd, ngan, soPhut } from './bao-cao.ts';
import { gio, kiem } from './kiem.ts';

const NGAY = 864e5, SINH = '2020-05', DAU = '2027-02-22', CUOI = '2036-08-31';
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const H = (h: number, m = 0) => h * 60 + m;
/** Mùng 1 Tết dương lịch; tuần có mùng 1 và tuần liền sau không xếp. */
const TET = ['2028-01-26', '2029-02-13', '2030-02-02', '2031-01-23', '2032-02-11', '2033-01-31', '2034-02-19', '2035-02-08', '2036-01-28'];
const tuoi = (ngay: string) => Number(ngay.slice(0, 4)) - Number(SINH.slice(0, 4)) - (ngay.slice(5, 7) < SINH.slice(5) ? 1 : 0);
const lopCua = (ngay: string) => Number(ngay.slice(0, 4)) - 2026 + (ngay.slice(5) >= '09-01' ? 1 : 0);
const loaiTuan = (t: number, thi: boolean): SuKienTuan | undefined => {
  const d = iso(t);
  if (TET.some((m) => Date.parse(m) - t < 7 * NGAY && Date.parse(m) - t >= -7 * NGAY)) return 'nghi_tet';
  if (d.slice(5) >= '05-29' && d.slice(5) < '09-04') return 'he';
  return thi ? 'thi' : undefined;
};

const lt = loTrinh({ con: { id: 'khang', ngaySinh: SINH, lop: 1 }, tuNgay: DAU, dich: { loai: 'du_hoc', tuoi: 16 } });
interface Doan { tu: number; den: number; dot?: string; ten: string; thi: boolean }
/** Dãy đoạn liền nhau: mỗi đợt một đoạn, chỗ hở là đoạn không có đợt. */
function cacDoan(): Doan[] {
  const co: Doan[] = lt.nam.flatMap((n) => [...n.dot.map((d) => ({ tu: Date.parse(d.tu), den: Date.parse(d.den) + NGAY, dot: d.ma, ten: d.ten.split(' — ')[0], thi: false })), ...n.deTrong.map((d) => ({ tu: Date.parse(d.tu), den: Date.parse(d.den) + NGAY, ten: 'Để trống ôn thi', thi: true }))]).sort((a, b) => a.tu - b.tu);
  const ra: Doan[] = [];
  let t = Date.parse(DAU);
  for (const d of co) { if (d.tu > t) ra.push({ tu: t, den: d.tu, ten: '', thi: false }); ra.push(d); t = d.den; }
  if (t < Date.parse(CUOI)) ra.push({ tu: t, den: Date.parse(CUOI), ten: '', thi: false });
  return ra;
}

/** Hồ sơ giả định của năm học: bài tập 10 phút × lớp, tiếng Anh dày dần, kỹ năng đã học thì coi là có. */
function yeuCau(d: Doan, i: number): YeuCau {
  const goc = caDaiHan().yc, bd = iso(d.tu), lop = lopCua(bd), dau = i === 0, he = loaiTuan(d.tu, false) === 'he';
  const cap = lop <= 5 ? 'TH' : lop <= 9 ? 'THCS' : 'THPT', muc: MucKyNang = [6, 10].includes(lop) ? 'chua' : lop === 1 || [7, 8].includes(lop) ? 'chut_it' : 'roi';
  const kyNang = Object.fromEntries(kho().kyNang[cap].map((k) => [k.ma, k.ma === 'boi' ? 'roi' : muc])) as NonNullable<HoSoCon['kyNang']>;
  const ta = (ngay: NgayTuan, phut: number) => ({ ...goc.cacCon[0].lopNgoai[0], id: `ta${ngay}`, ngay, batDau: H(17, 15), ketThuc: H(17, 15) + phut });
  const c0 = goc.cacCon[0], tuanSo = Math.round((d.den - d.tu) / (7 * NGAY));
  const dacBiet = Array.from({ length: tuanSo }, (_, w) => ({ tuan: w, loai: loaiTuan(d.tu + w * 7 * NGAY, d.thi) })).filter((x): x is { tuan: number; loai: SuKienTuan } => !!x.loai);
  const c: HoSoCon = { ...c0, id: dau ? c0.id : `${c0.id}-${i}`, tuoi: tuoi(bd), lop, mucTieu: { dotDaHoc: [], utDaDat: [], dot: d.dot ?? 'bo' },
    ...(dau ? {} : { kyNang: lop === 1 ? { ...kyNang, boi: 'chut_it' as const } : kyNang, baiTap: { ngayHoc: Math.max(15, lop * 10), cuoiTuan: Math.max(20, lop * 10) } }),
    lopNgoai: lop <= 2 ? [ta(2, 60)] : lop <= 5 ? [ta(0, 60), ta(2, 60)] : [ta(0, 90), ta(2, 90)] };
  const nghi = dacBiet.filter((x) => x.loai === 'nghi_tet').length;
  const trong = goc.giaDinh.trong.map((n, k) => (k < 5 && he ? [{ tu: 0, den: H(7, 45), cheDo: 'bo_me' as const }, { tu: H(7, 45), den: H(17), cheDo: 'nguoi_trong' as const }, { tu: H(17), den: 1440, cheDo: 'bo_me' as const }] : n));
  const yc: YeuCau = { ...goc, ngayBatDau: bd, soTuan: tuanSo - (tuanSo >= 4 ? nghi : 0), cacCon: [c], giaDinh: { ...goc.giaDinh, choiTapThe: 'duoc', trong, tuanDacBiet: dacBiet } };
  // Lớp bơi tới giữa tháng 8/2027, khi dự kiến bơi được 25 m.
  const coBoi = bd < '2027-08-09' ? daDangKyBoi(yc, BOI_CUA.Khang) : yc;
  // Hè lớp 1: giả định bố mẹ nhận gợi ý lớp hè, võ thứ Hai, Tư, Sáu 8:30–9:30 (QD-76). Các hè sau chưa đăng ký.
  return bd >= '2027-04-01' && bd < '2027-09-01' ? { ...coBoi, cacCon: coBoi.cacCon.map((x) => ({ ...x, lopNgoai: [...x.lopNgoai, ...([0, 2, 4] as NgayTuan[]).map((ngay) => ({ ...goc.cacCon[0].lopNgoai[0], id: `he${ngay}`, ten: 'Võ (lớp hè)', loai: 'tap_luyen' as const, bienThe: 'HD01-07:mac_dinh', ngay, batDau: H(8, 30), ketThuc: H(9, 30), chiHe: true }))] })) } : coBoi;
}

const T = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const VAI = { muc_tieu_chinh: 0, ho_tro: 0, so_thich: 1, nen: 2, kham_pha: 3, viec_nhe: 3 } as const;
interface TuanCo { tu: number; doan: Doan; loai: string; ngay: NgayKetQua[] }

const loi: string[] = [], tuanCo: TuanCo[] = [], lopHe: string[] = [];
/** Đề xuất chờ bố mẹ duyệt (QD-75, QD-76): chỉ in ra, lịch trong báo cáo chưa áp. */
const deXuat: { tu: string; lop: number; truoc: number[]; phuongAn: { ten: string; buoc: string[]; sau: number[] }[] }[] = [];
cacDoan().forEach((d, i) => {
  const yc = yeuCau(d, i), kq = xepLich(yc);
  // XEM=<ngày đầu đoạn> in hai ngày cuối tuần; LOI=1 in từng lỗi.
  if (process.env.XEM === iso(d.tu)) for (const g of kq.phuongAn[0].tuan[0].con[yc.cacCon[0].id].slice(5)) console.log(g.khoi.map((k) => `${gio(k.tu)} ${k.loai} ${k.ten}`).join(' | '));
  if (!kq.phuongAn.length) throw new Error(`${iso(d.tu)}: ${kq.kiem.cauHoiTiep}`);
  for (const x of kq.deXuatLich) deXuat.push({ tu: iso(d.tu), lop: yc.cacCon[0].lop, truoc: x.choi, phuongAn: x.phuongAn.map((p) => ({ ten: p.ten, buoc: p.buoc, sau: p.choi })) });
  for (const x of kq.goiYLop) if (x.loai === 'he') lopHe.push(`${iso(d.tu)} lớp ${yc.cacCon[0].lop}: ${x.chon!.join('; ')} | ${x.lyDo}`);
  loi.push(...kiem(yc, kq).map((x) => `${iso(d.tu)} ${d.ten} ${x.muc} ${x.ma} ${x.moTa}`));
  // Tuần thi dùng phương án Nhẹ.
  const pa = kq.phuongAn[d.thi ? 1 : 0];
  pa.tuan.forEach((t) => { if (d.tu + t.tuan * 7 * NGAY < d.den) tuanCo.push({ tu: d.tu + t.tuan * 7 * NGAY, doan: d, loai: t.loai, ngay: t.con[yc.cacCon[0].id] }); });
});

const lopNgoai = (k: Khoi) => k.loai === 'lop_ngoai';
/** Kỹ năng mềm (bảng UT nhóm B, C) mà hoạt động trong tuần rèn chính, kèm số buổi. */
const MEM: Record<string, string> = { 'UT-B01': 'Tự học', 'UT-B02': 'Phản biện', 'UT-B03': 'Lập kế hoạch, kiên trì', 'UT-B04': 'Quản lý thời gian, tự chủ', 'UT-B05': 'Quản lý cảm xúc', 'UT-B06': 'Giao tiếp, lắng nghe', 'UT-B07': 'Giải quyết vấn đề, sáng tạo', 'UT-B08': 'Làm việc nhóm', 'UT-B09': 'Thích nghi', 'UT-B10': 'Ra quyết định', 'UT-C01': 'Đàm phán', 'UT-C02': 'Dẫn dắt' };
const dotCua = new Map(kho().dot.map((d) => [d.ma, d]));
function kyNangMem(ngay: NgayKetQua[], dot?: string): { chinh: string; kem: string } {
  const chinh = (dot ? dotCua.get(dot)?.ut ?? [] : []).filter((u) => MEM[u]), dem = new Map<string, number>();
  for (const k of ngay.flatMap((n) => n.khoi)) {
    if (!k.bienThe || (k.loai !== 'hoat_dong' && k.loai !== 'nep')) continue;
    const yt = kho().primary.get(k.bienThe.split(':')[0]) ?? new Set();
    for (const u of Object.keys(MEM)) if (!chinh.includes(u) && kho().ut.get(u)!.yeu_to.some((y) => yt.has(y))) dem.set(u, (dem.get(u) ?? 0) + 1);
  }
  const ds = [...dem].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3);
  return { chinh: chinh.map((u) => MEM[u]).join('; '), kem: ds.map(([u, so]) => `${MEM[u]} ${so} buổi`).join('; ') };
}
const tenK = (k: Khoi) => (k.loai === 'buoi_dot' ? 'Buổi của đợt' : ngan(k.ten));
const dau = (tu: number) => gio(tu).replace(/^0/, '');
const o = (x: unknown) => { const s = String(x); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (ds: Record<string, unknown>[]) => [Object.keys(ds[0]).join(','), ...ds.map((r) => Object.values(r).map(o).join(','))].join('\n');

const thang: string[] = [];
for (let y = 2027, m = 3; y < 2036 || m <= 8; m === 12 ? (y++, m = 1) : m++) thang.push(`${y}-${String(m).padStart(2, '0')}`);
const dongTuan: Record<string, unknown>[] = [], dongThang: Record<string, unknown>[] = [], hd: { thang: number; nhom: number; ten: string; ngay: string }[] = [];
const tb = new Map<string, { ren: number; hoc: number; choi: number; n: number }>();
const ngayVn = (t: number) => `${new Date(t).getUTCDate()}/${new Date(t).getUTCMonth() + 1}`;
thang.forEach((th, i) => {
  const a = Date.parse(`${th}-01`), b = Date.parse(`${iso(a + 32 * NGAY).slice(0, 7)}-01`);
  const trong = tuanCo.filter((w) => w.tu + 7 * NGAY > a && w.tu < b).map((w) => ({ w, so: (Math.min(b, w.tu + 7 * NGAY) - Math.max(a, w.tu)) / NGAY }));
  // Tuần mẫu = lịch chiếm nhiều ngày nhất trong tháng, không lấy tuần Tết.
  const nhom = new Map<string, { w: TuanCo; so: number }>();
  for (const { w, so } of trong) {
    if (w.loai === 'nghi_tet') continue;
    const khoa = w.doan.tu + JSON.stringify(w.ngay.map((n) => n.khoi.filter((k) => laHd(k)).map((k) => [k.tu, laTapThe(k) ? '' : k.ten])));
    const v = nhom.get(khoa) ?? { w, so: 0 };
    v.so += so; if (v.w.tu < a) v.w = w; nhom.set(khoa, v);
  }
  const { w } = [...nhom.values()].sort((x, y) => y.so - x.so || x.w.tu - y.w.tu)[0];
  const theo = new Map<string, { nhom: number; d: number[] }>();
  for (const n of w.ngay) {
    const p = soPhut(n), ds = n.khoi.filter((k) => laHd(k) || lopNgoai(k));
    const viec = [...new Set(n.khoi.flatMap((k) => (k.loai === 'bai_tap' && k.ten.startsWith('Giờ học: ') ? [k.ten.slice(9)] : [])))].join(', ');
    dongTuan.push({ thang: i, ngay: n.ngay, hoat_dong: ds.map((k) => `${dau(k.tu)} ${tenK(k)} ${k.den - k.tu}′`).join('; ') || 'Để trống', phut: p.hd, hoc: p.hoc, viec, choi: p.choi });
    const kh = `${lopCua(iso(w.tu))}|${n.ngay >= 5 ? 'cuối tuần' : w.loai === 'he' ? 'hè' : 'ngày học'}`, v = tb.get(kh) ?? { ren: 0, hoc: 0, choi: 0, n: 0 };
    v.ren += p.hd; v.hoc += p.hoc; v.choi += p.choi; v.n++; tb.set(kh, v);
    for (const k of ds) {
      if (k.loai === 'buoi_dot') continue;
      const v = theo.get(tenK(k)) ?? { nhom: 9, d: [] };
      v.nhom = Math.min(v.nhom, lopNgoai(k) || laTapThe(k) || k.bienThe?.startsWith('HD05-12') ? 2 : VAI[k.vaiTro ?? 'nen']);
      if (!v.d.includes(n.ngay)) v.d.push(n.ngay);
      theo.set(tenK(k), v);
    }
  }
  for (const [ten, v] of theo) hd.push({ thang: i, nhom: v.nhom, ten, ngay: v.d.map((d) => T[d]).join(', ') });
  const km = kyNangMem(w.ngay, w.doan.dot);
  const dot = [...new Set(trong.map(({ w }) => w.doan.ten).filter(Boolean))];
  dongThang.push({ thang: i, nhan: `${Number(th.slice(5))}/${th.slice(0, 4)}`, lop: lopCua(`${th}-15`), tuoi: tuoi(`${th}-15`), mau: `${ngayVn(w.tu)}–${ngayVn(w.tu + 6 * NGAY)}`, dot: w.doan.ten, ca_thang: dot.join('; '), he: w.loai === 'he' ? 1 : 0, tet: trong.some(({ w }) => w.loai === 'nghi_tet') ? 1 : 0, mem_chinh: km.chinh, mem_kem: km.kem });
});
// Gộp tháng liền nhau trong cùng năm học (tháng 9 đến tháng 8); lịch chỉ đổi thứ trong tuần thì vẫn một thanh.
const thanh: { tu: number; den: number; nhom: number; ten: string; ngay: string }[] = [];
for (const x of hd) {
  const cu = thanh.findLast((y) => y.ten === x.ten);
  if (cu && cu.den === x.thang - 1 && thang[x.thang].slice(5) !== '09') { cu.den = x.thang; cu.nhom = Math.min(cu.nhom, x.nhom); } else thanh.push({ tu: x.thang, den: x.thang, nhom: x.nhom, ten: x.ten, ngay: x.ngay });
}
const ra = process.argv[2];
/** Một tuần đủ mọi khối của năm lớp 3 để chủ sản phẩm xem kỹ: tuần học đầu tháng 10/2028. */
const PHAN = { ngu: 'Ngủ', sinh_hoat: 'Sinh hoạt', hoc_tap: 'Học tập', ren_luyen: 'Rèn luyện', giai_tri: 'Giải trí' } as const;
const tuanL3 = tuanCo.find((w) => iso(w.tu) === '2028-10-02')!.ngay.flatMap((n) => n.khoi.map((k) => ({ ngay: n.ngay, tu: k.tu, den: k.den, phan: PHAN[phanBar(k)], ten: k.loai === 'buoi_dot' ? k.ten.replace(/ \(.*\)$/, '') : laTapThe(k) ? k.ten : k.loai === 'an' && k.diaDiem === 'truong' ? 'Ăn trưa ở trường' : ngan(k.ten) })));
if (ra) { writeFileSync(`${ra}/tuan-lop-3.csv`, csv(tuanL3)); writeFileSync(`${ra}/tuan.csv`, csv(dongTuan)); writeFileSync(`${ra}/hoat-dong.csv`, csv(thanh)); writeFileSync(`${ra}/thang.csv`, csv(dongThang)); }
const tach = (s: unknown) => String(s ?? '').split('; ').filter(Boolean);
const loTrinhApp: AppRoadmap = {
  schema: 1, child: 'khang', from: thang[0], to: thang.at(-1)!, ...(lt.ngayDi ? { leaveDate: lt.ngayDi } : {}),
  years: lt.nam.map((n) => ({ year: n.namHoc, grade: n.lop, age: n.tuoi, terms: n.dot.map((d) => ({ name: d.ten.split(' — ')[0], from: d.tu, to: d.den, priority: d.uuTien })), gaps: n.deTrong.map((d) => ({ from: d.tu, to: d.den, reason: d.lyDo })), milestones: n.moc.map((m) => ({ kind: m.loai, from: m.tu, to: m.den, text: m.noiDung, ...(m.canhBao ? { warning: m.canhBao } : {}) })) })),
  months: dongThang.map((m, i) => ({ month: thang[i], grade: Number(m.lop), age: Number(m.tuoi), summer: m.he === 1, tet: m.tet === 1, term: String(m.dot), mainSkills: tach(m.mem_chinh), otherSkills: tach(m.mem_kem),
    week: dongTuan.filter((x) => x.thang === i).map((x) => ({ weekday: Number(x.ngay), items: x.hoat_dong === 'Để trống' ? [] : tach(x.hoat_dong).map((v) => { const [, h, m, name, minutes] = /^(\d+):(\d\d) (.+) (\d+)′$/.exec(v)!; return { start: H(Number(h), Number(m)), name, minutes: Number(minutes) }; }), training: Number(x.phut), studyAtHome: Number(x.hoc), play: Number(x.choi) })) })),
  activities: thanh.map((x) => ({ lane: (['goal', 'like', 'routine', 'new'] as const)[x.nhom], name: x.ten, from: thang[x.tu], to: thang[x.den], weekdays: x.ngay })),
};
if (ra) writeFileSync(`${ra}/khang-lo-trinh.json`, `${JSON.stringify(loTrinhApp)}\n`);
if (process.env.LOI) console.log([...new Set(loi)].join('\n'));
console.log('lỗi', loi.length, Object.entries(loi.reduce((r: Record<string, number>, x) => { const k = x.split(" ").find((y) => /^K\d/.test(y))! + (x.includes(" cung ") ? " cứng" : " mềm"); r[k] = (r[k] ?? 0) + 1; return r; }, {})));
for (const [k, v] of tb) console.log(k, { ren: Math.round(v.ren / v.n), hoc: Math.round(v.hoc / v.n), choi: Math.round(v.choi / v.n) });
// Family Bar đo từ lịch 2 tháng đầu và hè đầu tiên, so với mức nên có theo tỷ lệ (QD-71).
const he1 = tuanCo.filter((w) => w.loai === 'he' && iso(w.tu) < '2027-09-01');
for (const [ten, ds, loai] of [['ngày học', tuanCo.slice(0, 8).flatMap((w) => w.ngay.slice(0, 5)), 'ngayHoc'], ['cuối tuần', tuanCo.slice(0, 8).flatMap((w) => w.ngay.slice(5)), 'cuoiTuan'], ['hè', he1.flatMap((w) => w.ngay.slice(0, 5)), 'he']] as const) {
  const tb2 = (f: (n: NgayKetQua) => Record<string, number>) => { const v: Record<string, number> = {}; for (const n of ds) for (const [k, x] of Object.entries(f(n))) v[k] = (v[k] ?? 0) + x / ds.length; return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.round(x)])); };
  console.log(ten, tb2((n) => phutBar(n.khoi)), 'nên có', tb2((n) => ({ ...mucBar(n.khoi, barMacDinh(1)![loai], loai === 'ngayHoc') })));
}
console.log(dongTuan.length, thanh.length, dongThang.length);
console.log('LỚP HÈ\n' + lopHe.join('\n'));
for (const x of deXuat) console.log('ĐỀ XUẤT', x.tu, `lớp ${x.lop}`, x.truoc.join('/'), x.phuongAn.map((p) => `\n   ${p.ten}: ${p.sau.join('/')} · ${p.buoc.join(' · ')}`).join(''));
