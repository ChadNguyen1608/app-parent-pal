# Nội dung 6–11 tuổi: tổng quan và kiến thức chung

- **Giai đoạn:** G3 Tiểu học (6–11 tuổi), gồm hai chặng 6–8 và 9–11 tuổi
- **Người soạn:** AI (Claude) · **Trạng thái:** nháp · **Ngày tra cứu:** 28/10/2026
- **Cách làm:** 3 agent tìm nguồn theo 3 mảng; một agent khác mở lại từng nguồn và chấm (điểm kiểm chứng ghi trong `app-design-document/Database-design-document/knowledge/ref-kho-nguon.md`, mục 7); Claude tổng hợp. Chỉ dùng nhận định được chấm "khớp", hoặc "khớp một phần" đã sửa câu chữ theo ghi chú kiểm chứng.
- **Người duyệt:** chưa có. Cần bác sĩ nhi (sức khỏe, an toàn, dậy thì), chuyên gia tâm lý trẻ em (cảm xúc, ADHD, khó đọc), người am hiểu pháp luật giáo dục (thủ tục, quy định trường học).
- **Quy ước nguồn, nhãn, ký hiệu ○:** như `app-design-document/Database-design-document/knowledge/by-age/age-00-06-early-childhood/content-00-tong-quan-0-6-tuoi.md`, mục 1.

## 1. Cách đọc

| File | Nội dung |
|---|---|
| `content-00-tong-quan-6-11-tuoi.md` | Kiến thức dùng chung cho cả 6–11 tuổi (file này) |
| `content-01-tieu-hoc-dau-6-8-tuoi.md` | 6–8 tuổi: lớp 1–3 |
| `content-02-tieu-hoc-cuoi-9-11-tuoi.md` | 9–11 tuổi: lớp 4–5, chuẩn bị dậy thì và lên lớp 6 |

Thủ tục và quy định trường học (nhập học, học phí, BHYT học sinh, tiêm chủng, chương trình học, đánh giá, dạy thêm): `app-design-document/Database-design-document/knowledge/procedures/`.

**Khác với 0–6 tuổi:**
- **Không có danh sách mốc phát triển kiểu CDC** cho từng năm. CDC chỉ mô tả chung cho 6–8 và 9–11 tuổi [NG-093] [NG-094]. Vì vậy mục "Chưa cần kỳ vọng" ít hơn.
- **Các nguồn chia tuổi khác nhau:** CDC 6–8 và 9–11; Harvard 5–7 và 7–12; WHO 5–17; AASM 6–12; AAP nhiều trang ghi 5–12. Mỗi ý ghi đúng khoảng tuổi của nguồn.
- **Nhiều số liệu là của Mỹ** (CDC, AAP). Nội dung ghi rõ, không áp cho Việt Nam.

## 2. Ở tuổi này con cần gì (tóm tắt)

| Nhóm | Con cần |
|---|---|
| Nền | An toàn giao thông (đội mũ bảo hiểm, ngồi ghế sau ô tô), biết bơi trong chương trình an toàn, biết bảo vệ cơ thể, không bị đánh |
| 1 Sức khỏe | Ngủ 9–12 giờ; trung bình 60 phút vận động vừa đến mạnh mỗi ngày; **vận động tinh** (cầm bút, cắt, cài cúc; mục 11.4); ăn sáng; ít đường; khám định kỳ hằng năm; mắt, răng; theo dõi dậy thì |
| 2 Nhận thức | Đọc sách mỗi ngày; được để ý khi có dấu hiệu khó đọc |
| 3 Cảm xúc | Được để ý các dấu hiệu lo âu, buồn chán; được tìm trợ giúp sớm |
| 3 Cảm xúc, tự tin | Được an toàn, gắn kết, thấy mình làm được, được tự chọn (mục 8.3); không bị chấm điểm, so sánh |
| 4 Quan hệ | Bạn bè; lòng tự trọng hình thành từ gia đình |
| 5 Tự chủ | Rèn kỹ năng điều hành qua trò chơi; được hỗ trợ đúng nếu có ADHD |
| 6 Học tập | Cha mẹ quan tâm bài vở và việc ở trường |
| 7 Gia đình | Kỷ luật hướng dẫn, không trừng phạt; bữa cơm gia đình |
| 8 Trường học | Môi trường không bắt nạt |
| 11 Môi trường số | Kế hoạch dùng thiết bị của cả nhà; chưa dùng mạng xã hội |
| 12 Chơi | Trò chơi bài, cờ, vận động, âm nhạc |
| 14 Kỹ năng sống | Việc nhà theo tuổi; tiền tiêu vặt; **bơi, đạp xe an toàn; thuộc số điện thoại bố mẹ và số khẩn cấp; điện thoại liên lạc khi cần** (mục 11) |
| 17 Bước chuyển | Vào lớp 1, dậy thì, lên lớp 6 (trong file từng chặng) |

