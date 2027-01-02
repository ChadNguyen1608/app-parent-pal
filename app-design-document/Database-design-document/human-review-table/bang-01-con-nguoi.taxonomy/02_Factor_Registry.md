# ParentBestPal — Factor Registry v1.2

**Ngày:** 24-12-2026 (bản hợp nhất đầu tiên 22-12-2026)  
**Trạng thái:** 41 Factor; cả 41 định nghĩa đã được chủ sản phẩm duyệt ngày 24/12/2026 (mục 8). Các trường Bao gồm, Không bao gồm, Dấu hiệu cảnh báo, Nhãn chuyển từ Excel Bảng 1 và spec cũ (D-101), duyệt cùng ngày (D-102). Phụ lục A chưa duyệt. Các mục 2A, 4–7 và phụ lục là ghi chép của thời điểm trước 24/12/2026.  
**Baseline:** 7 Pillars / 41 Factors. Không thêm, xóa hoặc đổi mã Factor trong tài liệu này.

## 1. Quy tắc nguồn và trạng thái

- 35 Factor có tên/định nghĩa trong bảng Factor nguồn được đưa vào hội thoại (file `Pasted text.txt`); nội dung được chuẩn hóa câu chữ, không coi mọi ghi chú cũ là quyết định mới.
- 5 Factor thuộc NM-01 không có trong bảng Factor nguồn `Pasted text.txt` được bổ sung từ baseline đã thống nhất; riêng THAN-01/02/03/05 có câu chữ định nghĩa được hợp nhất để review, không tuyên bố là nguyên văn định nghĩa đã duyệt. TD-09 là Factor thứ 41 được bổ sung từ Boundary Review Cụm 1 đã Accepted.
- Các quyết định Boundary Review Cụm 1 và Cụm 2 được đánh dấu Accepted/Locked; các Factor còn lại giữ baseline, cần review chi tiết nếu muốn Freeze toàn bộ 41.
- Factor là miền phát triển cấp sản phẩm; không phải chẩn đoán, thang đo chuẩn hóa hoặc một hành vi đơn lẻ.

## 2. Registry — 41 Factors

**Nhãn:** ⚑ an toàn · 🌐 số/AI · 🔧 năng lực công cụ. **Ký hiệu nguồn:** xem `01_Pillar_Registry.md` mục 2; "Registry 24/12" = suy từ định nghĩa, ranh giới đã duyệt trong file này.

### Definition governance (applies to all 41 Factors)

Every Factor definition must carry one controlled review status:

- `Draft`: wording exists but has not entered formal review.
- `In Review`: submitted for Product Owner / domain review; changes may be requested.
- `Approved`: explicitly accepted by the Product Owner and eligible to be treated as the canonical definition.

Since v1.0.6 each Factor has two independent fields in place of `Review status`: `Definition Status` (is this wording approved) and `Boundary Status` (is there an accepted boundary decision). `Accepted — Boundary Review ...` records acceptance of the stated boundary decision only.

### THAN-01 — Dinh dưỡng & Chuyển hóa

- **Pillar:** NM-01 — Thể chất & Sinh học (Thân)
- **English label:** Nutrition & Metabolism
- **Definition:** Miền phát triển liên quan đến việc tiếp nhận, hiểu và thực hành các nền tảng dinh dưỡng phù hợp; nhận biết tín hiệu đói, no, khát và hình thành hành vi ăn uống an toàn, đa dạng. Không phải đánh giá tình trạng dinh dưỡng lâm sàng, cân nặng hay điều trị bệnh chuyển hóa.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Existing baseline; consolidated definition, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Cân bằng đa lượng và vi chất `[T1 P2]`
  - Hạn chế đồ ngọt, chất kích thích `[T1 P2 · D-102]`
  - Hệ vi sinh đường ruột (trục não – ruột) `[T1 P2]`
- **Không bao gồm:**
  - Giằng co bữa ăn → TAM-03, MT-02 `[spec 23/11]`
  - Đánh giá dinh dưỡng lâm sàng, cân nặng, điều trị bệnh chuyển hóa → ngoài phạm vi `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Lệ thuộc đồ ngọt/thức ăn nhanh, bỏ bữa sáng. `[Bản HC 23/11]`
  - Uể oải hoặc tăng động mất kiểm soát sau khi tiêu thụ nhiều đường. `[Bản HC 23/11]`

### THAN-02 — Giấc ngủ & Nhịp sinh học

- **Pillar:** NM-01 — Thể chất & Sinh học (Thân)
- **English label:** Sleep & Circadian Rhythm
- **Definition:** Khả năng hình thành và duy trì nhịp nghỉ ngơi phù hợp với giai đoạn phát triển; nhận biết nhu cầu ngủ, xây dựng thói quen và môi trường hỗ trợ giấc ngủ, đồng thời hiểu các yếu tố ảnh hưởng đến nhịp sinh học. Không dùng để chẩn đoán rối loạn giấc ngủ.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Existing baseline; consolidated definition, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Chất lượng và thời lượng ngủ theo lứa tuổi `[T1 P2]`
  - Tính nhất quán của nhịp sinh học (giờ cố định, ánh sáng sáng sớm, ngắt ánh sáng xanh) `[T1 P2]`
- **Không bao gồm:**
  - Thói quen dùng thiết bị → DS-08 `[spec 23/11]`
  - Chẩn đoán rối loạn giấc ngủ → ngoài phạm vi `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Thức khuya dùng điện thoại, khó vào giấc. `[Bản HC 23/11]`
  - Ngủ dậy mệt mỏi, phải gọi nhiều lần mới thức, ngủ gật trên lớp. `[Bản HC 23/11]`

### THAN-03 — Vận động & Năng lực thể chất

- **Pillar:** NM-01 — Thể chất & Sinh học (Thân)
- **English label:** Movement & Physical Capacity
- **Definition:** Năng lực thể chất và vận động, gồm sức bền, sức mạnh, khả năng tạo và kiểm soát lực, nhanh nhẹn, linh hoạt và phối hợp vận động thô. Vận động tinh, xử lý tín hiệu giác quan và phối hợp cảm giác–vận động chuyên biệt thuộc trọng tâm THAN-04.
- **Component mapping:** CMP-0001…CMP-0005
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Existing baseline; consolidated definition, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Tên trong Cẩm nang:** Vận động & Giải độc thần kinh
- **Bao gồm:**
  - Sức bền tim mạch `[T1 P2]`
  - Sức mạnh cơ bắp và xương khớp `[T1 P2]`
  - Phối hợp vận động thô `[T1 P2]`
- **Không bao gồm:**
  - Tinh thần đồng đội, chiến thuật thi đấu trong thể thao → thuộc TT-03 & TT-04. `[Bản HC 23/11]`
  - Vận động tinh, thăng bằng, cảm nhận cơ thể → THAN-04 `[Factor Registry v1.0.7]`
- **Dấu hiệu cảnh báo:**
  - Ngồi lì trước màn hình nhiều giờ, lười vận động. `[Bản HC 23/11]`
  - Nhanh hụt hơi, sai tư thế ngồi học/làm việc, vụng về vận động cơ bản. `[Bản HC 23/11]`

### THAN-04 — Xử lý cảm giác & Điều phối cảm giác – vận động

- **Pillar:** NM-01 — Thể chất & Sinh học (Thân)
- **English label:** Sensory Processing & Sensorimotor Coordination
- **Definition:** Khả năng tiếp nhận, phân biệt, tổ chức và điều chỉnh thông tin từ các hệ giác quan; đồng thời tích hợp thông tin cảm giác với vận động để nhận biết cơ thể, phối hợp hành động và tương tác phù hợp với môi trường. Bao gồm xử lý cảm giác và điều phối cảm giác–vận động; không bao gồm Autonomic Regulation hoặc Attention Regulation như một năng lực độc lập.
- **Component mapping:** CMP-0006…CMP-0009
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 1
- **Source status:** Boundary Review / consolidated definition; see the status fields above.
- **Nội dung chi tiết:** đã duyệt
- **Tên cũ:** Hệ thần kinh & Giác quan
- **Bao gồm:**
  - Tích hợp giác quan `[T1 P2]`
  - Phân biệt, tổ chức, điều chỉnh thông tin từ các giác quan `[Factor Registry v1.0.6]`
  - Phối hợp cảm giác với vận động, nhận biết cơ thể, thăng bằng `[Factor Registry v1.0.6]`
  - Vận động tinh `[Factor Registry v1.0.6]`
