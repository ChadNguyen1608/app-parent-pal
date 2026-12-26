/** Tên rút gọn cho lưới lịch và báo cáo; kho chưa có cột tên hiển thị (AI đặt, chờ chủ sản phẩm duyệt). */
const NGAN: [RegExp, string][] = [
  [/^Cả nhà: .*/, 'Cả nhà chơi cùng nhau'], [/^Cùng người thân: .*/, 'Chơi cùng người thân'],
  [/^Buổi "(.+)" .*/, 'Buổi của đợt: $1'], [/^Múa, nhảy.*/, 'Múa, nhảy'], [/^Đọc truyện về cảm xúc.*/, 'Đọc truyện cảm xúc'], [/^Quan sát thiên văn.*/, 'Quan sát trời, cây, con vật'],
  [/^Dự án tìm hiểu.*/, 'Dự án tự chọn'], [/^Leo, đu.*/, 'Leo, đu ở sân chơi'], [/^Lập trình không (máy|dùng).*/, 'Lập trình không máy'], [/^Viết phản tư.*/, 'Viết nhật ký'], [/^Chạy bộ.*/, 'Chạy bộ'],
  [/^Nhiếp ảnh.*/, 'Chụp ảnh'], [/^May vá.*/, 'May vá'], [/^Chợ đồ chơi.*/, 'Chợ đồ chơi'], [/^Ném đáo.*/, 'Ném đáo'], [/^Nặn đất.*/, 'Nặn đất'], [/^Thám tử.*/, 'Thám tử tin tức'], [/^Bếp núc.*/, 'Nấu ăn'],
  [/^Đóng vai với thú.*/, 'Đóng vai thú bông'], [/^Thử một việc mới.*/, 'Thử một việc mới'], [/^Đạp xe.*/, 'Đạp xe'], [/^Họp gia đình.*/, 'Họp gia đình'], [/^Trò chơi dừng.*/, 'Trò chơi đổi luật'],
  [/^Lắp ráp.*/, 'Lắp Lego'], [/^Gấp giấy.*/, 'Gấp giấy'], [/^Mộc mini.*/, 'Mộc nhỏ'], [/^Lên kế hoạch chuyến.*/, 'Kế hoạch đi chơi'], [/^Nhảy dây.*/, 'Nhảy dây'], [/^Sudoku.*/, 'Sudoku'],
  [/^Bài tập sức mạnh.*/, 'Bài sức mạnh tay không'], [/^Đóng kịch.*/, 'Đóng kịch'], [/^Viết thư.*/, 'Viết thư'], [/^Sáng tác truyện.*/, 'Vẽ truyện'], [/^Đọc và vẽ bản đồ.*/, 'Vẽ bản đồ'],
  [/^Trò chơi vận động dân gian.*/, 'Trò dân gian'], [/^Thiết kế đồ họa.*/, 'Dựng video'], [/^Gõ nhịp.*/, 'Gõ nhịp, hát'], [/^Nghe ông bà.*/, 'Nghe ông bà kể'], [/^Câu lạc bộ tranh biện.*/, 'Tranh biện'],
  [/^Đọc sách.*/, 'Đọc sách cùng bố mẹ'], [/^Tiếng Anh qua.*/, 'Tiếng Anh qua truyện, bài hát'], [/^Dự án kinh doanh.*/, 'Bán hàng nhỏ'], [/^Giải mật thư.*/, 'Truy tìm kho báu'], [/^Giờ thư giãn.*/, 'Thư giãn, thở chậm'], [/^Đi kiểu con thú.*/, 'Đi kiểu con thú'], [/^Yoga.*/, 'Yoga, giãn cơ'], [/^Vẽ tự do.*/, 'Vẽ tự do'],
  [/^Trò chơi ý tưởng.*/, 'Trò ý tưởng'], [/^Đi bộ giác quan.*/, 'Đi bộ giác quan'], [/^Street workout.*/, 'Xà, chống đẩy ở công viên'], [/^Luyện tính nhẩm.*/, 'Tính nhẩm'], [/^Nói tiếng Anh cùng con.*/, 'Nói tiếng Anh qua đóng vai'],
  [/^Trò chơi toán.*/, 'Trò chơi toán'], [/^Diễn tập an toàn mạng.*/, 'Tập an toàn mạng'], [/^Nhảy đường phố.*/, 'Nhảy đường phố'], [/^Học tập & sáng tạo cùng AI.*/, 'Học cùng AI, có kiểm chứng'], [/^Thí nghiệm khoa học.*/, 'Thí nghiệm khoa học'],
  [/^Giờ chơi đặc biệt.*/, 'Giờ chơi con dẫn'], [/^Chuỗi vận động thăng bằng.*/, 'Thăng bằng, khéo léo'], [/^Đoán và đo thời gian.*/, 'Đoán và đo thời gian'], [/^Tập tự bảo vệ.*/, 'Tập tự bảo vệ'], [/^Thực hành giữ cam kết.*/, 'Giữ cam kết tuần'],
  [/^Tự tập với tường.*/, 'Tự tập bóng với tường'], [/^Ngày đổi kế hoạch.*/, 'Ngày đổi kế hoạch'], [/^Treo xà.*/, 'Treo xà'], [/^Giữ tấm ván.*/, 'Tấm ván, lưng bụng'], [/^Tự tâng cầu.*/, 'Tâng cầu, đánh tường'], [/^Đọc nhãn đồ uống.*/, 'Đọc nhãn đồ uống'],
  [/^Tự tập theo video.*/, 'Tập theo video'], [/^Hai bên, mỗi bên.*/, 'Hai bên, hai ý'], [/^Viết tay & rèn chữ.*/, 'Viết tay, rèn chữ'], [/^Patin.*/, 'Patin, ván trượt'],
  [/^Lập trình trực quan.*/, 'Dự án Scratch'], [/^Đá cầu.*/, 'Đá cầu'], [/^Thuyết trình.*/, 'Podcast gia đình'], [/^Tự nhảy.*/, 'Tự nhảy theo nhạc'], [/^Con làm chủ.*/, 'Làm chủ việc nhà'],
];
export const ngan = (ten: string) => { for (const [r, t] of NGAN) if (r.test(ten)) return ten.replace(r, t); return ten; };