## 3. Nền — An toàn

### 3.1 Giao thông
`KT-2001` · Nhóm chính: Nền · Nhãn: `an_toàn`

- Tai nạn giao thông là **nguyên nhân tử vong hàng đầu** ở trẻ em và thanh niên **5–29 tuổi** trên thế giới. Đội mũ bảo hiểm khi đi xe đạp, xe máy là một trong các biện pháp bảo vệ trẻ [NG-106].
- Ở Mỹ, tai nạn xe cơ giới là nguyên nhân tử vong do thương tích không chủ ý phổ biến nhất ở trẻ 6–8 tuổi [NG-093] ○.
- **Luật Việt Nam** (Luật Trật tự, an toàn giao thông đường bộ 2024) [NG-107]:
  - **Người lái và người được chở** trên xe mô tô, xe gắn máy **phải đội mũ bảo hiểm**, cài quai đúng quy cách (Điều 33 khoản 2). Người lái và người được chở trên xe đạp máy cũng vậy (Điều 31 khoản 3).
  - Xe đạp, xe đạp máy chỉ được chở một người, **trừ trường hợp chở thêm một trẻ em dưới 7 tuổi** (Điều 31 khoản 1).
  - Người **đủ 16 tuổi** trở lên mới được điều khiển xe gắn máy ○ [NG-108].
- **Ô tô:**
  - CDC khuyên trẻ **ngồi ghế sau đến 12 tuổi** vì an toàn hơn ○ [NG-094].
  - Theo tin của Cục Cảnh sát giao thông về Nghị định 238/2026/NĐ-CP (hiệu lực 15/8/2026), **trẻ dưới 10 tuổi và cao dưới 1,35 m** không được ngồi cùng hàng ghế với người lái, và phải dùng thiết bị an toàn phù hợp ○ [NG-045].

### 3.2 Nước
`KT-2002` · Nhóm chính: Nền · Nhãn: `an_toàn`

- WHO: **dạy trẻ tuổi đi học bơi cơ bản, an toàn dưới nước và cách cứu hộ an toàn** là một cách phòng đuối nước, nhưng phải **chú trọng an toàn**: chương trình đã kiểm định, khu tập an toàn, sàng lọc học viên, tỷ lệ học viên trên huấn luyện viên hợp lý [NG-041].
- Bộ GD&ĐT ban hành **chương trình dạy bơi an toàn** (Quyết định 2993/QĐ-BGDĐT ngày 29/10/2025): 16 bài, mỗi bài 60–90 phút, có mục tiêu riêng cho tiểu học ○ [NG-109].
- **Việc cha mẹ có thể làm:** hỏi trường về chương trình dạy bơi; chọn lớp bơi có huấn luyện viên và khu tập an toàn. Phần chọn lớp là `đề xuất nội bộ`, dựa trên các điều kiện WHO nêu.

### 3.3 An toàn cơ thể
`KT-2003` · Nhóm chính: Nền · Nhóm phụ: 4 · Nhãn: `an_toàn`

AAP khuyên [NG-047]:
- Dạy con **tên đúng của mọi bộ phận cơ thể**, kể cả bộ phận sinh dục.
- **Trấn an con rằng cha mẹ sẽ lắng nghe và tin con** nếu con kể về những lần bị chạm không đúng.
- Ở Mỹ, khoảng **1 trên 3 bé gái và 1 trên 20 bé trai** bị xâm hại hoặc tấn công tình dục trước 17 tuổi (số liệu Mỹ).

Đường dây **111** (Tổng đài quốc gia bảo vệ trẻ em) qua lớp an toàn của app.

### 3.4 Không bạo lực
`KT-2004` · Nhóm chính: Nền · Nhóm phụ: 7 · Nhãn: `an_toàn`