- **Không bao gồm:**
  - Nhận diện cảm xúc phức tạp và tổn thương tâm lý → thuộc NM-02 (Tâm). `[Bản HC 23/11]`
  - Điều hòa sự chú ý → TD-09 `[Factor Registry v1.0.6]`
  - Điều hòa hệ thần kinh tự chủ (Autonomic Regulation): cơ chế sinh lý nền, không tính là năng lực riêng; bài thở, thả lỏng → TAM-03 `[Factor Registry v1.0.6 · D-102]`
  - Gọi tên, điều tiết cảm xúc → TAM-02, TAM-03 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Nhạy cảm quá mức với tiếng ồn/ánh sáng, bồn chồn không ngồi yên. `[Bản HC 23/11]`
  - Dễ giật mình hoặc căng cứng cơ thể khi gặp áp lực. `[Bản HC 23/11]`

### THAN-05 — Sinh tồn & Bảo vệ cơ thể

- **Pillar:** NM-01 — Thể chất & Sinh học (Thân)
- **English label:** Survival & Body Protection
- **Definition:** Năng lực nhận biết nguy cơ, phòng ngừa tổn hại, tự bảo vệ, tìm trợ giúp và ứng phó phù hợp trong các tình huống an toàn thường ngày hoặc khẩn cấp. Bao gồm an toàn dưới nước, ngoài trời, giao thông, dụng cụ gia đình và sơ cứu phù hợp đào tạo; không thay thế giáo dục sức khỏe chuyên môn hoặc giám sát của người lớn.
- **Component mapping:** CMP-0011…CMP-0016
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Existing baseline; consolidated definition, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** ⚑
- **Bao gồm:**
  - Vệ sinh cá nhân và phòng ngừa bệnh tật `[T1 P2]`
  - Kỹ năng sinh tồn vật lý: bơi, thoát hiểm, an toàn giao thông, sơ cứu `[T1 P2]`
  - Ranh giới & tự bảo vệ thân thể. `[Tin nhắn 23/11 · Bản HC 23/11]`
- **Không bao gồm:**
  - An toàn thông tin trên không gian mạng → thuộc DS-07. `[Bản HC 23/11]`
- **Dấu hiệu cảnh báo:**
  - Chưa biết bơi, thiếu ý thức giữ gìn vệ sinh. `[Bản HC 23/11]`
  - Không nhận diện được nguy hiểm vật lý xung quanh, hoảng loạn khi gặp sự cố. `[Bản HC 23/11]`

### TAM-01 — Sự gắn bó & An toàn tâm lý

- **Pillar:** NM-02 — Tâm lý & Cảm xúc (Tâm)
- **English label:** Attachment & Psychological Safety
- **Definition:** Cảm giác được yêu thương vô điều kiện, được lắng nghe, tôn trọng và không bị phán xét hay trừng phạt khi mắc lỗi.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** ⚑
- **Bao gồm:**
  - Niềm tin cơ bản với gia đình/thầy cô. `[Bản HC 23/11]`
  - Vùng an toàn tâm lý dám thử & sai. `[Bản HC 23/11]`
  - Khả năng kết nối trực tiếp mặt đối mặt. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ năng giao tiếp, đàm phán và làm việc nhóm → thuộc TT-03. `[Bản HC 23/11]`
  - Xâm hại thân thể → THAN-05 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Thu mình, sợ hãi người lớn, giấu giếm lỗi sai vì sợ bị phạt. `[Bản HC 23/11]`
  - Khó kết bạn hoặc lệ thuộc quá mức vào sự công nhận bên ngoài. `[Bản HC 23/11]`

### TAM-02 — Tự nhận thức nội tâm

- **Pillar:** NM-02 — Tâm lý & Cảm xúc (Tâm)
- **English label:** Self-awareness
- **Definition:** Khả năng quan sát, nhận diện và gọi tên chính xác các trạng thái cảm xúc, nhu cầu ngầm và xu hướng phản ứng của bản thân. Bao gồm nhận ra giá trị của bản thân và sự tự tin bên trong vào năng lực của mình.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row, extended with the Product Owner message of 25/11/2026.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Gọi tên chính xác cảm xúc (vốn từ cảm xúc). `[Bản HC 23/11]`
  - Nhận diện điểm mạnh, điểm yếu, nhu cầu ngầm. `[Bản HC 23/11]`
  - Quan sát phản ứng tự động của bản thân. `[Bản HC 23/11]`
  - Sự tự tin bên trong: nhận ra giá trị và năng lực của bản thân, hình ảnh bản thân (kể cả về cơ thể) `[Tin nhắn 25/11]`
- **Không bao gồm:**
  - Tự tin khi nói, biểu đạt trước người khác → GT-02 `[Tin nhắn 25/11]`
- **Dấu hiệu cảnh báo:**
  - Không diễn đạt được mình đang cảm thấy gì, hay nói "con không biết". `[Bản HC 23/11]`
  - Phản ứng bộc phát mà không hiểu nguyên nhân. `[Bản HC 23/11]`

### TAM-03 — Điều tiết & Quản lý cảm xúc

- **Pillar:** NM-02 — Tâm lý & Cảm xúc (Tâm)
- **English label:** Emotion Regulation
- **Definition:** Khả năng nhận biết, điều chỉnh cường độ và cách biểu đạt cảm xúc; lựa chọn chiến lược phù hợp để điều hòa phản ứng cảm xúc trong bối cảnh. Không bao gồm năng lực điều hòa sự chú ý thuộc TD-09.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 1
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Tên trong Cẩm nang:** Điều tiết cảm xúc & Sự chú ý
- **Nhãn:** 🌐
- **Bao gồm:**
  - Hạ nhiệt cơn giận và lo âu tức thì. `[Bản HC 23/11]`
  - Dùng hơi thở, thả lỏng cơ thể để dịu lại `[D-102]`
  - Chịu đựng sự nhàm chán (Boredom Tolerance). `[Bản HC 23/11]`
  - Chọn cách phù hợp để điều hòa phản ứng cảm xúc trong bối cảnh `[Factor Registry v1.0.6]`
- **Không bao gồm:**
  - Quản lý thời gian làm việc và sắp xếp thứ tự ưu tiên → thuộc TQ-03. `[Bản HC 23/11]`
  - Điều hòa sự chú ý → TD-09 `[Factor Registry v1.0.6]`
  - Cân bằng sử dụng công nghệ số → DS-08 `[Factor Registry v1.0.6]`
  - Kỷ luật làm việc → TQ-01 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Hay la hét, đập đồ, nói lời tổn thương khi tức giận. `[Bản HC 23/11]`
  - Bồn chồn mất tập trung nếu không có điện thoại/video ngắn. `[Bản HC 23/11]`

### TAM-04 — Khả năng phục hồi tâm lý

