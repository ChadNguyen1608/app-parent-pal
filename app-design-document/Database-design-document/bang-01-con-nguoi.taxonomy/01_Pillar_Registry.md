# ParentBestPal — Pillar Registry v1.1

**Ngày:** 24-12-2026 (bản đầu 22-12-2026)  
**Trạng thái:** mã, tên, phân bổ 41 yếu tố đã chốt. Nội dung chi tiết ở mục 2 (định nghĩa, bao gồm, mục tiêu, thách thức số, cảnh báo) chuyển từ Excel Bảng 1 và spec cũ ngày 24/12/2026 (D-101), **chưa được chủ sản phẩm duyệt**.

## 1. Vai trò trong taxonomy

Pillar là lớp phân nhóm miền phát triển cấp cao. Pillar không phải Target, không được chấm điểm trực tiếp và không phải đơn vị lựa chọn Activity. Factor mới là miền phát triển có chủ sở hữu rõ; Development Target mô tả năng lực/kiến thức/nhận thức/hành vi cụ thể hơn.

Các mô tả phạm vi dưới đây được tổng hợp từ tên và tập Factor thuộc Pillar. Chúng giúp đọc Registry nhất quán, không thay thế định nghĩa Factor.

| Pillar ID | Tên tiếng Việt | English label | Số Factor | Phạm vi bao quát (working scope) |
|---|---|---|---:|---|
| NM-01 | Thể chất & Sinh học (Thân) | Physical & Biological | 5 | Dinh dưỡng, giấc ngủ, vận động, xử lý cảm giác và an toàn/bảo vệ cơ thể. |
| NM-02 | Tâm lý & Cảm xúc (Tâm) | Psychological & Emotional | 5 | Gắn bó/an toàn tâm lý, tự nhận thức, điều tiết cảm xúc, phục hồi và phúc lợi cảm xúc. |
| NM-03 | Giá trị sống & Nhân cách (Đức) | Values & Character | 5 | Các giá trị đạo đức, trách nhiệm, thấu cảm, tôn trọng/công bằng và mục đích đóng góp. |
| TT-01 | Tự chủ & Kỷ luật cá nhân | Self-control & Personal Discipline | 4 | Tự điều chỉnh hành vi, thiết lập mục tiêu, quản lý thời gian, kiên trì và hoàn tất mục tiêu. |
| TT-02 | Tư duy & Học tập (Trí) | Thinking & Learning | 9 | Tò mò, ngôn ngữ, tư duy phản biện/sáng tạo/hệ thống, giải quyết vấn đề, tự học và chú ý. |
| TT-03 | Tương tác & Dẫn dắt (Xã hội) | Social Interaction & Leadership | 5 | Lắng nghe, giao tiếp, hợp tác, giải quyết xung đột và dẫn dắt. |
| TT-04 | Thực thi, Đời sống & Công nghệ | Execution, Life & Technology | 8 | Ra quyết định, quản lý dự án/nguồn lực, thích nghi, tự lập, tài chính, công nghệ/AI, an toàn số và cân bằng số. |

## 2. Factor membership

**Hai tầng**
- **Nền móng (NM):** con có khỏe, vững vàng và tử tế không? Đây là gốc rễ. Khi Thân hoặc Tâm suy yếu, kỹ thuật ở tầng Thực thi giảm hiệu quả.
- **Thực thi (TT):** con có tự quản, học, hợp tác và sống độc lập được không? Đây là công cụ để hành động.

**Ba mức cảnh báo** (sàng lọc nhanh, không phải chẩn đoán)

| Mức | Ý nghĩa | Hệ thống làm gì | Yêu cầu nguồn |
|---|---|---|---|
| 🟡 Hổng kỹ năng | Biểu hiện lặp lại, nên chọn làm trọng tâm rèn luyện | Gợi ý hoạt động, kỹ thuật | Đề xuất nội bộ được |
| 🟠 Nên hỏi chuyên gia | Kéo dài, ảnh hưởng sinh hoạt, học tập hoặc quan hệ | Ghi rõ nên gặp ai | Bắt buộc có nguồn |
| 🔴 Cần hỗ trợ ngay | Nguy hiểm đến tính mạng, an toàn | Dừng mọi gợi ý rèn luyện, đưa số hỗ trợ: 115 (cấp cứu), 113 (công an), 111 (bảo vệ trẻ em) | Bắt buộc có nguồn |

- Một lần quan sát không đủ để kết luận. "Chưa quan sát được" khác với "chưa làm được". Phải xét theo tuổi.
- Dòng 🟠, 🔴 ghi "cần nguồn" chưa được dùng để trả lời phụ huynh. Khi tư vấn, Pal theo quy tắc an toàn AT- ở `agent-design-document/pal/spec-quy-tac-tra-loi-cua-pal.md`; bảng ở đây không thay bộ quy tắc đó.

