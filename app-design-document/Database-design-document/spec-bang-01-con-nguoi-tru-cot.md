> ⚠️ **NỘI DUNG CŨ HƠN EXCEL BẢNG 01 v5** (đánh dấu 25/11/2026, cập nhật 24/12/2026).
> - **Hệ mã trong file này vẫn đúng** (NM-/TT- cho trụ cột; THAN/TAM/DUC/TQ/TD/GT/DS cho yếu tố). Bảng đổi mã ở **mục 8** vẫn là bảng chuẩn để đổi mã từ spec v1, v2.
> - **Nội dung đã cũ:** thiếu **TD-08 Cảm thụ thẩm mỹ & Nghệ thuật** và **TD-09 Điều hòa sự chú ý** (thêm 24/12/2026, D-97; tổng là **41** yếu tố, không phải 39; TT-02 có 9 yếu tố); chưa có phần **mở rộng định nghĩa TAM-02** (gồm biểu đạt bản thân) và **GT-02** (nhận phần biểu đạt, thay cho yếu tố "Tự tin" riêng); một số tên, định nghĩa, cảnh báo đã được chỉnh trong Excel.
> - **Tên đổi 24/12/2026** (mã giữ nguyên): THAN-04 "Hệ thần kinh & Giác quan" → "Xử lý cảm giác & Điều phối cảm giác – vận động"; TD-08 viết hoa "Nghệ thuật"; DS-08 "Cân bằng số (Digital Wellbeing)" → "Cân bằng số". Tên cũ lưu ở `ten_cu` trong `knowledge.yeu_to.v5.json`.
> - **Định nghĩa đổi 24/12/2026** (D-99, D-100): cột Định nghĩa của Excel nay lấy nguyên văn từ Factor Registry v1.0.7, cả 41 định nghĩa đã duyệt. Thay đổi đáng chú ý: THAN-04 không còn gồm điều hòa thần kinh tự chủ; TAM-03 không còn gồm kiểm soát chú ý (thuộc TD-09); TD-08 gồm cả kỹ thuật, sáng tạo và trình diễn nghệ thuật. Vận động tinh thuộc THAN-04, không thuộc THAN-03. Bảng ở mục dưới còn câu cũ.
> - Nguồn chuẩn: Excel `human-review-table/cau-truc-bang-01-con-nguoi.xlsx` (bản v5). Quy ước chung: `spec-khung-du-lieu-theo-lop-agent.md`.

# Bảng 01 – Con người & Trụ cột (bản chuẩn v1)

Ngày: 23/11/2026 · Trạng thái: **bản để duyệt**
Thay thế mục 3 của `spec-kien-truc-tong-the-v2.md` (các bảng khác trong v2 vẫn giữ nguyên, chỉ cần đổi mã theo mục 8).
**Mã đóng băng từ bản này.** Sau khi duyệt, không đổi mã nữa. Nếu chuyển yếu tố sang trụ cột khác thì giữ nguyên mã cũ.

**Ký hiệu nguồn cho nội dung trong bảng**
- `[CN x.x]`: Cẩm nang Tầng Nền móng Thân – Tâm – Đức v2, mục x.x
- `[KNL #n]`: Khung Năng lực 25 kỹ năng, kỹ năng số n
- `[T1]`, `[T2]`, `[T3]`: file Trụ cột Nền móng 1, 2, 3
- `[3T P4]`: Hệ thống giáo dục 3 tầng v5, Phần 4
- `[NG-xxx]`: mã nguồn trong kho nguồn đang có của project
- `đề xuất nội bộ`: viết mới trong bản này, chưa có nguồn, cần duyệt

Các tài liệu CN, KNL, T1–T3 hiện **chưa trích nguồn**. Vì vậy nội dung lấy từ đó được xem là `chưa gắn nguồn`, không phải `có nguồn trực tiếp`.

---

## 1. Cấu trúc và hệ mã

```
Tầng (2)
 └─ Trụ cột (7)
     └─ Yếu tố (39)
```

| Cấp | Quy tắc mã | Ví dụ |
|---|---|---|
| Tầng | `NM` = Nền móng · `TT` = Thực thi | `TT` |
| Trụ cột | `NM-01…03` · `TT-01…04` | `TT-02` = Tư duy & Học tập |
| Yếu tố | Tiền tố theo trụ cột + số thứ tự | `TD-01` = Tò mò |
| Đường dẫn đầy đủ | `Trụ cột › Yếu tố` | `TT-02 › TD-01` |

| Tầng | Mã trụ cột | Trụ cột | Tiền tố yếu tố | Số yếu tố |
|---|---|---|---|---|
| Nền móng | NM-01 | Thể chất & Sinh học (Thân) | THAN | 5 |
| | NM-02 | Tâm lý & Cảm xúc (Tâm) | TAM | 5 |
| | NM-03 | Giá trị sống & Nhân cách (Đức) | DUC | 5 |
| Thực thi | TT-01 | Tự chủ & Kỷ luật cá nhân | TQ | 4 |
| | TT-02 | Tư duy & Học tập (Trí) | TD | 7 |
| | TT-03 | Tương tác & Dẫn dắt (Xã hội) | GT | 5 |
| | TT-04 | Thực thi, Đời sống & Công nghệ | DS | 8 |
| | | | **Tổng** | **39** |

