/**
 * Xuất lịch mẫu theo khuôn app (algo.khuon-lich-app.md) cho prototype và cho test: node … src/mau-app.ts [thư mục ra].
 * Dữ liệu giả lập, không có trẻ thật. File mẫu chỉ giữ 2 tuần đầu và 1 tuần của bản nhẹ cho gọn; các phần khác đủ 8 tuần. Lộ trình dài của Khang do `theo-thang.ts` xuất.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { choApp, xepLich, type AppPlan } from '../../algo/src/index.ts';
import { baCa, BOI_CUA, caDaiHan, daDangKyBoi } from './ba-ca.ts';

export const MAU = fileURLToPath(new URL('../mau-app', import.meta.url));
export const mauApp = (): Record<string, AppPlan> => Object.fromEntries([...baCa(), caDaiHan()].map((c) => {
  const yc = BOI_CUA[c.ten] ? daDangKyBoi(c.yc, BOI_CUA[c.ten]) : c.yc;
  const x = choApp(yc, xepLich(yc));
  return [c.ten.toLowerCase(), { ...x, children: x.children.map((k) => ({ ...k, weeks: k.weeks.slice(0, 2), lightWeeks: k.lightWeeks.slice(0, 1) })) }];
}));

if (process.argv[1]?.endsWith('mau-app.ts')) {
  const ra = process.argv[2] ?? MAU;
  mkdirSync(ra, { recursive: true });
  for (const [ten, x] of Object.entries(mauApp())) { const s = `${JSON.stringify(x)}\n`; writeFileSync(`${ra}/${ten}.json`, s); console.log(ten, `${Math.round(s.length / 1024)} KB`, x.children[0].weeks.length, 'tuần'); }
}
