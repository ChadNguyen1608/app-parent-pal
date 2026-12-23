# Bảng 03–04 bản v5: Hoạt động · Phương pháp · Dụng cụ–Kỹ thuật · Bài luyện

Trạng thái: bản nháp tốt nhất sau phản biện độc lập (67 mục). Đã áp dụng quyết định của người duyệt ngày 27/11.

Cập nhật 24/12/2026 (D-97):
- **Mục tiêu chính, Mục tiêu phụ** (cột Excel; trường `targets` trong JSON) là **Legacy**. Vẫn dùng cho tới khi có thay thế; sẽ thay bằng mapping hoạt động – Target khi mapping được duyệt.
- Bỏ trường `tai` (cột "Tải", sheet Xếp lịch): đã thay bằng hỗn hợp rèn luyện – giải trí – nghỉ (QD-37). Trường `tai` trong `packages/scheduler` là của khối lịch, không liên quan.
- Bỏ trường `yeu_to_qua_bai_luyen` trong JSON hoạt động: tính lại được từ `goc` của bài luyện.

File duyệt (tách từ `HD_PP_CC_BL_v5.xlsx` khi đưa lên repo):
- `human-review-table/cau-truc-bang-03-hoat-dong.xlsx`: Hoạt động, Chủ đề môn học, Tình huống làm bối cảnh.
- `human-review-table/cau-truc-bang-04-phuong-phap.xlsx`: Phương pháp, Dụng cụ – Kỹ thuật, Bài luyện.

Dữ liệu: `ai-data-gen/knowledge.hoat_dong.v5.json`, `ai-data-gen/knowledge.phuong_phap.v5.json`, `ai-data-gen/knowledge.dung_cu_ky_thuat.v5.json`, `ai-data-gen/knowledge.bai_luyen.v5.json`, `ai-data-gen/knowledge.chu_de.v5.json`, `ai-data-gen/knowledge.tinh_huong_tam.v5.json`.

## 1. Khái niệm
| Lớp | Câu hỏi | Ví dụ |
|---|---|---|
| Hoạt động (HD) | "Cái gì": con làm việc gì, ở bối cảnh nào | Bữa cơm gia đình, Cờ chiến thuật |
| Phương pháp / Mô hình (MH) | "Như thế nào": người lớn tổ chức, dẫn dắt ra sao | Làm mẫu – cùng làm – tự làm, Nếp sinh hoạt |
| Dụng cụ – Kỹ thuật (CC) | Danh từ hoặc quy tắc dùng bên trong hoạt động | Thẻ cảm xúc (dụng cụ); Quy tắc chờ 48 giờ (kỹ thuật) |
| Bài luyện (BL) | Kịch bản từng bước theo kỹ năng × cấp học | BL-0009 Con bình tĩnh lại khi giận (mầm non) |

Mỗi bài luyện trỏ vào đúng 1 bối cảnh (mã HD, hoặc mã tình huống SIT), 1 MH và danh sách CC.
Ràng buộc: mọi CC mà một bài luyện dùng phải có trong `cong_cu_kem` của hoạt động chứa bài đó. Bộ build kiểm tra ràng buộc này tự động.

## 2. Quy tắc mã (ổn định)
- Không đánh số lại. Đổi tên, đổi nội dung hay đổi phương pháp thì mã vẫn giữ nguyên. Tên cũ lưu ở trường `ten_cu`.
- Mục chuyển sang bảng khác giữ mã cũ và ghi `trang_thai='chuyen_sang_cong_cu'`. Ví dụ: HD05-09 chuyển thành CC-07, HD05-17 chuyển thành CC-39.
- Mục bị bỏ vẫn giữ mã và ghi trạng thái, không xóa khỏi dữ liệu. Ví dụ: bài luyện trùng có `trang_thai='bo_trung_lap'`.
- Dụng cụ và kỹ thuật dùng chung dải mã CC-, phân biệt bằng trường `loai` (`dung_cu` hoặc `ky_thuat`).
- Vì vậy, sửa nội dung trong bảng không làm hỏng liên kết với lịch, tình huống hay bộ gợi ý.

## 3. Quyết định của người duyệt (27/11)
1. Không gộp các hoạt động gần nhau, giữ riêng từng hoạt động:
   - nhóm nhảy: HD03-09, HD03-10, HD01-16;
   - HD01-09 và HD01-17;
   - HD05-16 và HD05-15;
   - HD04-04.
2. Bài luyện trùng thì bỏ. 6 bài bị bỏ, vẫn giữ mã:

| Bài bỏ | Giữ bài |
|---|---|
| BL-0054 | BL-0006 |
| BL-0057 | BL-0026 |
| BL-0113 | BL-0114 |
| BL-0153 | BL-0098 |
| BL-0154 | BL-0025 |
| BL-0162 | BL-0059 |

   Hệ quả: ô "Ra quyết định có trách nhiệm × Mầm non" không còn bài luyện nào. Yếu tố này vẫn được hoạt động phủ. Bổ sung bài mới ở bước nội dung theo tuổi.
3. Nguồn còn thiếu không tìm thêm lúc này. Sẽ bổ sung ở bước kiểm tra data. Các nguồn còn thiếu:
   - phòng dại sau khi bị cắn;
   - nguồn cho MH-11;
   - cột nguồn của phần lớn CC, đã đánh dấu `nguon_ghi_chu='chưa ghi nguồn'`.