- **Pillar:** NM-02 — Tâm lý & Cảm xúc (Tâm)
- **English label:** Psychological Resilience
- **Definition:** Năng lực chấp nhận nghịch cảnh, tiêu hóa nỗi buồn hoặc thất bại và nhanh chóng cân bằng lại tinh thần.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 2
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Chấp nhận thất bại và sự không hoàn hảo. `[Bản HC 23/11]`
  - Tiêu hóa nỗi buồn, tổn thương tâm lý. `[Bản HC 23/11]`
  - Tư duy phát triển (Growth Mindset). `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ năng phân tích tìm nguyên nhân gốc rễ sự cố kỹ thuật → thuộc TD-06. `[Bản HC 23/11]`
  - Kiên trì theo mục tiêu → TQ-04 `[spec 23/11]`
  - Điều chỉnh cách làm khi hoàn cảnh thay đổi → DS-03 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Khóc lóc, suy sụp kéo dài khi bị điểm kém hoặc thua cuộc. `[Bản HC 23/11]`
  - Tâm lý cầu toàn cực đoan (thà không làm chứ không chịu làm sai). `[Bản HC 23/11]`

### TAM-05 — Sự bình an, Lòng biết ơn & Niềm vui sống

- **Pillar:** NM-02 — Tâm lý & Cảm xúc (Tâm)
- **English label:** Well-being, Gratitude & Positive Experience
- **Definition:** Miền trải nghiệm well-being tích cực, gồm cảm nhận bình an/hài lòng, khả năng nhận ra và trân trọng điều có ý nghĩa/tốt đẹp, và trải nghiệm niềm vui trong đời sống. Không yêu cầu trẻ luôn tích cực, biết ơn trong mọi hoàn cảnh hoặc che giấu cảm xúc khó chịu.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Factor Definition Review v0.1 wording, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Thực hành lòng biết ơn hàng ngày. `[Bản HC 23/11]`
  - Tách giá trị bản thân khỏi so sánh mạng xã hội. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Các hoạt động thiện nguyện và đóng góp cộng đồng bên ngoài → thuộc DUC-03 & DUC-05. `[Bản HC 23/11]`
  - Ngắt kết nối số → DS-08 `[D-102]`
- **Dấu hiệu cảnh báo:**
  - Hay than phiền, đố kỵ, tự ti khi nhìn người khác trên mạng xã hội. `[Bản HC 23/11]`
  - Luôn cảm thấy thiếu thốn và bất mãn. `[Bản HC 23/11]`

### DUC-01 — Trung thực & Chính trực

- **Pillar:** NM-03 — Giá trị sống & Nhân cách (Đức)
- **English label:** Honesty & Integrity
- **Definition:** Sự nhất quán giữa suy nghĩ, lời nói và hành động; dám sống thật và giữ chuẩn mực đạo đức ngay cả khi không ai giám sát.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Nói thật và giữ lời hứa. `[Bản HC 23/11]`
  - Liêm chính trí tuệ (không gian lận, không sao chép AI). `[Bản HC 23/11]`
  - Nhất quán khi không có người giám sát. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ năng kiểm chứng tin giả trên mạng → thuộc TD-03 (Tư duy phản biện). `[Bản HC 23/11]`
  - Kỹ năng dùng AI → DS-06 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Hệ quả: Nói dối để né trách nhiệm; sống hai mặt; dễ thỏa hiệp với cái sai; mất niềm tin. `[T3 P2]`
  - Dấu hiệu: Chép bài bạn hoặc dùng AI làm hộ bài tập rồi nhận là của mình. `[Bản HC 23/11]`

### DUC-02 — Trách nhiệm & Nghĩa vụ

- **Pillar:** NM-03 — Giá trị sống & Nhân cách (Đức)
- **English label:** Responsibility & Duties
- **Definition:** Ý thức làm chủ cuộc đời mình; dám chịu trách nhiệm về lựa chọn, lời nói, hành động thay vì đổ lỗi.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 2
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Phần trách nhiệm tách từ KNL #15 `[Tin nhắn 23/11]`
  - Dám nhận lỗi không đổ thừa. `[Bản HC 23/11]`
  - Hoàn thành bổn phận với bản thân và gia đình. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ năng điều phối, phân công công việc cho nhóm → thuộc GT-05 (Dẫn dắt). `[Bản HC 23/11]`
  - Tự điều chỉnh hành vi của mình → TQ-01 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Hệ quả: Tâm lý nạn nhân, luôn đổ lỗi; thiếu cam kết; đùn đẩy trách nhiệm. `[T3 P2]`
  - Dấu hiệu: Luôn tìm lý do đổ lỗi ("Tại bạn...", "Tại thời tiết..."), bỏ dở nhiệm vụ. `[Bản HC 23/11]`

### DUC-03 — Lòng trắc ẩn & Thấu cảm xã hội

- **Pillar:** NM-03 — Giá trị sống & Nhân cách (Đức)
- **English label:** Compassion & Social Empathy
- **Definition:** Khả năng nhận biết, thấu hiểu và quan tâm đến trạng thái, nhu cầu của người khác; thúc đẩy phản ứng nhân ái và hành vi hướng thiện trong quan hệ xã hội.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Tên trong Cẩm nang:** Lòng trắc ẩn & Đạo đức số
- **Nhãn:** 🌐
- **Bao gồm:**
  - Nhận diện và xoa dịu nỗi đau người khác. `[Bản HC 23/11]`
  - Ứng xử nhân văn trên không gian mạng ẩn danh (Đạo đức số). `[Bản HC 23/11]`
  - Tinh thần sẻ chia, giúp đỡ cộng đồng. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ năng lắng nghe phân tích thông tin trong giao tiếp → thuộc GT-01. `[Bản HC 23/11]`
- **Dấu hiệu cảnh báo:**
  - Hệ quả: Vô cảm, ích kỷ; dễ thao túng hoặc làm tổn thương người khác. `[T3 P2]`
  - Dấu hiệu: Cười cợt trên nỗi đau người khác, bắt nạt hoặc công kích trên mạng. `[Bản HC 23/11]`

### DUC-04 — Tôn trọng & Công bằng

- **Pillar:** NM-03 — Giá trị sống & Nhân cách (Đức)
- **English label:** Respect & Fairness
- **Definition:** Tôn trọng nhân phẩm, ranh giới, sự đa dạng của người khác và hành xử công tâm theo lẽ phải.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Tôn trọng ranh giới cơ thể, tài sản và quyền riêng tư. `[Bản HC 23/11]`
  - Tôn trọng sự khác biệt về tính cách, văn hóa. `[Bản HC 23/11]`
  - Hành xử công tâm, tuân thủ luật chơi chung. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ năng đàm phán thương lượng lợi ích → thuộc GT-04. `[Bản HC 23/11]`
- **Dấu hiệu cảnh báo:**
  - Hệ quả: Áp đặt, phân biệt đối xử, xâm phạm ranh giới; định kiến hoặc bắt nạt. `[T3 P2]`
  - Dấu hiệu: Ngắt lời, xâm phạm đồ đạc người khác, kỳ thị bạn bè khác biệt. `[Bản HC 23/11]`

### DUC-05 — Mục đích sống & Cống hiến (Ikigai)

- **Pillar:** NM-03 — Giá trị sống & Nhân cách (Đức)
- **English label:** Purpose & Contribution
- **Definition:** Thấu hiểu lý do tồn tại của bản thân; kết nối đam mê, năng lực với nhu cầu phụng sự gia đình, xã hội, thiên nhiên.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Lớp gốc rễ của định hướng nghề: Mình là ai? Muốn giải quyết vấn đề gì cho xã hội? Giá trị nào không đánh đổi? `[Tin nhắn 23/11]`
  - Ý thức cống hiến cho gia đình, xã hội, thiên nhiên. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Hoạch định lộ trình học tập và chọn trường/nghề cụ thể → thuộc DS-01 & TT-04. `[Bản HC 23/11]`
  - Lộ trình chọn nghề → TQ-02, DS-01 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Hệ quả: Sống vô định, trống rỗng; chạy theo giá trị bề nổi. `[T3 P2]`
  - Dấu hiệu: Sống thụ động, không có mối quan tâm nào ngoài giải trí nhất thời. `[Bản HC 23/11]`

### TQ-01 — Kỷ luật bản thân

- **Pillar:** TT-01 — Tự chủ & Kỷ luật cá nhân
- **English label:** Self-discipline
- **Definition:** Khả năng tự thúc đẩy mình thực hiện các cam kết và nhiệm vụ cần thiết, vượt qua sự trì hoãn và cám dỗ nhất thời.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 1 & Cụm 2
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Duy trì thói quen tốt đều đặn. `[Bản HC 23/11]`
  - Dọn trước thứ dễ gây xao nhãng khi bắt đầu việc `[Bản HC 23/11 · D-102]`
  - Tự giám sát hành vi không cần nhắc nhở. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Điều tiết cảm xúc → TAM-03 `[spec 23/11]`
  - Điều khiển sự chú ý → TD-09 `[Registry 24/12]`
  - Nhận trách nhiệm với lựa chọn, nghĩa vụ → DUC-02 `[Registry 24/12]`
  - Cân bằng sử dụng công nghệ số → DS-08 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Thường xuyên bỏ dở việc cần làm để lướt mạng/chơi game. `[Bản HC 23/11]`
  - Chỉ hoàn thành nhiệm vụ khi có người giám sát. `[Bản HC 23/11]`

### TQ-02 — Thiết lập mục tiêu & Lập kế hoạch

- **Pillar:** TT-01 — Tự chủ & Kỷ luật cá nhân
- **English label:** Goal Setting & Planning
- **Definition:** Khả năng xác định đích đến rõ ràng và chia nhỏ mục tiêu thành từng bước hành động cụ thể theo trình tự hợp lý.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 2
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Xác định mục tiêu đo lường được. `[Bản HC 23/11]`
  - Chia nhỏ đầu việc (Task breakdown). `[Bản HC 23/11]`
  - Sắp xếp trình tự thực hiện. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Điều phối ngân sách, nhân lực và rủi ro của dự án tập thể → thuộc DS-02. `[Bản HC 23/11]`
  - Quyết định chọn phương án → DS-01 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Làm việc cảm tính, không có danh sách việc cần làm. `[Bản HC 23/11]`
  - Dễ choáng ngợp trước nhiệm vụ lớn vì không biết bắt đầu từ đâu. `[Bản HC 23/11]`

### TQ-03 — Quản lý thời gian

- **Pillar:** TT-01 — Tự chủ & Kỷ luật cá nhân
- **English label:** Time Management
- **Definition:** Khả năng nhận biết, ước lượng và phân bổ quỹ thời gian cho nhiệm vụ theo mức độ ưu tiên, giới hạn thời gian và yêu cầu thực tế.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 2
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Xác định thứ tự ưu tiên. `[Bản HC 23/11]`
  - Ước lượng thời gian thực hiện. `[Bản HC 23/11]`
  - Chống lại sự dồn việc (nước đến chân mới nhảy). `[Bản HC 23/11]`
- **Không bao gồm:**
  - Phần năng lượng sinh học (giấc ngủ, hồi phục thể lực) → thuộc THAN-02 & THAN-03. `[Bản HC 23/11]`
- **Dấu hiệu cảnh báo:**
  - Luôn trong tình trạng trễ hẹn, thiếu thời gian cho việc quan trọng. `[Bản HC 23/11]`
  - Tốn nhiều giờ cho việc vô bổ. `[Bản HC 23/11]`

### TQ-04 — Kiên trì & Hoàn tất mục tiêu

- **Pillar:** TT-01 — Tự chủ & Kỷ luật cá nhân
- **English label:** Persistence & Goal Completion
- **Definition:** Khả năng bền bỉ theo đuổi mục tiêu dài hạn đến cùng, không bỏ cuộc khi sự hào hứng ban đầu qua đi hoặc gặp rào cản.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 2
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Duy trì nỗ lực qua giai đoạn nhàm chán. `[Bản HC 23/11]`
  - Hoàn thành trọn vẹn cam kết đã bắt đầu. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Khả năng phục hồi tâm lý sau cú sốc hoặc tổn thương tinh thần → thuộc TAM-04. `[Bản HC 23/11]`
- **Dấu hiệu cảnh báo:**
  - Có rất nhiều dự định hoặc sở thích mới nhưng tất cả đều bỏ dở sau vài ngày/tuần. `[Bản HC 23/11]`

### TD-01 — Tò mò

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Curiosity
- **Definition:** Khuynh hướng chủ động quan tâm, đặt câu hỏi và tìm hiểu những điều chưa biết nhằm mở rộng hiểu biết về bản thân, người khác và thế giới xung quanh. Tò mò thể hiện qua việc chú ý đến điều mới lạ, nêu câu hỏi, khám phá và tiếp tục tìm kiếm lời giải; không đồng nhất với năng lực tư duy phản biện, sáng tạo hay kỹ năng tự học.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Chủ động đặt câu hỏi "Tại sao?", "Như thế nào?". `[Bản HC 23/11]`
  - Hứng thú khám phá điều chưa biết ngoài khuôn khổ bắt buộc. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ năng tìm và chọn lọc tài liệu → TD-07 `[spec 23/11]`
  - Tư duy phản biện → TD-03 `[Registry 24/12]`
  - Tư duy sáng tạo → TD-04 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Thờ ơ với thế giới xung quanh, chỉ học đúng những gì bị ép thi cử. `[Bản HC 23/11]`
  - Ngại tìm hiểu cái mới. `[Bản HC 23/11]`

### TD-02 — Ngôn ngữ & Đọc hiểu

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Language & Reading Comprehension
- **Definition:** Năng lực tiếp nhận, hiểu và tạo lập/diễn đạt thông tin bằng ngôn ngữ nói, viết và ngoại ngữ; bao gồm đọc hiểu, vốn ngôn ngữ và tổ chức biểu đạt. Trọng tâm là năng lực ngôn ngữ của cá nhân; lắng nghe thấu cảm và điều phối trao đổi hai chiều thuộc GT-01/GT-02 tùy outcome.
- **Component mapping:** CMP-0022…CMP-0025
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Factor Definition Review v0.1 wording, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🔧
- **Bao gồm:**
  - Đọc hiểu sâu, nắm bắt cấu trúc và ẩn ý văn bản. `[Bản HC 23/11]`
  - Vốn từ vựng tư duy phong phú. `[Bản HC 23/11]`
  - Năng lực tiếp cận ngoại ngữ. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ năng thuyết trình, đàm phán và ứng xử giao tiếp xã hội → thuộc TT-03. `[Bản HC 23/11]`
  - Diễn đạt với người khác → GT-02 `[spec 23/11]`
  - Lắng nghe thấu cảm → GT-01 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Đọc lướt không nắm được ý chính. `[Bản HC 23/11]`
  - Vốn từ nghèo nàn khiến khó diễn đạt suy nghĩ phức tạp. `[Bản HC 23/11]`

### TD-03 — Tư duy phản biện

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Critical Thinking
- **Definition:** Khả năng tiếp nhận thông tin một cách khách quan, đặt câu hỏi nghi vấn, kiểm chứng bằng chứng và nhận diện định kiến trước khi kết luận.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Kiểm chứng độ tin cậy nguồn tin. `[Bản HC 23/11]`
  - Nhận diện lỗ hổng logic, ngụy biện. `[Bản HC 23/11]`
  - Đánh giá vấn đề từ nhiều góc độ. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Nhận diện lừa đảo để tự bảo vệ → DS-07 `[spec 23/11]`
  - Tư duy hệ thống, suy luận nhân – quả → TD-05 `[Registry 24/12]`
  - Phân tích, giải quyết vấn đề → TD-06 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Tin ngay vào tin đồn/quảng cáo/kết quả AI mà không kiểm chứng. `[Bản HC 23/11]`
  - Dễ bị dẫn dắt bởi cảm xúc đám đông. `[Bản HC 23/11]`

### TD-04 — Tư duy sáng tạo

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Creative Thinking
- **Definition:** Khả năng thoát khỏi lối mòn quen thuộc, kết nối các ý tưởng rời rạc để tạo ra cách tiếp cận hoặc giải pháp mới có giá trị.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Tư duy phân kỳ (nghĩ nhiều phương án). `[Bản HC 23/11]`
  - Kết nối ý tưởng liên lĩnh vực. `[Bản HC 23/11]`
  - Cải tiến cách làm cũ. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỹ thuật và sản phẩm nghệ thuật → TD-08 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Rập khuôn máy móc theo mẫu có sẵn. `[Bản HC 23/11]`
  - Lúng túng nếu bị yêu cầu tự nghĩ ra cách làm khác. `[Bản HC 23/11]`

### TD-05 — Tư duy hệ thống & Logic

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Systems Thinking & Logic
- **Definition:** Khả năng sắp xếp thông tin theo trình tự hợp lý, nhìn nhận sự vật trong bức tranh tổng thể và hiểu mối quan hệ nhân – quả giữa các yếu tố.
- **Component mapping:** CMP-0026…CMP-0031
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Suy luận logic nhân – quả. `[Bản HC 23/11]`
  - Nhìn thấy sự liên kết giữa các bộ phận. `[Bản HC 23/11]`
  - Dự đoán tác động dây chuyền. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Đánh giá luận cứ, bằng chứng → TD-03 `[Registry 24/12]`
  - Giải quyết một vấn đề cụ thể → TD-06 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Hay nhầm lẫn nguyên nhân với kết quả. `[Bản HC 23/11]`
  - Giải quyết việc này nhưng lại vô tình làm hỏng việc khác. `[Bản HC 23/11]`

### TD-06 — Phân tích & Giải quyết vấn đề

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Analysis & Problem Solving
- **Definition:** Khả năng mổ xẻ một rắc rối phức tạp để tìm ra nguyên nhân gốc rễ, đề xuất các phương án xử lý và chọn giải pháp tối ưu.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Xác định đúng trọng tâm vấn đề. `[Bản HC 23/11]`
  - Tìm nguyên nhân gốc rễ. `[Bản HC 23/11]`
  - Thử nghiệm và đánh giá giải pháp. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Quyết định trong đời sống → DS-01 `[spec 23/11]`
  - Đánh giá luận cứ, bằng chứng → TD-03 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Gặp sự cố nhỏ là bối rối gọi người giúp đỡ. `[Bản HC 23/11]`
  - Hay lặp lại cùng một lỗi sai do không tìm nguyên nhân gốc. `[Bản HC 23/11]`

### TD-07 — Kỹ năng tự học

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Self-directed Learning
- **Definition:** Khả năng chủ động tham gia và điều phối quá trình học tập ở mức phù hợp với độ tuổi và điều kiện hỗ trợ: xác định điều cần học, lựa chọn/tìm kiếm nguồn lực, theo dõi mức hiểu, điều chỉnh cách học và vận dụng kiến thức. Tự học không đòi hỏi độc lập hoàn toàn hoặc không cần hướng dẫn.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Factor Definition Review v0.1 wording, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Tự tìm kiếm và chọn lọc nguồn học. `[Bản HC 23/11]`
  - Hệ thống hóa, tóm tắt kiến thức. `[Bản HC 23/11]`
  - Tự kiểm tra mức độ hiểu sâu. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Kỷ luật giữ lịch học → TQ-01 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Không biết cách tự tìm tài liệu khi gặp kiến thức mới. `[Bản HC 23/11]`
  - Học vẹt thuộc lòng nhưng không áp dụng được. `[Bản HC 23/11]`

### TD-08 — Cảm thụ thẩm mỹ & Nghệ thuật

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Aesthetic & Artistic Appreciation
- **Definition (Gate A scope accepted 2026-12-23):** Năng lực nhận diện, diễn giải và thưởng thức các giá trị thẩm mỹ/nghệ thuật; đồng thời phát triển kỹ thuật thực hành, sáng tạo, chỉnh sửa và trình diễn/giới thiệu sản phẩm nghệ thuật phù hợp độ tuổi. Bao gồm cả tiếp nhận và tạo tác nghệ thuật; không áp đặt một chuẩn thẩm mỹ duy nhất.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Gate A scope, 2026-12-23
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Tên cũ:** Cảm thụ thẩm mỹ & nghệ thuật
- **Bao gồm:**
  - Nhận diện, diễn giải, thưởng thức giá trị thẩm mỹ, nghệ thuật `[Factor Registry v1.0.6]`
  - Kỹ thuật thực hành nghệ thuật `[Factor Registry v1.0.6]`
  - Sáng tạo, chỉnh sửa sản phẩm nghệ thuật `[Factor Registry v1.0.6]`
  - Trình diễn, giới thiệu sản phẩm nghệ thuật `[Factor Registry v1.0.6]`
- **Không bao gồm:**
  - Tư duy sáng tạo nói chung → TD-04 `[Factor Registry v1.0.6]`
  - Vận động tinh, phối hợp vận động chung → THAN-04, THAN-03 `[Factor Registry v1.0.6]`
- **Dấu hiệu cảnh báo:**
  - Chỉ làm theo mẫu có sẵn, ngại thử màu, chất liệu hay cách thể hiện khác `[AI soạn, duyệt 24/12 D-102]`
  - Chê sản phẩm của mình hoặc bỏ dở khi thấy chưa giống mẫu `[AI soạn, duyệt 24/12 D-102]`

### TD-09 — Điều hòa sự chú ý

- **Pillar:** TT-02 — Tư duy & Học tập (Trí)
- **English label:** Attention Regulation
- **Definition:** Khả năng chủ động định hướng, duy trì, lựa chọn và chuyển đổi sự chú ý phù hợp với mục tiêu và yêu cầu tình huống; đồng thời lọc bỏ thông tin gây xao nhãng không liên quan. Không đồng nhất với điều tiết cảm xúc, kỷ luật hành vi, Inhibitory Control hay Digital Wellbeing.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 1
- **Source status:** Boundary Review / consolidated definition; see the status fields above.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Chủ động định hướng, duy trì sự chú ý phù hợp với mục tiêu và yêu cầu tình huống `[Factor Registry v1.0.5]`
  - Lựa chọn, chuyển đổi sự chú ý phù hợp với mục tiêu và yêu cầu tình huống `[Factor Registry v1.0.5]`
  - Lọc bỏ thông tin gây xao nhãng không liên quan `[Factor Registry v1.0.5]`
- **Không bao gồm:**
  - Điều tiết cảm xúc → TAM-03 `[Factor Registry v1.0.5]`
  - Điều chỉnh hành vi thực thi (kỷ luật hành vi) → TQ-01 `[Factor Registry v1.0.5]`
  - Cân bằng sử dụng công nghệ số (Digital Wellbeing) → DS-08 `[Factor Registry v1.0.5]`
  - Xử lý cảm giác, điều phối cảm giác – vận động → THAN-04 `[Factor Registry v1.0.5]`
  - Inhibitory Control: không đồng nhất với TD-09 `[Factor Registry v1.0.5]`
- **Dấu hiệu cảnh báo:**
  - Hay bỏ dở việc đang làm vì tiếng động, người qua lại hoặc ý nghĩ khác `[AI soạn, duyệt 24/12 D-102]`
  - Khó chuyển sang việc mới khi cần, hoặc phải nhắc nhiều lần mới quay lại việc đang làm `[AI soạn, duyệt 24/12 D-102]`

### GT-01 — Lắng nghe thấu cảm

- **Pillar:** TT-03 — Tương tác & Dẫn dắt (Xã hội)
- **English label:** Empathic Listening
- **Definition:** Khả năng chủ động chú ý và lắng nghe người khác để hiểu chính xác nội dung, ý định, cảm xúc và góc nhìn được truyền đạt; biết kiểm tra mức độ hiểu bằng câu hỏi làm rõ và phản hồi phù hợp. Bao gồm kỹ thuật lắng nghe chủ động và sự thấu cảm trong quá trình tiếp nhận, nhưng không đồng nhất với việc diễn đạt suy nghĩ của bản thân (GT-02) hay đánh giá lập luận của người khác (TD-03).
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Duy trì sự chú ý, không ngắt lời. `[Bản HC 23/11]`
  - Xác nhận lại ý hiểu. `[Bản HC 23/11]`
  - Nắm bắt cảm xúc và nhu cầu đối phương. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Lòng quan tâm → DUC-03 `[spec 23/11]`
  - Diễn đạt suy nghĩ của mình → GT-02 `[Registry 24/12]`
  - Đánh giá lập luận của người khác → TD-03 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Thường xuyên ngắt lời, vội vàng phán xét hoặc khuyên bảo khi người khác chưa nói hết câu. `[Bản HC 23/11]`

### GT-02 — Giao tiếp & Diễn đạt

- **Pillar:** TT-03 — Tương tác & Dẫn dắt (Xã hội)
- **English label:** Communication & Expression
- **Definition:** Khả năng hình thành và truyền đạt suy nghĩ, cảm xúc, nhu cầu, ý tưởng hoặc thông tin của bản thân bằng lời nói, văn bản, ngôn ngữ cơ thể hay phương thức phù hợp khác; điều chỉnh cách biểu đạt theo người nhận và bối cảnh để thông điệp có thể được hiểu. GT-02 tập trung vào năng lực tạo và gửi thông điệp; lắng nghe/diễn giải thông điệp từ người khác thuộc GT-01. Trao đổi hai chiều là bối cảnh sử dụng, không phải điều kiện để mọi biểu hiện GT-02 đều được xem là giao tiếp tương tác hoàn chỉnh.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Factor Definition Review v0.1 wording, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Diễn đạt nói và viết có cấu trúc. `[Bản HC 23/11]`
  - Điều chỉnh ngôn ngữ theo đối tượng. `[Bản HC 23/11]`
  - Sử dụng ngôn ngữ cơ thể tự tin. `[Bản HC 23/11]`
  - Sự tự tin khi biểu đạt trước người khác: giọng nói, ánh mắt, ngôn ngữ cơ thể, nói trước nhóm `[Tin nhắn 25/11]`
- **Không bao gồm:**
  - Ngôn ngữ nền → TD-02 `[spec 23/11]`
  - Lắng nghe, hiểu người nói → GT-01 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Nói vòng vo khó hiểu, viết tin nhắn/email cụt lủn thiếu thông tin. `[Bản HC 23/11]`
  - Ngại trình bày ý kiến trước tập thể. `[Bản HC 23/11]`

### GT-03 — Hợp tác & Làm việc nhóm

- **Pillar:** TT-03 — Tương tác & Dẫn dắt (Xã hội)
- **English label:** Collaboration & Teamwork
- **Definition:** Khả năng phối hợp nhịp nhàng với người khác, tôn trọng sự khác biệt và đặt mục tiêu chung của tập thể lên trên cái tôi cá nhân.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Thực hiện đúng vai trò được giao. `[Bản HC 23/11]`
  - Chủ động hỗ trợ đồng đội. `[Bản HC 23/11]`
  - Tận dụng thế mạnh đa dạng của nhóm. `[Bản HC 23/11]`
- **Không bao gồm:** chưa thấy ranh giới dễ nhầm
- **Dấu hiệu cảnh báo:**
  - Thích làm một mình, hay chỉ trích cách làm của bạn cùng nhóm. `[Bản HC 23/11]`
  - Thiếu tinh thần hỗ trợ chung. `[Bản HC 23/11]`

### GT-04 — Đàm phán & Giải quyết xung đột

- **Pillar:** TT-03 — Tương tác & Dẫn dắt (Xã hội)
- **English label:** Negotiation & Conflict Resolution
- **Definition:** Khả năng hóa giải bất đồng một cách xây dựng, tách biệt cảm xúc cá nhân khỏi vấn đề để tìm ra giải pháp đôi bên cùng có lợi.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Đối thoại ôn hòa trên tinh thần tôn trọng. `[Bản HC 23/11]`
  - Tìm kiếm điểm chung (Win-Win). `[Bản HC 23/11]`
  - Kiểm soát cái tôi khi tranh luận. `[Bản HC 23/11]`
- **Không bao gồm:** chưa thấy ranh giới dễ nhầm
- **Dấu hiệu cảnh báo:**
  - Dễ cãi vã gay gắt, dùng lời lẽ công kích cá nhân khi bất đồng. `[Bản HC 23/11]`
  - Hoặc im lặng giữ ấm ức kéo dài. `[Bản HC 23/11]`

### GT-05 — Dẫn dắt

- **Pillar:** TT-03 — Tương tác & Dẫn dắt (Xã hội)
- **English label:** Leadership
- **Definition:** Khả năng định hướng tầm nhìn, phân công công việc hợp lý, khích lệ tinh thần và kết nối các thành viên để đạt mục tiêu chung.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Kỹ năng điều phối đội nhóm `[Tin nhắn 23/11]`
  - Truyền cảm hứng và động lực. `[Bản HC 23/11]`
  - Trao quyền và hỗ trợ thành viên. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Đạo đức, trung thực, trách nhiệm → Đức `[Tin nhắn 23/11]`
  - Trách nhiệm cá nhân → DUC-02 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Đứng vai trò trưởng nhóm nhưng ôm đồm làm hết hoặc chỉ biết ra lệnh mà không hỗ trợ thành viên. `[Bản HC 23/11]`

### DS-01 — Ra quyết định

- **Pillar:** TT-04 — Thực thi, Đời sống & Công nghệ
- **English label:** Decision Making
- **Definition:** Khả năng cân nhắc giữa lợi ích, hệ quả và rủi ro trong điều kiện thiếu thông tin để đưa ra lựa chọn dứt khoát và đúng thời điểm.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Lớp thực thi của định hướng nghề (hoạch định nghề, khám phá thị trường). `[Tin nhắn 23/11 · Bản HC 23/11]`
  - Phân tích lợi – hại và rủi ro. `[Bản HC 23/11]`
  - Dứt khoát lựa chọn thay vì chần chừ. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Giá trị không đánh đổi → DUC-05 `[spec 23/11]`
  - Phân tích, giải quyết vấn đề → TD-06 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Do dự kéo dài không dám chọn. `[Bản HC 23/11]`
  - Hoặc quyết định vội vàng theo số đông rồi hối hận, đổ lỗi. `[Bản HC 23/11]`

### DS-02 — Quản lý dự án & Nguồn lực

- **Pillar:** TT-04 — Thực thi, Đời sống & Công nghệ
- **English label:** Project & Resource Management
- **Definition:** Khả năng tổ chức, điều phối nhiều đầu việc song song và sử dụng hiệu quả thời gian, chi phí, công cụ để hoàn thành sản phẩm đạt chuẩn.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 2
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Theo dõi tiến độ và chất lượng. `[Bản HC 23/11]`
  - Phân bổ và tối ưu nguồn lực. `[Bản HC 23/11]`
  - Dự phòng rủi ro thực thi. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Chỉ lập danh sách việc cần làm cá nhân đơn giản → thuộc TQ-02. `[Bản HC 23/11]`
  - Tiền → DS-05 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Triển khai việc lớn lộn xộn, thường xuyên vượt ngân sách/thời gian dự kiến. `[Bản HC 23/11]`
  - Thiếu sự chuẩn bị dự phòng. `[Bản HC 23/11]`

### DS-03 — Thích nghi & Linh hoạt

- **Pillar:** TT-04 — Thực thi, Đời sống & Công nghệ
- **English label:** Adaptability & Flexibility
- **Definition:** Khả năng cởi mở đón nhận cái mới và nhanh chóng điều chỉnh phương pháp, kế hoạch khi hoàn cảnh hoặc yêu cầu thay đổi đột ngột.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Bình tĩnh trước biến động bất ngờ. `[Bản HC 23/11]`
  - Sẵn sàng thử nghiệm cách làm mới. `[Bản HC 23/11]`
  - Xoay chuyển kế hoạch linh hoạt. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Hồi phục cảm xúc → TAM-04 `[spec 23/11]`
- **Dấu hiệu cảnh báo:**
  - Hoang mang, phản kháng mạnh mẽ khi thay đổi môi trường, lịch trình hoặc cách làm quen thuộc. `[Bản HC 23/11]`

### DS-04 — Tự lập sinh hoạt

- **Pillar:** TT-04 — Thực thi, Đời sống & Công nghệ
- **English label:** Independent Daily Living
- **Definition:** Khả năng tự chăm lo các nhu cầu sinh hoạt cơ bản hàng ngày và duy trì không gian sống ngăn nắp, tự chủ không phụ thuộc người khác.
- **Component mapping:** CMP-0017…CMP-0021
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Bao gồm:**
  - Tự vệ sinh, ăn mặc, dọn dẹp không gian riêng. `[Bản HC 23/11]`
  - Tự chuẩn bị đồ dùng cá nhân. `[Bản HC 23/11]`
  - Thực hiện các giao dịch đời sống cơ bản. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Các kỹ năng sinh tồn trong tình huống khẩn cấp y tế hoặc thiên tai → thuộc THAN-05. `[Bản HC 23/11]`
- **Dấu hiệu cảnh báo:**
  - Lớn nhưng vẫn chờ người khác nhắc nhở/làm hộ việc cá nhân cơ bản. `[Bản HC 23/11]`
  - Không gian học tập/sinh hoạt bừa bộn. `[Bản HC 23/11]`

### DS-05 — Quản lý tài chính cá nhân

- **Pillar:** TT-04 — Thực thi, Đời sống & Công nghệ
- **English label:** Personal Financial Management
- **Definition:** Khả năng hiểu và quản lý tiền cá nhân phù hợp độ tuổi: phân biệt nhu cầu/mong muốn, lập ngân sách, theo dõi chi tiêu, tiết kiệm và đưa ra quyết định tài chính có trách nhiệm.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Phân biệt "cần" và "muốn". `[Bản HC 23/11]`
  - Ghi chép thu chi và lập ngân sách. `[Bản HC 23/11]`
  - Tiết kiệm và tích lũy dài hạn. `[Bản HC 23/11]`
- **Không bao gồm:** chưa thấy ranh giới dễ nhầm
- **Dấu hiệu cảnh báo:**
  - Tiêu xài hết sạch tiền ngay khi có, mua sắm bốc đồng theo cảm xúc. `[Bản HC 23/11]`
  - Không có thói quen tiết kiệm. `[Bản HC 23/11]`

### DS-06 — Sử dụng công nghệ & AI

- **Pillar:** TT-04 — Thực thi, Đời sống & Công nghệ
- **English label:** Technology & AI Literacy
- **Definition:** Khả năng sử dụng công nghệ số và AI có mục đích; lựa chọn công cụ, tạo nội dung/quy trình số, hiểu giới hạn AI, đánh giá đầu ra và phối hợp người–AI có trách nhiệm.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** 🌐
- **Bao gồm:**
  - Làm chủ công cụ số, tư duy thiết kế (lập trình, làm game, thiết kế 3D, ứng dụng AI) `[Tin nhắn 23/11]`
  - Tự động hóa tác vụ lặp lại. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Việc dùng AI để gian lận bài tập → thuộc DUC-01. `[Bản HC 23/11]`
- **Dấu hiệu cảnh báo:**
  - Chỉ biết dùng thiết bị số để xem video/chơi game giải trí. `[Bản HC 23/11]`
  - Lúng túng trước các công cụ hỗ trợ học tập/làm việc. `[Bản HC 23/11]`

### DS-07 — An toàn thông tin & Văn hóa số

- **Pillar:** TT-04 — Thực thi, Đời sống & Công nghệ
- **English label:** Information Security & Digital Citizenship
- **Definition:** Khả năng tự bảo vệ dữ liệu cá nhân, nhận diện rủi ro lừa đảo trực tuyến và ứng xử văn minh, tôn trọng pháp luật trên không gian mạng.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** — (no separate boundary decision)
- **Source status:** Historical Factor source row; wording normalized.
- **Nội dung chi tiết:** đã duyệt
- **Nhãn:** ⚑ 🌐
- **Bao gồm:**
  - An toàn trên không gian mạng `[Tin nhắn 22/11]`
  - Bảo mật tài khoản, quyền riêng tư. `[Bản HC 23/11]`
  - Kiểm soát dấu chân số (Digital Footprint). `[Bản HC 23/11]`
- **Không bao gồm:**
  - Lòng trắc ẩn tự nhiên đối với con người → thuộc DUC-03. `[Bản HC 23/11]`
- **Dấu hiệu cảnh báo:**
  - Chia sẻ công khai thông tin nhạy cảm, dùng mật khẩu yếu. `[Bản HC 23/11]`
  - Dễ bấm vào link lạ hoặc bình luận thiếu văn minh trên mạng. `[Bản HC 23/11]`

### DS-08 — Cân bằng số

- **Pillar:** TT-04 — Thực thi, Đời sống & Công nghệ
- **English label:** Digital Well-being
- **Definition:** Khả năng xây dựng và điều chỉnh cách sử dụng công nghệ số cân bằng với nhu cầu sức khỏe, học tập, nghỉ ngơi, quan hệ và hoạt động ngoại tuyến; nhận biết tác động của môi trường số và thiết lập ranh giới phù hợp. Không giản lược Digital Well-being thành tổng thời gian màn hình hoặc quy trách nhiệm cho trẻ khi quyền kiểm soát thiết bị thuộc người lớn.
- **Component mapping:** — (direct Factor ↔ Target mapping; Component not required)
- **Definition Status:** Approved — Product Owner, 2026-12-24
- **Boundary Status:** Accepted — Boundary Review Cụm 1
- **Source status:** Factor Definition Review v0.1 wording, accepted by the Product Owner on 2026-12-24.
- **Nội dung chi tiết:** đã duyệt
- **Tên cũ:** Cân bằng số (Digital Wellbeing)
- **Nhãn:** 🌐
- **Bao gồm:**
  - Kiểm soát thời lượng dùng thiết bị. `[Bản HC 23/11]`
  - Thực hành ngắt kết nối số chủ động. `[Bản HC 23/11]`
  - Ưu tiên tương tác đời thực. `[Bản HC 23/11]`
- **Không bao gồm:**
  - Các tác động sinh học thuần túy của ánh sáng xanh lên giấc ngủ → thuộc THAN-02. `[Bản HC 23/11]`
  - Điều khiển sự chú ý → TD-09 `[Registry 24/12]`
- **Dấu hiệu cảnh báo:**
  - Nghiện điện thoại/mạng xã hội, bồn chồn khi không có internet. `[Bản HC 23/11]`
  - Để thế giới ảo lấn át hoàn toàn sinh hoạt thực. `[Bản HC 23/11]`

## 2A. Provenance and approval clarification

- The supplied historical Factor table contains **35 Factor rows** (TAM-01..05, DUC-01..05, TQ-01..04, TD-01..08, GT-01..05, DS-01..08).
- The five NM-01 Factors (THAN-01..05) are maintained from the wider 41-Factor baseline; they are not rows in that 35-row source table.
- TD-09 is the additional Factor accepted through Boundary Review Cụm 1.
- Therefore: **35 + 5 + 1 = 41 Factors**. This is a provenance reconciliation, not a change to the Factor count or IDs.
- `Accepted` means a specific boundary decision was approved; `Baseline retained — consolidated review pending` means the baseline Factor remains but its consolidated wording has not been re-approved as final.

## 3. Accepted boundary decisions to preserve

| Boundary | Decision to preserve |
|---|---|
| THAN-03 ↔ THAN-04 | Thể lực, sức mạnh, sức bền, vận động thô/nhanh nhẹn → THAN-03; vận động tinh, thăng bằng/cảm nhận cơ thể, xử lý giác quan và điều phối cảm giác–vận động → THAN-04. |
| THAN-04 ↔ TD-09 | Attention Regulation thuộc TD-09; không còn trong THAN-04. Autonomic Regulation là cơ chế sinh lý nền, không phải Factor/Component riêng trong baseline hiện tại. |
| TD-09 ↔ TQ-01 ↔ TAM-03 ↔ DS-08 | TD-09 = điều khiển chú ý; TQ-01 = điều chỉnh hành vi thực thi; TAM-03 = điều tiết cảm xúc; DS-08 = cân bằng sử dụng công nghệ số. |
| TQ-01 / TQ-02 / TQ-03 / TQ-04 | Lần lượt là điều chỉnh hành vi thực thi; thiết kế mục tiêu/kế hoạch; phân bổ thời gian; duy trì nỗ lực và hoàn tất mục tiêu. Không gộp. |
| TQ-01 ↔ DUC-02 | Tự điều chỉnh hành vi khác nhận thức/chịu trách nhiệm đối với lựa chọn và nghĩa vụ. Trách nhiệm không đồng nghĩa vâng lời. |
| TQ-02 / TQ-03 ↔ DS-02 | Kế hoạch cá nhân và quản lý thời gian cá nhân khác quản lý dự án/nguồn lực đa đầu việc. |
| TQ-04 ↔ TAM-04 | Kiên trì theo đuổi mục tiêu khác phục hồi tâm lý sau nghịch cảnh. |
| TD-03 / TD-05 / TD-06 / DS-01 | Tư duy phản biện, tư duy hệ thống & logic, phân tích/giải quyết vấn đề và ra quyết định giữ riêng. |
| GT-01 ↔ DUC-03 | Thấu cảm/quan tâm người khác khác kỹ năng lắng nghe và hiểu người nói; không gộp. |

## 4. Factor cần review sâu trước Freeze

- **THAN-01:** chốt phạm vi dinh dưỡng, chuyển hóa, tín hiệu đói/no/khát, hành vi ăn uống và health literacy; không chuyển sang đánh giá y khoa/cân nặng.
- **THAN-02:** xác nhận nội dung ngủ, nhịp sinh học, routine, môi trường và nhận biết mệt/nghỉ; không chẩn đoán rối loạn ngủ.
- **THAN-05:** làm rõ phạm vi body autonomy/consent, puberty/reproductive health, health information literacy và help-seeking.
- **TD-01, TD-04, TD-08:** cần đưa các Development Targets còn thiếu vào Registry qua Change Proposal, không để Factor có coverage DCF nhưng không có Target.
- **TD-05, TD-07, TAM-02, DS-01, DS-03, DS-06, DS-07, DUC-05:** tiếp tục bảo toàn các boundary/definition review đã nêu trong DCF v0.2.

## 5. Trạng thái

Đây là bản hợp nhất review, không phải tuyên bố 41 Factor đã được người dùng duyệt lại từng định nghĩa. Các quyết định Accepted/Locked được giữ nguyên; các definition mới hoặc chuẩn hóa được đánh dấu để review. Không sửa baseline gốc.


## Feedback disposition — 2026-12-23

- **TD-01 Curiosity:** replaced metaphorical wording with an operational developmental definition; Factor ID and name retained. Status remains pending Product Owner approval.
- **GT-01 Empathic Listening:** clarified that the Factor includes active listening techniques and empathic understanding (content, emotion, intent and perspective), while remaining distinct from self-expression and critical evaluation.
- **GT-02 Communication & Expression:** clarified expression as forming and conveying one's own thoughts, emotions, needs and ideas; two-way interaction is the context, not the defining boundary.
- **Definition governance:** introduced Draft / In Review / Approved statuses and clarified that retained baseline or boundary acceptance does not silently approve all definitions.

## 6. Governance and structural freeze — review proposal (2026-12-23)

### 6.1 Separate status dimensions

The Factor Registry must not overload the current `Review status` field to represent both definition approval and boundary decisions. Use two independent fields:

- **Definition Status:** `Draft` / `In Review` / `Approved` / `Deprecated`.
- **Boundary Status:** `Proposed` / `Accepted` / `Superseded`.

`Accepted — Boundary Review ...` is a Boundary Status only. It does not automatically set Definition Status to `Approved`. A Factor definition is `Approved` only after explicit Product Owner acceptance of that definition text.

### 6.2 Current disposition

- 41 Factor IDs and their current names remain structurally retained.
- No additional Factor definition is approved by the 2026-12-23 audit.
- Existing accepted boundary decisions remain accepted within their stated scope.
- All other definition wording remains pending explicit review; revised wording for TD-01, GT-01 and GT-02 is a proposal for review, not an approval.
- Factor-level structural freeze is proposed for the 41 IDs. Definition wording remains changeable through controlled review.

### 6.3 Freeze rule

No Factor may be added, deleted, merged, split or renumbered without a Change Proposal documenting rationale, affected dependencies/mappings, overlap analysis and Product Owner decision. Deprecated IDs must remain in the historical Change Log and must not be recycled.

**Status:** Governance proposal — pending Product Owner acceptance. This section does not itself freeze the production database or repository.

## Product Owner decision record — Factor Definition Review (2026-12-23)

The Product Owner confirmed approval of the Factor Definition Review workstream and its review outcome. This authorizes progression to the next workstream. It does **not** silently convert every retained baseline wording across all 41 Factors to `Definition Status = Approved`, nor does it approve unreviewed wording not explicitly presented in the review. The already accepted boundary decisions remain unchanged. The 41 Factor IDs and names remain structurally retained.


## 7. Step 1 review completion record — 2026-12-23

**Workstream status:** `REVIEW_COMPLETED / SOURCE_BASELINE_RETAINED / DEFINITION_APPROVAL_NOT_IMPLIED`

- Đã rà soát cấu trúc 7 Pillars / 41 Factor IDs và đối chiếu với Master Target Registry, Component Registry, DCF v0.2, Boundary Review Cluster 1 và Cluster 2.
- Giữ nguyên 41 Factor IDs, tên Factor hiện hành và Pillar ownership. Không thêm/xóa/đổi mã.
- Đã tích hợp quy tắc Definition Status độc lập với Boundary Status: `Draft / In Review / Approved / Deprecated` và `Proposed / Accepted / Superseded`.
- Các boundary đã Accepted được bảo toàn trong đúng phạm vi; acceptance của boundary không tự động phê duyệt toàn bộ câu chữ definition.
- TD-01 đã có operational wording thay cho ẩn dụ, nhưng vẫn là nội dung review; GT-01 và GT-02 có boundary clarification; không tự động chuyển các definition này sang Approved.
- Năm Factor chưa có Target trong baseline 349 được xử lý qua Step 3 / Batch 5; TAM-01 tiếp tục là Development Conditions, không phải Target gap.

### Step 1 findings / residuals

1. 41/41 Factor có ID, Pillar và tên canonical để tham chiếu.
2. Definition governance đã rõ, nhưng chưa đủ cơ sở để tuyên bố cả 41 definitions đã được Product Owner phê duyệt từng câu chữ.
3. TD-08 mở rộng phạm vi arts/performance theo quyết định Gate A; phần Factor definition tương ứng là Change Proposal, không ghi đè lịch sử baseline.
4. TD-05 là Primary Factor đề xuất cho hiểu biết hệ sinh thái; cần giữ boundary với tư duy hệ thống tổng quát.

**Step 1 exit:** PASS về cấu trúc và governance; PARTIAL về final approval của definition text.


## Change Log — v1.0.4 (2026-12-23)

- TD-08 scope expanded in accordance with the Product Owner-approved Gate A decision: appreciation/knowledge plus technique development, artistic creation/iterative revision, and performance/presentation.
- Batch 5 Targets `DT-05-014..016` are merged in Master Registry v1.1. The separate technique/creation/performance candidates `CP-ART-04/05/06` were approved on 2026-12-24 as `DT-06-001..003`.
- No Factor IDs, names or Pillar ownership changed.


---

# Appendix — Factor Definition Review v0.1 (2026-12-23)

A complete 41-Factor definition review has been performed. The findings, six proposed wording refinements, and PO approval checklist are recorded in `ParentBestPal_Factor_Definition_Review_v0.1.md`. This appendix does not promote any Factor definition to Approved and does not change the canonical wording in this Registry.

**Current disposition:** 41/41 reviewed; 6 priority wording proposals; 11 additional guardrail refinements; all changes remain pending explicit Product Owner approval.

---

## 8. Product Owner approval of definitions — 2026-12-24 (v1.0.6, v1.0.7)

- **v1.0.6:** 35 definitions approved with the wording then in this Registry. Six stayed `In Review` because two wordings existed.
- **v1.0.7:** the Product Owner chose the wording for those six. **All 41 definitions are now `Approved`.**

| Factor | Wording chosen |
|---|---|
| TD-02, GT-02, TD-07, TAM-05, DS-08 | The rewrite in Factor Definition Review v0.1 (git history) §3.1, 3.2, 3.3, 3.5, 3.6 |
| TAM-02 | The previous wording plus self-worth and inner confidence (Product Owner message, 25/11/2026) |

- TD-08 is approved with the Gate A wording above. The rewrite in Factor Definition Review v0.1 (git history) §3.4 and a new English label are not adopted.
- Factor IDs, names, Pillars, Components and Targets are unchanged.
- Approval of definitions does not freeze the taxonomy: age applicability and Target operationalization remain open.

---

## Phụ lục A. Yếu tố hay đi cùng nhau

Để gợi ý chung khi phụ huynh hỏi một vấn đề. Bản đầu 23/11/2026, người soạn: AI, chưa duyệt.

| Tình huống thường gặp | Yếu tố liên quan |
|---|---|
| Thức khuya, sáng không dậy nổi | THAN-02 ↔ TQ-03 ↔ DS-08 |
| Không tập trung làm bài | TD-09 ↔ TQ-01 ↔ THAN-02 ↔ DS-08 |
| Sợ sai, bỏ cuộc | TAM-04 ↔ TQ-04 ↔ TAM-01 |
| Chép bài bằng AI | DUC-01 ↔ TD-07 ↔ DS-06 |
| Cãi nhau với bạn | TAM-03 ↔ GT-04 ↔ DUC-03 |
| Chọn ngành, chọn nghề | DUC-05 ↔ TQ-02 ↔ DS-01 ↔ TD-07 |
| Lười đọc | TD-01 ↔ TD-02 ↔ DS-08 |

TD-02 Ngôn ngữ & Đọc hiểu còn là công cụ cho mọi trụ cột: khi TAM-02, GT-02, GT-04 hay DUC-01 chậm, nên kiểm tra TD-02 trước.

## Phụ lục B. Bảng đổi mã từ bản cũ (spec v2)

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
| *(mới, 24/11/2026)* | TD-08 Cảm thụ thẩm mỹ & nghệ thuật | Thêm 24/11/2026 |
| *(mới, 24/12/2026)* | TD-09 Điều hòa sự chú ý | Thêm 24/12/2026 (D-97) |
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