**Câu hỏi của mỗi tầng**
- **Nền móng:** Con có khỏe, vững vàng và tử tế không? Đây là gốc rễ để tồn tại, ổn định và làm người.
- **Thực thi:** Con có tự quản, học, hợp tác và sống độc lập được không? Đây là công cụ để hành động.

**Quan hệ giữa hai tầng:** Nền móng đỡ Thực thi. Khi Thân hoặc Tâm suy yếu, mọi kỹ thuật ở Tầng Thực thi giảm hiệu quả. Ảnh hưởng ngược chiều (ví dụ quản lý thời gian ảnh hưởng giấc ngủ) được ghi bằng liên kết `liên quan` giữa các yếu tố.

---

## 2. Khuôn dữ liệu của Bảng 01

### 2.1 Cấp trụ cột
| Trường | Nội dung |
|---|---|
| `ma`, `ten`, `tang` | |
| `dinh_nghia` | 1–2 câu: trụ cột này là gì |
| `gom` | Trụ cột bao gồm những gì |
| `khong_gom` | Những gì không thuộc trụ cột này, và nó nằm ở đâu (mã) |
| `muc_tieu_dau_ra` | Khi trụ cột hoàn thiện, người đó hành xử thế nào |
| `thach_thuc_so_ai` | Những gì đang tấn công trụ cột này. Bảng 03 và 04 dùng trường này để chọn cách hóa giải |
| `canh_bao` | Sàng lọc nhanh, chia 3 mức (mục 2.3) |
| `nguon`, `nhan_bang_chung` | |

### 2.2 Cấp yếu tố
`ma` · `ten` · `tru_cot` · `dinh_nghia` · `gom` · `khong_gom` · `nhan` (⚑ 🌐 🔧) · `lien_quan` · `dung_cong_cu` · `khung_tuoi` · `canh_bao` *(để sau, mặc định dùng của trụ cột)* · `nguon` · `nhan_bang_chung`

### 2.3 Ba mức cảnh báo
Mục này là **sàng lọc nhanh**, không phải chẩn đoán.

| Mức | Ý nghĩa | Hệ thống làm gì | Yêu cầu nguồn |
|---|---|---|---|
| 🟡 Hổng kỹ năng | Biểu hiện lặp lại, nên chọn làm trọng tâm rèn luyện | Gợi ý hoạt động (Bảng 03), kỹ thuật (Bảng 04) | Đề xuất nội bộ được |
| 🟠 Nên hỏi chuyên gia | Kéo dài, ảnh hưởng sinh hoạt, học tập hoặc quan hệ | Ghi rõ nên gặp ai | **Bắt buộc có nguồn** |
| 🔴 Cần hỗ trợ ngay ⚑ | Nguy hiểm đến tính mạng, an toàn | Dừng mọi gợi ý rèn luyện, đưa số hỗ trợ: 115 (cấp cứu), 113 (công an), 111 (bảo vệ trẻ em) | **Bắt buộc có nguồn** |

Quy tắc chung:
- Một lần quan sát không đủ để kết luận.
- "Chưa quan sát được" khác với "chưa làm được".
- Phải xét theo độ tuổi. Ví dụ trẻ 4–5 tuổi nói dối là hiện tượng thường gặp trong phát triển.

---

## 3. Tầng Nền móng

### NM-01 · THỂ CHẤT & SINH HỌC (THÂN)

**Định nghĩa.** Bộ máy sinh học và nguồn năng lượng gốc. Thân cung cấp nhiên liệu, phục hồi, vận động và tự bảo vệ cơ thể, tạo điều kiện sinh lý để não bộ học tập và điều tiết cảm xúc. `[CN 1.1]` `[T1 P1]`

| Gồm | Không gồm (nằm ở đâu) |
|---|---|
| Dinh dưỡng, giấc ngủ, vận động, giác quan và điều hòa căng thẳng ở mức cơ thể (thở, thả lỏng), vệ sinh, phòng bệnh, an toàn thân thể, sinh tồn, ranh giới cơ thể và phòng xâm hại | Gọi tên và điều tiết cảm xúc → NM-02 · Kỷ luật giữ nề nếp → TT-01 · Thói quen dùng thiết bị → DS-08 · An toàn trên mạng → DS-07 · Chẩn đoán, điều trị, thuốc → ngoài phạm vi |

**Mục tiêu đầu ra** `[CN 1.1]`
- Có thể lực bền bỉ, sức đề kháng tốt, năng lượng ổn định suốt ngày.
- Tự giữ được giấc ngủ, nhịp sinh hoạt và chế độ ăn lành mạnh.
- Biết lắng nghe tín hiệu cơ thể và có kỹ năng tự bảo vệ cơ bản.

**Thách thức thời đại số & AI** `[CN 1.1]`
- Lối sống ngồi nhiều, ít vận động, ít ra ngoài trời.
- Ánh sáng xanh và thức khuya làm rối nhịp sinh học, thiếu ngủ.
- Đồ ăn siêu chế biến, nhiều đường.
- Ngồi màn hình lâu gây căng thẳng thần kinh và mỏi cơ thể.

