/**
 * Bộ xếp lịch dùng điểm Component Thân-03, Thân-04 (QD-88, D-125). Quy tắc: algo.cham-diem-theo-dai.md mục 5.
 * Con chưa có điểm nào thì mọi hàm trả giá trị trung tính và lịch giữ nguyên như khi không có bài test.
 */
import { kho, type BienThe } from './du-lieu.ts';
import type { HoSoCon } from './types.ts';

/** Từ 4,0 là đạt tốt; đã đạt tốt thì xuống dưới 3,7 mới tập lại. Dưới 3,0 là chưa đạt mức của tuổi. */
const DAT_TOT = 4, TAP_LAI = 3.7, CHUA_DAT = 3;
/** Số Component được bù trong một tuần. */
export const SO_BU = 2;

const datTot = (c: HoSoCon, cmp: string, x: number) => x >= (c.dangDuyTri?.includes(cmp) ? TAP_LAI : DAT_TOT);

/** Số phần chưa đạt và đã đạt tốt mà hoạt động rèn chính. */
function dem(c: HoSoCon, b: BienThe): { chua: number; dat: number } {
  const ds = [...(kho().compChinh.get(b.ma_hd) ?? [])].flatMap((m) => (c.diemThan?.[m] === undefined ? [] : [[m, c.diemThan[m]] as const]));
  return { chua: ds.filter(([, x]) => x < CHUA_DAT).length, dat: ds.filter(([m, x]) => datTot(c, m, x)).length };
}

/** Nhỏ là đứng trước: dưới 0 rèn chính điều con chưa đạt (càng ít rèn lại phần đã đạt càng đứng trước) · 0 không chạm phần đã đạt · 1 trở lên = số phần đã đạt mà hoạt động rèn lại. */
export function bacNangLuc(c: HoSoCon, b: BienThe): number {
  if (!c.diemThan) return 0;
  const d = dem(c, b);
  return d.chua ? -1 + d.dat / 10 : d.dat;
}

/** Việc app tự thêm mà rèn lại phần con đã đạt tốt, không rèn phần nào chưa đạt, thì thôi. Việc con thích, đang theo, rèn mục tiêu không đi qua hàm này. */
export const daDatTot = (c: HoSoCon, b: BienThe) => bacNangLuc(c, b) > 0;

/** Component cần có buổi trong tuần, theo thứ tự: chưa đạt (thấp nhất luôn đứng đầu, còn lại xoay theo chặng 4 tuần), rồi tới mức giữa. `it` = số buổi phải cố đạt, `nen` = số buổi nên có khi còn chỗ. */
export function canBu(c: HoSoCon, chang: number): { cmp: string; it: number; nen: number }[] {
  const xoay = <T>(d: T[]) => { const t = d.length ? chang % d.length : 0; return [...d.slice(t), ...d.slice(0, t)]; };
  const ds = Object.entries(c.diemThan ?? {}).filter(([m, x]) => !datTot(c, m, x)).sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  const [dau, ...con] = ds.filter(([, x]) => x < CHUA_DAT);
  return [...(dau ? [dau, ...xoay(con)] : []), ...xoay(ds.filter(([, x]) => x >= CHUA_DAT))].map(([cmp, x]) => ({ cmp, it: x < 2 ? 2 : 1, nen: x < CHUA_DAT ? 2 : 1 }));
}