- WHO (báo cáo 20/8/2025): có **bằng chứng khoa học rất mạnh** rằng phạt thân thể gây nhiều rủi ro cho sức khỏe của trẻ. Khoảng **1,2 tỷ trẻ 0–18 tuổi** bị phạt thân thể tại nhà mỗi năm [NG-105].
- Luật Trẻ em 2016 cấm bạo lực trẻ em [NG-049].
- Điều lệ trường tiểu học quy định giáo viên **không được xâm phạm thân thể học sinh** ○ [NG-118].
- Cách kỷ luật thay thế: mục 7.

## 4. Nhóm 1 — Sức khỏe và thể chất

### 4.1 Ngủ
`KT-2005` · Nhóm chính: 1

- **6–12 tuổi: 9–12 giờ** mỗi 24 giờ, đều đặn [NG-025].
- AAP khuyên **tắt mọi màn hình ít nhất 60 phút trước giờ ngủ** và **để thiết bị ngoài phòng ngủ của con** [NG-076]. Cố vấn Y tế Mỹ cũng khuyên hạn chế điện thoại, máy tính bảng ít nhất 1 giờ trước giờ ngủ và suốt đêm [NG-077].

### 4.2 Vận động
`KT-2006` · Nhóm chính: 1 · Nhóm phụ: 12

WHO, 5–17 tuổi [NG-028]:
- Trung bình **ít nhất 60 phút mỗi ngày** vận động vừa đến mạnh, chủ yếu là vận động ưa khí (chạy, bơi, đạp xe…).
- **Ít nhất 3 ngày mỗi tuần** có vận động mạnh và bài tập tăng sức mạnh cơ, xương.
- **Hạn chế thời gian ngồi yên**, nhất là thời gian giải trí trên màn hình.

### 4.3 Ăn uống
`KT-2007` · Nhóm chính: 1 · Nhóm phụ: 7

- WHO khuyên **người lớn và trẻ em** giữ **đường tự do dưới 10%** tổng năng lượng; giảm xuống **dưới 5%** thì có lợi thêm [NG-022].
- AAP: trẻ **ăn sáng** có chức năng não, trí nhớ và khả năng chú ý tốt hơn [NG-080].
- AAP: trẻ **ăn cùng gia đình ít nhất 3 lần mỗi tuần** có các lợi ích về thể chất, cảm xúc, xã hội và học tập. Đây là **mối liên quan**, không phải quan hệ nhân quả [NG-081].
- **Còn thiếu nguồn:** khẩu phần theo tuổi cho trẻ Việt Nam (Viện Dinh dưỡng Quốc gia).

### 4.4 Tăng trưởng
`KT-2008` · Nhóm chính: 1

- Từ 5 tuổi, WHO dùng **bộ tham chiếu tăng trưởng 5–19 tuổi (2007)**, chỉ số chính là **BMI theo tuổi** [NG-082]:
  - **thừa cân:** trên +1 độ lệch chuẩn;
  - **béo phì:** trên +2 độ lệch chuẩn;
  - **gầy:** dưới −2 độ lệch chuẩn; **gầy nặng:** dưới −3 độ lệch chuẩn.
- App tính chỉ số này khi phụ huynh nhập cân nặng, chiều cao. **Không chẩn đoán**; nằm ngoài ngưỡng thì gợi ý hỏi bác sĩ.

### 4.5 Răng
`KT-2009` · Nhóm chính: 1

- CDC: **trám bít hố rãnh** (sealant) ngăn **80% sâu răng trong 2 năm** ở răng hàm. Trẻ 6–11 tuổi không trám có số lỗ sâu ở răng hàm lớn thứ nhất **gần gấp 3 lần** (số liệu Mỹ) [NG-083].
- **Việc cha mẹ có thể làm:** hỏi nha sĩ về trám bít hố rãnh cho răng hàm vĩnh viễn. `đề xuất nội bộ`, dựa trên NG-083.
- **Còn thiếu nguồn hiện hành:** tần suất khám răng (AAPD 2013 ghi 6 tháng, đã cũ).

### 4.6 Mắt
`KT-2010` · Nhóm chính: 1

