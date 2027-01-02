# Bảng 03–04 bản v5: Hoạt động · Phương pháp · Dụng cụ–Kỹ thuật · Bài luyện

Trạng thái: bản nháp tốt nhất sau phản biện độc lập (67 mục). Đã áp dụng quyết định của người duyệt ngày 27/11.

Cập nhật 24/12/2026 (D-97, D-98):
- **Đã bỏ Mục tiêu chính, Mục tiêu phụ** (cột Excel; trường `targets` trong JSON hoạt động, dạng Gốc / Nhánh). Thay bằng mapping hoạt động – Target (mục 8): Primary là mục tiêu chính, Supporting là mục tiêu phụ. Trường `targets` của dụng cụ – kỹ thuật và `goc` của bài luyện không đổi.
- Bỏ trường `tai` (cột "Tải", sheet Xếp lịch): đã thay bằng hỗn hợp rèn luyện – giải trí – nghỉ (QD-37). Trường `tai` trong `packages/scheduler` là của khối lịch, không liên quan.
- Bỏ trường `yeu_to_qua_bai_luyen` trong JSON hoạt động: tính lại được từ `goc` của bài luyện.

File duyệt (tách từ `HD_PP_CC_BL_v5.xlsx` khi đưa lên repo):
- `human-review-table/cau-truc-bang-03-hoat-dong.xlsx`: Hoạt động, Xếp lịch, Hỗn hợp & nét, Chủ đề môn học, Tình huống làm bối cảnh, Hoạt động – Target.
- `human-review-table/cau-truc-bang-04-phuong-phap.xlsx`: Phương pháp, Dụng cụ – Kỹ thuật, Bài luyện.

Dữ liệu: `ai-data-gen/knowledge.hoat_dong.v5.json`, `ai-data-gen/knowledge.phuong_phap.v5.json`, `ai-data-gen/knowledge.dung_cu_ky_thuat.v5.json`, `ai-data-gen/knowledge.bai_luyen.v5.json`, `ai-data-gen/knowledge.chu_de.v5.json`, `ai-data-gen/knowledge.tinh_huong_tam.v5.json`, `ai-data-gen/knowledge.hoat_dong_target.v1.json`, `ai-data-gen/knowledge.hoat_dong_component.v1.json`.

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
- Bảng ưu tiên kỹ năng (UT v1.1) chỉ ra thêm: TAM-04 chưa có hoạt động nào rèn chính; DS-04, TD-09 chưa có bài luyện (`spec-bang-uu-tien-ky-nang.md` mục 8).

## 7. Ảnh hưởng tới bộ gợi ý
`recommend_v2.load(5)` trả thêm trường `an_toan`. Bài luyện đã bỏ không còn gắn vào hoạt động nào.

So với v4, top 5 chỉ đổi ở 2/19 câu thử:
- câu về tính nhẩm nay ra "Luyện tính nhẩm ngắn mỗi ngày";
- câu về tiếng Anh có thêm "Nói tiếng Anh cùng con".

## 8. Mapping hoạt động – Target (24/12/2026, D-97, D-98)

AI soạn. Đủ 108 hoạt động, 678 liên kết: 222 Primary, 392 Supporting, 64 Suggested (từ 01/01/2027, D-126).
**Đã duyệt cả 661 liên kết** (chủ sản phẩm, 24/12/2026): 570 liên kết của 90 hoạt động, rồi 91 liên kết của 14 hoạt động nghệ thuật, thiên nhiên (mục 8.5). Ngày 27/12/2026 thêm một liên kết chờ duyệt (HD04-01 – DT-02-067, Supporting), tổng 662.

### 8.1 Cấu trúc
| Phần | Ở đâu | Ai sửa |
|---|---|---|
| Danh mục 373 Target, 30 Component | `knowledge.target.v1.json`, `knowledge.component.v1.json`, sinh từ Registry bằng `taxonomy-to-json.py` | Sửa ở Registry, không sửa JSON |
| Mapping | Sheet "Hoạt động – Target" của Excel Bảng 3 → `knowledge.hoat_dong_target.v1.json` (`ma_hd`, `ma_target`, `vai_tro`, `ly_do`, `trang_thai`, `ai_suy_ra`) | Người duyệt sửa Excel |
| Component của hoạt động | `knowledge.hoat_dong_component.v1.json` (`ma_hd`, `component`, `vai_tro` mạnh nhất) | Không ai: tính từ Target Primary và Supporting, không tính Suggested |

