/** Độ ổn định: đổi nhẹ một chỗ trong đầu vào, xem bao nhiêu hoạt động Pal đề xuất còn nguyên trong tuần đầu. */
import { xepLich } from '../../algo/src/index.ts';
import type { KetQua, YeuCau } from '../../algo/src/types.ts';
import { ngauNhien } from './sinh.ts';
const lay = (k: KetQua, coGio: boolean) => new Set(Object.entries(k.phuongAn[0]?.tuan[0]?.con ?? {}).flatMap(([c, ds]) => ds.flatMap((g, d) => g.khoi.filter((x) => x.loai === 'hoat_dong' || x.loai === 'buoi_dot').map((x) => `${c}|${x.bienThe ?? x.dot?.ma}${coGio ? `|${d}` : ''}`))));
const giong = (a: Set<string>, b: Set<string>) => (a.size + b.size === 0 ? 1 : (2 * [...a].filter((x) => b.has(x)).length) / (a.size + b.size));
const doi: [string, (y: YeuCau) => boolean][] = [
  ['tan trường muộn 5 phút', (y) => { const t = y.cacCon[0].truong; let co = false; for (const g of t) if (g) { g.ra += 5; co = true; } return co; }],
  ['bài tập thêm 10 phút', (y) => { if (!y.cacCon[0].baiTap.ngayHoc) return false; y.cacCon[0].baiTap.ngayHoc += 10; return true; }],
  ['đi ngủ sớm 15 phút', (y) => { const n = y.giaDinh.familyBar?.ngu; if (!n) return false; n.ngayHoc += 15; return true; }],
];
for (const [ten, f] of doi) {
  const a: number[] = [], b: number[] = [];
  for (const c of ngauNhien(300)) { if (c.yc.taiKhoan === 'khong') continue; const y = structuredClone(c.yc); if (!f(y)) continue; const g = xepLich(c.yc), h = xepLich(y); a.push(giong(lay(g, false), lay(h, false))); b.push(giong(lay(g, true), lay(h, true))); }
  const tb = (x: number[]) => (x.reduce((p, q) => p + q, 0) / (x.length || 1) * 100).toFixed(0);
  console.log(`${ten}: ${a.length} ca, giữ ${tb(a)}% hoạt động, ${tb(b)}% cả ngày`);
}