- AAPOS và AAO (2022): đo thị lực chính thức **trước 5 tuổi**; sau đó sàng lọc **mỗi 1–2 năm** ở trường hoặc khi khám định kỳ [NG-084].
- Báo cáo của Viện Hàn lâm Khoa học Mỹ (2024) khuyến nghị trẻ **ở ngoài trời 1–2 giờ mỗi ngày** để giảm cận thị [NG-085].

### 4.7 Khám định kỳ
`KT-2011` · Nhóm chính: 1

- AAP (Bright Futures): **khám sức khỏe định kỳ mỗi năm** từ 6 đến 11 tuổi; **đo huyết áp mỗi lần khám** [NG-088]. Đã có bản 2024 của lịch này, cần đối chiếu.
- Ở Việt Nam, trường kiểm tra sức khỏe đầu năm học mỗi năm một lần ○ [NG-330] (`app-design-document/Database-design-document/knowledge/procedures/procedure-chuong-trinh-mien-phi-cua-nha-nuoc.md`, KT-0921). Bệnh theo mùa: `app-design-document/Database-design-document/knowledge/seasonal/content-01-benh-theo-mua.md`.

### 4.8 Dậy thì
`KT-2012` · Nhóm chính: 1 · Nhóm phụ: 17

- **Tuổi thường gặp** (AAFP): bé gái **10–14 tuổi**, bé trai **12–16 tuổi** [NG-086].
- **Nên trao đổi với bác sĩ khi:**
  - bé gái có ngực phát triển và lông mu trước **8 tuổi** [NG-087] (AAFP ghi "7 hoặc 8 tuổi" [NG-086]);
  - bé trai có tinh hoàn hoặc dương vật to lên trước **9 tuổi** [NG-086] [NG-087].
- **Còn thiếu nguồn:** cách nói chuyện với con về dậy thì (AAP, UNESCO chưa đọc được).

### 4.9 Dấu hiệu cần cấp cứu
`KT-2013` · Nhóm chính: Nền · Nhóm phụ: 1 · Nhãn: `an_toàn`

NHS khuyên gọi cấp cứu khi trẻ [NG-091]:
- **khó thở**: thở rên hoặc hõm bụng dưới xương sườn khi thở;
- **môi hoặc da** rất nhợt, tím tái hoặc xám;
- **mềm oặt, lả đi**, không phản ứng như bình thường.

**Dấu hiệu viêm màng não** ở trẻ từ 5 tuổi [NG-092]: đau đầu dữ dội; cứng cổ và không nhìn được ánh sáng chói; phát ban **không mất đi khi ấn**; co giật lần đầu; lú lẫn, nói ngọng, nói không rõ ý. Không phải ai cũng có đủ các dấu hiệu này.

Ở Việt Nam: gọi **115**. Lớp an toàn của app xử lý trước.

## 5. Nhóm 2 — Đọc, và dấu hiệu khó đọc

### 5.1 Đọc sách
`KT-2014` · Nhóm chính: 2 · Nhóm phụ: 6

AAP [NG-097]:
- **Con thấy cha mẹ đọc** thì dễ cầm sách lên hơn.
- **Mọi thứ đều tính là đọc**: truyện, tiểu sử, tạp chí thiếu nhi, **truyện tranh**, cả công thức nấu ăn.
- **Sách là lựa chọn thay cho máy tính bảng, điện thoại.**

### 5.2 Dấu hiệu khó đọc
`KT-2015` · Nhóm chính: 2 · Nhãn: `hoàn_cảnh_đặc_biệt`

- NICHD (Mỹ) nêu các dấu hiệu của rối loạn đọc [NG-098]: khó đánh vần ghép âm; viết chính tả kém; đọc chậm; đọc to không có ngữ điệu; khó hiểu đoạn vừa đọc. Mỗi trẻ có thể có tổ hợp dấu hiệu khác nhau.
- Rối loạn đọc được chẩn đoán bằng **một loạt bài kiểm tra** do người có chuyên môn thực hiện [NG-098].
- **Việc cha mẹ có thể làm:** trao đổi với giáo viên và bác sĩ khi thấy các dấu hiệu kéo dài. `đề xuất nội bộ`.
- **Pal không chẩn đoán.** Các dấu hiệu trên chỉ là lý do để hỏi người có chuyên môn.

### 5.3 ADHD (tăng động giảm chú ý)
`KT-2022` · Nhóm chính: 5 · Nhóm phụ: 6 · Nhãn: `hoàn_cảnh_đặc_biệt`

