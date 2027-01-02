<!-- File do ai-data-gen/taxonomy-to-doc.py sinh ra. Không sửa tay: sửa Registry ở human-review-table/bang-01-con-nguoi.taxonomy/. -->
# Bảng 01 – Con người: 7 trụ cột, 41 yếu tố

Trang đọc nhanh, sinh tự động từ Registry ở `human-review-table/bang-01-con-nguoi.taxonomy/`. Bản Excel dễ lọc: `human-review-table/cau-truc-bang-01-con-nguoi.xlsx`.

## 1. Cấu trúc và hệ mã

```
Tầng (2)
 └─ Trụ cột (7)
     └─ Yếu tố (41)
         └─ Target (373), một phần gom theo Component (30)
```

| Tầng | Mã | Trụ cột | Tiền tố yếu tố | Yếu tố | Component | Target |
|---|---|---|---|---:|---:|---:|
| Nền móng | NM-01 | Thể chất & Sinh học (Thân) | THAN | 5 | 15 | 72 |
| Nền móng | NM-02 | Tâm lý & Cảm xúc (Tâm) | TAM | 5 | 0 | 31 |
| Nền móng | NM-03 | Giá trị sống & Nhân cách (Đức) | DUC | 5 | 0 | 31 |
| Thực thi | TT-01 | Tự chủ & Kỷ luật cá nhân | TQ | 4 | 0 | 26 |
| Thực thi | TT-02 | Tư duy & Học tập (Trí) | TD | 9 | 10 | 84 |
| Thực thi | TT-03 | Tương tác & Dẫn dắt (Xã hội) | GT | 5 | 0 | 38 |
| Thực thi | TT-04 | Thực thi, Đời sống & Công nghệ | DS | 8 | 5 | 91 |
| | | **Tổng** | | **41** | **30** | **373** |

Mã không đánh số lại. TAM-01 là điều kiện phát triển nên không có Target. Bảng đổi mã cũ và các yếu tố hay đi cùng nhau: phụ lục của `02_Factor_Registry.md`.

## 2. Trạng thái duyệt

- Định nghĩa yếu tố: 41/41 đã duyệt.
- Nội dung chi tiết của yếu tố (bao gồm, không bao gồm, cảnh báo, nhãn): 41/41 đã duyệt.
- Nội dung trụ cột: 7/7 đã duyệt.
- Cảnh báo còn thiếu nguồn: 12 dòng. Pal trả lời về an toàn theo quy tắc AT-, không theo bảng cảnh báo ở đây.

## 3. Từng trụ cột

Nhãn: ⚑ An toàn · 🌐 Số/AI · 🔧 Năng lực công cụ. Chữ *AI soạn* là nội dung chờ duyệt.

### NM-01 · Thể chất & Sinh học (Thân)

Là bộ máy sinh học và nguồn năng lượng gốc. Mục đích là cung cấp nhiên liệu sạch, duy trì sự dẻo dai và tạo điều kiện sinh lý tối ưu cho não bộ hoạt động hiệu quả.

**Mục tiêu đầu ra**

- Có thể lực bền bỉ, sức đề kháng tốt và năng lượng ổn định suốt cả ngày.
- Làm chủ được giấc ngủ, nhịp sinh học và chế độ ăn uống lành mạnh.
- Biết lắng nghe tín hiệu cơ thể và có kỹ năng tự bảo vệ tính mạng cơ bản.

**Không bao gồm**

- An toàn trên không gian mạng → thuộc DS-07 (An toàn thông tin & Văn hóa số).
- Gọi tên và điều tiết cảm xúc → NM-02
- Kỷ luật giữ nề nếp → TT-01
- Thói quen dùng thiết bị → DS-08
- Chẩn đoán, điều trị, thuốc → ngoài phạm vi

**Thách thức số & AI**

- Lối sống tĩnh tại
- Rối loạn nhịp sinh học (thức khuya, ánh sáng xanh)
- Dinh dưỡng công nghiệp

**Cách hóa giải**

- Tắt màn hình 60 phút trước ngủ
- Vận động giải độc thần kinh sau giờ ngồi màn hình
- Ưu tiên thực phẩm tự nhiên, hạn chế đồ ngọt

**Cảnh báo**

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 Hổng kỹ năng | Thường mệt, ngủ gật trên lớp, khó dậy buổi sáng | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Cáu gắt khi đói; ăn rất ít rau hoặc đòi đồ ngọt liên tục | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Hầu như không vận động ngoài trời trong ngày | đề xuất nội bộ |
| 🟠 Nên hỏi chuyên gia | Dậy thì sớm: bé gái có ngực phát triển và lông mu trước 8 tuổi; bé trai có tinh hoàn hoặc dương vật to lên trước 9 tuổi → trao đổi bác sĩ | NG-086, NG-087 |
| 🟠 Nên hỏi chuyên gia | Thay đổi cân nặng rõ rệt, ngáy hoặc ngừng thở khi ngủ | đề xuất nội bộ · **cần nguồn** |
| 🔴 Cần hỗ trợ ngay | Khó thở (thở rên, hõm bụng dưới xương sườn); môi hoặc da tím tái, xám; mềm oặt, lả đi → gọi 115 | NG-091 |
| 🔴 Cần hỗ trợ ngay | Dấu hiệu bị xâm hại thân thể → gọi 111 | đề xuất nội bộ · **cần nguồn** |

