/**
 * BẢN THỬ, chờ chủ sản phẩm duyệt (sửa D-90): dùng điểm bài test của Thân-03, Thân-04 khi chọn hoạt động.
 * Không có `diemThan` thì mọi hàm trả giá trị trung tính và lịch giữ nguyên như trước.
 */
import { kho, type BienThe } from './du-lieu.ts';
import type { HoSoCon } from './types.ts';

/** Từ 4 là đã đạt tốt, từ 2 trở xuống là chưa đạt mức của tuổi. */
export const DAT_TOT = 4, CHUA_DAT = 2;
/** Số buổi mỗi tuần muốn có cho một Component chưa đạt, và số Component được bù trong một tuần. */
export const BUOI_BU = 2, SO_BU = 2;

/** Số phần chưa đạt và đã đạt tốt mà hoạt động rèn chính. */
function dem(c: HoSoCon, b: BienThe): { chua: number; dat: number } {
  const ds = [...(kho().compChinh.get(b.ma_hd) ?? [])].map((x) => c.diemThan?.[x]).filter((x) => x !== undefined);
  return { chua: ds.filter((x) => x <= CHUA_DAT).length, dat: ds.filter((x) => x >= DAT_TOT).length };
}

/** Nhỏ là đứng trước: dưới 0 rèn chính điều con chưa đạt (càng ít rèn lại phần đã đạt càng đứng trước) · 0 không chạm phần đã đạt · 1 trở lên = số phần đã đạt mà hoạt động rèn lại. */
export function bacNangLuc(c: HoSoCon, b: BienThe): number {
  if (!c.diemThan) return 0;
  const d = dem(c, b);
  return d.chua ? -1 + d.dat / 10 : d.dat;
}

/** Việc app tự thêm mà rèn lại phần con đã đạt tốt, không rèn phần nào chưa đạt, thì thôi. Việc con thích, đang theo, rèn mục tiêu không đi qua hàm này. */
export const daDatTot = (c: HoSoCon, b: BienThe) => bacNangLuc(c, b) > 0;

/** Component chưa đạt: thấp nhất luôn đứng đầu, phần còn lại xoay theo chặng 4 tuần. */
export function canBu(c: HoSoCon, chang: number): string[] {
  const [dau, ...con] = Object.entries(c.diemThan ?? {}).filter(([, x]) => x <= CHUA_DAT).sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])).map(([m]) => m);
  const tu = con.length ? chang % con.length : 0;
  return dau ? [dau, ...con.slice(tu), ...con.slice(0, tu)] : [];
}
