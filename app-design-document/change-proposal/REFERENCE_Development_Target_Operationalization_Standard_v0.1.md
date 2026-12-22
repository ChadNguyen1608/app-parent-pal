# ParentBestPal — Development Target Operationalization Standard v0.1

**Ngày:** 22-12-2026  
**Trạng thái:** `STANDARD + PILOT EXAMPLES` — không sửa Master Development Target Registry v1.0.  
**Phạm vi:** định nghĩa vận hành, observable indicators, evidence, age applicability và giới hạn diễn giải.

## 1. Nói rõ “định nghĩa và chỉ báo quan sát cho từng Target” là gì

Target Name chỉ cho biết tên năng lực/khía cạnh. Nó chưa đủ để hai phụ huynh, giáo viên hoặc hai phiên bản AI hiểu giống nhau khi đánh giá.

Mỗi Development Target cần có tối thiểu:

1. **Operational Definition:** mô tả chính xác Target là gì trong ngữ cảnh ParentBestPal, thể hiện qua hành động/khả năng nào, ở mức khái quát nào.
2. **Inclusion / Exclusion Boundary:** hành vi/nội dung nào được tính vào Target; nội dung gần giống nào không được tính để tránh chồng lấn.
3. **Observable Indicators:** dấu hiệu có thể quan sát hoặc thu thập bằng chứng để xem Target đang được thể hiện ra sao. Đây là ví dụ tín hiệu, không phải checklist bắt buộc hoặc thang điểm.
4. **Evidence Context:** bằng chứng được thu thập ở đâu, trong nhiệm vụ nào, có ai hỗ trợ, mức độ quen thuộc/khó khăn ra sao.
5. **Age Applicability:** Target có phù hợp ở nhóm tuổi nào, kỳ vọng thay đổi ra sao theo tuổi và mức hỗ trợ.
6. **Interpretation Guardrails:** điều gì không được kết luận từ một lần quan sát; yếu tố sức khỏe, môi trường, văn hóa, cơ hội thực hành nào có thể ảnh hưởng.

Ví dụ: `Sustained Attention` không nên định nghĩa là “ngồi yên tập trung 20 phút”. Định nghĩa phù hợp hơn là khả năng duy trì hướng chú ý với một nhiệm vụ phù hợp tuổi, độ khó và bối cảnh. Chỉ báo có thể là trẻ quay lại nhiệm vụ sau gián đoạn, duy trì tham gia qua nhiều đoạn nhiệm vụ, và mức nhắc nhở cần thiết. Không đặt một ngưỡng phút chung cho mọi trẻ.

## 2. Schema đề xuất cho từng Target

| Field | Required? | Ý nghĩa |
|---|---|---|
| target_id | Yes | ID hiện có trong Master Registry; không đổi |
| canonical_name | Yes | Tên canonical, hiện giữ tên tiếng Anh |
| display_name_vi | Yes | Tên hiển thị tiếng Việt |
| target_type | Yes | Một trong 6 Target Types đã duyệt |
| primary_factor_id | Yes | Một Factor sở hữu chính |
| component_id | Conditional | Chỉ có khi Factor/Target đã map Component |
| operational_definition | Required before assessment | Định nghĩa vận hành |
| inclusion_criteria | Required before assessment | Những biểu hiện thuộc Target |
| exclusion_criteria | Required before assessment | Ranh giới với Target gần nhau |
| observable_indicators | Required before progress interpretation | 2–5 chỉ báo quan sát, không phải checklist cứng |
| evidence_types | Required before progress interpretation | Self-report, parent observation, teacher observation, work sample, performance sample, system record… |
| context_metadata | Yes | Loại nhiệm vụ, môi trường, người hỗ trợ, độ khó, mức quen thuộc |
| age_applicability | Required before age-based planning | 5 Age Bands; status và rationale |
| support_level | Recommended | Independent / verbal prompt / modeled / co-performed / adult-led |
| interpretation_limitations | Yes | Không chẩn đoán, không gắn nhãn, không kết luận từ một lần |
| confidence | Recommended | Low / Medium / High theo chất lượng bằng chứng |
| source_refs | Required for evidence claims | Nguồn nghiên cứu/chuẩn chuyên môn hoặc Product Owner rationale |
| version/status | Yes | Draft / Reviewed / Approved / Deprecated |

## 3. Observable Indicator khác Assessment Score

