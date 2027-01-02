# Cách lên giáo án cho một hoạt động

Chủ sản phẩm duyệt 02/01/2027 (D-133). Giáo án đầu tiên: cờ vua, `activities/ACT.HD02-03.co-vua.md`.

## Bước 1. Tìm khóa học

- Ưu tiên khóa đang dạy hoặc mới cập nhật, có chia cấp rõ, có nội dung từng buổi và số phút một buổi.
- Chọn **một khóa chính** và **ít nhất một khóa đối chiếu**. Ghi tên, link và lấy gì từ mỗi khóa.
- Mở trang gốc để kiểm. Không dùng kết quả tìm kiếm hay báo cáo của agent khi chưa mở nguồn.

## Bước 2. Lên nội dung

- Theo thứ tự chủ đề của khóa chính. Mỗi buổi ghi ngắn: mục tiêu, bài mới, luyện tập, câu hỏi xem lại, xong khi nào.
- Mỗi chặng có ít nhất một bài kiểm tra.
- Chỉ lấy thứ tự chủ đề và thời lượng, không chép bài của khóa. Phần AI soạn thêm phải ghi rõ trong `ai_soan`.
- Có bài tập đúng sai (thế cờ, phép tính) thì kiểm bằng máy trước khi đưa vào.
- Mỗi giáo án (trừ cờ vua) có mục `An toàn`: một ghi chú chính, `Luôn nhớ`, `Dừng lại khi`. Môn có huấn luyện viên thì ghi phần nào chỉ tập ở lớp.
- Mỗi chặng có `Xong chặng khi`. Mỗi buổi có `Việc về nhà` (cờ vua dùng `Câu đố về nhà`).
- Mục Nguồn có `Kiểm nguồn`: khóa chính có gì, thiếu gì, ai đã mở lại. Chưa tìm được khóa chia buổi thì nói thẳng ở đây.
- **Bản chi tiết (D-138):** ngay sau `Xong khi`, mỗi buổi có `**Nguồn buổi:**` (bắt đầu bằng "Theo [tên bài](link)" hoặc "AI soạn") và `**Theo tuổi:**` (mỗi nhóm tuổi một dòng, làm khác nhau thật). Mục Nguồn có `**Mức nguồn:**` và danh sách `**Chưa đủ tốt:**`. Ba mức: `Theo khóa` (ít nhất 70% số buổi có bài tương ứng đã đọc), `Theo hướng dẫn` (tổ chức uy tín, nghiên cứu, không có khóa chia buổi), `AI soạn là chính`. Mỗi nhóm tuổi nên có nguồn đúng tuổi, ghép 2–3 khóa là bình thường.

## Bước 3. Chỉnh thời gian trong kho

- Tổng giờ của khóa thật, đổi sang số phút một buổi, số buổi một tuần và số tuần mỗi chặng, theo tuổi.
- Các nguồn lệch nhau thì ghi khoảng, không chọn đại một số.
- Sửa giai đoạn trong Excel biến thể – giai đoạn cho khớp, rồi chạy `excel-to-json.py --write`.
- Con qua bài kiểm tra sớm thì sang chặng sau luôn.
- **Môn dài (QD-94):** trên 16 buổi, mỗi buổi từ 20 phút, không phải nếp và không theo lịch lớp thì ghi nhịp học hè 2–3 buổi mỗi tuần, cả cấp gọn trong khoảng 12 tuần.
- **Chờ duyệt (D-136):** giáo án mới để `khung_trang_thai: nhap`. Bộ xếp lịch bỏ qua giáo án nháp, nên lịch chưa đổi. Chủ sản phẩm duyệt thì đổi thành `da_duyet` và sửa giai đoạn trong Excel cho khớp, cùng một PR.

## Bước 4. Lưu file (D-134, D-135)

```
activities/
  ACT.muc-luc.md                 máy sinh: tra theo yếu tố, theo mã
  ACT.HD02-03.co-vua.md          người đọc và sửa
  ai-data-gen/
    ACT.HD02-03.co-vua.json      máy sinh, app và bộ xếp lịch đọc
assessment/
  ASM.muc-luc.md                 máy sinh
  ASM.T51.co-vua-theo-bac.md     bài test, người đọc và sửa
```

1. Chép file cờ vua làm khuôn, đổi mã và tên. Tên không dấu, chữ thường, nối gạch ngang. Dùng mã hoạt động, không dùng mã yếu tố: một hoạt động rèn nhiều yếu tố và liên kết có thể đổi.
2. Giữ nguyên tên đề mục và chữ in đậm trong file `.md`, vì máy đọc theo các tên đó.
3. Khối "Thông tin trong kho" do máy điền (tuổi, mục tiêu, bài test). Muốn đổi thì sửa ở bảng gốc.
4. Chạy `python3 ai-data-gen/activity-to-json.py --write`. Sai khuôn thì script báo tên file, số buổi, chỗ thiếu.

Nhiều môn chung một mã (cờ vua, cờ tướng, cờ vây cùng là `HD02-03`) thì mỗi môn một file, khác nhau ở phần tên.

Bài test mới: chép một file cùng loại trong `assessment/` (xem cột Loại ở mục lục), đổi mã và tên.

## Cấu trúc file `.json`

| Trường | Nội dung |
|---|---|
| `tong_quan` | Là gì, lịch sử, vì sao nên chơi, dụng cụ offline và online, chơi với ai |
| `khung_buoi` | Các phần của một buổi và số phút theo tuổi |
| `thoi_gian` | Theo tuổi: phút một buổi, phút ít nhất, tuần mỗi chặng, buổi học và buổi chơi mỗi tuần. Thuật toán đọc trường này (QD-93) |
| `an_toan` | `ghi_chu`, `luon_nho`, `dung_khi` |
| `chang` | Các chặng; khi đã duyệt thì khớp 1–1 với giai đoạn trong kho |
| `buoi` | Nội dung từng buổi. Hiển thị mỗi buổi một tab, sau tab Tổng quan. Bản chi tiết có thêm `theo_tuoi` (`tu`, `den`, `lam`) và `nguon_buoi` (`chu`, `link`) |
| `muc_nguon`, `chua_du_tot` | Chỉ có ở bản chi tiết: `khoa`, `huong_dan` hoặc `ai`; danh sách chỗ còn yếu. Dùng để duyệt, không hiện cho phụ huynh |
| `khoa_hoc`, `nguon_khac`, `kiem_nguon` | Nguồn, lấy gì từ nguồn đó, đã kiểm tới đâu |

Kiểm: `python3 ai-data-gen/kiem-giao-an.py` (chạy trong CI).