| Mã | Yếu tố | Định nghĩa | Không bao gồm | Dấu hiệu cảnh báo | Nhãn | Target |
|---|---|---|---|---|---|---:|
| THAN-01 | Dinh dưỡng & Chuyển hóa | Miền phát triển liên quan đến việc tiếp nhận, hiểu và thực hành các nền tảng dinh dưỡng phù hợp; nhận biết tín hiệu đói, no, khát và hình thành hành vi ăn uống an toàn, đa dạng. Không phải đánh giá tình trạng dinh dưỡng lâm sàng, cân nặng hay điều trị bệnh chuyển hóa. | Giằng co bữa ăn → TAM-03, MT-02<br>Đánh giá dinh dưỡng lâm sàng, cân nặng, điều trị bệnh chuyển hóa → ngoài phạm vi | Lệ thuộc đồ ngọt/thức ăn nhanh, bỏ bữa sáng.<br>Uể oải hoặc tăng động mất kiểm soát sau khi tiêu thụ nhiều đường. |  | 3 |
| THAN-02 | Giấc ngủ & Nhịp sinh học | Khả năng hình thành và duy trì nhịp nghỉ ngơi phù hợp với giai đoạn phát triển; nhận biết nhu cầu ngủ, xây dựng thói quen và môi trường hỗ trợ giấc ngủ, đồng thời hiểu các yếu tố ảnh hưởng đến nhịp sinh học. Không dùng để chẩn đoán rối loạn giấc ngủ. | Thói quen dùng thiết bị → DS-08<br>Chẩn đoán rối loạn giấc ngủ → ngoài phạm vi | Thức khuya dùng điện thoại, khó vào giấc.<br>Ngủ dậy mệt mỏi, phải gọi nhiều lần mới thức, ngủ gật trên lớp. | 🌐 | 4 |
| THAN-03 | Vận động & Năng lực thể chất | Năng lực thể chất và vận động, gồm sức bền, sức mạnh, khả năng tạo và kiểm soát lực, nhanh nhẹn, linh hoạt và phối hợp vận động thô. Vận động tinh, xử lý tín hiệu giác quan và phối hợp cảm giác–vận động chuyên biệt thuộc trọng tâm THAN-04. | Tinh thần đồng đội, chiến thuật thi đấu trong thể thao → thuộc TT-03 & TT-04.<br>Vận động tinh, thăng bằng, cảm nhận cơ thể → THAN-04 | Ngồi lì trước màn hình nhiều giờ, lười vận động.<br>Nhanh hụt hơi, sai tư thế ngồi học/làm việc, vụng về vận động cơ bản. |  | 18 |
| THAN-04 | Xử lý cảm giác & Điều phối cảm giác – vận động | Khả năng tiếp nhận, phân biệt, tổ chức và điều chỉnh thông tin từ các hệ giác quan; đồng thời tích hợp thông tin cảm giác với vận động để nhận biết cơ thể, phối hợp hành động và tương tác phù hợp với môi trường. Bao gồm xử lý cảm giác và điều phối cảm giác–vận động; không bao gồm Autonomic Regulation hoặc Attention Regulation như một năng lực độc lập. | Nhận diện cảm xúc phức tạp và tổn thương tâm lý → thuộc NM-02 (Tâm).<br>Điều hòa sự chú ý → TD-09<br>Điều hòa hệ thần kinh tự chủ (Autonomic Regulation): cơ chế sinh lý nền, không tính là năng lực riêng; bài thở, thả lỏng → TAM-03<br>Gọi tên, điều tiết cảm xúc → TAM-02, TAM-03 | Nhạy cảm quá mức với tiếng ồn/ánh sáng, bồn chồn không ngồi yên.<br>Dễ giật mình hoặc căng cứng cơ thể khi gặp áp lực. |  | 20 |
| THAN-05 | Sinh tồn & Bảo vệ cơ thể | Năng lực nhận biết nguy cơ, phòng ngừa tổn hại, tự bảo vệ, tìm trợ giúp và ứng phó phù hợp trong các tình huống an toàn thường ngày hoặc khẩn cấp. Bao gồm an toàn dưới nước, ngoài trời, giao thông, dụng cụ gia đình và sơ cứu phù hợp đào tạo; không thay thế giáo dục sức khỏe chuyên môn hoặc giám sát của người lớn. | An toàn thông tin trên không gian mạng → thuộc DS-07. | Chưa biết bơi, thiếu ý thức giữ gìn vệ sinh.<br>Không nhận diện được nguy hiểm vật lý xung quanh, hoảng loạn khi gặp sự cố. | ⚑ | 27 |

### NM-02 · Tâm lý & Cảm xúc (Tâm)

Là hệ miễn dịch tinh thần và sự an toàn nội tâm. Mục đích là giúp con người thấu hiểu chính mình, điều tiết cảm xúc, kết nối lành mạnh và đứng vững trước nghịch cảnh. Là hệ điều hành nội tâm, quyết định sự an toàn tâm lý, khả năng tự điều tiết và sức khỏe tinh thần bền vững.

**Mục tiêu đầu ra**

- Cảm thấy an toàn, bình an từ bên trong và tự tin vào giá trị của bản thân.
- Nhận diện và làm chủ được cảm xúc tiêu cực thay vì bị cảm xúc điều khiển.
- Có khả năng phục hồi nhanh sau thất bại.

**Không bao gồm**

- Kỷ luật và quản lý thời gian → chuyển sang Tầng Thực thi (TT-01).
- Kỹ năng lắng nghe người khác → GT-01
- Chẩn đoán rối loạn tâm lý → ngoài phạm vi

**Thách thức số & AI**

- Lo âu, tự ti do so sánh trên mạng xã hội 24/7
- Cô đơn giữa kết nối ảo

**Cách hóa giải**

- Rèn chịu đựng sự nhàm chán
- Vùng ngắt kết nối số hằng ngày
- Tách giá trị bản thân khỏi lượt thích

**Cảnh báo**

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 Hổng kỹ năng | Hay bùng nổ cơn giận vì chuyện nhỏ, lâu mới bình tĩnh lại | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Sợ sai, không dám thử việc mới; bỏ cuộc ngay khi thua | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Không chịu được vài phút không có thiết bị | đề xuất nội bộ |
| 🟠 Nên hỏi chuyên gia | Thay đổi đáng lo (mất hứng thú, tránh bạn bè) kéo dài vài tuần trở lên → tìm trợ giúp chuyên môn | NG-395 |
| 🔴 Cần hỗ trợ ngay | Có ý nghĩ tự tử; tự làm hại bản thân | NG-395 |
| 🔴 Cần hỗ trợ ngay | Nói muốn chết, tuyệt vọng; lên kế hoạch tìm cách chết; nói lời tạm biệt, cho đi đồ quan trọng → hỏi thẳng, ở bên con, gọi 115 / 111. Quy tắc "vài tuần" không áp dụng ở mức này | NG-402, NG-403 |