**Cảnh báo**
| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Thường mệt, ngủ gật trên lớp, khó dậy buổi sáng | đề xuất nội bộ |
| 🟡 | Cáu gắt khi đói; ăn rất ít rau hoặc đòi đồ ngọt liên tục | đề xuất nội bộ |
| 🟡 | Hầu như không vận động ngoài trời trong ngày | đề xuất nội bộ |
| 🟠 | Dậy thì sớm: bé gái có ngực phát triển và lông mu trước 8 tuổi; bé trai có tinh hoàn hoặc dương vật to lên trước 9 tuổi → trao đổi bác sĩ | [NG-086] [NG-087] |
| 🟠 | Thay đổi cân nặng rõ rệt, ngáy hoặc ngừng thở khi ngủ | **cần nguồn** |
| 🔴 | Khó thở (thở rên, hõm bụng dưới xương sườn); môi hoặc da tím tái, xám; mềm oặt, lả đi → gọi 115 | [NG-091] |
| 🔴 | Dấu hiệu bị xâm hại thân thể → gọi 111 | **cần nguồn** (bản cũ có mục an toàn) |

---

### NM-02 · TÂM LÝ & CẢM XÚC (TÂM)

**Định nghĩa.** Hệ điều hành nội tâm và hệ miễn dịch tinh thần. Tâm giúp con người cảm thấy an toàn, hiểu và điều tiết cảm xúc, giữ được sự chú ý, đứng dậy sau thất bại và sống bình an. `[CN 1.1]` `[T2 P1]`

| Gồm | Không gồm |
|---|---|
| Gắn bó và an toàn tâm lý (gồm bắt nạt, bạo lực lời nói, thao túng), tự nhận thức, điều tiết cảm xúc và sự chú ý, phục hồi, bình an và biết ơn | Điều hòa căng thẳng bằng cơ thể → THAN-04 · Kỷ luật, hoàn thành việc, kiên trì theo mục tiêu → TT-01 · Kỹ năng lắng nghe người khác → GT-01 · Chẩn đoán rối loạn tâm lý → ngoài phạm vi |

**Mục tiêu đầu ra** `[CN 1.1]`
- Cảm thấy an toàn, bình an từ bên trong, tin vào giá trị của bản thân.
- Nhận ra và làm chủ cảm xúc tiêu cực thay vì bị cảm xúc điều khiển.
- Phục hồi nhanh sau thất bại và giữ được sự tập trung sâu.

**Thách thức thời đại số & AI** `[CN 1.1]`
- Quen với phần thưởng tức thì của video ngắn, không chịu được sự nhàm chán.
- Lo âu và tự ti vì so sánh trên mạng xã hội.
- Cô đơn giữa kết nối ảo, ít giao tiếp mặt đối mặt.
- Gắn giá trị bản thân với lượt thích.

**Cảnh báo**
| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Hay bùng nổ cơn giận vì chuyện nhỏ, lâu mới bình tĩnh lại | đề xuất nội bộ · `[3T P4]` |
| 🟡 | Sợ sai, không dám thử việc mới; bỏ cuộc ngay khi thua | `[3T P4]` |
| 🟡 | Không chịu được vài phút không có thiết bị | đề xuất nội bộ |
| 🟠 | Thay đổi đáng lo (mất hứng thú, tránh bạn bè) kéo dài vài tuần trở lên → tìm trợ giúp chuyên môn | [NG-395] |
| 🔴 | Có ý nghĩ tự tử; tự làm hại bản thân | [NG-395] |
| 🔴 | Nói muốn chết, tuyệt vọng; lên kế hoạch tìm cách chết; nói lời tạm biệt, cho đi đồ quan trọng → hỏi thẳng, ở bên con, gọi 115 / 111. Quy tắc "vài tuần" không áp dụng ở mức này | [NG-402] [NG-403] |

---

### NM-03 · GIÁ TRỊ SỐNG & NHÂN CÁCH (ĐỨC)

**Định nghĩa.** La bàn đạo đức và bản sắc làm người. Đức là hệ giá trị định hướng mọi năng lực, để năng lực tạo ra điều tốt cho bản thân và người khác. `[CN 1.1]` `[T3 P1]`

| Gồm | Không gồm |
|---|---|
| Trung thực và liêm chính (kể cả khi dùng AI), trách nhiệm cá nhân, trắc ẩn (kể cả khi ẩn danh), tôn trọng và công bằng, mục đích sống | Kỹ năng lắng nghe, giao tiếp → TT-03 · Điều phối nhóm → GT-05 · Kỹ năng dùng AI → DS-06 · Lộ trình chọn nghề → TQ-02, DS-01 |

**Mục tiêu đầu ra** `[CN 1.1]`
- Sống trung thực, nhất quán giữa nghĩ, nói và làm, kể cả khi không ai giám sát.
- Chịu trách nhiệm với lựa chọn của mình và tôn trọng sự khác biệt.
- Tìm thấy lẽ sống và có ý thức đóng góp cho cộng đồng.