- **Indicator** là dấu hiệu quan sát được có thể hỗ trợ nhận định Target.
- **Evidence** là bản ghi/sản phẩm/tường thuật cụ thể chứng minh điều đã quan sát.
- **Assessment rule** là cách diễn giải nhiều bằng chứng theo bối cảnh và thời gian.
- **Score/Progress state** là kết quả của quy tắc đánh giá đã được thiết kế và kiểm định.

Không được nhảy từ “Activity đã hoàn thành” sang “Target đã đạt”. Một indicator cũng không phải mốc đạt/bắt buộc. Cần nhiều lần quan sát, nhiều bối cảnh và cân nhắc mức hỗ trợ.

## 4. Age Applicability — cấu trúc 5 Age Bands

| Code | Age Band | Ý nghĩa khi đánh giá |
|---|---|---|

| AB-01 | 0–5 tuổi | Ghi `Applicable / Context-dependent / Not typically expected / Not reviewed`; kèm điều kiện, mức hỗ trợ và rationale. |

| AB-02 | 6–10 tuổi | Ghi `Applicable / Context-dependent / Not typically expected / Not reviewed`; kèm điều kiện, mức hỗ trợ và rationale. |

| AB-03 | 11–14 tuổi | Ghi `Applicable / Context-dependent / Not typically expected / Not reviewed`; kèm điều kiện, mức hỗ trợ và rationale. |

| AB-04 | 15–17 tuổi | Ghi `Applicable / Context-dependent / Not typically expected / Not reviewed`; kèm điều kiện, mức hỗ trợ và rationale. |

| AB-05 | 18–23 tuổi | Ghi `Applicable / Context-dependent / Not typically expected / Not reviewed`; kèm điều kiện, mức hỗ trợ và rationale. |


Không suy ra Age Applicability chỉ từ Factor/Component. Không gán milestone cứng hoặc pass/fail. Một Target có thể có nhiều hình thức thể hiện khác nhau theo tuổi; cùng một hành vi không được chấm giống nhau ở trẻ 4 tuổi và 14 tuổi. Với 18–23 tuổi, cần phân biệt kỳ vọng tự chủ người trưởng thành mới nổi và các điều kiện hỗ trợ thực tế.

## 5. Pilot — Target cards đã operationalize mẫu

Các thẻ dưới đây minh họa chuẩn định nghĩa/indicator. Chúng chưa phải thang đo chuẩn hóa và chưa được dùng để chấm điểm tự động.

### DT-01-001 — Aerobic Endurance

- **Target Type:** Capacity
- **Operational Definition:** Khả năng duy trì hoạt động vận động nhịp điệu trong khoảng thời gian phù hợp với tuổi, cường độ và điều kiện sức khỏe.
- **Observable Indicators:** Duy trì vận động theo khoảng thời gian đã điều chỉnh; biểu hiện hồi phục phù hợp sau vận động; mức duy trì được ghi nhận qua nhiều lần và cùng điều kiện tương đương.
- **Boundary / Interpretation Guardrail:** Không dùng một buổi hoạt động hoặc tốc độ chạy đơn lẻ để kết luận thể lực; không so sánh trẻ khác tuổi/cơ địa.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-01-038 — Interoceptive Awareness

- **Target Type:** Awareness
- **Operational Definition:** Khả năng nhận biết và mô tả tín hiệu bên trong cơ thể như đói, khát, no, buồn tiểu, mệt hoặc nhịp tim thay đổi.
- **Observable Indicators:** Tự báo hiệu nhu cầu cơ thể; phân biệt được một số tín hiệu nội thân; liên hệ tín hiệu với hành động chăm sóc phù hợp khi có hỗ trợ.
- **Boundary / Interpretation Guardrail:** Không suy luận bệnh lý từ mô tả chủ quan; không ép trẻ bỏ qua tín hiệu cơ thể.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-01-045 — Help-seeking

- **Target Type:** Skill
- **Operational Definition:** Khả năng chủ động xác định khi cần hỗ trợ và tìm đúng người/kênh trợ giúp trong bối cảnh an toàn cơ thể.
- **Observable Indicators:** Nói rõ mình cần giúp gì; tìm người lớn đáng tin cậy; tiếp tục tìm hỗ trợ nếu người đầu tiên không phản hồi hoặc không an toàn.
- **Boundary / Interpretation Guardrail:** Phân biệt với Emotional Help-seeking (TAM-03), Help-seeking under Difficulty (TAM-04) và Emergency Help-seeking (CMP-0013).
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-01-081 — Daily Routine Execution

