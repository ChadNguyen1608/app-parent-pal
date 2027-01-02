# Cách lên giáo án cho một hoạt động

Chủ sản phẩm duyệt 02/01/2027 (D-133). Giáo án đầu tiên: cờ vua, `activities/ACT.HD02-03.co-vua/ACT.HD02-03.co-vua.md`.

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

## Bước 4. Lưu file (D-134)

```
activities/
  ACT.muc-luc.md                 máy sinh: tra theo yếu tố, theo mã
  ACT.HD02-03.co-vua/
    ACT.HD02-03.co-vua.md        người đọc và sửa
    ACT.HD02-03.co-vua.json      máy sinh, app và bộ xếp lịch đọc
    anh/                         chỉ khi có ảnh thật
assessment/
  ASM.muc-luc.md                 máy sinh
  ASM.T51.co-vua-theo-bac.md     bài test, người đọc và sửa
```

1. Chép thư mục cờ vua làm khuôn, đổi mã và tên. Tên không dấu, chữ thường, nối gạch ngang. Dùng mã hoạt động, không dùng mã yếu tố: một hoạt động rèn nhiều yếu tố và liên kết có thể đổi.
2. Giữ nguyên tên đề mục và chữ in đậm trong file `.md`, vì máy đọc theo các tên đó.
3. Khối "Thông tin trong kho" do máy điền (tuổi, mục tiêu, bài test). Muốn đổi thì sửa ở bảng gốc.
4. Chạy `python3 ai-data-gen/activity-to-json.py --write`. Sai khuôn thì script báo tên file, số buổi, chỗ thiếu.

Nhiều môn chung một mã (cờ vua, cờ tướng, cờ vây cùng là `HD02-03`) thì mỗi môn một thư mục, khác nhau ở phần tên.

Script mới đọc được bài test loại danh sách việc và quan sát. Tách loại khác thì bổ sung phần đọc trước.

## Cấu trúc file `.json`

| Trường | Nội dung |
|---|---|
| `tong_quan` | Là gì, lịch sử, vì sao nên chơi, dụng cụ offline và online, chơi với ai |
| `khung_buoi` | Các phần của một buổi và số phút theo tuổi |
| `thoi_gian` | Theo tuổi: phút một buổi, phút ít nhất, tuần mỗi chặng, buổi học và buổi chơi mỗi tuần. Thuật toán đọc trường này (QD-93) |
| `chang` | Các chặng, khớp 1–1 với giai đoạn trong kho |
| `buoi` | Nội dung từng buổi. Hiển thị mỗi buổi một tab, sau tab Tổng quan |
| `khoa_hoc`, `nguon_khac` | Nguồn, kèm lấy gì từ nguồn đó |

Kiểm: `python3 ai-data-gen/kiem-giao-an.py` (chạy trong CI).
