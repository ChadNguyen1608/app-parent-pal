# Khuôn lịch giao cho app và bước hỏi tới khi đủ

Bản v1, 27/12/2026. Người soạn: AI. Căn cứ: D-119 (app Flutter, thuật toán chạy trên Supabase, số câu hỏi theo thông tin đã có).

Tài liệu này là chỗ nối giữa thuật toán (`packages/algo`) và app Flutter. App **không tính lại lịch**; app nhận dữ liệu và vẽ.

## 1. Đường đi

1. Bố mẹ trả lời. App gửi những gì đã biết lên máy chủ.
2. Máy chủ gọi `kiemHoSo`. Chưa đủ thì trả câu hỏi kế tiếp; đủ thì gọi `xepLich`.
3. Kết quả đi qua `choApp` thành khuôn ở mục 3, app vẽ.
4. Bố mẹ duyệt thì lịch mới được dùng. Pal chỉ đề xuất.

Bước 2 trên máy chủ (Edge Function) chưa làm; hiện có hàm và dữ liệu mẫu.

## 2. Hỏi tới khi đủ (`kiemHoSo`)

Không có số câu cố định. Trường nào bắt buộc và hỏi theo thứ tự nào lấy ở `algo.dau-vao-goi-y-xep-lich.md` mục 3, 4 và HĐ-4 của `algo.hop-dong-pal-thuat-toan.md`.

| Kết quả | App làm gì |
|---|---|
| `thieu` | Hiện `cauHoiTiep` (tối đa 3 câu). Chưa có lịch |
| `du_voi_gia_dinh` | Xếp lịch. Hiện các điều Pal đang giả định để bố mẹ sửa |
| `du` | Xếp lịch |

- Bố mẹ đã nói trước đó thì không hỏi lại. Nhà chưa có lớp học thêm thì không hỏi giờ lớp và đường đi của lớp.
- `cauHoiTiep` có thể kèm câu tùy chọn (`batBuoc: false`); bố mẹ bỏ qua được.
- `nenHoiThem` là câu hỏi dần về sau, không chặn việc xếp lịch.
- Bố mẹ trả lời "chưa biết" thời gian đi lại thì app tạm tính 15 phút mỗi chiều và nhắc bố mẹ sửa lại (QD-85). App không tự coi là 0 phút.
- Lớp lệch tuổi quá 1 năm, hoặc giờ ngủ dưới ngưỡng tối thiểu theo tuổi: hỏi lại, không tự sửa.

## 3. Khuôn lịch (`AppPlan`)

Kiểu đầy đủ ở `packages/algo/src/cho-app.ts`. Tên trường tiếng Anh, theo `PlanBlock` của bản Flutter. Giờ là số phút từ 0:00. Ngày là `YYYY-MM-DD`. Thứ: 0 là thứ Hai, 6 là Chủ nhật.

| Phần | Nội dung |
|---|---|
| `schema`, `engine` | Phiên bản khuôn và phiên bản thuật toán |
| `children[].weeks[].days[]` | Lịch từng ngày: `wake`, `lightsOut`, `totals`, `load`, `blocks` |
| `children[].lightWeeks` | Phương án nhẹ. `preset` cho biết bản nào chọn sẵn |
| `children[].bars` | Family Bar theo ba loại ngày: `ratio` bố mẹ đặt, `target` mức nên có, `actual` lịch thật |
| `children[].goals`, `checkpoints` | Mục Tiêu Phát Triển và các mốc xem lại |
| `alerts` | Cảnh báo, kèm nút |
| `proposals` | Đề xuất xếp lại, chờ bố mẹ duyệt; có giờ chơi trước và sau. `code`: `move_class`, `fewer_activities`, `skip_evening_study` (27/12, bỏ giờ học tối; các bước ghi giờ ngủ mới). Gặp mã lạ thì vẫn hiện `title` và `steps` |
| `classIdeas`, `purchases` | Gợi ý lớp, đồ cần mua. Chỉ gợi ý, bố mẹ quyết |
| `weeklyQuestions` | Câu hỏi hằng tuần |
| `assumptions` | Điều Pal đang giả định |

Một khối (`blocks[]`):

| Trường | Ý nghĩa |
|---|---|
| `id` | Không đổi trong một phiên bản lịch |
| `name`, `short` | Tên đầy đủ và tên ngắn cho ô lưới. Tên ngắn do AI đặt, chờ duyệt |
| `start`, `length`, `minLength` | Phút bắt đầu, độ dài, độ dài ngắn nhất |
| `go`, `back` | Phút đi và về, **không** nằm trong `length`. Tính vào Sinh hoạt |
| `group` | `study`, `training`, `play`, `living`, `sleep`: năm phần của Family Bar (D1b) |
| `kind` | Loại khối. Gặp giá trị lạ thì app coi như `other` và vẫn vẽ |
| `fixed`, `keep` | Giờ trường không dời; bữa ăn không bỏ |
| `options` | Hoạt động đổi được; `similar` là cùng kiểu |
| `reason`, `notes` | Lý do Pal đề xuất, ghi chú |

Điều luôn đúng, có kiểm thử:
- Năm nhóm trong `totals` cộng đủ 1440 phút và khớp với các khối cộng giờ đi lại.
- Các khối nối liền từ lúc dậy tới lúc tắt đèn, không chồng, không hở.
- Chữ cho bố mẹ đọc không có mã nội bộ. Dữ liệu không có tên con, trường, địa chỉ.

## 4. Lộ trình dài (`AppRoadmap`)

Dùng cho timeline của ca như Khang: `years` (đợt kỹ năng, khoảng trống, mốc), `months` (tuần mẫu mỗi tháng), `activities` (thanh hoạt động, `lane` là nhóm hàng). Xa hơn hai tháng đầu chỉ là **dự kiến**, app phải ghi rõ như vậy.

Hiện mới có dữ liệu mẫu do bộ mô phỏng xuất; hàm chạy thật trên máy chủ làm ở bước sau.

## 5. Dữ liệu mẫu

Thư mục `packages/simulation/mau-app/`, đều là trẻ giả lập:
- `an.json`, `minh.json`, `vy.json`, `khang.json`: khuôn `AppPlan`, giữ 2 tuần đầu cho gọn.
- `khang-lo-trinh.json`: khuôn `AppRoadmap`, 114 tháng.

Tạo lại: `node --experimental-strip-types packages/simulation/src/mau-app.ts`. Kiểm thử báo lỗi khi file mẫu lệch với bộ xếp lịch. Riêng `khang-lo-trinh.json` tạo lại bằng `theo-thang.ts <thư mục>` rồi chép vào; kiểm thử chỉ kiểm khuôn.

## 6. Đổi khuôn

Thêm trường mới: app cũ vẫn chạy, giữ `schema`. Đổi nghĩa hoặc bỏ trường: tăng `schema`, sửa file này trước rồi mới sửa mã.
