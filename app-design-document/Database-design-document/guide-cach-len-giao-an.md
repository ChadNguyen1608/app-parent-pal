# Cách lên giáo án cho một hoạt động

Chủ sản phẩm duyệt 02/01/2027 (D-133). Giáo án đầu tiên: cờ vua, `ai-data-gen/knowledge.giao_an.v1.json`.

## Bước 1. Tìm khóa học

- Ưu tiên khóa đang dạy hoặc mới cập nhật, có chia cấp rõ, có nội dung từng buổi và số phút một buổi.
- Chọn **một khóa chính** và **ít nhất một khóa đối chiếu**. Ghi tên, link và lấy gì từ mỗi khóa.
- Mở trang gốc để kiểm. Không dùng kết quả tìm kiếm hay báo cáo của agent khi chưa mở nguồn.

## Bước 2. Lên nội dung

- Theo thứ tự chủ đề của khóa chính. Mỗi buổi ghi ngắn: mục tiêu, bài mới, luyện tập, câu hỏi xem lại, xong khi nào.
- Mỗi chặng có ít nhất một bài kiểm tra.
- Chỉ lấy thứ tự chủ đề và thời lượng, không chép bài của khóa. Phần AI soạn thêm phải ghi rõ trong `ai_soan`.
- Có bài tập đúng sai (thế cờ, phép tính) thì kiểm bằng máy trước khi đưa vào.

## Bước 3. Chỉnh thời gian trong kho

- Tổng giờ của khóa thật, đổi sang số phút một buổi, số buổi một tuần và số tuần mỗi chặng, theo tuổi.
- Các nguồn lệch nhau thì ghi khoảng, không chọn đại một số.
- Sửa giai đoạn trong Excel biến thể – giai đoạn cho khớp, rồi chạy `excel-to-json.py --write`.
- Con qua bài kiểm tra sớm thì sang chặng sau luôn.

## Cấu trúc một giáo án

| Trường | Nội dung |
|---|---|
| `tong_quan` | Là gì, lịch sử, vì sao nên chơi, dụng cụ offline và online, chơi với ai |
| `khung_buoi` | Các phần của một buổi và số phút theo tuổi |
| `thoi_gian` | Theo tuổi: phút một buổi, phút ít nhất, tuần mỗi chặng, buổi học và buổi chơi mỗi tuần. Thuật toán đọc trường này (QD-93) |
| `chang` | Các chặng, khớp 1–1 với giai đoạn trong kho |
| `buoi` | Nội dung từng buổi. Hiển thị mỗi buổi một tab, sau tab Tổng quan |
| `khoa_hoc`, `nguon_khac` | Nguồn, kèm lấy gì từ nguồn đó |

Kiểm: `python3 ai-data-gen/kiem-giao-an.py` (chạy trong CI).