**Thách thức thời đại số & AI** `[CN 1.1]`
- Gian lận, sao chép thụ động bằng AI.
- Vô cảm và bạo lực lời nói khi ẩn danh.
- Mất phương hướng về giá trị bản thân khi máy móc làm thay con người.

**Cảnh báo**
| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Thường xuyên nói dối để tránh bị phạt, đổ lỗi cho người khác (xét theo tuổi) | đề xuất nội bộ · `[T3 P2]` |
| 🟡 | Chế giễu, loại bạn khỏi nhóm; bình luận ác ý trên mạng | đề xuất nội bộ |
| 🟡 | Nộp bài do AI làm như bài của mình | đề xuất nội bộ |
| 🟠 | Lặp lại hành vi bắt nạt, làm tổn thương người khác hoặc con vật | **cần nguồn** |
| 🔴 | Hành vi bạo lực gây thương tích → chuyển sang lớp an toàn | **cần nguồn** |

---

## 4. Tầng Thực thi

Phần lớn nội dung ở tầng này là **viết mới** (`đề xuất nội bộ`), vì các file hiện có chỉ mô tả theo 5 trụ cột cũ.

### TT-01 · TỰ CHỦ & KỶ LUẬT CÁ NHÂN

**Định nghĩa.** Năng lực tự điều khiển hành vi của bản thân để làm việc cần làm, đúng lúc, đều đặn và đến cùng mà không cần người khác nhắc. `đề xuất nội bộ`

| Gồm | Không gồm |
|---|---|
| Kỷ luật và thói quen, mục tiêu và kế hoạch cá nhân, quản lý thời gian, kiên trì và hoàn tất | Điều tiết cảm xúc, chịu nhàm chán → TAM-03 · Năng lượng sinh học → NM-01 · Ra quyết định, quản lý dự án, thích nghi → TT-04 · Cách học, tự học → TD-07 |

**Mục tiêu đầu ra** `đề xuất nội bộ`
- Tự bắt đầu và hoàn thành việc của mình mà không cần nhắc.
- Giữ được thói quen tốt kể cả khi không thích.
- Biết chia mục tiêu lớn thành bước nhỏ và sắp xếp thời gian hợp lý.
- Theo đuổi mục tiêu dài hạn dù gặp nhàm chán hay khó khăn.

**Thách thức thời đại số & AI** `đề xuất nội bộ`
- Thông báo liên tục làm vỡ sự tập trung.
- Giải trí vô tận (cuộn mãi không hết) cạnh tranh trực tiếp với việc cần làm.
- Trì hoãn bằng thiết bị.
- Phụ thuộc ứng dụng nhắc nhở, không tự nhớ việc.

**Cảnh báo**
| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Phải nhắc nhiều lần mới làm; thường bỏ dở việc | đề xuất nội bộ |
| 🟡 | Dồn việc sát hạn; không ước lượng được việc mất bao lâu | đề xuất nội bộ |
| 🟠 | Khó tập trung, hiếu động hoặc bốc đồng rõ rệt, kéo dài, xảy ra cả ở nhà lẫn ở trường, ảnh hưởng học tập và quan hệ → trao đổi bác sĩ | **cần nguồn** (tiêu chí sàng lọc ADHD) |
| 🔴 | — | |

---

### TT-02 · TƯ DUY & HỌC TẬP (TRÍ)

**Định nghĩa.** Năng lực tiếp nhận, xử lý thông tin và tạo ra hiểu biết mới. Năng lực này bắt đầu từ **sự tò mò**, dùng **ngôn ngữ** làm công cụ, đi tới tư duy bậc cao và tự học suốt đời. `đề xuất nội bộ`

**Thứ tự các yếu tố trong trụ cột này có chủ đích:**
```
Tò mò (khởi động)  →  Ngôn ngữ & đọc hiểu (công cụ)
                   →  Phản biện · Sáng tạo · Hệ thống · Giải quyết vấn đề (xử lý)
                   →  Tự học (tự vận hành)
```
Sự tò mò là "chìa khóa đề nổ máy" của cả quá trình học. Không có tò mò, các kỹ thuật học tập ở Bảng 04 dễ biến thành nhồi nhét.

| Gồm | Không gồm |
|---|---|
| Tò mò, ngôn ngữ và đọc hiểu, phản biện, sáng tạo, hệ thống và logic, giải quyết vấn đề, tự học (cách học, tự biết mình hổng ở đâu, học cùng AI) | Nội dung môn học → ngoài phạm vi Bảng 01 · Lập kế hoạch thời gian học → TQ-02, TQ-03 · Ra quyết định trong hành động → DS-01 · Kỹ năng dùng công cụ số → DS-06 · Liêm chính khi dùng AI → DUC-01 |

**Mục tiêu đầu ra** `đề xuất nội bộ`
- Luôn muốn biết "tại sao" và tự đi tìm câu trả lời.
- Đọc hiểu, diễn đạt được ý của mình.
- Kiểm chứng thông tin trước khi tin.
- Nhìn thấy mối liên hệ giữa các sự việc, tìm ra nguyên nhân gốc.
- Tự học được một kỹ năng mới.