- Hướng dẫn AAP 2019, với trẻ **6–11 tuổi** đã được chẩn đoán ADHD: điều trị đầu tay là **thuốc được FDA phê duyệt kết hợp với huấn luyện cha mẹ quản lý hành vi và/hoặc can thiệp hành vi trong lớp học, ưu tiên kết hợp cả hai**. Hỗ trợ ở trường là phần thiết yếu của kế hoạch [NG-099].
- **Pal không chẩn đoán và không bàn về thuốc hay liều thuốc.** Pal giúp cha mẹ chuẩn bị câu hỏi cho bác sĩ và phối hợp với nhà trường.
- **Còn thiếu nguồn:** dấu hiệu ADHD và khi nào nên đi đánh giá (trang CDC không có phần này trong bản đã kiểm).

## 6. Nhóm 3 — Cảm xúc và sức khỏe tâm thần
`KT-2016` · Nhóm chính: 3 · Nhãn: `an_toàn` (phần khẩn)

- Ở Mỹ (2023–2024), trong trẻ 3–17 tuổi: **11%** đang có chẩn đoán lo âu, **4%** trầm cảm, **8%** rối loạn hành vi [NG-100]. Số liệu Mỹ, chỉ để biết đây là chuyện không hiếm.
- **Dấu hiệu cha mẹ nên để ý** (AAP) [NG-101]:
  - thay đổi giấc ngủ, ăn uống, hoạt động xã hội, tính cách (dễ khóc, dễ giận, dễ bực);
  - đau đầu, đau bụng, mệt mỏi;
  - thu mình, tách khỏi mọi người;
  - tự nói xấu bản thân;
  - bỗng khó khăn với việc nhà, bài vở.
- **Bắt đầu tìm trợ giúp từ bác sĩ nhi** của con [NG-101].
- **Khi con rất đau khổ hoặc có ý nghĩ tự tử:** tìm trợ giúp y tế ngay, đến khoa cấp cứu nếu cần [NG-101]. Lớp an toàn của app xử lý (115).
- Khí chất của trẻ 5–12 tuổi: xem nguồn NG-016 (`app-design-document/Database-design-document/knowledge/by-age/age-00-06-early-childhood/content-00-tong-quan-0-6-tuoi.md`, mục 4.7).

## 7. Nhóm 7 — Kỷ luật
`KT-2017` · Nhóm chính: 7 · Nhóm phụ: Nền

- CDC (9–11 tuổi): **dùng kỷ luật để hướng dẫn và bảo vệ con, thay vì trừng phạt khiến con thấy mình tệ** ○ [NG-094].
- Không đánh con: mục 3.4. Nguyên tắc chung về kỷ luật tích cực: `content-00-tong-quan-0-6-tuoi.md`, mục 4.4.

## 8. Nhóm 4, 8 — Bạn bè, lòng tự trọng, bắt nạt

### 8.1 Lòng tự trọng
`KT-2018` · Nhóm chính: 3 (hình ảnh bản thân và tự tin; đổi từ nhóm 4 ngày 29/10/2026, bản đồ §9.2) · Nhóm phụ: 4, 7

AAP (trẻ 5–12 tuổi) [NG-103]:
- Lòng tự trọng của con **hình thành trước tiên trong gia đình**.
- **Khen cả nỗ lực**, không chỉ khen khi đạt mục tiêu.
- Giải thích rằng **thất bại là chuyện bình thường** của cuộc sống và việc học, con có thể học từ đó.
- **Để con tự làm việc** mà không bị kiểm tra liên tục.
- Khen **chân thành, cụ thể**, đúng việc con làm; tránh khen phóng đại. Bằng chứng "khen nỗ lực tốt hơn khen thông minh" chưa thống nhất: `app-design-document/Database-design-document/knowledge/foundations/content-02-co-che-tam-ly-trong-nuoi-day.md`, KT-40201.

### 8.3 Nhu cầu tâm lý và sự tự tin 6–11 tuổi
`KT-2028` · Nhóm chính: 3 (hình ảnh bản thân và tự tin) · Nhóm phụ: 4, 7 · Nhãn: `kiến_thức_nền` · Chưa kiểm chứng độc lập (thêm 29/10/2026)