| Mã | Yếu tố | Định nghĩa | Không bao gồm | Dấu hiệu cảnh báo | Nhãn | Target |
|---|---|---|---|---|---|---:|
| TAM-01 | Sự gắn bó & An toàn tâm lý | Cảm giác được yêu thương vô điều kiện, được lắng nghe, tôn trọng và không bị phán xét hay trừng phạt khi mắc lỗi. | Kỹ năng giao tiếp, đàm phán và làm việc nhóm → thuộc TT-03.<br>Xâm hại thân thể → THAN-05 | Thu mình, sợ hãi người lớn, giấu giếm lỗi sai vì sợ bị phạt.<br>Khó kết bạn hoặc lệ thuộc quá mức vào sự công nhận bên ngoài. | ⚑ | — |
| TAM-02 | Tự nhận thức nội tâm | Khả năng quan sát, nhận diện và gọi tên chính xác các trạng thái cảm xúc, nhu cầu ngầm và xu hướng phản ứng của bản thân. Bao gồm nhận ra giá trị của bản thân và sự tự tin bên trong vào năng lực của mình. | Tự tin khi nói, biểu đạt trước người khác → GT-02 | Không diễn đạt được mình đang cảm thấy gì, hay nói "con không biết".<br>Phản ứng bộc phát mà không hiểu nguyên nhân. |  | 8 |
| TAM-03 | Điều tiết & Quản lý cảm xúc | Khả năng nhận biết, điều chỉnh cường độ và cách biểu đạt cảm xúc; lựa chọn chiến lược phù hợp để điều hòa phản ứng cảm xúc trong bối cảnh. Không bao gồm năng lực điều hòa sự chú ý thuộc TD-09. | Quản lý thời gian làm việc và sắp xếp thứ tự ưu tiên → thuộc TQ-03.<br>Điều hòa sự chú ý → TD-09<br>Cân bằng sử dụng công nghệ số → DS-08<br>Kỷ luật làm việc → TQ-01 | Hay la hét, đập đồ, nói lời tổn thương khi tức giận.<br>Bồn chồn mất tập trung nếu không có điện thoại/video ngắn. | 🌐 | 8 |
| TAM-04 | Khả năng phục hồi tâm lý | Năng lực chấp nhận nghịch cảnh, tiêu hóa nỗi buồn hoặc thất bại và nhanh chóng cân bằng lại tinh thần. | Kỹ năng phân tích tìm nguyên nhân gốc rễ sự cố kỹ thuật → thuộc TD-06.<br>Kiên trì theo mục tiêu → TQ-04<br>Điều chỉnh cách làm khi hoàn cảnh thay đổi → DS-03 | Khóc lóc, suy sụp kéo dài khi bị điểm kém hoặc thua cuộc.<br>Tâm lý cầu toàn cực đoan (thà không làm chứ không chịu làm sai). |  | 8 |
| TAM-05 | Sự bình an, Lòng biết ơn & Niềm vui sống | Miền trải nghiệm well-being tích cực, gồm cảm nhận bình an/hài lòng, khả năng nhận ra và trân trọng điều có ý nghĩa/tốt đẹp, và trải nghiệm niềm vui trong đời sống. Không yêu cầu trẻ luôn tích cực, biết ơn trong mọi hoàn cảnh hoặc che giấu cảm xúc khó chịu. | Các hoạt động thiện nguyện và đóng góp cộng đồng bên ngoài → thuộc DUC-03 & DUC-05.<br>Ngắt kết nối số → DS-08 | Hay than phiền, đố kỵ, tự ti khi nhìn người khác trên mạng xã hội.<br>Luôn cảm thấy thiếu thốn và bất mãn. | 🌐 | 7 |

### NM-03 · Giá trị sống & Nhân cách (Đức)

Là la bàn đạo đức và bản sắc làm người. Mục đích là định hướng hành vi, đảm bảo mọi năng lực và trí tuệ đều được sử dụng để tạo ra giá trị tốt đẹp cho bản thân và xã hội. Là "người lái xe" và "la bàn định hướng": các kỹ năng Tầng Thực thi vốn trung tính, hệ giá trị quyết định chúng được dùng để tạo giá trị hay gây tổn hại.

**Mục tiêu đầu ra**

- Sống trung thực, nhất quán giữa suy nghĩ, lời nói và hành động ngay cả khi không ai giám sát.
- Dám chịu trách nhiệm 100% với lựa chọn của mình và tôn trọng sự khác biệt.
- Tìm thấy lẽ sống (Ikigai) và có ý thức đóng góp tích cực cho cộng đồng.

**Không bao gồm**

- Hoạch định nghề, khám phá thị trường → Thực thi, Đời sống & Công nghệ
- Kỹ năng điều phối đội nhóm → chuyển sang Tầng Thực thi (GT-05).
- Kỹ năng lắng nghe, giao tiếp → TT-03
- Kỹ năng dùng AI → DS-06
- Lộ trình chọn nghề → TQ-02, DS-01

**Thách thức số & AI**

- Khủng hoảng tính trung thực (gian lận, sao chép thụ động bằng AI)
- Vô cảm trên không gian ẩn danh
- Mất phương hướng khi máy móc thay thế con người

**Cách hóa giải**

- Liêm chính trí tuệ trước AI
- Đạo đức số kể cả khi ẩn danh
- Nuôi dưỡng năng lực thấu cảm độc bản

**Cảnh báo**

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 Hổng kỹ năng | Thường xuyên nói dối để tránh bị phạt, đổ lỗi cho người khác (xét theo tuổi) | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Chế giễu, loại bạn khỏi nhóm; bình luận ác ý trên mạng | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Nộp bài do AI làm như bài của mình | đề xuất nội bộ |
| 🟠 Nên hỏi chuyên gia | Lặp lại hành vi bắt nạt, làm tổn thương người khác hoặc con vật | đề xuất nội bộ · **cần nguồn** |
| 🔴 Cần hỗ trợ ngay | Hành vi bạo lực gây thương tích → chuyển sang lớp an toàn | đề xuất nội bộ · **cần nguồn** |