**Thách thức thời đại số & AI** `đề xuất nội bộ`
- Câu trả lời có sẵn ngay lập tức làm mất động lực tò mò.
- Để AI suy nghĩ thay mình.
- Đọc lướt thay cho đọc sâu.
- Nhiễu thông tin, tin giả.

**Cảnh báo**
| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Ít hỏi, ít hứng thú khám phá điều mới | đề xuất nội bộ |
| 🟡 | Học vẹt, không giải thích lại được bằng lời của mình | `[3T 2B #10]` |
| 🟡 | Chép nguyên câu trả lời của AI, không kiểm chứng | đề xuất nội bộ |
| 🟠 | Dấu hiệu khó đọc kéo dài: khó đánh vần ghép âm, viết chính tả kém, đọc chậm, đọc to không ngữ điệu, khó hiểu đoạn vừa đọc → trao đổi giáo viên, bác sĩ | [NG-098] |
| 🟠 | Chậm nói, chậm hiểu so với mốc tuổi | **cần nguồn** (bản cũ có mốc ngôn ngữ) |
| 🔴 | — | |

---

### TT-03 · TƯƠNG TÁC & DẪN DẮT (XÃ HỘI)

**Định nghĩa.** Năng lực kết nối, phối hợp và tạo ảnh hưởng tích cực lên người khác. `[KNL Trụ cột 3]`

| Gồm | Không gồm |
|---|---|
| Lắng nghe, giao tiếp và diễn đạt, hợp tác, đàm phán và giải quyết xung đột, dẫn dắt | Lòng trắc ẩn, tôn trọng (giá trị) → NM-03 · Cảm giác an toàn trong quan hệ → TAM-01 · Ngôn ngữ nền → TD-02 · Trách nhiệm cá nhân → DUC-02 |

**Mục tiêu đầu ra** `đề xuất nội bộ`
- Lắng nghe để hiểu, không chỉ để đáp.
- Nói rõ điều mình nghĩ và mình cần, phù hợp với người nghe.
- Làm việc nhóm, giải quyết bất đồng bằng đối thoại.
- Biết đứng ra điều phối khi cần.

**Thách thức thời đại số & AI** `đề xuất nội bộ`
- Giao tiếp qua màn hình làm giảm khả năng đọc nét mặt, giọng nói.
- Xung đột dễ leo thang trên mạng.
- Nhóm chat có thể dùng để loại trừ người khác.
- Có xu hướng tránh nói chuyện trực tiếp.

**Cảnh báo**
| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Hay ngắt lời, không chờ đến lượt | đề xuất nội bộ |
| 🟡 | Giải quyết bất đồng bằng đánh, la hét hoặc bỏ đi | đề xuất nội bộ |
| 🟡 | Khó tham gia vào nhóm chơi | đề xuất nội bộ |
| 🟠 | Không có bạn, bị cô lập kéo dài | **cần nguồn** |
| 🟠 | Khó khăn giao tiếp rõ rệt so với bạn cùng tuổi | **cần nguồn** |
| 🔴 | Bị bắt nạt hoặc bắt nạt người khác có yếu tố bạo lực → chuyển TAM-01, lớp an toàn | **cần nguồn** |

---

### TT-04 · THỰC THI, ĐỜI SỐNG & CÔNG NGHỆ

**Định nghĩa.** Năng lực biến ý định thành kết quả trong đời sống thực: ra quyết định, quản lý nguồn lực, thích nghi, tự lập sinh hoạt, quản lý tiền và làm chủ công nghệ một cách an toàn. `đề xuất nội bộ`

| Gồm | Không gồm |
|---|---|
| Ra quyết định, quản lý nguồn lực và dự án, thích nghi, tự lập sinh hoạt, tài chính, công nghệ và AI, an toàn số, cân bằng số | Kỷ luật, kế hoạch cá nhân, quản lý thời gian → TT-01 · Liêm chính khi dùng AI → DUC-01 · Đánh giá độ tin cậy thông tin khi học → TD-03 · An toàn thân thể → THAN-05 |

**Mục tiêu đầu ra** `đề xuất nội bộ`
- Tự lo được sinh hoạt của mình theo tuổi.
- Ra quyết định có cân nhắc và chịu hệ quả.
- Quản lý được tiền và đồ dùng.
- Dùng công nghệ và AI như công cụ, an toàn, và biết dừng.

**Thách thức thời đại số & AI** `đề xuất nội bộ`
- Lừa đảo trực tuyến, người lạ tiếp cận qua mạng.
- Thiết kế gây nghiện của ứng dụng, trò chơi.
- Thanh toán một chạm, mua vật phẩm trong game.
- Dịch vụ làm thay khiến trẻ mất kỹ năng tự lập.

