# Bảng thiếu sót của kho dữ liệu (GAP-) · v0.1

- **Ngày:** 27/12/2026 · **Người soạn:** AI (Claude) · **Trạng thái:** nháp, chờ chủ sản phẩm duyệt
- **Căn cứ:** D-121 (QD-83). Chủ sản phẩm muốn ghi lại nội dung kho chưa có trong open beta để phát triển kho.
- **Gồm:** mục 1 thiết kế bảng; mục 2 danh sách thiếu sót hiện nay, dùng làm dữ liệu đầu tiên của bảng.
- **Chưa làm:** chưa tạo bảng trên Supabase, chưa có mã ghi tự động.

## 1. Thiết kế bảng

### 1.1 Khác gì với hàng đợi kiểm chứng (CK-)

| | Bảng thiếu sót (GAP-) | Hàng đợi kiểm chứng (CK-) |
|---|---|---|
| Ghi điều gì | Kho **chưa có** nội dung, hoặc có mà chưa đủ, chưa đúng | Thông tin **đã tìm được** trên mạng, chờ kiểm lại nguồn |
| Khi nào ghi | Pal hoặc bộ xếp lịch gặp chỗ trống | Pal đã tra mạng và đã trả lời |
| Kết thúc khi | Nội dung mới đã vào kho và được duyệt | Nguồn được xác nhận hoặc bị loại |

Một thiếu sót cần tra nguồn thì sinh ra dòng CK-; ô `ma_ck` nối hai bên.

### 1.2 Hai bảng

**`thieu_sot_kho`**: mỗi thiếu sót một dòng. Gặp lại thì tăng số lần, không thêm dòng.

| Trường | Ý nghĩa | Ví dụ |
|---|---|---|
| `ma` | Mã ổn định, không đánh số lại | GAP-001 |
| `loai` | Một trong 8 loại ở 1.3 | `chuyen_de_trong` |
| `khoa_gop` | Khóa để gộp các lần gặp giống nhau | `chuyen_de:CDE-02:tinh=HN` |
| `tieu_de`, `mo_ta` | Thiếu gì, viết trung tính, không có thông tin của gia đình | |
| `anh_huong` | Pal hoặc lịch bị sai, thiếu ở đâu | |
| `muc` | `cao` / `vua` / `thap`, theo 1.4 | `cao` |
| `cap_hoc`, `yeu_to`, `chuyen_de`, `tinh` | Để lọc và giao việc; trống nếu không liên quan | `TH`, `TD-09`, `CDE-02`, Hà Nội |
| `so_lan`, `so_nha`, `lan_dau`, `lan_cuoi` | Gặp bao nhiêu lần, ở bao nhiêu nhà, từ khi nào | |
| `de_xuat` | Nên bổ sung gì, vào bảng nào | |
| `trang_thai` | `moi` → `da_xac_nhan` → `dang_bo_sung` → `cho_duyet` → `da_dong`; hoặc `bo_qua` kèm lý do | |
| `nguoi_lam`, `ma_ck`, `ket_qua` | Ai làm; dòng kiểm chứng; mã nội dung đã vào kho | KT-…, HD…, CDE-… |
| `phien_ban_kho` | Kho phiên bản nào thì phát hiện, phiên bản nào thì hết | |

**`thieu_sot_su_kien`**: mỗi lần gặp một dòng, để đếm và xem lại.

| Trường | Ý nghĩa |
|---|---|
| `ma_gap`, `luc` | Thuộc thiếu sót nào, lúc nào |
| `nguon` | `thuat_toan` / `pal` / `bo_me_bao` / `doi_ngu` |
| `loai_tu_van` | Loại trong hợp đồng HĐ-1..7 |
| `lop` | Lớp của con, 0–12. Không ghi ngày sinh |
| `chi_tiet` | Mã liên quan: mục tiêu, hoạt động, câu hỏi đã bỏ trống |
| `tom_tat` | Tối đa 200 chữ, đã ẩn danh. **Không chép nguyên câu của bố mẹ hay của con** |
| `nha_bam` | Mã băm của gia đình, chỉ để đếm số nhà |

### 1.3 Khi nào tự ghi