| Mã | Yếu tố | Định nghĩa | Không bao gồm | Dấu hiệu cảnh báo | Nhãn | Target |
|---|---|---|---|---|---|---:|
| DUC-01 | Trung thực & Chính trực | Sự nhất quán giữa suy nghĩ, lời nói và hành động; dám sống thật và giữ chuẩn mực đạo đức ngay cả khi không ai giám sát. | Kỹ năng kiểm chứng tin giả trên mạng → thuộc TD-03 (Tư duy phản biện).<br>Kỹ năng dùng AI → DS-06 | Hệ quả: Nói dối để né trách nhiệm; sống hai mặt; dễ thỏa hiệp với cái sai; mất niềm tin.<br>Dấu hiệu: Chép bài bạn hoặc dùng AI làm hộ bài tập rồi nhận là của mình. | 🌐 | 5 |
| DUC-02 | Trách nhiệm & Nghĩa vụ | Ý thức làm chủ cuộc đời mình; dám chịu trách nhiệm về lựa chọn, lời nói, hành động thay vì đổ lỗi. | Kỹ năng điều phối, phân công công việc cho nhóm → thuộc GT-05 (Dẫn dắt).<br>Tự điều chỉnh hành vi của mình → TQ-01 | Hệ quả: Tâm lý nạn nhân, luôn đổ lỗi; thiếu cam kết; đùn đẩy trách nhiệm.<br>Dấu hiệu: Luôn tìm lý do đổ lỗi ("Tại bạn...", "Tại thời tiết..."), bỏ dở nhiệm vụ. |  | 7 |
| DUC-03 | Lòng trắc ẩn & Thấu cảm xã hội | Khả năng nhận biết, thấu hiểu và quan tâm đến trạng thái, nhu cầu của người khác; thúc đẩy phản ứng nhân ái và hành vi hướng thiện trong quan hệ xã hội. | Kỹ năng lắng nghe phân tích thông tin trong giao tiếp → thuộc GT-01. | Hệ quả: Vô cảm, ích kỷ; dễ thao túng hoặc làm tổn thương người khác.<br>Dấu hiệu: Cười cợt trên nỗi đau người khác, bắt nạt hoặc công kích trên mạng. | 🌐 | 6 |
| DUC-04 | Tôn trọng & Công bằng | Tôn trọng nhân phẩm, ranh giới, sự đa dạng của người khác và hành xử công tâm theo lẽ phải. | Kỹ năng đàm phán thương lượng lợi ích → thuộc GT-04. | Hệ quả: Áp đặt, phân biệt đối xử, xâm phạm ranh giới; định kiến hoặc bắt nạt.<br>Dấu hiệu: Ngắt lời, xâm phạm đồ đạc người khác, kỳ thị bạn bè khác biệt. | 🌐 | 7 |
| DUC-05 | Mục đích sống & Cống hiến (Ikigai) | Thấu hiểu lý do tồn tại của bản thân; kết nối đam mê, năng lực với nhu cầu phụng sự gia đình, xã hội, thiên nhiên. | Hoạch định lộ trình học tập và chọn trường/nghề cụ thể → thuộc DS-01 & TT-04.<br>Lộ trình chọn nghề → TQ-02, DS-01 | Hệ quả: Sống vô định, trống rỗng; chạy theo giá trị bề nổi.<br>Dấu hiệu: Sống thụ động, không có mối quan tâm nào ngoài giải trí nhất thời. |  | 6 |

### TT-01 · Tự chủ & Kỷ luật cá nhân

Nhóm năng lực điều hành hành vi cá nhân, giúp con người tự thúc đẩy bản thân, quản trị thời gian và bền bỉ theo đuổi mục tiêu đến cùng.

**Mục tiêu đầu ra**

- Tự giác hoàn thành trách nhiệm mà không cần giám sát bên ngoài.
- Phân bổ thời gian hợp lý, xác định đúng thứ tự ưu tiên và tránh tình trạng dồn việc.
- Kiên trì vượt qua sự trì hoãn và nhàm chán để hoàn tất mục tiêu đến cùng.

**Không bao gồm**

- Nhận diện và điều tiết cảm xúc nội tâm → thuộc NM-02 (Tâm).
- Phần năng lượng sinh học (giấc ngủ, hồi phục thể lực) → thuộc NM-01 (Thân).
- Quản lý dự án quy mô lớn và nguồn lực tập thể → thuộc DS-02 (TT-04).
- Điều tiết cảm xúc, chịu nhàm chán → TAM-03
- Cách học, tự học → TD-07

**Thách thức số & AI**

- Phân mảnh sự chú ý từ thông báo liên tục
- Trì hoãn mãn tính do giải trí số dễ tiếp cận

**Cách hóa giải**

- Thiết lập vùng/giờ không thiết bị số
- Chia nhỏ nhiệm vụ (Micro-habits) để chống trì hoãn

**Cảnh báo**

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 Hổng kỹ năng | Phải nhắc nhiều lần mới làm; thường bỏ dở việc | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Dồn việc sát hạn; không ước lượng được việc mất bao lâu | đề xuất nội bộ |

| Mã | Yếu tố | Định nghĩa | Không bao gồm | Dấu hiệu cảnh báo | Nhãn | Target |
|---|---|---|---|---|---|---:|
| TQ-01 | Kỷ luật bản thân | Khả năng tự thúc đẩy mình thực hiện các cam kết và nhiệm vụ cần thiết, vượt qua sự trì hoãn và cám dỗ nhất thời. | Điều tiết cảm xúc → TAM-03<br>Điều khiển sự chú ý → TD-09<br>Nhận trách nhiệm với lựa chọn, nghĩa vụ → DUC-02<br>Cân bằng sử dụng công nghệ số → DS-08 | Thường xuyên bỏ dở việc cần làm để lướt mạng/chơi game.<br>Chỉ hoàn thành nhiệm vụ khi có người giám sát. |  | 7 |
| TQ-02 | Thiết lập mục tiêu & Lập kế hoạch | Khả năng xác định đích đến rõ ràng và chia nhỏ mục tiêu thành từng bước hành động cụ thể theo trình tự hợp lý. | Điều phối ngân sách, nhân lực và rủi ro của dự án tập thể → thuộc DS-02.<br>Quyết định chọn phương án → DS-01 | Làm việc cảm tính, không có danh sách việc cần làm.<br>Dễ choáng ngợp trước nhiệm vụ lớn vì không biết bắt đầu từ đâu. |  | 7 |
| TQ-03 | Quản lý thời gian | Khả năng nhận biết, ước lượng và phân bổ quỹ thời gian cho nhiệm vụ theo mức độ ưu tiên, giới hạn thời gian và yêu cầu thực tế. | Phần năng lượng sinh học (giấc ngủ, hồi phục thể lực) → thuộc THAN-02 & THAN-03. | Luôn trong tình trạng trễ hẹn, thiếu thời gian cho việc quan trọng.<br>Tốn nhiều giờ cho việc vô bổ. | 🌐 | 7 |
| TQ-04 | Kiên trì & Hoàn tất mục tiêu | Khả năng bền bỉ theo đuổi mục tiêu dài hạn đến cùng, không bỏ cuộc khi sự hào hứng ban đầu qua đi hoặc gặp rào cản. | Khả năng phục hồi tâm lý sau cú sốc hoặc tổn thương tinh thần → thuộc TAM-04. | Có rất nhiều dự định hoặc sở thích mới nhưng tất cả đều bỏ dở sau vài ngày/tuần. |  | 5 |