## 4. Số liệu v5
- 101 hoạt động, gồm 4 hoạt động mới ở v5.
- 23 phương pháp.
- 52 CC: 35 dụng cụ, 17 kỹ thuật.
- 174 bài luyện còn dùng, cộng 6 bài đã bỏ.
- Kiểm tra tự động:
  - Đủ 40/40 yếu tố của bản v5. TD-09 (yếu tố thứ 41, thêm 24/12/2026) chưa có hoạt động, chờ mapping Target.
  - 0 lỗi liên kết.
  - Không còn CC nào chưa gắn.
  - Chỉ MH-02 (Lớp học đảo ngược) chưa được dùng, vì đây là cơ chế của lớp học.
- Trường mới:
  - Hoạt động: `quy_tac_an_toan`, có ở 31 hoạt động.
  - Bài luyện: `ten_moi`, `luu_y`, `trung_voi`, `trang_thai`, `loai_boi_canh`.
  - CC: `luu_y`, `nguon_ghi_chu`.
- Tổ chức có thêm mức "Cặp cha mẹ – con (1–1)".
- Tính chất có thêm "Thói quen".

## 5. Thay đổi chính so với v4
1. **An toàn**
   - Thêm quy tắc cứng cho các nhóm rủi ro:
     - điện 220V, bếp và dao, nước;
     - xe đạp và patin, gym;
     - vật nuôi (bị cắn, cào), cắm trại, đi rừng;
     - tự mua đồ một mình;
     - AI và quyền riêng tư, chụp và đăng ảnh;
     - thiện nguyện, dự án khu phố, job shadowing;
     - thí nghiệm, mạch điện.
   - HD05-20: thêm nguyên tắc bảo vệ trẻ.
   - HD05-18: không ép ăn, không dùng đồ ăn làm thưởng.
   - HD05-14 và HD02-24: không dạy trước chương trình.
2. **Phương pháp**
   - Thêm MH-22 Nếp sinh hoạt cố định. Thay MH-13 ở các thói quen gia đình.
   - Thêm MH-23 Huấn luyện cảm xúc:
     - thay MH-08 ở các bài lắng nghe;
     - thay MH-15 ở các bài cảm xúc.
   - Bài hòa giải chuyển sang MH-11. Bài đàm phán chuyển sang MH-12.
   - MH-11 có tiêu chí chuyển bước: con làm đúng 3 lần liền và nói lại được quy tắc an toàn.
   - MH-06 chỉ dùng cho việc vốn không phải trò chơi.
   - MH-10 dùng bản gia đình.
   - Ghi rõ giới hạn bằng chứng:
     - MH-04: kết quả Perry chỉ đúng ở mầm non;
     - MH-17: chỉ yêu cầu "đúng và vững", không chạy theo tốc độ.
3. **Bối cảnh bài luyện**
   - Sửa khoảng 15 bài trỏ sai bối cảnh, ví dụ:
     - BL-0030 → Cờ;
     - BL-0078 → Giờ không màn hình;
     - các bài đàm phán → Họp gia đình hoặc tình huống thương lượng.
   - Tình huống nay đều có mã.
4. **Dụng cụ**
   - Đồng bộ CC từ bài luyện lên hoạt động.
   - Gắn hết các CC trước đây chưa gắn vào đâu.
   - Đổi tên CC-05, 25, 46, 47 sang dạng danh từ hoặc quy tắc.
   - Viết cột "Cách dùng" cho CC-38..52.
   - Thêm lưu ý tuổi cho CC-06, 12, 30, 31.
5. **Hoạt động mới**
   - HD02-24 Tập đọc âm – vần (MH-19).
   - HD02-25 Tính nhẩm bằng thẻ số, bàn tính (MH-16, MH-17).
   - HD02-26 Nói tiếng Anh cùng con.
   - HD02-27 Nghe ông bà kể chuyện gia đình, Tết, lễ hội.
6. **Đổi tên**
   - HD02-01 → Đọc sách cùng con.
   - HD05-18 → Bữa cơm gia đình.
   - HD05-04 → Đi chợ, siêu thị theo ngân sách.
   - HD06-01 → Đi bộ giác quan ở nơi có quản lý.
   - HD02-19 → Trò chơi toán cùng con.
   - 8 bài luyện trước đây trùng tên với CC nay được đặt tên theo mục tiêu kỹ năng.

## 6. Còn mở
- Bước kiểm tra data: bổ sung các nguồn ở mục 3.
- Phần nội dung theo tuổi:
  - bảng tuổi 3–4 / 5–6 cho bài mầm non;
  - bài "Ra quyết định" cho mầm non;
  - hoạt động cho 0–3 tuổi, dậy thì, ôn thi, bắt nạt.
- Phần tình huống: hoàn thiện SIT-26..35.
- Bảng ưu tiên kỹ năng (UT v1.1) chỉ ra thêm: TQ-02, TQ-04, DS-01, DS-03, GT-01 chưa có hoạt động nào nhận làm Gốc; DS-04 chưa có bài luyện (`spec-bang-uu-tien-ky-nang.md` mục 8).

## 7. Ảnh hưởng tới bộ gợi ý
`recommend_v2.load(5)` trả thêm trường `an_toan`. Bài luyện đã bỏ không còn gắn vào hoạt động nào.

So với v4, top 5 chỉ đổi ở 2/19 câu thử:
- câu về tính nhẩm nay ra "Luyện tính nhẩm ngắn mỗi ngày";
- câu về tiếng Anh có thêm "Nói tiếng Anh cùng con".