**Ký hiệu nguồn:** CN = Cẩm nang Thân – Tâm – Đức v2 · T1, T2, T3 = file Trụ cột Nền móng 1, 2, 3 (P = phần) · KNL = Khung năng lực 25 kỹ năng · 3T = Hệ thống giáo dục 3 tầng v5 · Bản HC 23/11 = file "Bảng 01 Dữ liệu gốc Hoàn chỉnh" · Tin nhắn = quyết định của chủ sản phẩm · NG- = kho nguồn. Các tài liệu CN, KNL, T1–T3, 3T chưa trích nguồn gốc.

### NM-01 — Thể chất & Sinh học (Thân)

| Factor ID | Factor |
|---|---|
| THAN-01 | Dinh dưỡng & Chuyển hóa |
| THAN-02 | Giấc ngủ & Nhịp sinh học |
| THAN-03 | Vận động & Năng lực thể chất |
| THAN-04 | Xử lý cảm giác & Điều phối cảm giác – vận động |
| THAN-05 | Sinh tồn & Bảo vệ cơ thể |

- **Tầng:** Nền móng
- **Nội dung chi tiết:** chưa duyệt
- **Định nghĩa:** Là bộ máy sinh học và nguồn năng lượng gốc. Mục đích là cung cấp nhiên liệu sạch, duy trì sự dẻo dai và tạo điều kiện sinh lý tối ưu cho não bộ hoạt động hiệu quả. `[CN 1.1]`
- **Bao gồm:**
  - 5 yếu tố gốc rễ: Dinh dưỡng & Chuyển hóa; Giấc ngủ & Nhịp sinh học; Vận động & Năng lực thể chất; Xử lý cảm giác & Điều phối cảm giác – vận động; Sinh tồn & Bảo vệ cơ thể `[CN, T1]`
  - Chăm sóc sức khỏe (KNL #24) và Sinh tồn (KNL #25), chuyển từ trụ cột Đời sống & Công nghệ về đây `[Tin nhắn 23/11]`
  - Phần an toàn thân thể; gộp "Ranh giới & tự bảo vệ" vào đây `[Tin nhắn 22/11, 23/11]`
- **Không bao gồm:**
  - An toàn trên không gian mạng → thuộc DS-07 (An toàn thông tin & Văn hóa số). `[Bản HC 23/11]`
  - Gọi tên và điều tiết cảm xúc → NM-02 `[spec 23/11]`
  - Kỷ luật giữ nề nếp → TT-01 `[spec 23/11]`
  - Thói quen dùng thiết bị → DS-08 `[spec 23/11]`
  - Chẩn đoán, điều trị, thuốc → ngoài phạm vi `[spec 23/11]`
- **Mục tiêu đầu ra:**
  - Có thể lực bền bỉ, sức đề kháng tốt và năng lượng ổn định suốt cả ngày. `[CN 1.1]`
  - Làm chủ được giấc ngủ, nhịp sinh học và chế độ ăn uống lành mạnh. `[CN 1.1]`
  - Biết lắng nghe tín hiệu cơ thể và có kỹ năng tự bảo vệ tính mạng cơ bản. `[CN 1.1]`
- **Thách thức số & AI:**
  - Lối sống tĩnh tại `[CN 1.1]`
  - Rối loạn nhịp sinh học (thức khuya, ánh sáng xanh) `[CN 1.1]`
  - Dinh dưỡng công nghiệp `[CN 1.1]`
- **Cách hóa giải:**
  - Tắt màn hình 60 phút trước ngủ `[CN 1.1]`
  - Vận động giải độc thần kinh sau giờ ngồi màn hình `[CN 1.1]`
  - Ưu tiên thực phẩm tự nhiên, kiểm soát đường huyết `[CN 1.1]`
- **Dấu hiệu quan sát nhanh:**
  - Nguyên tắc: khi trẻ mất tập trung, cáu gắt hoặc người lớn suy giảm hiệu suất, kiểm tra 5 yếu tố sinh học trước. `[T1 P1 · Bản HC 23/11]`
  - Thường xuyên ngủ gật, uể oải ban ngày, khó tập trung buổi sáng hoặc thức khuya dùng thiết bị điện tử. `[Bản HC 23/11]`
  - Dễ cáu gắt do tụt đường huyết hoặc quá tải kích thích giác quan; thể lực kém, thiếu kỹ năng tự bảo vệ cơ bản. `[Bản HC 23/11]`

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Thường mệt, ngủ gật trên lớp, khó dậy buổi sáng | đề xuất nội bộ |
| 🟡 | Cáu gắt khi đói; ăn rất ít rau hoặc đòi đồ ngọt liên tục | đề xuất nội bộ |
| 🟡 | Hầu như không vận động ngoài trời trong ngày | đề xuất nội bộ |
| 🟠 | Dậy thì sớm: bé gái có ngực phát triển và lông mu trước 8 tuổi; bé trai có tinh hoàn hoặc dương vật to lên trước 9 tuổi → trao đổi bác sĩ | [NG-086] [NG-087] |
| 🟠 | Thay đổi cân nặng rõ rệt, ngáy hoặc ngừng thở khi ngủ | **cần nguồn** |
| 🔴 | Khó thở (thở rên, hõm bụng dưới xương sườn); môi hoặc da tím tái, xám; mềm oặt, lả đi → gọi 115 | [NG-091] |
| 🔴 | Dấu hiệu bị xâm hại thân thể → gọi 111 | **cần nguồn** (bản cũ có mục an toàn) |

### NM-02 — Tâm lý & Cảm xúc (Tâm)

| Factor ID | Factor |
|---|---|
| TAM-01 | Sự gắn bó & An toàn tâm lý |
| TAM-02 | Tự nhận thức nội tâm |
| TAM-03 | Điều tiết & Quản lý cảm xúc |
| TAM-04 | Khả năng phục hồi tâm lý |
| TAM-05 | Sự bình an, Lòng biết ơn & Niềm vui sống |

- **Tầng:** Nền móng
- **Nội dung chi tiết:** chưa duyệt
- **Định nghĩa:** Là hệ miễn dịch tinh thần và sự an toàn nội tâm. Mục đích là giúp con người thấu hiểu chính mình, điều tiết cảm xúc, kết nối lành mạnh và đứng vững trước nghịch cảnh. `[CN 1.1]` Là hệ điều hành nội tâm, quyết định sự an toàn tâm lý, khả năng tự điều tiết và sức khỏe tinh thần bền vững. `[T2 P1]`
- **Bao gồm:**
  - 5 yếu tố: Sự gắn bó & An toàn tâm lý; Tự nhận thức nội tâm; Điều tiết & Quản lý cảm xúc; Khả năng phục hồi tâm lý; Sự bình an, Lòng biết ơn & Niềm vui sống `[CN, T2]`
  - Tự nhận thức (KNL #1), Quản lý cảm xúc (#2), Phục hồi (#3), chuyển từ trụ cột Làm chủ bản thân `[Tin nhắn 23/11]`
  - Có phần an toàn (an toàn nằm ở cả Thân, Tâm và Không gian mạng) `[Tin nhắn 22/11]`
  - Phần an toàn tâm lý. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỷ luật và quản lý thời gian → chuyển sang Tầng Thực thi (TT-01). `[T2 P1 · Tin nhắn 23/11 · Bản HC 23/11]`
  - Kỹ năng lắng nghe người khác → GT-01 `[spec 23/11]`
  - Chẩn đoán rối loạn tâm lý → ngoài phạm vi `[spec 23/11]`
- **Mục tiêu đầu ra:**
  - Cảm thấy an toàn, bình an từ bên trong và tự tin vào giá trị của bản thân. `[CN 1.1]`
  - Nhận diện và làm chủ được cảm xúc tiêu cực thay vì bị cảm xúc điều khiển. `[CN 1.1]`
  - Có khả năng phục hồi nhanh sau thất bại và duy trì sự tập trung sâu. `[CN 1.1]`
- **Thách thức số & AI:**
  - Khủng hoảng sự chú ý (dopamine tức thì từ video ngắn) `[CN 1.1]`
  - Lo âu, tự ti do so sánh trên mạng xã hội 24/7 `[CN 1.1]`
  - Cô đơn giữa kết nối ảo `[CN 1.1]`
- **Cách hóa giải:**
  - Rèn chịu đựng sự nhàm chán `[CN 1.1]`
  - Vùng ngắt kết nối số hằng ngày `[CN 1.1]`
  - Tách giá trị bản thân khỏi lượt thích `[CN 1.1]`
- **Dấu hiệu quan sát nhanh:**
  - Nguyên tắc: nếu An toàn tâm lý hoặc Điều tiết cảm xúc ở mức thấp, hoặc có dấu hiệu căng thẳng kéo dài, thì an toàn trước, kỷ luật sau. `[T2 P5 · Bản HC 23/11]`
  - Thu mình, né tránh giao tiếp, sợ hãi quá mức trước việc mắc lỗi hoặc bị đánh giá. `[Bản HC 23/11]`
  - Bùng nổ cơn giận mất kiểm soát, ăn vạ kéo dài, tự ti so sánh tiêu cực hoặc bồn chồn mất kiên nhẫn khi thiếu màn hình. `[Bản HC 23/11]`

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Hay bùng nổ cơn giận vì chuyện nhỏ, lâu mới bình tĩnh lại | đề xuất nội bộ · `[3T P4]` |
| 🟡 | Sợ sai, không dám thử việc mới; bỏ cuộc ngay khi thua | `[3T P4]` |
| 🟡 | Không chịu được vài phút không có thiết bị | đề xuất nội bộ |
| 🟠 | Thay đổi đáng lo (mất hứng thú, tránh bạn bè) kéo dài vài tuần trở lên → tìm trợ giúp chuyên môn | [NG-395] |
| 🔴 | Có ý nghĩ tự tử; tự làm hại bản thân | [NG-395] |
| 🔴 | Nói muốn chết, tuyệt vọng; lên kế hoạch tìm cách chết; nói lời tạm biệt, cho đi đồ quan trọng → hỏi thẳng, ở bên con, gọi 115 / 111. Quy tắc "vài tuần" không áp dụng ở mức này | [NG-402] [NG-403] |

### NM-03 — Giá trị sống & Nhân cách (Đức)

| Factor ID | Factor |
|---|---|
| DUC-01 | Trung thực & Chính trực |
| DUC-02 | Trách nhiệm & Nghĩa vụ |
| DUC-03 | Lòng trắc ẩn & Thấu cảm xã hội |
| DUC-04 | Tôn trọng & Công bằng |
| DUC-05 | Mục đích sống & Cống hiến (Ikigai) |

- **Tầng:** Nền móng
- **Nội dung chi tiết:** chưa duyệt
- **Định nghĩa:** Là la bàn đạo đức và bản sắc làm người. Mục đích là định hướng hành vi, đảm bảo mọi năng lực và trí tuệ đều được sử dụng để tạo ra giá trị tốt đẹp cho bản thân và xã hội. `[CN 1.1]` Là "người lái xe" và "la bàn định hướng": các kỹ năng Tầng Thực thi vốn trung tính, hệ giá trị quyết định chúng được dùng để tạo giá trị hay gây tổn hại. `[T3 P1]`
- **Bao gồm:**
  - 5 yếu tố: Trung thực & Chính trực; Trách nhiệm & Nghĩa vụ; Lòng trắc ẩn & Thấu cảm xã hội; Tôn trọng & Công bằng; Mục đích sống & Cống hiến (Ikigai) `[CN, T3]`
  - Phần đạo đức, trung thực, trách nhiệm tách ra từ Trách nhiệm & Dẫn dắt (KNL #15) `[Tin nhắn 23/11]`
  - Lớp gốc rễ của định hướng nghề nghiệp (bản sắc & lẽ sống), thuộc yếu tố Mục đích sống `[Tin nhắn 23/11]`
- **Không bao gồm:**
  - Hoạch định nghề, khám phá thị trường → Thực thi, Đời sống & Công nghệ `[Tin nhắn 23/11]`
  - Kỹ năng điều phối đội nhóm → chuyển sang Tầng Thực thi (GT-05). `[Tin nhắn 23/11 · Bản HC 23/11]`
  - Kỹ năng lắng nghe, giao tiếp → TT-03 `[spec 23/11]`
  - Kỹ năng dùng AI → DS-06 `[spec 23/11]`
  - Lộ trình chọn nghề → TQ-02, DS-01 `[spec 23/11]`
- **Mục tiêu đầu ra:**
  - Sống trung thực, nhất quán giữa suy nghĩ, lời nói và hành động ngay cả khi không ai giám sát. `[CN 1.1]`
  - Dám chịu trách nhiệm 100% với lựa chọn của mình và tôn trọng sự khác biệt. `[CN 1.1]`
  - Tìm thấy lẽ sống (Ikigai) và có ý thức đóng góp tích cực cho cộng đồng. `[CN 1.1]`
- **Thách thức số & AI:**
  - Khủng hoảng tính trung thực (gian lận, sao chép thụ động bằng AI) `[CN 1.1]`
  - Vô cảm trên không gian ẩn danh `[CN 1.1]`
  - Mất phương hướng khi máy móc thay thế con người `[CN 1.1]`
- **Cách hóa giải:**
  - Liêm chính trí tuệ trước AI `[CN 1.1]`
  - Đạo đức số kể cả khi ẩn danh `[CN 1.1]`
  - Nuôi dưỡng năng lực thấu cảm độc bản `[CN 1.1]`
- **Dấu hiệu quan sát nhanh:**
  - Có một phần: cột "Hệ quả nếu thiếu hụt" cho từng yếu tố (xem bảng yếu tố). Đây là hệ quả lâu dài, chưa phải dấu hiệu quan sát nhanh. `[T3 P2]`
  - Thường xuyên nói dối, che giấu lỗi sai, gian lận học tập hoặc sao chép thụ động từ AI/bạn bè. `[Bản HC 23/11]`
  - Hay đổ lỗi cho hoàn cảnh và người khác, trốn tránh nhiệm vụ chung hoặc xâm phạm ranh giới người khác. `[Bản HC 23/11]`
  - Thờ ơ, vô cảm, buông lời công kích trên mạng hoặc sống thụ động thiếu động lực mục tiêu. `[Bản HC 23/11]`

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Thường xuyên nói dối để tránh bị phạt, đổ lỗi cho người khác (xét theo tuổi) | đề xuất nội bộ · `[T3 P2]` |
| 🟡 | Chế giễu, loại bạn khỏi nhóm; bình luận ác ý trên mạng | đề xuất nội bộ |
| 🟡 | Nộp bài do AI làm như bài của mình | đề xuất nội bộ |
| 🟠 | Lặp lại hành vi bắt nạt, làm tổn thương người khác hoặc con vật | **cần nguồn** |
| 🔴 | Hành vi bạo lực gây thương tích → chuyển sang lớp an toàn | **cần nguồn** |

### TT-01 — Tự chủ & Kỷ luật cá nhân

| Factor ID | Factor |
|---|---|
| TQ-01 | Kỷ luật bản thân |
| TQ-02 | Thiết lập mục tiêu & Lập kế hoạch |
| TQ-03 | Quản lý thời gian |
| TQ-04 | Kiên trì & Hoàn tất mục tiêu |

- **Tầng:** Thực thi
- **Nội dung chi tiết:** chưa duyệt
- **Định nghĩa:** Nhóm năng lực điều hành hành vi cá nhân, giúp con người tự thúc đẩy bản thân, quản trị thời gian và bền bỉ theo đuổi mục tiêu đến cùng. `[Bản HC 23/11]`
- **Bao gồm:**
  - Kỷ luật và quản lý thời gian (phần tách ra khỏi Tâm) `[T2 P1 · Tin nhắn 23/11]`
  - Kỷ luật bản thân (KNL #4), Quản lý năng lượng & thời gian (KNL #5) thuộc trụ cột Làm chủ bản thân cũ `[KNL]`
  - Thiết lập mục tiêu & Lập kế hoạch (KNL #16), Kiên trì & Hoàn tất mục tiêu (KNL #20). `[Bản HC 23/11]`
- **Không bao gồm:**
  - Nhận diện và điều tiết cảm xúc nội tâm → thuộc NM-02 (Tâm). `[Bản HC 23/11]`
  - Phần năng lượng sinh học (giấc ngủ, hồi phục thể lực) → thuộc NM-01 (Thân). `[Bản HC 23/11]`
  - Quản lý dự án quy mô lớn và nguồn lực tập thể → thuộc DS-02 (TT-04). `[Bản HC 23/11]`
  - Điều tiết cảm xúc, chịu nhàm chán → TAM-03 `[spec 23/11]`
  - Cách học, tự học → TD-07 `[spec 23/11]`
- **Mục tiêu đầu ra:**
  - Tự giác hoàn thành trách nhiệm mà không cần giám sát bên ngoài. `[Bản HC 23/11]`
  - Phân bổ thời gian hợp lý, xác định đúng thứ tự ưu tiên và tránh tình trạng dồn việc. `[Bản HC 23/11]`
  - Kiên trì vượt qua sự trì hoãn và nhàm chán để hoàn tất mục tiêu đến cùng. `[Bản HC 23/11]`
- **Thách thức số & AI:**
  - Phân mảnh sự chú ý từ thông báo liên tục `[Bản HC 23/11]`
  - Trì hoãn mãn tính do giải trí số dễ tiếp cận `[Bản HC 23/11]`
- **Cách hóa giải:**
  - Thiết lập vùng/giờ không thiết bị số `[Bản HC 23/11]`
  - Chia nhỏ nhiệm vụ (Micro-habits) để chống trì hoãn `[Bản HC 23/11]`
- **Dấu hiệu quan sát nhanh:**
  - Thường xuyên trì hoãn việc quan trọng, chỉ làm việc khi bị thúc ép hoặc sát hạn chót. `[Bản HC 23/11]`
  - Làm việc cảm tính thiếu kế hoạch, dễ bỏ cuộc giữa chừng khi sự hào hứng ban đầu qua đi. `[Bản HC 23/11]`

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Phải nhắc nhiều lần mới làm; thường bỏ dở việc | đề xuất nội bộ |
| 🟡 | Dồn việc sát hạn; không ước lượng được việc mất bao lâu | đề xuất nội bộ |
| 🟠 | Khó tập trung, hiếu động hoặc bốc đồng rõ rệt, kéo dài, xảy ra cả ở nhà lẫn ở trường, ảnh hưởng học tập và quan hệ → trao đổi bác sĩ | **cần nguồn** (tiêu chí sàng lọc ADHD) |

### TT-02 — Tư duy & Học tập (Trí)

| Factor ID | Factor |
|---|---|
| TD-01 | Tò mò |
| TD-02 | Ngôn ngữ & Đọc hiểu |
| TD-03 | Tư duy phản biện |
| TD-04 | Tư duy sáng tạo |
| TD-05 | Tư duy hệ thống & Logic |
| TD-06 | Phân tích & Giải quyết vấn đề |
| TD-07 | Kỹ năng tự học |
| TD-08 | Cảm thụ thẩm mỹ & Nghệ thuật |
| TD-09 | Điều hòa sự chú ý |

- **Tầng:** Thực thi
- **Nội dung chi tiết:** chưa duyệt
- **Định nghĩa:** Nhóm năng lực trí tuệ, quyết định cách một người tiếp nhận thông tin, suy nghĩ độc lập và nạp kiến thức mới. `[KNL Trụ cột 2]`
- **Bao gồm:**
  - Phản biện, Sáng tạo, Hệ thống & Logic, Phân tích & Giải quyết vấn đề, Tự học (KNL #6–10) `[KNL]`
  - Sự tò mò: "nhiên liệu khởi động", đứng đầu trụ cột `[Tin nhắn 23/11]`
  - Ngôn ngữ & Đọc hiểu: năng lực cốt lõi của trụ cột này `[Tin nhắn 23/11]`
  - Cảm thụ thẩm mỹ & Nghệ thuật (TD-08) `[Tin nhắn 25/11]`
  - Điều hòa sự chú ý (TD-09) `[Factor Registry v1.0.5]`
- **Không bao gồm:**
  - Kỹ năng thuyết trình, đàm phán và ứng xử giao tiếp xã hội → thuộc TT-03. `[Bản HC 23/11]`
  - Vận hành kỹ thuật các công cụ phần mềm/AI → thuộc DS-06 (TT-04). `[Bản HC 23/11]`
  - Nội dung môn học → ngoài phạm vi Bảng 01 `[spec 23/11]`
  - Lập kế hoạch thời gian học → TQ-02, TQ-03 `[spec 23/11]`
  - Ra quyết định trong hành động → DS-01 `[spec 23/11]`
  - Liêm chính khi dùng AI → DUC-01 `[spec 23/11]`
- **Mục tiêu đầu ra:**
  - Duy trì sự tò mò trí tuệ và năng lực đọc hiểu sâu suốt đời. `[Bản HC 23/11]`
  - Phân tích vấn đề đa chiều, logic, nhận diện được định kiến và ngụy biện. `[Bản HC 23/11]`
  - Tự thiết kế lộ trình học kỹ năng mới và tìm ra giải pháp sáng tạo cho vấn đề. `[Bản HC 23/11]`
- **Thách thức số & AI:**
  - Lười tư duy sâu do có sẵn câu trả lời từ AI `[Bản HC 23/11]`
  - Ngập trong tin giả và thông tin bề nổi `[Bản HC 23/11]`
- **Cách hóa giải:**
  - Đặt câu hỏi phản biện trước kết quả AI `[Bản HC 23/11]`
  - Kiểm chứng đa nguồn `[Bản HC 23/11]`
  - Rèn kỹ thuật tự đúc kết (Feynman) `[Bản HC 23/11]`
- **Dấu hiệu quan sát nhanh:**
  - Thờ ơ, ngại đặt câu hỏi, tiếp nhận thông tin thụ động không kiểm chứng. `[Bản HC 23/11]`
  - Học vẹt máy móc, bế tắc khi gặp vấn đề mới chưa có khuôn mẫu sẵn. `[Bản HC 23/11]`

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Ít hỏi, ít hứng thú khám phá điều mới | đề xuất nội bộ |
| 🟡 | Học vẹt, không giải thích lại được bằng lời của mình | `[3T 2B #10]` |
| 🟡 | Chép nguyên câu trả lời của AI, không kiểm chứng | đề xuất nội bộ |
| 🟠 | Dấu hiệu khó đọc kéo dài: khó đánh vần ghép âm, viết chính tả kém, đọc chậm, đọc to không ngữ điệu, khó hiểu đoạn vừa đọc → trao đổi giáo viên, bác sĩ | [NG-098] |
| 🟠 | Chậm nói, chậm hiểu so với mốc tuổi | **cần nguồn** (bản cũ có mốc ngôn ngữ) |

Thứ tự các yếu tố có chủ đích: tò mò (khởi động) → ngôn ngữ & đọc hiểu (công cụ) → phản biện, sáng tạo, hệ thống, giải quyết vấn đề (xử lý) → tự học (tự vận hành). `[spec 23/11]`

### TT-03 — Tương tác & Dẫn dắt (Xã hội)

| Factor ID | Factor |
|---|---|
| GT-01 | Lắng nghe thấu cảm |
| GT-02 | Giao tiếp & Diễn đạt |
| GT-03 | Hợp tác & Làm việc nhóm |
| GT-04 | Đàm phán & Giải quyết xung đột |
| GT-05 | Dẫn dắt |

- **Tầng:** Thực thi
- **Nội dung chi tiết:** chưa duyệt
- **Định nghĩa:** Nhóm năng lực xã hội, quyết định chất lượng các mối quan hệ và khả năng tạo ảnh hưởng tích cực lên người khác. `[KNL Trụ cột 3]`
- **Bao gồm:**
  - Lắng nghe thấu cảm, Giao tiếp & Diễn đạt, Hợp tác & Làm việc nhóm, Đàm phán & Giải quyết xung đột, Dẫn dắt (KNL #11–15) `[KNL]`
  - Kỹ năng điều phối đội nhóm `[Tin nhắn 23/11]`
- **Không bao gồm:**
  - Phần đạo đức, trung thực, trách nhiệm → Đức `[Tin nhắn 23/11]`
  - Lòng trắc ẩn, tôn trọng (giá trị) → NM-03 `[spec 23/11]`
  - Cảm giác an toàn trong quan hệ → TAM-01 `[spec 23/11]`
  - Ngôn ngữ nền → TD-02 `[spec 23/11]`
  - Trách nhiệm cá nhân → DUC-02 `[spec 23/11]`
- **Mục tiêu đầu ra:**
  - Lắng nghe trọn vẹn để thấu hiểu thông điệp và nhu cầu đối phương. `[Bản HC 23/11]`
  - Diễn đạt suy nghĩ rõ ràng, thuyết phục qua cả lời nói lẫn văn bản. `[Bản HC 23/11]`
  - Hợp tác ăn ý, giải quyết xung đột xây dựng và biết điều phối đội nhóm. `[Bản HC 23/11]`
- **Thách thức số & AI:**
  - Giao tiếp cụt lủn thiếu chiều sâu do quen nhắn tin ngắn `[Bản HC 23/11]`
  - Ngại tương tác mặt đối mặt `[Bản HC 23/11]`
  - Dễ xung đột vì hiểu lầm câu chữ online `[Bản HC 23/11]`
- **Cách hóa giải:**
  - Ưu tiên đối thoại trực tiếp trong vấn đề quan trọng `[Bản HC 23/11]`
  - Rèn phản hồi xây dựng `[Bản HC 23/11]`
- **Dấu hiệu quan sát nhanh:**
  - Ngắt lời người khác, diễn đạt lủng củng, khó hòa nhập khi làm việc nhóm. `[Bản HC 23/11]`
  - Hay né tránh hoặc bùng nổ công kích khi có bất đồng ý kiến. `[Bản HC 23/11]`

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Hay ngắt lời, không chờ đến lượt | đề xuất nội bộ |
| 🟡 | Giải quyết bất đồng bằng đánh, la hét hoặc bỏ đi | đề xuất nội bộ |
| 🟡 | Khó tham gia vào nhóm chơi | đề xuất nội bộ |
| 🟠 | Không có bạn, bị cô lập kéo dài | **cần nguồn** |
| 🟠 | Khó khăn giao tiếp rõ rệt so với bạn cùng tuổi | **cần nguồn** |
| 🔴 | Bị bắt nạt hoặc bắt nạt người khác có yếu tố bạo lực → chuyển TAM-01, lớp an toàn | **cần nguồn** |

### TT-04 — Thực thi, Đời sống & Công nghệ

| Factor ID | Factor |
|---|---|
| DS-01 | Ra quyết định |
| DS-02 | Quản lý dự án & Nguồn lực |
| DS-03 | Thích nghi & Linh hoạt |
| DS-04 | Tự lập sinh hoạt |
| DS-05 | Quản lý tài chính cá nhân |
| DS-06 | Sử dụng công nghệ & AI |
| DS-07 | An toàn thông tin & Văn hóa số |
| DS-08 | Cân bằng số |

- **Tầng:** Thực thi
- **Nội dung chi tiết:** chưa duyệt
- **Định nghĩa:** Nhóm năng lực hành động thực tiễn, giúp biến ý tưởng thành kết quả cụ thể, tự chủ cuộc sống cá nhân và làm chủ công nghệ hiện đại. `[Bản HC 23/11]`
- **Bao gồm:**
  - Các kỹ năng của trụ cột cũ 4 và 5: Lập kế hoạch, Ra quyết định, Quản lý dự án, Thích nghi, Kiên trì, Tài chính, Công nghệ & AI, An toàn thông tin & Văn hóa số (KNL #16–23) `[KNL]`
  - Lớp thực thi của định hướng nghề: Thiết lập mục tiêu & Lập kế hoạch, Ra quyết định `[Tin nhắn 23/11]`
  - Làm chủ công cụ số, tư duy thiết kế (lập trình, chế tạo) và an toàn trên không gian mạng. `[Tin nhắn 22/11 · Tin nhắn 23/11 · Bản HC 23/11]`
  - Ra quyết định, Quản lý dự án & Nguồn lực, Thích nghi & Linh hoạt, Tài chính, Công nghệ & AI, An toàn thông tin & Văn hóa số (KNL #17–19, #21–23). `[Bản HC 23/11]`
  - Tự lập sinh hoạt và Cân bằng số. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Chăm sóc sức khỏe (#24), Sinh tồn (#25) → Thân `[Tin nhắn 23/11]`
  - Thiết lập mục tiêu & Lập kế hoạch (#16), Kiên trì (#20) → thuộc TT-01. `[Bản HC 23/11]`
  - Lớp gốc rễ của định hướng nghề (bản sắc & lẽ sống) → thuộc NM-03 (Đức). `[Bản HC 23/11]`
  - Liêm chính khi dùng AI → DUC-01 `[spec 23/11]`
  - Đánh giá độ tin cậy thông tin khi học → TD-03 `[spec 23/11]`
  - An toàn thân thể → THAN-05 `[spec 23/11]`
- **Mục tiêu đầu ra:**
  - Ra quyết định dứt khoát, quản lý tốt dự án/nguồn lực và thích nghi linh hoạt trước biến động. `[Bản HC 23/11]`
  - Tự lập trong sinh hoạt hàng ngày và quản lý tài chính cá nhân lành mạnh. `[Bản HC 23/11]`
  - Làm chủ công nghệ, AI và bảo vệ an toàn dữ liệu, cân bằng đời sống số. `[Bản HC 23/11]`
- **Thách thức số & AI:**
  - Lệ thuộc hoàn toàn vào công nghệ dẫn đến mất kỹ năng sinh hoạt cơ bản `[Bản HC 23/11]`
  - Rủi ro lừa đảo mạng và lộ dữ liệu cá nhân `[Bản HC 23/11]`
- **Cách hóa giải:**
  - Cân bằng giữa kỹ năng số và kỹ năng thực tế đời sống `[Bản HC 23/11]`
  - Bảo mật dữ liệu đa lớp `[Bản HC 23/11]`
- **Dấu hiệu quan sát nhanh:**
  - Thiếu kỹ năng tự phục vụ cơ bản, chi tiêu mất kiểm soát, lúng túng khi hoàn cảnh thay đổi. `[Bản HC 23/11]`
  - Lệ thuộc thiết bị số thiếu an toàn, dễ chia sẻ thông tin nhạy cảm hoặc bấm vào link lạ. `[Bản HC 23/11]`

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 | Không tự làm được việc vừa sức với tuổi | đề xuất nội bộ |
| 🟡 | Tiêu hết tiền ngay khi có | đề xuất nội bộ |
| 🟡 | Không tự dừng được khi đang dùng thiết bị | đề xuất nội bộ |
| 🟠 | Dùng thiết bị ảnh hưởng kéo dài đến giấc ngủ, học tập, quan hệ | **cần nguồn** |
| 🟠 | Tiêu số tiền lớn trong game, ứng dụng mà gia đình không biết | đề xuất nội bộ |
| 🔴 | Người lạ trên mạng xin ảnh riêng tư, hẹn gặp, đe dọa hoặc tống tiền → gọi 111 / 113 | **cần nguồn** (bản cũ có hoạt động HD-0119) |

## 3. Structural validation

- Pillar: **7**.
- Factor: **41**, mã duy nhất.
- Phân bổ Factor theo Pillar: NM-01 5; NM-02 5; NM-03 5; TT-01 4; TT-02 9; TT-03 5; TT-04 8.
- Không có Factor nào nằm ngoài 7 Pillars trong Registry hiện tại.

## 4. Change control

- Không tự thêm/xóa Pillar hoặc chuyển Factor giữa Pillars.
- Mọi thay đổi membership phải có Change Proposal, lý do, tác động đến Component/Target và phê duyệt Product Owner.
- Định nghĩa và nội dung chi tiết của trụ cột cần một vòng duyệt riêng trước khi coi là chính thức.