Lăng kính 4 nhu cầu, cơ chế và nguồn đầy đủ: `app-design-document/Database-design-document/knowledge/foundations/content-01-nhu-cau-tam-ly-va-tu-tin.md`. Nhu cầu ở cột đầu là cách Parent-Pal xếp (`đề xuất nội bộ`).

| Nhu cầu | Cha mẹ làm |
|---|---|
| An toàn, đoán trước được | Trước mỗi bước chuyển (vào lớp 1, đổi trường, lên lớp 6): thăm trường, biết lịch một ngày [NG-281]; nếp sinh hoạt đều |
| Gắn kết và được ghi nhận | "Being connected to other people who care about them is important for children's self-esteem" [NG-300]; trẻ vẫn cần cha mẹ dù tự lập hơn [NG-306] |
| Năng lực | Khen nỗ lực và sự dũng cảm khi thử việc mới; khuyến khích thử lại; hướng dẫn qua tình huống khó với bạn [NG-300]. Giao việc vừa sức (mục 11.5) |
| Tự chủ | Để con tự làm bài, tự quản lý một phần thời gian, tiền tiêu vặt (mục 10) [NG-103] |

- **Con nhìn mình thế nào:** trẻ tự đánh giá sát thực tế hơn, niềm tin vào năng lực ở từng môn giảm dần qua tiểu học [NG-305]; trẻ so mình với bạn [NG-300]. Con nói "con kém môn X" là điều thường thấy; Pal gợi ý việc vừa sức để con có trải nghiệm làm được (`suy từ lý thuyết` [NG-252]).
- **So sánh:** trẻ ở nhóm năng lực thấp trong lớp dễ tổn thương nhất do so sánh [NG-279]. Cha mẹ so con với chính con.
- **Không chấm điểm tự tin**; quan sát theo từng việc (KT-40104). Dấu hiệu nên hỏi chuyên gia: mục 6 và KT-40105.

### 8.2 Bắt nạt
`KT-2019` · Nhóm chính: 8 · Nhóm phụ: 4, 11

UNICEF Việt Nam [NG-102]:
- **Dấu hiệu con có thể đang bị bắt nạt:** thương tích không rõ lý do; sợ đến trường; mất bạn; đồ đạc bị mất hoặc hỏng; điểm sa sút; bất an sau khi dùng điện thoại hoặc mạng.
- **Việc cha mẹ có thể làm:** **lắng nghe con một cách cởi mở, bình tĩnh**; hỏi trường có **chính sách chống bắt nạt** không; là **chỗ dựa** cho con.

## 9. Nhóm 11 — Môi trường số
`KT-2020` · Nhóm chính: 11 · Nhóm phụ: 1

- **AAP và WHO không đưa ra số giờ màn hình** cho trẻ đi học. WHO khuyên hạn chế thời gian giải trí trên màn hình [NG-028].
- AAP: lập **kế hoạch dùng thiết bị của cả nhà**, có **vùng và giờ không màn hình** như bàn ăn, lúc làm bài, trước khi ngủ [NG-079]. Cố vấn Y tế Mỹ cũng khuyên lập kế hoạch này [NG-077].
- **Mạng xã hội:**
  - AAP: trẻ đi học (5–10 tuổi) **chưa sẵn sàng có tài khoản mạng xã hội** [NG-078]. Với trẻ 11 tuổi: `áp tuổi liền kề`.
  - Ở Mỹ, **13 tuổi** thường là tuổi tối thiểu mà các nền tảng mạng xã hội đặt ra; **gần 40%** trẻ 8–12 tuổi ở Mỹ vẫn dùng mạng xã hội [NG-077].
- Ở Việt Nam, **89%** trẻ **12–17 tuổi** dùng internet (khảo sát 2022) [NG-110]. Số liệu cho tuổi lớn hơn: `áp tuổi liền kề`.
- Điện thoại để liên lạc: mục 11.3.

## 10. Nhóm 14 — Tiền tiêu vặt
`KT-2021` · Nhóm chính: 14

AAP [NG-104] (nguồn 2015, cần kiểm):
- Tiền tiêu vặt giúp con hiểu **giá trị của tiền**: tiết kiệm, lập ngân sách, lên kế hoạch.
- **Nói rõ trước** số tiền, mục đích và kỳ vọng.
- Trẻ đi học **chưa sẵn sàng tự mua đồ thiết yếu**; tiền tiêu vặt dành cho chi tiêu tùy ý.