### TT-02 · Tư duy & Học tập (Trí)

Nhóm năng lực trí tuệ, quyết định cách một người tiếp nhận thông tin, suy nghĩ độc lập và nạp kiến thức mới.

**Mục tiêu đầu ra**

- Duy trì sự tò mò trí tuệ và năng lực đọc hiểu sâu suốt đời.
- Phân tích vấn đề đa chiều, logic, nhận diện được định kiến và ngụy biện.
- Tự thiết kế lộ trình học kỹ năng mới và tìm ra giải pháp sáng tạo cho vấn đề.
- Duy trì được sự tập trung sâu.

**Không bao gồm**

- Kỹ năng thuyết trình, đàm phán và ứng xử giao tiếp xã hội → thuộc TT-03.
- Vận hành kỹ thuật các công cụ phần mềm/AI → thuộc DS-06 (TT-04).
- Nội dung môn học → ngoài phạm vi Bảng 01
- Lập kế hoạch thời gian học → TQ-02, TQ-03
- Ra quyết định trong hành động → DS-01
- Liêm chính khi dùng AI → DUC-01

**Thách thức số & AI**

- Khủng hoảng sự chú ý (dopamine tức thì từ video ngắn)
- Lười tư duy sâu do có sẵn câu trả lời từ AI
- Ngập trong tin giả và thông tin bề nổi

**Cách hóa giải**

- Đặt câu hỏi phản biện trước kết quả AI
- Kiểm chứng đa nguồn
- Rèn kỹ thuật tự đúc kết (Feynman)

**Cảnh báo**

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 Hổng kỹ năng | Ít hỏi, ít hứng thú khám phá điều mới | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Học vẹt, không giải thích lại được bằng lời của mình | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Chép nguyên câu trả lời của AI, không kiểm chứng | đề xuất nội bộ |
| 🟠 Nên hỏi chuyên gia | Khó tập trung, hiếu động hoặc bốc đồng rõ rệt, kéo dài, xảy ra cả ở nhà lẫn ở trường, ảnh hưởng học tập và quan hệ → trao đổi bác sĩ | đề xuất nội bộ · **cần nguồn** |
| 🟠 Nên hỏi chuyên gia | Dấu hiệu khó đọc kéo dài: khó đánh vần ghép âm, viết chính tả kém, đọc chậm, đọc to không ngữ điệu, khó hiểu đoạn vừa đọc → trao đổi giáo viên, bác sĩ | NG-098 |
| 🟠 Nên hỏi chuyên gia | Chậm nói, chậm hiểu so với mốc tuổi | đề xuất nội bộ · **cần nguồn** |

| Mã | Yếu tố | Định nghĩa | Không bao gồm | Dấu hiệu cảnh báo | Nhãn | Target |
|---|---|---|---|---|---|---:|
| TD-01 | Tò mò | Khuynh hướng chủ động quan tâm, đặt câu hỏi và tìm hiểu những điều chưa biết nhằm mở rộng hiểu biết về bản thân, người khác và thế giới xung quanh. Tò mò thể hiện qua việc chú ý đến điều mới lạ, nêu câu hỏi, khám phá và tiếp tục tìm kiếm lời giải; không đồng nhất với năng lực tư duy phản biện, sáng tạo hay kỹ năng tự học. | Kỹ năng tìm và chọn lọc tài liệu → TD-07<br>Tư duy phản biện → TD-03<br>Tư duy sáng tạo → TD-04 | Thờ ơ với thế giới xung quanh, chỉ học đúng những gì bị ép thi cử.<br>Ngại tìm hiểu cái mới. | 🌐 | 3 |
| TD-02 | Ngôn ngữ & Đọc hiểu | Năng lực tiếp nhận, hiểu và tạo lập/diễn đạt thông tin bằng ngôn ngữ nói, viết và ngoại ngữ; bao gồm đọc hiểu, vốn ngôn ngữ và tổ chức biểu đạt. Trọng tâm là năng lực ngôn ngữ của cá nhân; lắng nghe thấu cảm và điều phối trao đổi hai chiều thuộc GT-01/GT-02 tùy outcome. | Kỹ năng thuyết trình, đàm phán và ứng xử giao tiếp xã hội → thuộc TT-03.<br>Diễn đạt với người khác → GT-02<br>Lắng nghe thấu cảm → GT-01 | Đọc lướt không nắm được ý chính.<br>Vốn từ nghèo nàn khiến khó diễn đạt suy nghĩ phức tạp. | 🔧 | 18 |
| TD-03 | Tư duy phản biện | Khả năng tiếp nhận thông tin một cách khách quan, đặt câu hỏi nghi vấn, kiểm chứng bằng chứng và nhận diện định kiến trước khi kết luận. | Nhận diện lừa đảo để tự bảo vệ → DS-07<br>Tư duy hệ thống, suy luận nhân – quả → TD-05<br>Phân tích, giải quyết vấn đề → TD-06 | Tin ngay vào tin đồn/quảng cáo/kết quả AI mà không kiểm chứng.<br>Dễ bị dẫn dắt bởi cảm xúc đám đông. | 🌐 | 7 |
| TD-04 | Tư duy sáng tạo | Khả năng thoát khỏi lối mòn quen thuộc, kết nối các ý tưởng rời rạc để tạo ra cách tiếp cận hoặc giải pháp mới có giá trị. | Kỹ thuật và sản phẩm nghệ thuật → TD-08 | Rập khuôn máy móc theo mẫu có sẵn.<br>Lúng túng nếu bị yêu cầu tự nghĩ ra cách làm khác. |  | 3 |
| TD-05 | Tư duy hệ thống & Logic | Khả năng sắp xếp thông tin theo trình tự hợp lý, nhìn nhận sự vật trong bức tranh tổng thể và hiểu mối quan hệ nhân – quả giữa các yếu tố. | Đánh giá luận cứ, bằng chứng → TD-03<br>Giải quyết một vấn đề cụ thể → TD-06 | Hay nhầm lẫn nguyên nhân với kết quả.<br>Giải quyết việc này nhưng lại vô tình làm hỏng việc khác. |  | 24 |
| TD-06 | Phân tích & Giải quyết vấn đề | Khả năng mổ xẻ một rắc rối phức tạp để tìm ra nguyên nhân gốc rễ, đề xuất các phương án xử lý và chọn giải pháp tối ưu. | Quyết định trong đời sống → DS-01<br>Đánh giá luận cứ, bằng chứng → TD-03 | Gặp sự cố nhỏ là bối rối gọi người giúp đỡ.<br>Hay lặp lại cùng một lỗi sai do không tìm nguyên nhân gốc. |  | 9 |
| TD-07 | Kỹ năng tự học | Khả năng chủ động tham gia và điều phối quá trình học tập ở mức phù hợp với độ tuổi và điều kiện hỗ trợ: xác định điều cần học, lựa chọn/tìm kiếm nguồn lực, theo dõi mức hiểu, điều chỉnh cách học và vận dụng kiến thức. Tự học không đòi hỏi độc lập hoàn toàn hoặc không cần hướng dẫn. | Kỷ luật giữ lịch học → TQ-01 | Không biết cách tự tìm tài liệu khi gặp kiến thức mới.<br>Học vẹt thuộc lòng nhưng không áp dụng được. | 🌐 | 8 |
| TD-08 | Cảm thụ thẩm mỹ & Nghệ thuật | Năng lực nhận diện, diễn giải và thưởng thức các giá trị thẩm mỹ/nghệ thuật; đồng thời phát triển kỹ thuật thực hành, sáng tạo, chỉnh sửa và trình diễn/giới thiệu sản phẩm nghệ thuật phù hợp độ tuổi. Bao gồm cả tiếp nhận và tạo tác nghệ thuật; không áp đặt một chuẩn thẩm mỹ duy nhất. | Tư duy sáng tạo nói chung → TD-04<br>Vận động tinh, phối hợp vận động chung → THAN-04, THAN-03 | Chỉ làm theo mẫu có sẵn, ngại thử màu, chất liệu hay cách thể hiện khác<br>Chê sản phẩm của mình hoặc bỏ dở khi thấy chưa giống mẫu |  | 6 |
| TD-09 | Điều hòa sự chú ý | Khả năng chủ động định hướng, duy trì, lựa chọn và chuyển đổi sự chú ý phù hợp với mục tiêu và yêu cầu tình huống; đồng thời lọc bỏ thông tin gây xao nhãng không liên quan. Không đồng nhất với điều tiết cảm xúc, kỷ luật hành vi, Inhibitory Control hay Digital Wellbeing. | Điều tiết cảm xúc → TAM-03<br>Điều chỉnh hành vi thực thi (kỷ luật hành vi) → TQ-01<br>Cân bằng sử dụng công nghệ số (Digital Wellbeing) → DS-08<br>Xử lý cảm giác, điều phối cảm giác – vận động → THAN-04<br>Inhibitory Control: không đồng nhất với TD-09 | Hay bỏ dở việc đang làm vì tiếng động, người qua lại hoặc ý nghĩ khác<br>Khó chuyển sang việc mới khi cần, hoặc phải nhắc nhiều lần mới quay lại việc đang làm |  | 6 |

