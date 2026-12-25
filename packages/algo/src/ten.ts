import type { BienThe } from './du-lieu.ts';
/** Tên cho bố mẹ đọc. Biến thể mặc định có tên riêng thì ghép tên gốc rút gọn để không hiểu nhầm phạm vi, ví dụ "Cầu lông: đánh chơi ngoài sân". */
export function tenHienThi(b: BienThe): string {
  if (!b.mac_dinh || b.ten === b.tenHd) return b.ten;
  return `${b.tenHd.split(' (')[0]}: ${b.ten[0].toLowerCase()}${b.ten.slice(1)}`;
}