- **Target Type:** Habit / Behavior
- **Operational Definition:** Mức độ trẻ thực hiện các bước sinh hoạt lặp lại phù hợp tuổi với mức nhắc nhở/hỗ trợ đã xác định.
- **Observable Indicators:** Tự bắt đầu một số bước routine; thực hiện theo trình tự quen thuộc; giảm hoặc điều chỉnh nhắc nhở khi kỹ năng đã ổn định.
- **Boundary / Interpretation Guardrail:** Không coi tuân thủ cứng lịch là thành tích; phải cho phép điều chỉnh theo sức khỏe, hoàn cảnh và nhu cầu.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-02-002 — Reading Comprehension

- **Target Type:** Skill
- **Operational Definition:** Khả năng kiến tạo nghĩa từ văn bản bằng cách xác định ý chính, liên kết chi tiết và suy luận phù hợp với loại văn bản/trình độ.
- **Observable Indicators:** Tóm tắt đúng ý; trả lời câu hỏi dựa trên nội dung; chỉ ra chi tiết hỗ trợ cách hiểu; phân biệt thông tin trực tiếp và suy luận.
- **Boundary / Interpretation Guardrail:** Không đánh giá chỉ bằng tốc độ đọc; độ khó văn bản và vốn từ phải được kiểm soát.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-02-020 — Information Evaluation

- **Target Type:** Skill
- **Operational Definition:** Khả năng đánh giá độ tin cậy, liên quan và đủ căn cứ của thông tin dựa trên nguồn, bằng chứng và bối cảnh.
- **Observable Indicators:** Nêu được nguồn; kiểm tra bằng chứng; so sánh nguồn độc lập; điều chỉnh kết luận khi bằng chứng thay đổi.
- **Boundary / Interpretation Guardrail:** Không đồng nhất với kiến thức chuyên ngành; một câu trả lời đúng không tự chứng minh quy trình đánh giá tốt.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-02-033 — Pattern Recognition

- **Target Type:** Skill
- **Operational Definition:** Khả năng nhận ra cấu trúc hoặc quy luật lặp lại trong dữ liệu/tình huống và chỉ ra bằng chứng cho mẫu đã nhận diện.
- **Observable Indicators:** Phân nhóm theo đặc điểm; dự đoán phần tiếp theo dựa trên quy luật; giải thích dấu hiệu đã dùng để nhận ra mẫu.
- **Boundary / Interpretation Guardrail:** Khác Pattern Generalization: nhận diện mẫu trong dữ liệu hiện tại không tự động chứng minh khả năng khái quát sang miền mới.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-02-064 — Reflective Self-Assessment

- **Target Type:** Skill
- **Operational Definition:** Khả năng xem xét lại quá trình học, xác định điều đã hiểu/chưa hiểu và dùng bằng chứng để điều chỉnh chiến lược học.
- **Observable Indicators:** Nêu được điều làm tốt/chưa tốt; dẫn ví dụ hoặc kết quả làm căn cứ; chọn một thay đổi cụ thể cho lần học tiếp theo.
- **Boundary / Interpretation Guardrail:** Không biến thành tự phê bình hoặc đánh giá giá trị bản thân; khác reflection về cảm xúc/well-being.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-02-067 — Sustained Attention

- **Target Type:** Capacity
- **Operational Definition:** Khả năng duy trì hướng chú ý vào nhiệm vụ trong khoảng thời gian phù hợp với độ tuổi, độ khó, động lực và môi trường.
- **Observable Indicators:** Quay lại nhiệm vụ sau gián đoạn; duy trì tham gia qua các đoạn nhiệm vụ; mức hỗ trợ cần thiết được ghi nhận theo bối cảnh.
- **Boundary / Interpretation Guardrail:** Không đặt ngưỡng phút chung; không suy luận ADHD; tách khỏi hành vi kỷ luật và khả năng chống cám dỗ.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-03-001 — Emotion Identification