### TT-03 · Tương tác & Dẫn dắt (Xã hội)

Nhóm năng lực xã hội, quyết định chất lượng các mối quan hệ và khả năng tạo ảnh hưởng tích cực lên người khác.

**Mục tiêu đầu ra**

- Lắng nghe trọn vẹn để thấu hiểu thông điệp và nhu cầu đối phương.
- Diễn đạt suy nghĩ rõ ràng, thuyết phục qua cả lời nói lẫn văn bản.
- Hợp tác ăn ý, giải quyết xung đột xây dựng và biết điều phối đội nhóm.

**Không bao gồm**

- Phần đạo đức, trung thực, trách nhiệm → Đức
- Lòng trắc ẩn, tôn trọng (giá trị) → NM-03
- Cảm giác an toàn trong quan hệ → TAM-01
- Ngôn ngữ nền → TD-02
- Trách nhiệm cá nhân → DUC-02

**Thách thức số & AI**

- Giao tiếp cụt lủn thiếu chiều sâu do quen nhắn tin ngắn
- Ngại tương tác mặt đối mặt
- Dễ xung đột vì hiểu lầm câu chữ online

**Cách hóa giải**

- Ưu tiên đối thoại trực tiếp trong vấn đề quan trọng
- Rèn phản hồi xây dựng

**Cảnh báo**

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 Hổng kỹ năng | Hay ngắt lời, không chờ đến lượt | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Giải quyết bất đồng bằng đánh, la hét hoặc bỏ đi | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Khó tham gia vào nhóm chơi | đề xuất nội bộ |
| 🟠 Nên hỏi chuyên gia | Không có bạn, bị cô lập kéo dài | đề xuất nội bộ · **cần nguồn** |
| 🟠 Nên hỏi chuyên gia | Khó khăn giao tiếp rõ rệt so với bạn cùng tuổi | đề xuất nội bộ · **cần nguồn** |
| 🔴 Cần hỗ trợ ngay | Bị bắt nạt hoặc bắt nạt người khác có yếu tố bạo lực → chuyển TAM-01, lớp an toàn | đề xuất nội bộ · **cần nguồn** |