## 11. Kỹ năng sống và vận động (bổ sung 28/10/2026)
> Claude tự tìm và tự mở lại nguồn; **chưa kiểm chứng độc lập** (`CLAUDE.md`). Mỗi mục viết theo dạng **việc cha mẹ làm**, kèm lý do có nguồn.

### 11.1 Bơi
`KT-2023` · Nhóm chính: Nền · Nhóm phụ: 14 · Nhãn: `an_toàn`
- **Việc làm:** cho con học bơi theo chương trình an toàn, có huấn luyện viên, khu tập an toàn; hỏi trường về chương trình dạy bơi. Học bơi **không thay** giám sát.
- **Vì sao:** WHO khuyến nghị mạnh dạy **kỹ năng bơi cơ bản và an toàn dưới nước cho trẻ từ 6 tuổi** [NG-207]. Chương trình dạy bơi an toàn của Bộ GD&ĐT (Quyết định 2993/QĐ-BGDĐT) đặt mục tiêu cho tiểu học: kiến thức cơ bản về phòng, chống đuối nước, **cứu đuối gián tiếp**; kỹ năng cơ bản về **bơi an toàn**, kỹ năng an toàn trong môi trường nước ○ [NG-109]. Học bơi không làm trẻ "miễn nhiễm" đuối nước [NG-205].
- Chi tiết: mục 3.2; `app-design-document/Database-design-document/knowledge/methods/content-12-boi-som.md`.

### 11.2 Đạp xe
`KT-2024` · Nhóm chính: 14 · Nhóm phụ: Nền
- **Việc làm:**
  - **mua mũ bảo hiểm** cùng lúc với xe; dạy con **đội đúng cách ở mọi lần đạp** [NG-244];
  - cho con tập ở **nơi không có xe cộ**, có người lớn trông [NG-244];
  - dạy luật: đi cùng chiều xe cộ, dừng và nhìn hai bên trước khi ra đường, dừng ở mọi giao lộ, ra hiệu bằng tay khi rẽ, nhìn vào mắt người lái trước khi đi qua đầu xe [NG-244];
  - **không đạp xe khi trời nhá nhem tối hoặc tối** [NG-244];
  - mỗi năm kiểm tra lốp, phanh, độ cao yên, tay lái cùng con [NG-244].
- **Khi nào cho con đạp xe ra đường:** AAP không nêu một tuổi cố định; tùy mật độ xe, độ chín chắn của con và mức hiểu luật giao thông [NG-244]. Ở Việt Nam, xe đạp chỉ được chở thêm một trẻ **dưới 7 tuổi** [NG-107].
- **Vì sao:** phần lớn chấn thương nặng xảy ra khi người đạp xe **bị xe cơ giới đâm**; đội mũ giúp giảm chấn thương đầu và tử vong [NG-244].
- Tuổi bắt đầu tập đạp xe hai bánh: **chưa có nguồn đã kiểm**. `đề xuất nội bộ`: tập khi con muốn, ở chỗ an toàn.

### 11.3 Điện thoại để liên lạc; số khẩn cấp
`KT-2025` · Nhóm chính: 11 · Nhóm phụ: Nền
- **Việc làm, theo thứ tự:**
  1. **Cho con thuộc** địa chỉ nhà và **số điện thoại của bố mẹ** [NG-250].
  2. **Dạy con các số khẩn cấp** và khi nào gọi: **113** công an, **114** cứu hỏa, cứu nạn, **115** cấp cứu y tế ○ [NG-251]; **111** tổng đài bảo vệ trẻ em (quy tắc của dự án). Tập trước câu trả lời cho các câu hỏi thường gặp: chuyện gì xảy ra, con đang ở đâu, ai cần giúp [NG-250].
  3. **Khi cần một thiết bị để liên lạc:** bắt đầu bằng **điện thoại cục gạch** (chỉ gọi, nhắn tin) hoặc **đồng hồ** có nghe gọi [NG-245] [NG-246].
  4. **Khi lên điện thoại thông minh:** bắt đầu chậm: ít ứng dụng, không trình duyệt, giới hạn thời gian chặt; mở dần khi con có trách nhiệm hơn; vài tuần trò chuyện lại một lần [NG-246]. Cài đặt kiểm soát, bộ lọc, hẹn giờ **cùng với con**, giải thích lý do [NG-245]. Đưa vào kế hoạch dùng thiết bị của cả nhà [NG-079].