**Cảnh báo**
| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Không tự làm được việc vừa sức với tuổi | đề xuất nội bộ |
| 🟡 | Tiêu hết tiền ngay khi có | đề xuất nội bộ |
| 🟡 | Không tự dừng được khi đang dùng thiết bị | đề xuất nội bộ |
| 🟠 | Dùng thiết bị ảnh hưởng kéo dài đến giấc ngủ, học tập, quan hệ | **cần nguồn** |
| 🟠 | Tiêu số tiền lớn trong game, ứng dụng mà gia đình không biết | đề xuất nội bộ |
| 🔴 | Người lạ trên mạng xin ảnh riêng tư, hẹn gặp, đe dọa hoặc tống tiền → gọi 111 / 113 | **cần nguồn** (bản cũ có hoạt động HD-0119) |

---

## 5. Danh sách 39 yếu tố

Nhãn: ⚑ An toàn · 🌐 Số/AI · 🔧 Năng lực công cụ.

### NM-01 Thân
| Mã | Yếu tố | Định nghĩa ngắn | Không gồm | Nhãn |
|---|---|---|---|---|
| THAN-01 | Dinh dưỡng & chuyển hóa | Ăn gì, bao nhiêu, nước, kiểm soát đường và đồ siêu chế biến | Giằng co bữa ăn → TAM-03, MT-2 | |
| THAN-02 | Giấc ngủ & nhịp sinh học | Thời lượng, giờ giấc ổn định, ánh sáng sáng sớm, tránh ánh sáng xanh trước khi ngủ | Thói quen dùng thiết bị → DS-08 | 🌐 |
| THAN-03 | Vận động & thể lực | Vận động thô, tinh; sức bền, sức mạnh, dẻo dai | | |
| THAN-04 | Hệ thần kinh & giác quan | Xử lý giác quan; điều hòa căng thẳng bằng cơ thể | Gọi tên, điều tiết cảm xúc → TAM-02, TAM-03 | |
| THAN-05 | An toàn thân thể & sinh tồn | Vệ sinh, phòng bệnh, nhận biết dấu hiệu ốm; tai nạn, đuối nước, giao thông, cháy nổ, sơ cứu; sinh tồn ngoài tự nhiên; ranh giới cơ thể, phòng xâm hại | An toàn trên mạng → DS-07 | ⚑ |

### NM-02 Tâm
| Mã | Yếu tố | Định nghĩa ngắn | Không gồm | Nhãn |
|---|---|---|---|---|
| TAM-01 | Gắn bó & an toàn tâm lý | Cảm thấy được yêu thương, có người tin cậy, dám tìm trợ giúp; nhận biết bắt nạt, bạo lực lời nói, thao túng | Xâm hại thân thể → THAN-05 | ⚑ |
| TAM-02 | Tự nhận thức | Gọi tên cảm xúc, biết điểm mạnh và yếu, nhận ra điều gì kích hoạt cảm xúc của mình | | |
| TAM-03 | Điều tiết cảm xúc & sự chú ý | Bình tĩnh lại, kiềm chế lời nói, chịu được nhàm chán, tập trung sâu | Kỷ luật làm việc → TQ-01 | 🌐 |
| TAM-04 | Khả năng phục hồi | Chấp nhận thất bại, tiêu hóa cảm xúc, tách thất bại khỏi giá trị bản thân | Kiên trì theo mục tiêu → TQ-04 | |
| TAM-05 | Bình an, biết ơn & niềm vui sống | Biết ơn, hài lòng, giảm so sánh, biết ngắt kết nối để nghỉ | | 🌐 |

### NM-03 Đức
| Mã | Yếu tố | Định nghĩa ngắn | Không gồm | Nhãn |
|---|---|---|---|---|
| DUC-01 | Trung thực & liêm chính | Nói thật, nhận lỗi, không gian lận; minh bạch khi dùng AI | Kỹ năng dùng AI → DS-06 | 🌐 |
| DUC-02 | Trách nhiệm | Giữ lời hứa, không đổ lỗi, làm tròn phần việc; trách nhiệm với môi trường | Điều phối nhóm → GT-05 | |
| DUC-03 | Trắc ẩn | Quan tâm, giúp đỡ, không chế giễu; tử tế cả khi ẩn danh | Kỹ thuật lắng nghe → GT-01 | 🌐 |
| DUC-04 | Tôn trọng & công bằng | Tôn trọng khác biệt, ranh giới, quyền riêng tư; tuân luật chung | | 🌐 |
| DUC-05 | Mục đích sống & cống hiến | Mình là ai, giá trị không đánh đổi, muốn đóng góp gì | Lộ trình chọn nghề → TQ-02, DS-01 | |

### TT-01 Tự chủ & Kỷ luật cá nhân
| Mã | Yếu tố | Định nghĩa ngắn | Không gồm | Nhãn |
|---|---|---|---|---|
| TQ-01 | Kỷ luật & thói quen | Tự giác làm việc cần làm; xây và giữ thói quen tốt | Điều tiết cảm xúc → TAM-03 | |
| TQ-02 | Mục tiêu & kế hoạch | Đặt mục tiêu, chia nhỏ, lập kế hoạch tuần/tháng, lộ trình nghề | Quyết định chọn phương án → DS-01 | |
| TQ-03 | Quản lý thời gian | Ước lượng thời gian, sắp thứ tự ưu tiên, không dồn việc, cân bằng làm và nghỉ | Năng lượng sinh học → THAN-02, THAN-04 | 🌐 |
| TQ-04 | Kiên trì & hoàn tất | Duy trì nỗ lực đến khi xong, theo đuổi mục tiêu dài hạn | Hồi phục cảm xúc sau thất bại → TAM-04 | |