| Loại | Điều kiện | Nơi phát hiện |
|---|---|---|
| `so_thich_la` | Con thích một việc mà kho không có hoạt động tương ứng (DV-A05) | Pal |
| `it_hoat_dong` | Mục tiêu và tuổi của con có dưới 3 hoạt động rèn chính tự xếp được, hoặc menu dưới 4 hoạt động | Bộ xếp lịch |
| `thieu_moc` | Mốc xem lại không có dấu hiệu nào để bố mẹ nhìn | Bộ xếp lịch |
| `chuyen_de_trong` | Bố mẹ nhắc một chuyên đề mà kho chưa có nội dung | Pal |
| `khong_tra_loi_duoc` | Pal phải nói "kho chưa có", hoặc phải tra mạng | Pal |
| `thieu_dia_phuong` | Có nội dung chung nhưng thiếu phần của tỉnh | Pal |
| `noi_dung_sai` | Bố mẹ bấm "Chưa đúng", hoặc bỏ một gợi ý với lý do không hợp tuổi, không hợp điều kiện | App bố mẹ |
| `lien_ket_thieu` | Đội ngũ thấy hoạt động rèn một điều mà kho chưa nối | Người duyệt |

### 1.4 Xếp mức

Xét lần lượt, không cộng điểm:
1. **Cao:** liên quan an toàn, sức khỏe; hoặc khiến Pal không tư vấn được điều bố mẹ hỏi thẳng; hoặc từ 10 nhà cùng gặp trong một tháng `đề xuất nội bộ`.
2. **Vừa:** vẫn có lịch, có câu trả lời nhưng nghèo hoặc lặp lại.
3. **Thấp:** chỉ thiếu cho đầy đủ.

### 1.5 Cách dùng trong open beta

- **Mỗi tuần:** xem danh sách mới, gộp trùng, bỏ dòng sai, xếp mức. Chọn 3–5 thiếu sót để bổ sung.
- **Bổ sung:** nội dung đi theo quy trình cũ của kho: có nguồn, người soạn ghi `AI`, chủ sản phẩm hoặc chuyên gia duyệt. Bảng này không tự sửa kho.
- **Đóng:** khi mã nội dung mới đã vào kho và chạy lại ca cũ không còn gặp.
- **Bốn số cần xem:** thiếu sót mới trong tuần; đang mở theo mức; đã đóng; số nhà gặp nhiều nhất.

### 1.6 Riêng tư

- Chỉ đội ngũ đọc được. App của bố mẹ và của con không đọc bảng này.
- Không ghi tên con, trường con đang học, địa chỉ, thông tin sức khỏe của một trẻ cụ thể.
- Câu thuộc lớp an toàn (khẩn cấp, bạo hành, tự hại) **không ghi vào đây**; các câu đó có quy trình riêng.
- `thieu_sot_su_kien` xóa sau 90 ngày `đề xuất nội bộ`; bảng tổng giữ lại số đếm. Dữ liệu giai đoạn test xóa hết trước khi phát hành thật (D-71).

### 1.7 Bản nháp SQL (chưa chạy)

```sql
create table private.kb_gaps (
  code          text primary key check (code ~ '^GAP-[0-9]{3,}$'),
  kind          text not null check (kind in ('so_thich_la','it_hoat_dong','thieu_moc','chuyen_de_trong','khong_tra_loi_duoc','thieu_dia_phuong','noi_dung_sai','lien_ket_thieu')),
  merge_key     text not null unique,
  title         text not null check (char_length(title) <= 160),
  detail        text not null default '',
  impact        text not null default '',
  level         text not null default 'vua' check (level in ('cao','vua','thap')),
  school_level  text check (school_level in ('MN','TH','THCS','THPT')),
  factor        text, topic text, province text,
  hits          int not null default 0,
  households    int not null default 0,
  first_seen    timestamptz not null default clock_timestamp(),
  last_seen     timestamptz not null default clock_timestamp(),
  proposal      text not null default '',
  status        text not null default 'moi' check (status in ('moi','da_xac_nhan','dang_bo_sung','cho_duyet','da_dong','bo_qua')),
  owner         text, ck_code text, result_codes text[] not null default '{}',
  kb_found      text, kb_fixed text
);
create table private.kb_gap_events (
  id             uuid primary key default gen_random_uuid(),
  gap_code       text not null references private.kb_gaps (code),
  at             timestamptz not null default clock_timestamp(),
  source         text not null check (source in ('thuat_toan','pal','bo_me_bao','doi_ngu')),
  consult_kind   text, grade int check (grade between 0 and 12),
  refs           text[] not null default '{}',
  summary        text not null default '' check (char_length(summary) <= 200),
  household_hash text
);
create index kb_gap_events_gap_idx on private.kb_gap_events (gap_code, at);
alter table private.kb_gaps enable row level security;
alter table private.kb_gap_events enable row level security;
revoke all on private.kb_gaps, private.kb_gap_events from public, anon, authenticated;
```