- **Tuổi nào:** AAP: nghiên cứu **không chỉ ra một tuổi phù hợp nhất**; quyết định theo độ sẵn sàng, độ chín chắn và **nhu cầu thực tế** của con [NG-246]. Mạng xã hội: AAP khuyên **đợi đến 13 tuổi** [NG-246].
- **Câu hỏi để bố mẹ cân nhắc** (AAP): con đã nghĩ sẽ dùng điện thoại vào việc gì; điểm mạnh, khó khăn riêng của con; dấu hiệu nào cho thấy con dùng có trách nhiệm [NG-245].

### 11.4 Vận động tinh: cầm bút, cắt, cài cúc
`KT-2026` · Nhóm chính: 1 · Nhóm phụ: 5
- **Đến 6–8 tuổi, trẻ thường tự mặc quần áo, tự buộc dây giày** (CDC) ○ [NG-093].
- **Việc làm ở nhà** (chuyên viên hoạt động trị liệu, dịch vụ trị liệu trẻ em của NHS Anh) [NG-247]:
  - **nhặt đồ nhỏ bằng ngón cái và ngón trỏ**: kẹp quần áo, Lego, xâu hạt, xâu mì ống;
  - **nặn đất**: lăn, bóp, đập, giấu đồ nhỏ trong đất nặn cho con tìm;
  - **cầm bút** giữa đầu ngón cái và đầu ngón trỏ ("như mỏ chim"); có thể dùng bút ngắn, to, bút tam giác, đệm cầm bút;
  - **cắt kéo**: hai khuỷu tay đặt trên bàn, mở kéo rộng, đóng hết; bắt đầu bằng đường thẳng to;
  - **viết**: dùng giấy có dòng, lề để con canh cỡ chữ; để cách một ngón tay giữa các chữ; học hình chữ bằng nhiều giác quan (viết lên không trung, nhắm mắt viết).
  - Tự cài cúc, kéo khóa, buộc dây giày: để con tự làm hằng ngày, không làm hộ. `đề xuất nội bộ`.
- **Khi nào hỏi chuyên gia:** làm theo các cách trên **ít nhất 12 tuần** mà con vẫn rất khó khăn thì hỏi về **hoạt động trị liệu** (occupational therapy) [NG-247]. Ở Việt Nam: hỏi bác sĩ nhi hoặc khoa phục hồi chức năng. `đề xuất nội bộ`.
- Học nhạc cụ cũng rèn chú ý và tự theo dõi (Harvard) [NG-096].

### 11.5 Việc nhà theo tuổi
`KT-2027` · Nhóm chính: 14
AAP (2024) [NG-249]:

| Tuổi | Việc nhà gợi ý |
|---|---|
| 5–7 | Tự dọn giường; dọn bàn trước và sau bữa ăn; lau bụi, quét nhà; phân loại quần áo |
| 8–10 | Các việc trên, thêm hút bụi, giúp nấu bữa tối, tự làm bữa phụ |
| 11–12 | Thêm dọn bếp, thay ga giường, xếp bát đĩa, giặt và gấp quần áo; nấu món đơn giản có người lớn trông |

- **Cách giao việc:** nói rõ việc hằng ngày, hằng tuần; dùng bảng việc; **mỗi lần thêm một việc**; **khen nỗ lực**; giữ nếp đều đặn; họp gia đình xem lại [NG-249].
- **Vì sao:** việc nhà dạy kỹ năng sống, cách hợp tác; góp sức giữ nhà cửa giúp con tự tin hơn về bản thân [NG-249].
- Tiền tiêu vặt: mục 10.

## Chưa có nội dung có nguồn
- **9 Bạn bè, cộng đồng** (ngoài phần bắt nạt).
- **10 Điều kiện sống.**
- **13 Giá trị đạo đức.**
- **16 Năng lực công dân.**
- **3 Cảm xúc:** cách giúp con điều chỉnh cảm xúc (trang AAP không mở được).
- **6 Học tập:** bài tập về nhà (chưa có nguồn AAP; chỉ có nguồn thứ cấp chưa kiểm).
- **1 Sức khỏe:** dinh dưỡng theo khẩu phần Việt Nam; tần suất khám răng hiện hành.