- **Target Type:** Awareness
- **Operational Definition:** Khả năng nhận biết trạng thái cảm xúc đang trải nghiệm và phân biệt cảm xúc đó với các trạng thái gần giống.
- **Observable Indicators:** Chọn hoặc diễn đạt được tên cảm xúc; mô tả dấu hiệu/cảm nhận đi kèm; phân biệt được hai cảm xúc thường bị nhầm trong tình huống quen thuộc.
- **Boundary / Interpretation Guardrail:** Không yêu cầu trẻ phải diễn đạt bằng lời nếu có phương thức giao tiếp khác; không suy luận từ nét mặt đơn lẻ.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-03-011 — Emotional Self-Calming

- **Target Type:** Skill
- **Operational Definition:** Khả năng lựa chọn và sử dụng chiến lược giúp giảm cường độ kích hoạt cảm xúc hoặc lấy lại trạng thái đủ an toàn để tiếp tục hoạt động.
- **Observable Indicators:** Chủ động chọn chiến lược phù hợp; sử dụng chiến lược có hiệu quả trong một số bối cảnh; biết tìm người hỗ trợ khi tự điều chỉnh chưa đủ.
- **Boundary / Interpretation Guardrail:** Không yêu cầu trẻ bình tĩnh ngay lập tức; không coi biểu đạt cảm xúc là thất bại.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-03-017 — Frustration Tolerance

- **Target Type:** Capacity
- **Operational Definition:** Khả năng duy trì mức tham gia hoặc điều chỉnh phản ứng khi gặp khó khăn, trì hoãn hoặc kết quả không như mong đợi.
- **Observable Indicators:** Có thể tiếp tục thử hoặc tạm dừng có chủ đích; biểu đạt thất vọng mà không gây nguy hiểm; chấp nhận hỗ trợ/điều chỉnh độ khó.
- **Boundary / Interpretation Guardrail:** Không cổ vũ chịu đựng tình huống gây hại; không đánh đồng với kiên trì bất chấp.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-03-041 — Perspective-taking

- **Target Type:** Skill
- **Operational Definition:** Khả năng suy xét tình huống từ góc nhìn của người khác và nhận ra thông tin có thể khác với góc nhìn của bản thân.
- **Observable Indicators:** Nêu được một khả năng người khác nghĩ/cảm thấy; viện dẫn thông tin trong tình huống; điều chỉnh cách hiểu khi có thông tin mới.
- **Boundary / Interpretation Guardrail:** Khác Perspective Evaluation (TD-03) là đánh giá lập luận/góc nhìn; khác Empathy Awareness (DUC-03).
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-03-083 — Accountability

- **Target Type:** Value / Disposition
- **Operational Definition:** Khuynh hướng nhận phần trách nhiệm phù hợp đối với lựa chọn/hành động của bản thân, thừa nhận tác động và tham gia khắc phục.
- **Observable Indicators:** Không đổ lỗi toàn bộ cho người khác; xác định phần việc thuộc trách nhiệm mình; thực hiện hành động sửa chữa phù hợp.
- **Boundary / Interpretation Guardrail:** Không đồng nghĩa nhận lỗi thay người khác, phục tùng hoặc nhận mọi hậu quả bất kể công bằng/an toàn.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-04-004 — Goal Decomposition

- **Target Type:** Skill
- **Operational Definition:** Khả năng chuyển một mục tiêu thành các nhiệm vụ nhỏ hơn có kết quả trung gian rõ và quan hệ trình tự/phụ thuộc hợp lý.
- **Observable Indicators:** Tạo được danh sách bước; xác định thứ tự hoặc phụ thuộc; điều chỉnh phân rã khi phát hiện bước thiếu.
- **Boundary / Interpretation Guardrail:** Khác Project Task Breakdown (DS-02) ở chỗ không nhất thiết có nhiều người/nguồn lực/dự án.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-04-019 — Risk Assessment

- **Target Type:** Skill
- **Operational Definition:** Khả năng xác định rủi ro có thể ảnh hưởng đến một quyết định, ước lượng mức độ/khả năng và cân nhắc biện pháp giảm thiểu phù hợp.
- **Observable Indicators:** Nêu được rủi ro liên quan; giải thích mức độ/khả năng theo thông tin có sẵn; chọn biện pháp giảm thiểu hoặc xin hỗ trợ.
- **Boundary / Interpretation Guardrail:** Khác hazard recognition trong THAN-05: đây là đánh giá rủi ro trong quyết định, không thay thế kỹ năng an toàn cụ thể.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

### DT-04-027 — AI Output Evaluation