Khóa của một liên kết là cặp mã hoạt động + mã Target; một cặp chỉ có một vai trò.

### 8.2 Ba vai trò
| Vai trò | Khi nào dùng | Số lượng mỗi hoạt động |
|---|---|---|
| Primary | Làm hoạt động đúng cách là trực tiếp tập Target đó, ở đa số buổi và mọi biến thể chính | 1–3 |
| Supporting | Có tập nhưng không phải trọng tâm, hoặc chỉ ở một biến thể, một lứa tuổi | 0–6 |
| Suggested ("Gợi ý bổ trợ") | Giúp con làm hoạt động này tốt hơn, an toàn hơn, cân bằng hơn, mà hoạt động không rèn đủ. Chỉ để gợi ý, không bắt buộc. Nên có hoạt động khác rèn Target đó | 0–3 |

### 8.3 Tiêu chí gán
- Gán theo việc con thật sự làm trong bản ghi (hướng dẫn, vai trò người lớn, sản phẩm, bài luyện, biến thể), không gán theo tên hay vì cùng yếu tố.
- Theo ranh giới trong Registry: an toàn bếp `DT-01-059` là nhận ra nguy cơ, `DT-01-080` là làm việc an toàn; GT-02 chỉ gán khi hoạt động rèn con diễn đạt, không gán chỉ vì có nói chuyện.
- Primary không đặt Target rõ ràng quá sức trẻ ở tuổi nhỏ nhất của hoạt động.
- Mapping **không** khẳng định Target hợp với tuổi nào: độ tuổi từng Target chưa duyệt. Lọc tuổi vẫn theo hoạt động và biến thể.
- Ăn uống, ngủ, an toàn: theo mô tả thận trọng của Registry (không ép, không coi là lỗi của con).
- Lý do là một câu cụ thể, không hứa kết quả.

### 8.4 Cách người duyệt làm
1. Lọc cột Mã, đọc cả nhóm dòng của một hoạt động cùng lúc.
2. Dòng đúng: đổi Trạng thái thành "đã duyệt", bỏ màu đỏ các ô của dòng.
3. Dòng sai: sửa Vai trò, Lý do, hoặc đổi Mã Target. Đổi mã thì xóa trống ba ô Target, Yếu tố, Component; script nhắc giá trị đúng để điền lại. Ô còn chữ cũ thì script báo lỗi, vì đó là cách duy nhất phát hiện gõ nhầm mã.
4. Bỏ liên kết: xóa dòng. Thêm liên kết: thêm dòng.
5. Chạy `excel-to-json.py --write`, rồi `kb-audit.py`.

### 8.5 Hoạt động nối sau, đã duyệt
14 hoạt động nối sau khi 7 Target nghệ thuật, thiên nhiên được duyệt (`DT-06-001`…`007`):
- HD03-01 đến HD03-10 (âm nhạc, mỹ thuật, kịch, múa, sáng tác);
- HD06-01 Đi bộ giác quan, HD06-05 Làm vườn, HD06-06 Chăm sóc vật nuôi, HD06-08 Sống xanh.

Hoạt động mới bắt buộc có mapping: thiếu thì `kb-audit.py` báo lỗi, vì mục tiêu và trụ cột chỉ còn lấy từ đây.

### 8.6 Còn mở
- TAM-04 Khả năng phục hồi tâm lý (nhóm B) chưa có hoạt động nào rèn chính, chỉ có 7 hoạt động rèn phụ. TAM-01 là điều kiện phát triển, không có Target.
- Trụ cột ở cấp tương đồng 4, 5 (`cap-tuong-dong.py`) và độ phủ (`kb-audit.py`) lấy từ Target Primary. So với cách cũ: 35 trong 9.045 cặp biến thể đổi từ cấp 4 sang cấp 5.
- `CP-NAT-07` chưa được nhận vì gần trùng `DT-03-105`.