| Mã | Yếu tố | Định nghĩa | Không bao gồm | Dấu hiệu cảnh báo | Nhãn | Target |
|---|---|---|---|---|---|---:|
| GT-01 | Lắng nghe thấu cảm | Khả năng chủ động chú ý và lắng nghe người khác để hiểu chính xác nội dung, ý định, cảm xúc và góc nhìn được truyền đạt; biết kiểm tra mức độ hiểu bằng câu hỏi làm rõ và phản hồi phù hợp. Bao gồm kỹ thuật lắng nghe chủ động và sự thấu cảm trong quá trình tiếp nhận, nhưng không đồng nhất với việc diễn đạt suy nghĩ của bản thân (GT-02) hay đánh giá lập luận của người khác (TD-03). | Lòng quan tâm → DUC-03<br>Diễn đạt suy nghĩ của mình → GT-02<br>Đánh giá lập luận của người khác → TD-03 | Thường xuyên ngắt lời, vội vàng phán xét hoặc khuyên bảo khi người khác chưa nói hết câu. |  | 6 |
| GT-02 | Giao tiếp & Diễn đạt | Khả năng hình thành và truyền đạt suy nghĩ, cảm xúc, nhu cầu, ý tưởng hoặc thông tin của bản thân bằng lời nói, văn bản, ngôn ngữ cơ thể hay phương thức phù hợp khác; điều chỉnh cách biểu đạt theo người nhận và bối cảnh để thông điệp có thể được hiểu. GT-02 tập trung vào năng lực tạo và gửi thông điệp; lắng nghe/diễn giải thông điệp từ người khác thuộc GT-01. Trao đổi hai chiều là bối cảnh sử dụng, không phải điều kiện để mọi biểu hiện GT-02 đều được xem là giao tiếp tương tác hoàn chỉnh. | Ngôn ngữ nền → TD-02<br>Lắng nghe, hiểu người nói → GT-01 | Nói vòng vo khó hiểu, viết tin nhắn/email cụt lủn thiếu thông tin.<br>Ngại trình bày ý kiến trước tập thể. |  | 8 |
| GT-03 | Hợp tác & Làm việc nhóm | Khả năng phối hợp nhịp nhàng với người khác, tôn trọng sự khác biệt và đặt mục tiêu chung của tập thể lên trên cái tôi cá nhân. | — | Thích làm một mình, hay chỉ trích cách làm của bạn cùng nhóm.<br>Thiếu tinh thần hỗ trợ chung. |  | 8 |
| GT-04 | Đàm phán & Giải quyết xung đột | Khả năng hóa giải bất đồng một cách xây dựng, tách biệt cảm xúc cá nhân khỏi vấn đề để tìm ra giải pháp đôi bên cùng có lợi. | — | Dễ cãi vã gay gắt, dùng lời lẽ công kích cá nhân khi bất đồng.<br>Hoặc im lặng giữ ấm ức kéo dài. | 🌐 | 8 |
| GT-05 | Dẫn dắt | Khả năng định hướng tầm nhìn, phân công công việc hợp lý, khích lệ tinh thần và kết nối các thành viên để đạt mục tiêu chung. | Đạo đức, trung thực, trách nhiệm → Đức<br>Trách nhiệm cá nhân → DUC-02 | Đứng vai trò trưởng nhóm nhưng ôm đồm làm hết hoặc chỉ biết ra lệnh mà không hỗ trợ thành viên. |  | 8 |

### TT-04 · Thực thi, Đời sống & Công nghệ

Nhóm năng lực hành động thực tiễn, giúp biến ý tưởng thành kết quả cụ thể, tự chủ cuộc sống cá nhân và làm chủ công nghệ hiện đại.

**Mục tiêu đầu ra**

- Ra quyết định dứt khoát, quản lý tốt dự án/nguồn lực và thích nghi linh hoạt trước biến động.
- Tự lập trong sinh hoạt hàng ngày và quản lý tài chính cá nhân lành mạnh.
- Làm chủ công nghệ, AI và bảo vệ an toàn dữ liệu, cân bằng đời sống số.

**Không bao gồm**