- **Target Type:** Skill
- **Operational Definition:** Khả năng kiểm tra đầu ra AI về độ chính xác, độ phù hợp, nguồn căn cứ, thiên lệch và giới hạn trước khi sử dụng.
- **Observable Indicators:** Đối chiếu với nguồn đáng tin; phát hiện điểm thiếu căn cứ; yêu cầu sửa/kiểm chứng; không sao chép đầu ra khi chưa đánh giá.
- **Boundary / Interpretation Guardrail:** Khác Information Evaluation tổng quát (TD-03) ở đối tượng đánh giá là đầu ra AI và đặc tính sinh nội dung của hệ thống.
- **Age Applicability:** Chưa đánh giá theo 5 Age Bands; cần điền sau review chuyên môn theo nhóm tuổi.
- **Evidence Confidence:** Chưa xếp hạng; cần ghi nguồn và bối cảnh cho từng evidence.

## 6. Trạng thái 349 Targets trong Master Registry v1.0

Master Registry v1.0 tiếp tục là baseline đã được duyệt gồm 349 Target và ID không thay đổi. Tuy nhiên, 349 Target hiện là **inventory/decomposition layer**, chưa phải bộ operational definitions hoàn chỉnh.

| Hạng mục | Trạng thái |
|---|---|
| Target ID / uniqueness | 349 ID duy nhất, giữ nguyên |
| Target Type | Có phân loại |
| Primary Factor | Có theo section |
| Component mapping | Có ở 6 Factor có Component |
| Operational Definition | Chưa hoàn chỉnh ở cấp từng Target |
| Inclusion / Exclusion | Chưa chuẩn hóa đồng nhất |
| Observable Indicators | Chưa hoàn chỉnh |
| Evidence specification | Chưa hoàn chỉnh |
| Age Applicability | Chưa được gán |
| Assessment / progress rules | Chưa xây dựng, không được suy ra từ inventory |

Do đó, không được tuyên bố đã operationalize toàn bộ 349 Target. Pilot cards ở trên là mẫu chuẩn để tiếp tục triển khai theo từng batch/Factor; các Target còn lại cần được điền và review theo cùng schema trước khi dùng cho progress interpretation.

## 7. Các semantic-neighbor cần viết boundary card riêng

1. TD-02 Oral Expression / Verbal Explanation ↔ GT-02 Clear Communication.
2. TD-03 Question Formulation ↔ GT-01 Clarifying through Questions ↔ GT-02 Asking for Clarification.
3. GT-01 Active Listening / Listening for Understanding / Listening Response.
4. TD-03 Information Evaluation ↔ DS-06 AI Output Evaluation.
5. TD-05 Decomposition ↔ TD-06 Information Decomposition ↔ TQ-02 Goal Decomposition ↔ DS-02 Project Task Breakdown.
6. TD-05 Pattern Recognition ↔ Pattern Generalization.
7. TAM-03 Emotional Help-seeking ↔ TAM-04 Help-seeking under Difficulty ↔ THAN-05/CMP-0012/0013 safety/emergency help-seeking.
8. TAM-04 Adaptive Coping ↔ DS-03 Contextual Adaptation.
9. GT-03 Group Responsibility ↔ DUC-02 Responsibility.
10. DUC-03 Empathy ↔ GT-01 Perspective-taking / Listening.
11. GT-02 Digital Communication Etiquette ↔ DS-07 Responsible Digital Communication.
12. DS-01 Risk Assessment ↔ THAN-05 Hazard Recognition / Risk Awareness.

## 8. Non-diagnostic and privacy guardrails

- Không suy luận ADHD, rối loạn cảm giác, trầm cảm, nghiện thiết bị hoặc bất kỳ chẩn đoán nào từ một Target/indicator.
- Không dùng từ gán nhãn như lười, kém kỷ luật, vô cảm, thiếu ý chí.
- Phân biệt thiếu cơ hội thực hành, thiếu hướng dẫn, rào cản môi trường và năng lực hiện tại.
- Dữ liệu trẻ có thể có nhiều người quan sát và mức độ tin cậy khác nhau; ghi nguồn quan sát, không trộn suy đoán của AI với dữ kiện.
- AI phải phân biệt `Observation` / `Hypothesis` / `Conclusion`; chỉ nêu giả thuyết khi có đủ căn cứ và không chẩn đoán.
- Activity completion, thời lượng tham gia và số lần thực hành không tự động chứng minh Target achievement.
