import type { BienThe } from './du-lieu.ts';
/** Tên ngắn cho bố mẹ đọc; kho chưa có cột tên hiển thị nên tạm đặt ở đây. */
const TEN: Record<string, string> = {
  'HD01-16:mot_minh': 'Tự nhảy theo nhạc', 'HD03-03:tu_do': 'Vẽ tự do', 'HD02-11:doc_cung': 'Đọc truyện về cảm xúc cùng bố mẹ', 'HD01-05:choi': 'Cầu lông', 'HD01-11:choi': 'Bóng bàn',
  'HD04-01:tu_do': 'Lắp ráp tự do (Lego, gỗ)', 'HD02-03:vua': 'Cờ vua', 'HD01-19:nhom': 'Đá cầu vòng tròn', 'HD03-06:origami': 'Gấp giấy origami', 'HD02-10:sudoku': 'Sudoku, câu đố số',
  'HD05-12:tuan': 'Họp gia đình cuối tuần', 'HD02-04:doi_khang': 'Board game chiến thuật', 'HD06-05:chau': 'Chăm cây trong chậu', 'HD06-10:nha': 'Việc tử tế trong nhà', 'HD05-16:khong_bep': 'Tự chuẩn bị bữa phụ không dùng bếp',
};
/** Biến thể mặc định có tên riêng thì ghép tên gốc rút gọn để không hiểu nhầm phạm vi. */
export function tenHienThi(b: BienThe): string {
  if (TEN[b.ma]) return TEN[b.ma];
  if (!b.mac_dinh || b.ten === b.tenHd) return b.ten;
  return `${b.tenHd.split(' (')[0]}: ${b.ten[0].toLowerCase()}${b.ten.slice(1)}`;
}