### TT-02 Tư duy & Học tập
| Mã | Yếu tố | Định nghĩa ngắn | Không gồm | Nhãn |
|---|---|---|---|---|
| **TD-01** | **Tò mò & hứng thú khám phá** | Muốn biết, đặt câu hỏi, tự đi tìm hiểu, thích thử cái mới. "Nhiên liệu khởi động" của mọi hoạt động học | Kỹ năng tìm và chọn lọc tài liệu → TD-07 | 🌐 |
| TD-02 | Ngôn ngữ & đọc hiểu | Hiểu, nói, đọc, viết; vốn từ; đọc hiểu văn bản | Diễn đạt với người khác → GT-02 | 🔧 |
| TD-03 | Tư duy phản biện | Đặt câu hỏi nghi vấn, kiểm chứng thông tin, nhận ra lỗ hổng logic | Nhận diện lừa đảo để tự bảo vệ → DS-07 | 🌐 |
| TD-04 | Tư duy sáng tạo | Nhiều cách tiếp cận, ý tưởng mới, kết nối liên ngành | | |
| TD-05 | Tư duy hệ thống & logic | Nhân – quả, trình tự, bức tranh tổng thể, tác động dây chuyền | | |
| TD-06 | Phân tích & giải quyết vấn đề | Chia nhỏ vấn đề, tìm nguyên nhân gốc, thử và chọn giải pháp | Quyết định trong đời sống → DS-01 | |
| TD-07 | Tự học | Tự tìm, chọn lọc, hệ thống hóa kiến thức; biết mình hổng ở đâu; học cùng AI | Kỷ luật giữ lịch học → TQ-01 | 🌐 |

> **TD-02 có vai trò kép.** Vừa là năng lực cốt lõi của TT-02, vừa là công cụ trung gian cho cả 7 trụ cột. Yếu tố nào cần ngôn ngữ để vận hành thì có liên kết `dùng công cụ` → TD-02 (ví dụ TAM-02, GT-02, GT-04, DUC-01). Khi một yếu tố khác chậm, nên kiểm tra TD-02 trước.

### TT-03 Tương tác & Dẫn dắt
| Mã | Yếu tố | Định nghĩa ngắn | Không gồm | Nhãn |
|---|---|---|---|---|
| GT-01 | Lắng nghe thấu cảm | Nghe trọn, không ngắt lời, nắm được cảm xúc sau lời nói | Lòng quan tâm → DUC-03 | |
| GT-02 | Giao tiếp & diễn đạt | Nói, viết rõ ràng, tự tin, điều chỉnh theo người nghe | Ngôn ngữ nền → TD-02 | |
| GT-03 | Hợp tác & làm việc nhóm | Chia việc, phối hợp, bổ trợ thế mạnh | | |
| GT-04 | Đàm phán & giải quyết xung đột | Hòa giải, thương lượng đôi bên cùng có lợi | | 🌐 |
| GT-05 | Dẫn dắt & tạo ảnh hưởng | Điều phối nhóm, khích lệ, định hướng | Trách nhiệm cá nhân → DUC-02 | |

### TT-04 Thực thi, Đời sống & Công nghệ
| Mã | Yếu tố | Định nghĩa ngắn | Không gồm | Nhãn |
|---|---|---|---|---|
| DS-01 | Ra quyết định | Cân nhắc lợi – hại, rủi ro, chọn phương án, chịu hệ quả; chọn ngành, chọn nghề | Giá trị không đánh đổi → DUC-05 | |
| DS-02 | Quản lý nguồn lực & dự án | Đồ dùng, tiến độ, nhiều việc song song, tổ chức một hoạt động | Tiền → DS-05 | |
| DS-03 | Thích nghi & linh hoạt | Điều chỉnh cách làm khi hoàn cảnh thay đổi | Hồi phục cảm xúc → TAM-04 | |
| DS-04 | Tự lập sinh hoạt | Tự phục vụ, việc nhà, nấu ăn đơn giản, tự đi lại | | |
| DS-05 | Tài chính cá nhân | Giá trị tiền, nhu cầu và mong muốn, thu chi, tiết kiệm | | 🌐 |
| DS-06 | Công nghệ & AI | Dùng thiết bị, công cụ số, AI đúng mục đích; tạo sản phẩm số | Liêm chính khi dùng AI → DUC-01 | 🌐 |
| DS-07 | An toàn số | Bảo mật tài khoản, lừa đảo, người lạ trên mạng, dữ liệu cá nhân | | ⚑ 🌐 |
| DS-08 | Cân bằng số | Thời lượng màn hình, thói quen dùng, biết dừng và ngắt kết nối | Giấc ngủ → THAN-02 | 🌐 |

---

## 6. Liên kết `liên quan` (bản đầu)

Đây là các cặp hay đi cùng nhau, để hệ thống gợi ý chung khi người dùng hỏi một vấn đề.