## 2. Thiếu sót hiện nay (28/12/2026)

Rút từ các ca thử và đếm trực tiếp trên kho (104 hoạt động, 176 biến thể). "Rèn chính" = Target vai trò Primary, trong Tuổi Phù Hợp, tự làm được không cần lớp.

| Mã | Mức | Thiếu gì | Căn cứ | Ảnh hưởng | Nên bổ sung |
|---|---|---|---|---|---|
| GAP-001 | Cao | Chuyên đề chuyển cấp (CDE-02), gồm vào lớp 6 trường chất lượng cao | `spec-chuyen-de.md` mới ghi "ứng viên" | Pal chỉ hỏi được, chưa tư vấn được; mốc lớp 3–5 đang là AI đề xuất | Loại trường, cách tuyển, mốc chuẩn bị từng năm, phương án dự phòng; theo khuôn CDE-01 |
| GAP-002 | Cao | Quy định tuyển sinh lớp 1, lớp 6 theo từng tỉnh | KT-0910 chỉ có quy định toàn quốc | Không trả lời được "tỉnh tôi tuyển thế nào" | Bắt đầu với Hà Nội, TP.HCM; đặt hạn rà soát mỗi năm học |
| GAP-003 | Cao | Hoạt động rèn chú ý (TD-09) | Rèn chính chỉ có HD02-15, hợp 3–9 tuổi (và nếp HD05-14 cho 5–6 tuổi); **từ 10 tuổi không có**. TD-09 cũng chưa có bài luyện | "Con mất tập trung" là lo lắng thường gặp mà lịch lặp một trò | 4–6 hoạt động cho 7–15 tuổi, kèm bài luyện |
| GAP-004 | Cao | Tình huống lơ là, bỏ dở, lề mề, ham màn hình | Bảng tình huống có 10 mục (SIT-26..35), không mục nào về các việc này. Thử 500 ca (28/12): mê điện thoại, game là lo lắng gặp nhiều nhất, 9 trên 51 tình huống bố mẹ kể trên báo và cộng đồng; câu hỏi DV-A16 cũng chưa có lựa chọn này | Pal nghe được lo lắng nhưng chưa có hướng xử lý từng tình huống | Mỗi tình huống: hay gặp khi nào, hỏi gì trước, làm gì, khi nào cần gặp chuyên gia |
| GAP-005 | Cao | Trẻ đã cận: chăm mắt và điều chỉnh hoạt động | Kho mới có khuyến nghị ngoài trời 1–2 giờ để phòng cận; hoạt động chưa có cờ nhìn gần lâu, đeo kính khi va chạm | Thuật toán mới tránh được màn hình, chưa giãn được việc đọc, vẽ, lắp ráp lâu | Nội dung có bác sĩ mắt duyệt; thêm cờ cho hoạt động |
| GAP-006 | Vừa | Sở thích số của trẻ: Roblox, phim hoạt hình, YouTube | Không có dòng ánh xạ; nút "con thích gì" mới có cho 20 hoạt động | Sở thích thật bị bỏ qua | Bảng "sở thích → hoạt động gần": Roblox → làm trò chơi Scratch, lắp ráp; phim → vẽ truyện, võ |
| GAP-007 | Vừa | Hoạt động rèn làm việc nhóm, ra quyết định, kiên trì, tự học ở một số tuổi | Rèn chính: làm việc nhóm một việc ở 5–12 tuổi, từ 13 tuổi không có; ra quyết định một việc ở 5–10 tuổi, từ 11 tuổi không có; kiên trì và tự học không có ở 5–7 tuổi | Đợt kỹ năng thiếu hoạt động đi kèm | 2–3 hoạt động mỗi ô trống |
| GAP-008 | Vừa | Chơi thể thao đồng đội không cần lớp | Bóng đá, bóng rổ trong kho chỉ có dạng lớp có huấn luyện viên | Con thích chơi với bạn mà lịch chỉ có đá cầu, trò dân gian | Biến thể "đá bóng, ném bóng với bạn ở sân gần nhà" |
| GAP-009 | Vừa | Dấu hiệu tiến bộ | 102 trên 161 biến thể (không tính nếp) chưa có giai đoạn; mỗi đợt 8 bài chỉ có 4 dấu hiệu; bảng mục tiêu có một mốc chung cho cả tiểu học, chưa có mầm non | Có mốc xem lại để trống | Giai đoạn cho hoạt động hay được xếp; tách mốc lớp 1–3 và 4–5 |
| GAP-010 | Vừa | Giá lớp học | 11 trên 14 loại lớp chưa có giá tham khảo có nguồn | Chưa so được với ngân sách | Khoảng giá theo Hà Nội, TP.HCM, tỉnh khác |
| GAP-011 | Vừa | Lịch năm học, nghỉ Tết, lịch thi theo tỉnh | Không có bảng; các ca thử gõ tay ngày Tết | Lịch dài có thể lệch tuần nghỉ | Bảng lịch năm học theo tỉnh, cập nhật mỗi tháng 8 |
| GAP-012 | Vừa | Hoạt động rèn chính cho TAM-01, TAM-04 | Hai yếu tố duy nhất trên 41 chưa có | Phục hồi tâm lý chỉ được rèn kèm | Hoạt động nhẹ, có chuyên gia tâm lý xem |
| GAP-013 | Vừa | Lego chưa được ghi là rèn chú ý | Kho nối HD04-01 với không gian, giải quyết vấn đề, kiên trì | Con cần rèn tập trung mà Lego không được ưu tiên | **Đã thêm** liên kết `DT-02-067`, chờ chủ sản phẩm duyệt; rà thêm vẽ, xếp hình, nhạc cụ |
| GAP-014 | Thấp | Nguồn cho tỷ lệ Family bar, sức chứa tải, số phút chơi | Đang ghi `đề xuất nội bộ` | Pal phải nói là chưa có nghiên cứu | Tìm nguồn hoặc hiệu chỉnh bằng phản hồi beta |
| GAP-015 | Cao | Con học quá tải, chán học, áp lực thi | 12 trên 51 tình huống bố mẹ kể (thử 500 ca, 28/12). Kho chưa có hướng xử lý; DV-A16 chưa có lựa chọn này | Thuật toán chỉ báo ngủ muộn, ít chơi, chưa tư vấn được nên bớt gì | Cách nhận ra quá tải theo cấp học, bớt gì trước, nói với con thế nào, khi nào cần gặp chuyên gia |
| GAP-016 | Vừa | Việc vận động cho con đang đau gối, cổ chân | Thử 500 ca: con đau gối 25 trên 39, đau cổ chân 24 trên 41 không đủ 3 ngày vận động mỗi tuần; con khỏe 30 trên 117 | Con chấn thương gần như chỉ còn việc ngồi | Bài thân trên, giãn cơ, bơi khi được phép; cần bác sĩ hoặc chuyên gia phục hồi duyệt |
| GAP-017 | Vừa | Tự tập nhạc cụ ở nhà; đạp xe chơi gần nhà | Nhạc cụ trong kho chỉ có dạng lớp; đạp xe hay bị loại vì cần nơi tổ chức | Con thích đàn hay đạp xe mà lịch gần như không có (nhạc 0, đạp xe 2–3 ca) | Biến thể "tự tập 15–20 phút với đàn sẵn có", "đạp xe quanh nhà với người lớn" |
| GAP-018 | Thấp | Dữ liệu chưa khớp nhau | HD04-02 (mạch điện, robotics) và HD06-09 (khám phá nghề) có buổi ngắn nhất dài hơn sức tập trung của mọi lớp nên không bao giờ được xếp; HD06-06:cho_ga_an ghi hợp cả buổi tối dù làm ngoài trời | Hai hoạt động bỏ không; có lịch cho gà ăn lúc 20 giờ | Thêm biến thể buổi ngắn; bỏ `toi` ở `tod` của HD06-06:cho_ga_an |

Cập nhật danh sách: sửa ở đây cho tới khi bảng trên Supabase chạy; khi đó nạp 18 dòng này làm dữ liệu đầu và thôi sửa file.