- Chăm sóc sức khỏe (#24), Sinh tồn (#25) → Thân
- Thiết lập mục tiêu & Lập kế hoạch (#16), Kiên trì (#20) → thuộc TT-01.
- Lớp gốc rễ của định hướng nghề (bản sắc & lẽ sống) → thuộc NM-03 (Đức).
- Liêm chính khi dùng AI → DUC-01
- Đánh giá độ tin cậy thông tin khi học → TD-03
- An toàn thân thể → THAN-05

**Thách thức số & AI**

- Lệ thuộc hoàn toàn vào công nghệ dẫn đến mất kỹ năng sinh hoạt cơ bản
- Rủi ro lừa đảo mạng và lộ dữ liệu cá nhân

**Cách hóa giải**

- Cân bằng giữa kỹ năng số và kỹ năng thực tế đời sống
- Bảo mật dữ liệu đa lớp

**Cảnh báo**

| Mức | Biểu hiện | Nguồn |
|---|---|---|
| 🟡 Hổng kỹ năng | Không tự làm được việc vừa sức với tuổi | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Tiêu hết tiền ngay khi có | đề xuất nội bộ |
| 🟡 Hổng kỹ năng | Không tự dừng được khi đang dùng thiết bị | đề xuất nội bộ |
| 🟠 Nên hỏi chuyên gia | Dùng thiết bị ảnh hưởng kéo dài đến giấc ngủ, học tập, quan hệ | đề xuất nội bộ · **cần nguồn** |
| 🟠 Nên hỏi chuyên gia | Tiêu số tiền lớn trong game, ứng dụng mà gia đình không biết | đề xuất nội bộ · **cần nguồn** |
| 🔴 Cần hỗ trợ ngay | Người lạ trên mạng xin ảnh riêng tư, hẹn gặp, đe dọa hoặc tống tiền → gọi 111 / 113 | đề xuất nội bộ · **cần nguồn** |

| Mã | Yếu tố | Định nghĩa | Không bao gồm | Dấu hiệu cảnh báo | Nhãn | Target |
|---|---|---|---|---|---|---:|
| DS-01 | Ra quyết định | Khả năng cân nhắc giữa lợi ích, hệ quả và rủi ro trong điều kiện thiếu thông tin để đưa ra lựa chọn dứt khoát và đúng thời điểm. | Giá trị không đánh đổi → DUC-05<br>Phân tích, giải quyết vấn đề → TD-06 | Do dự kéo dài không dám chọn.<br>Hoặc quyết định vội vàng theo số đông rồi hối hận, đổ lỗi. |  | 8 |
| DS-02 | Quản lý dự án & Nguồn lực | Khả năng tổ chức, điều phối nhiều đầu việc song song và sử dụng hiệu quả thời gian, chi phí, công cụ để hoàn thành sản phẩm đạt chuẩn. | Chỉ lập danh sách việc cần làm cá nhân đơn giản → thuộc TQ-02.<br>Tiền → DS-05 | Triển khai việc lớn lộn xộn, thường xuyên vượt ngân sách/thời gian dự kiến.<br>Thiếu sự chuẩn bị dự phòng. |  | 9 |
| DS-03 | Thích nghi & Linh hoạt | Khả năng cởi mở đón nhận cái mới và nhanh chóng điều chỉnh phương pháp, kế hoạch khi hoàn cảnh hoặc yêu cầu thay đổi đột ngột. | Hồi phục cảm xúc → TAM-04 | Hoang mang, phản kháng mạnh mẽ khi thay đổi môi trường, lịch trình hoặc cách làm quen thuộc. |  | 7 |
| DS-04 | Tự lập sinh hoạt | Khả năng tự chăm lo các nhu cầu sinh hoạt cơ bản hàng ngày và duy trì không gian sống ngăn nắp, tự chủ không phụ thuộc người khác. | Các kỹ năng sinh tồn trong tình huống khẩn cấp y tế hoặc thiên tai → thuộc THAN-05. | Lớn nhưng vẫn chờ người khác nhắc nhở/làm hộ việc cá nhân cơ bản.<br>Không gian học tập/sinh hoạt bừa bộn. |  | 26 |
| DS-05 | Quản lý tài chính cá nhân | Khả năng hiểu và quản lý tiền cá nhân phù hợp độ tuổi: phân biệt nhu cầu/mong muốn, lập ngân sách, theo dõi chi tiêu, tiết kiệm và đưa ra quyết định tài chính có trách nhiệm. | — | Tiêu xài hết sạch tiền ngay khi có, mua sắm bốc đồng theo cảm xúc.<br>Không có thói quen tiết kiệm. | 🌐 | 11 |
| DS-06 | Sử dụng công nghệ & AI | Khả năng sử dụng công nghệ số và AI có mục đích; lựa chọn công cụ, tạo nội dung/quy trình số, hiểu giới hạn AI, đánh giá đầu ra và phối hợp người–AI có trách nhiệm. | Việc dùng AI để gian lận bài tập → thuộc DUC-01. | Chỉ biết dùng thiết bị số để xem video/chơi game giải trí.<br>Lúng túng trước các công cụ hỗ trợ học tập/làm việc. | 🌐 | 10 |
| DS-07 | An toàn thông tin & Văn hóa số | Khả năng tự bảo vệ dữ liệu cá nhân, nhận diện rủi ro lừa đảo trực tuyến và ứng xử văn minh, tôn trọng pháp luật trên không gian mạng. | Lòng trắc ẩn tự nhiên đối với con người → thuộc DUC-03. | Chia sẻ công khai thông tin nhạy cảm, dùng mật khẩu yếu.<br>Dễ bấm vào link lạ hoặc bình luận thiếu văn minh trên mạng. | ⚑ 🌐 | 11 |
| DS-08 | Cân bằng số | Khả năng xây dựng và điều chỉnh cách sử dụng công nghệ số cân bằng với nhu cầu sức khỏe, học tập, nghỉ ngơi, quan hệ và hoạt động ngoại tuyến; nhận biết tác động của môi trường số và thiết lập ranh giới phù hợp. Không giản lược Digital Well-being thành tổng thời gian màn hình hoặc quy trách nhiệm cho trẻ khi quyền kiểm soát thiết bị thuộc người lớn. | Các tác động sinh học thuần túy của ánh sáng xanh lên giấc ngủ → thuộc THAN-02.<br>Điều khiển sự chú ý → TD-09 | Nghiện điện thoại/mạng xã hội, bồn chồn khi không có internet.<br>Để thế giới ảo lấn át hoàn toàn sinh hoạt thực. | 🌐 | 9 |

## 4. Component

| Mã | Component | Yếu tố | Target |
|---|---|---|---:|
| CMP-0001 | Sức bền | THAN-03 Vận động & Năng lực thể chất | 3 |
| CMP-0002 | Sức mạnh cơ | THAN-03 Vận động & Năng lực thể chất | 3 |
| CMP-0003 | Phối hợp và kỹ thuật vận động | THAN-03 Vận động & Năng lực thể chất | 5 |
| CMP-0004 | Nhanh nhẹn và phản xạ | THAN-03 Vận động & Năng lực thể chất | 4 |
| CMP-0005 | Dẻo dai | THAN-03 Vận động & Năng lực thể chất | 3 |
| CMP-0006 | Vận động tinh | THAN-04 Xử lý cảm giác & Điều phối cảm giác – vận động | 5 |
| CMP-0007 | Thăng bằng và cảm nhận cơ thể | THAN-04 Xử lý cảm giác & Điều phối cảm giác – vận động | 5 |
| CMP-0008 | Nhịp điệu và nghe | THAN-04 Xử lý cảm giác & Điều phối cảm giác – vận động | 4 |
| CMP-0009 | Khám phá giác quan | THAN-04 Xử lý cảm giác & Điều phối cảm giác – vận động | 6 |
| CMP-0011 | An toàn dưới nước | THAN-05 Sinh tồn & Bảo vệ cơ thể | 3 |
| CMP-0012 | Tự bảo vệ cơ thể và tìm trợ giúp | THAN-05 Sinh tồn & Bảo vệ cơ thể | 5 |
| CMP-0013 | Sơ cứu và ứng phó khẩn cấp | THAN-05 Sinh tồn & Bảo vệ cơ thể | 5 |
| CMP-0014 | An toàn ngoài trời | THAN-05 Sinh tồn & Bảo vệ cơ thể | 5 |
| CMP-0015 | An toàn với dụng cụ trong nhà | THAN-05 Sinh tồn & Bảo vệ cơ thể | 4 |
| CMP-0016 | An toàn giao thông và nơi công cộng | THAN-05 Sinh tồn & Bảo vệ cơ thể | 5 |
| CMP-0017 | Tự phục vụ và vệ sinh cá nhân | DS-04 Tự lập sinh hoạt | 5 |
| CMP-0018 | Việc nhà và sắp xếp | DS-04 Tự lập sinh hoạt | 5 |
| CMP-0019 | Tự lo ăn uống | DS-04 Tự lập sinh hoạt | 5 |
| CMP-0020 | Tự quản lý sinh hoạt | DS-04 Tự lập sinh hoạt | 4 |
| CMP-0021 | Giao dịch đời sống cơ bản | DS-04 Tự lập sinh hoạt | 5 |
| CMP-0022 | Đọc hiểu | TD-02 Ngôn ngữ & Đọc hiểu | 5 |
| CMP-0023 | Viết | TD-02 Ngôn ngữ & Đọc hiểu | 5 |
| CMP-0024 | Diễn đạt | TD-02 Ngôn ngữ & Đọc hiểu | 4 |
| CMP-0025 | Ngoại ngữ | TD-02 Ngôn ngữ & Đọc hiểu | 4 |
| CMP-0026 | Chiến lược | TD-05 Tư duy hệ thống & Logic | 3 |
| CMP-0027 | Số học | TD-05 Tư duy hệ thống & Logic | 4 |
| CMP-0028 | Logic | TD-05 Tư duy hệ thống & Logic | 4 |
| CMP-0029 | Thuật toán | TD-05 Tư duy hệ thống & Logic | 4 |
| CMP-0030 | Không gian | TD-05 Tư duy hệ thống & Logic | 4 |
| CMP-0031 | Hệ thống và quy luật tự nhiên | TD-05 Tư duy hệ thống & Logic | 4 |

Danh sách 373 Target: sheet Target của Excel, hoặc `04_Master_Development_Target_Registry.md`.