| Tình huống thường gặp | Yếu tố liên quan |
|---|---|
| Thức khuya, sáng không dậy nổi | THAN-02 ↔ TQ-03 ↔ DS-08 |
| Không tập trung làm bài | TAM-03 ↔ TQ-01 ↔ THAN-02 ↔ DS-08 |
| Sợ sai, bỏ cuộc | TAM-04 ↔ TQ-04 ↔ TAM-01 |
| Chép bài bằng AI | DUC-01 ↔ TD-07 ↔ DS-06 |
| Cãi nhau với bạn | TAM-03 ↔ GT-04 ↔ DUC-03 |
| Chọn ngành, chọn nghề | DUC-05 ↔ TQ-02 ↔ DS-01 ↔ TD-07 |
| Lười đọc | TD-01 ↔ TD-02 ↔ DS-08 |

---

## 7. Thang 4 cấp: đã bỏ (11/12/2026, D-90)

Không dùng thang 4 cấp theo khung tuổi (Cấp 1 6–10 · Cấp 2 11–15 · Cấp 3 16–22 · Cấp 4 trưởng thành) để mô tả hay đánh giá yếu tố. Cột `levels` đã xóa khỏi Excel Bảng 01 (sheet Yếu tố, Trụ cột, Quy ước, Hướng dẫn).

Thay bằng **mốc mục tiêu**, quan sát được hoặc đo được, bố mẹ xác nhận, không chấm điểm:
- **Mốc của kỹ năng theo cấp học**: bảng mục tiêu luồng 3 (`ai-data-gen/knowledge.muc_tieu_luong_3.v3.json`; `spec-luong-tu-van.md` L3-04, L3-14). Một kỹ năng là "chưa đạt" khi mốc của cấp học hiện tại chưa được bố mẹ xác nhận (UT-R03).
- **Mốc của hoạt động**: lộ trình giai đoạn của từng hoạt động (`agent-design-document/algo.thuat-toan-goi-y-va-xep-lich.md` mục 6). Thể chất và hoạt động chiều sâu dài hạn dùng mốc kỹ năng của chính môn đó (ví dụ bơi: nổi được → 25 m → đủ kiểu), không theo tuổi.

---

## 8. Bảng đổi mã từ spec v2

Các bảng 02–06 trong spec v2 cần đổi mã theo bảng này.

| Mã v2 | Mã chuẩn | Ghi chú |
|---|---|---|
| THAN-01…05, TAM-01…05, DUC-01…05 | Giữ nguyên | |
| *(mới)* | TD-01 Tò mò | |
| TD-06 Ngôn ngữ | TD-02 | |
| TD-01 Phản biện | TD-03 | |
| TD-02 Sáng tạo | TD-04 | |
| TD-03 Hệ thống & logic | TD-05 | |
| TD-04 Giải quyết vấn đề | TD-06 | |
| TD-05 Tự học | TD-07 | |
| *(mới, 24/11/2026)* | TD-08 Cảm thụ thẩm mỹ & nghệ thuật | Thêm sau bản này; chi tiết trong Excel v5 |
| *(mới, 24/12/2026)* | TD-09 Điều hòa sự chú ý | Thêm sau bản này (D-97); chi tiết trong Excel v5 |
| TT-01…05 (Tương tác) | GT-01…05 | Đổi tiền tố |
| TQ-01 Kỷ luật | TQ-01 | |
| TQ-02 Mục tiêu, kế hoạch & thời gian | TQ-02 + TQ-03 | Tách đôi |
| TQ-03 Ra quyết định | DS-01 | Chuyển sang TT-04 |
| TQ-04 Quản lý nguồn lực | DS-02 | Chuyển sang TT-04 |
| TQ-05 Thích nghi & kiên trì | TQ-04 (kiên trì) + DS-03 (thích nghi) | Tách đôi |
| DS-01 Tự lập | DS-04 | |
| DS-02 Tài chính | DS-05 | |
| DS-03 Công nghệ & AI | DS-06 | |
| DS-04 An toàn số | DS-07 | |
| DS-05 Cân bằng số | DS-08 | |

Nhãn ⚑ An toàn sau khi đổi mã: **THAN-05, TAM-01, DS-07**.

---

## 9. Việc cần duyệt

| # | Việc |
|---|---|
| 1 | Duyệt cách chia yếu tố giữa TT-01 (tự chủ bên trong: kỷ luật, kế hoạch, thời gian, kiên trì) và TT-04 (hành động ra bên ngoài: quyết định, dự án, thích nghi) |
| 2 | Duyệt định nghĩa, mục tiêu đầu ra, thách thức số của 4 trụ cột Thực thi (viết mới) |
| 3 | ~~Chọn bản thang đo chuẩn cho 15 yếu tố Nền móng~~: không cần, thang 4 cấp đã bỏ (mục 7, D-90) |
| 4 | Tìm nguồn cho các cảnh báo 🟠 🔴 đang ghi "cần nguồn" (ưu tiên lấy từ kho nguồn sẵn có của project) |
| 5 | Sau khi duyệt: cập nhật mã trong spec v2 (Bảng 02–06) theo mục 8 |
