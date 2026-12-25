/** Chạy: node --experimental-strip-types src/chay.ts <số ca ngẫu nhiên> [hạt giống=2026] ; ghi kết quả vào .tam/ */
import { writeFileSync } from 'node:fs';
import { xepLich } from '../../algo/src/index.ts';
import type { KetQua, YeuCau } from '../../algo/src/types.ts';
import { caBatBuoc, dungYeuCau, namKieu, ngauNhien, phuCap } from './sinh.ts';
import { kiem, type Loi } from './kiem.ts';
if (!process.argv[2]) { console.log('Chạy số lượng lớn chỉ khi chủ sản phẩm yêu cầu (D-107). Bản thử thường: src/chay-ba-ca.ts. Muốn chạy thì ghi số ca, ví dụ: src/chay.ts 1000'); process.exit(0); }
const N = Number(process.argv[2]); const HAT = Number(process.argv[3] ?? 2026);
const cap = phuCap(); const ca: { nhom: string; ten: string; yc: YeuCau; dong?: any; kyVong?: (k: any) => string[] }[] = [
  ...caBatBuoc().map((c) => ({ nhom: 'bat_buoc', ...c })), ...namKieu().map((c) => ({ nhom: 'nam_kieu', ...c })),
  ...cap.map((d, i) => ({ nhom: 'phu_cap', ten: `PC-${i + 1}`, dong: d, yc: dungYeuCau(d, i) })), ...ngauNhien(N, HAT).map((c) => ({ nhom: 'ngau_nhien', ...c }))];
const kq: any[] = []; const dem = new Map<string, { ca: Set<string>; n: number; vd: string[] }>(); const tg: number[] = [];
for (const c of ca) {
  const goc = JSON.stringify(c.yc); let loi: Loi[] = []; let k: KetQua | null = null; const t0 = performance.now();
  try { k = xepLich(c.yc); tg.push(performance.now() - t0); loi = kiem(c.yc, k); if (JSON.stringify(c.yc) !== goc) loi.push({ ma: 'K99', muc: 'cung', moTa: 'hàm sửa đầu vào' });
    if (c.nhom !== 'ngau_nhien' && JSON.stringify(xepLich(c.yc)) !== JSON.stringify(k)) loi.push({ ma: 'K99', muc: 'cung', moTa: 'chạy hai lần ra khác nhau' });
    for (const m of c.kyVong?.(k) ?? []) loi.push({ ma: 'KV', muc: 'cung', moTa: m }); }
  catch (e: any) { loi = [{ ma: 'LOI', muc: 'cung', moTa: `hỏng khi chạy: ${e.message} @ ${String(e.stack).split('\n')[1]?.trim()}` }]; }
  for (const l of loi) { const key = `${l.muc}|${l.ma}|${l.moTa.replace(/HD\d\d-\d\d(:\w+)?/g, 'HD').replace(/\d+([.,:]\d+)?/g, '#').slice(0, 90)}`; const x = dem.get(key) ?? { ca: new Set(), n: 0, vd: [] }; x.ca.add(c.ten); x.n++; if (x.vd.length < 3) x.vd.push(`${c.ten} ${l.pa ?? ''} ${l.con ?? ''} tuần ${l.tuan ?? '-'} T${(l.ngay ?? 0) + 2}: ${l.moTa}`); dem.set(key, x); }
  kq.push({ nhom: c.nhom, ten: c.ten, dong: c.dong, cung: loi.filter((l) => l.muc === 'cung').length, mem: loi.filter((l) => l.muc === 'mem').length, loi: loi.slice(0, 60) });
}
const tom: any = {}; for (const n of ['bat_buoc', 'nam_kieu', 'phu_cap', 'ngau_nhien']) { const x = kq.filter((k) => k.nhom === n); tom[n] = { ca: x.length, dat: x.filter((k) => k.cung === 0).length, datHet: x.filter((k) => k.cung + k.mem === 0).length }; }
tg.sort((a, b) => a - b); tom.thoiGianMs = { trungVi: +tg[tg.length >> 1]?.toFixed(1), p95: +tg[Math.floor(tg.length * 0.95)]?.toFixed(1), max: +tg[tg.length - 1]?.toFixed(1) };
const ds = [...dem.entries()].map(([k, v]) => ({ k, ca: v.ca.size, n: v.n, vd: v.vd })).sort((a, b) => (a.k[0] === b.k[0] ? b.ca - a.ca : a.k < b.k ? -1 : 1));
writeFileSync(new URL('../.tam/ket-qua.json', import.meta.url), JSON.stringify({ tom, ds, kq }, null, 1));
console.log(JSON.stringify(tom, null, 1)); for (const d of ds.slice(0, 60)) console.log(`${d.ca} ca, ${d.n} lần  ${d.k}\n     ${d.vd[0]}`);
