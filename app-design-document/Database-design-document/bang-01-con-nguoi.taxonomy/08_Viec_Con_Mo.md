# Việc còn mở của khung 7 trụ cột, 41 yếu tố

Cập nhật 24/12/2026. Gom từ 7 file báo cáo, review, backlog cũ (bản đầy đủ ở lịch sử git, thư mục `change-proposal/` trước PR chuyển thư mục). Người soạn: AI. Mục nào xong thì xóa khỏi đây và ghi vào `06_Decision_Log.md`.

## 1. Điều kiện để coi khung là ổn định

| # | Điều kiện | Trạng thái 24/12/2026 |
|---|---|---|
| G1 | 41 định nghĩa yếu tố được duyệt | Xong |
| G2 | 30 định nghĩa Component được duyệt, nhất là CMP-0017…0021 | Chưa duyệt |
| G3 | Mọi yếu tố có Target hoặc có lý do | Xong (TAM-01 là điều kiện phát triển, không có Target). Khoảng trống nội dung ở mục 2 |
| G4 | Target có mô tả, ranh giới, dấu hiệu quan sát | Một phần: Batch 5–7 có mô tả; Batch 1–4 chỉ có tên và loại |
| G5 | Độ tuổi của từng Target được duyệt | Chưa: 373/373 dòng `NOT_REVIEWED` (mục 5) |
| G6 | Quan hệ phụ giữa Target và yếu tố khác có lý do | Một phần: mới có các quan hệ chính trong Registry 04 |
| G7 | Quy tắc không chẩn đoán, riêng tư, tách quan sát với suy đoán được áp dụng trong app | Có quy tắc, chưa kiểm trong app |

Không điều kiện nào ở trên chặn việc xếp lịch: xếp lịch lọc tuổi theo biến thể hoạt động (D-97).

## 2. Khoảng trống nội dung chưa xử lý

Chưa có căn cứ để thêm yếu tố mới. Nhiều mục có thể chỉ cần nội dung kiến thức, không cần Target.

| Gap | Tình trạng trong taxonomy hiện tại | Hướng xử lý |
|---|---|---|
| Working Memory | Chưa có Target riêng; đang là Research Gap | Giữ Research Gap; chưa tạo Factor/Target trùng lặp |
| Memory / Retrieval | Chưa có Target hệ thống trí nhớ; Active Recall hiện thuộc TD-07 | Phân biệt memory systems với learning strategies |
| Inhibitory Control | Chưa có Target/Factor owner rõ; Impulse Management là Skill của TQ-01 | Giữ Research Gap; không đồng nhất Capacity Inhibitory Control với Skill Impulse Management |
| Metacognition | Có Reflection, Learning Strategy Selection/Adaptation; chưa có umbrella construct/monitoring đầy đủ | Rà soát có cần target cụ thể về metacognitive monitoring hay không |
| Puberty & Reproductive Health | Chưa có Target cụ thể | Ưu tiên scope/content review theo tuổi; có thể thuộc Knowledge Base trước khi quyết định Target |
| Health Information Literacy | Chưa có Target chuyên biệt; TD-03 Information Evaluation không tự động bao phủ ngữ cảnh sức khỏe | Xác định có cần Target riêng hay là nội dung/ứng dụng của TD-03 |
| Risk Assessment | Đã có DS-01 Risk Assessment; THAN-05 có hazard/risk awareness theo bối cảnh | Phân biệt quyết định rủi ro tổng quát với nhận diện nguy cơ an toàn cụ thể |
| Body Autonomy & Consent | Có Personal Boundary Awareness, Unsafe Situation Recognition, Assertive Safety Communication; chưa có nội hàm consent/body autonomy đầy đủ | Kiểm tra THAN-05/DUC-04 theo tuổi; không coi boundary awareness là tự động bao phủ consent |
| Help-seeking | Có nhiều Target theo ngữ cảnh: safety, emergency, emotional, difficulty | Cần bảo đảm không thiếu help-seeking tổng quát và phân biệt người nhận trợ giúp/bối cảnh |
| Career / Work Readiness | Có Purpose Exploration, Project Management, Adaptability, Financial Skills; chưa có bộ Target work-readiness rõ | Xác định phạm vi sản phẩm: năng lực nền cho chuyển tiếp nghề hay chỉ career exploration |
| Civic Participation | Có Compassion, Purpose/Contribution; chưa thể kết luận đã bao phủ civic participation | Làm rõ DUC-05 và bối cảnh giáo dục công dân |

## 3. Cặp Target dễ nhầm, cần viết ranh giới

Sáu cụm đã có ranh giới nằm ở Registry 04, mục "Target boundary definitions". Các cụm dưới đây chưa có; không cụm nào cần gộp hay xóa Target.

| Cụm | Ranh giới cần khóa |
|---|---|
| TD-02 Oral Expression / Verbal Explanation ↔ GT-02 Clear Communication | Năng lực ngôn ngữ diễn đạt nội dung khác năng lực giao tiếp phù hợp người nghe/bối cảnh |
| TD-03 Question Formulation ↔ GT-01 Clarifying through Questions ↔ GT-02 Asking for Clarification | Tạo câu hỏi để tìm hiểu/kiểm tra lập luận khác câu hỏi nhằm duy trì hiểu biết trong hội thoại |
| GT-01 Active Listening / Listening for Understanding / Listening Response | Cần định nghĩa hành vi quan sát riêng; tránh ba Target cùng được chấm bằng một hành vi nghe |
| TD-03 Information Evaluation ↔ DS-06 AI Output Evaluation | Đánh giá thông tin nói chung khác đánh giá đầu ra AI theo đặc thù nguồn/mô hình |
| TD-05 Decomposition ↔ TD-06 Information Decomposition ↔ TQ-02 Goal Decomposition ↔ DS-02 Project Task Breakdown | Mô hình hóa quy trình/hệ thống khác phân tích vấn đề, phân rã mục tiêu cá nhân và phân rã công việc dự án |
| TD-05 Pattern Recognition ↔ Pattern Generalization | Nhận diện mẫu hiện có khác khái quát quy luật sang trường hợp mới |
| TAM-03 Emotional Help-seeking ↔ TAM-04 Help-seeking under Difficulty ↔ CMP-0012/0013 Help-seeking | Phân biệt trợ giúp điều tiết cảm xúc, trợ giúp khi gặp khó khăn và trợ giúp an toàn/khẩn cấp |
| TAM-04 Adaptive Coping ↔ DS-03 Contextual Adaptation | Ứng phó tâm lý với nghịch cảnh khác điều chỉnh hành động theo hoàn cảnh |
| GT-03 Group Responsibility ↔ DUC-02 Responsibility | Trách nhiệm trong vai trò thành viên nhóm khác trách nhiệm cá nhân/đạo đức |
| DUC-03 Empathy ↔ GT-01 Perspective-taking / Listening | Định hướng nhận biết và quan tâm người khác khác kỹ năng lắng nghe/đặt mình vào góc nhìn người khác |
| GT-02 Digital Communication Etiquette ↔ DS-07 Responsible Digital Communication | Phép ứng xử trong giao tiếp khác trách nhiệm/an toàn công dân số; cần tránh cùng một hành vi bị ghi nhận hai lần |
| DS-01 Risk Assessment ↔ THAN-05 Hazard Recognition / Risk Awareness | Đánh giá rủi ro khi ra quyết định khác nhận diện nguy cơ cụ thể để tự bảo vệ |

## 4. Lưu ý khi dùng từng yếu tố

Từ Factor Definition Review 23/12. Chưa được chủ sản phẩm duyệt riêng; dùng như lời nhắc khi viết nội dung. Sáu yếu tố TD-02, GT-02, TD-07, TAM-05, DS-08, TD-08 đã đưa lưu ý vào định nghĩa.

| Yếu tố | Lưu ý |
|---|---|
| THAN-01 | Định nghĩa bao quát kiến thức và thực hành; cần tránh hàm ý trẻ tự chịu trách nhiệm về khẩu phần/điều kiện ăn uống. |
| THAN-02 | Bao quát nhịp ngủ-thức; phân biệt nhu cầu nghỉ, kỹ năng chuẩn bị ngủ và thói quen duy trì. |
| THAN-03 | Ranh giới với THAN-04 đã rõ; giữ vận động thô/năng lực thể chất, không kéo vận động tinh vào. |
| THAN-04 | Định nghĩa đủ phạm vi xử lý cảm giác và tích hợp cảm giác-vận động; giữ loại trừ Autonomic/Attention Regulation. |
| THAN-05 | Tách nhận diện nguy cơ/phòng ngừa khỏi thực thi nhiệm vụ an toàn; không hàm ý tự lập không giám sát. |
| TAM-01 | Đây là Development Conditions/điều kiện quan hệ-môi trường, không ép thành năng lực cá nhân hay DT. |
| TAM-02 | Đủ rõ; tránh dùng “chính xác” như tiêu chí tuyệt đối khi trẻ còn nhỏ hoặc giao tiếp khác biệt. |
| TAM-03 | Ranh giới với TD-09 đã được nêu; không đồng nhất điều tiết cảm xúc với kiểm soát chú ý. |
| TAM-04 | Tránh tiêu chuẩn “nhanh chóng” hồi phục; tập trung khả năng thích nghi/phục hồi theo thời gian và hỗ trợ. |
| DUC-01 | Định nghĩa nhất quán; “ngay cả khi không ai giám sát” là ví dụ biểu hiện, không phải điều kiện bắt buộc. |
| DUC-02 | Ranh giới trách nhiệm với bản thân và nghĩa vụ với người khác cần giữ rõ; tránh đổ lỗi nhưng không quy trách nhiệm cho yếu tố ngoài kiểm soát. |
| DUC-03 | Định nghĩa đã bao gồm nhu cầu người khác và phản ứng nhân ái; phù hợp tên “thấu cảm xã hội”. |
| DUC-04 | Cần duy trì cả tôn trọng nhân phẩm/ranh giới và công bằng phân bổ; không giản lược công bằng thành chia đều. |
| DUC-05 | Không yêu cầu trẻ có “lý do tồn tại” hay mục đích sống cố định; mở rộng đóng góp nhỏ, tự nguyện, phù hợp tuổi. |
| TQ-01 | Phân biệt duy trì cam kết cá nhân với thực hiện lời hứa/nghĩa vụ với người khác. |
| TQ-02 | Đủ rõ; mục tiêu và kế hoạch phải linh hoạt theo nguồn lực, mức hỗ trợ và độ tuổi. |
| TQ-03 | Đủ rõ; đánh giá ước lượng/phân bổ phù hợp chứ không chỉ tuân thủ lịch cứng. |
| TQ-04 | Không đồng nhất kiên trì với cố chấp; có thể điều chỉnh hoặc dừng mục tiêu khi điều kiện thay đổi. |
| TD-01 | Định nghĩa hiện tại đã sửa đúng từ mô tả ẩn dụ sang khuynh hướng quan tâm, hỏi và tìm hiểu. |
| TD-03 | Đủ rõ; tránh chồng lấn với TD-05 logic/hệ thống và TD-06 giải quyết vấn đề bằng cách nhấn mạnh đánh giá luận cứ/bằng chứng. |
| TD-04 | Định nghĩa phù hợp tư duy sáng tạo nói chung; không bao gồm mặc định kỹ thuật hoặc sản phẩm nghệ thuật thuộc TD-08. |
| TD-05 | Giữ tên và phạm vi tư duy hệ thống/logic theo quyết định; phân biệt kiến thức hệ sinh thái chuyên biệt với năng lực lập luận chung. |
| TD-06 | Nhấn mạnh xác định vấn đề, phân tích nguyên nhân/ràng buộc và phát triển giải pháp; không sở hữu mọi lựa chọn thay thế khi ra quyết định. |
| TD-09 | Phạm vi định hướng/duy trì/chọn lọc/chuyển đổi chú ý rõ; không suy diễn thành ADHD hay Inhibitory Control. |
| GT-01 | Định nghĩa tiếng Việt phù hợp sáu Targets; English “Empathic Listening” có thể hẹp hơn nội dung understanding, nhưng chưa tự đổi tên. |
| GT-03 | Không nên yêu cầu đặt tập thể lên trên cái tôi trong mọi tình huống; nhấn mạnh phối hợp, đóng góp và trách nhiệm chung. |
| GT-04 | Đủ rõ; không mặc định mọi xung đột đều cần thỏa hiệp hoặc đôi bên cùng có lợi. |
| GT-05 | Lãnh đạo có thể phi chính thức/luân phiên; không bắt buộc chức danh, quyền lực hay hướng ngoại. |
| DS-01 | Phân biệt tạo phương án giải quyết vấn đề (TD-06) với mở rộng lựa chọn trước quyết định; không yêu cầu luôn quyết đoán. |
| DS-02 | Đủ rõ; project/resource management không chỉ là quản lý sản phẩm đạt chuẩn mà cả phạm vi, tiến độ, nguồn lực. |
| DS-03 | Đủ rõ; thích nghi không đồng nghĩa chấp nhận mọi thay đổi hoặc từ bỏ nguyên tắc. |
| DS-04 | Không mặc định độc lập tuyệt đối; mức hỗ trợ phù hợp tuổi/khuyết tật/bối cảnh phải được tính đến. |
| DS-05 | Định nghĩa có điều chỉnh theo tuổi; tránh kỳ vọng trẻ có quyền kiểm soát tài chính gia đình. |
| DS-06 | Đủ rõ; cần phân biệt literacy, tạo sản phẩm/quy trình, đánh giá giới hạn và sử dụng có trách nhiệm. |
| DS-07 | Đủ rõ; bảo mật, an toàn thông tin và công dân số cần tách các hành vi nhưng có thể cùng Factor. |

Quy tắc chung khi viết:

1. Không dùng các từ tuyệt đối như “hoàn toàn”, “luôn”, “nhanh chóng”, “đúng” nếu không có điều kiện bối cảnh/độ tuổi.
2. Phân biệt năng lực của trẻ với cơ hội, nguồn lực, quyết định của người lớn và điều kiện môi trường.
3. Phân biệt năng lực nền (Capacity), kỹ năng thực hiện (Skill), hiểu biết (Knowledge), nhận biết (Awareness), khuynh hướng/giá trị và hành vi lặp lại.
4. Định nghĩa Factor mô tả miền phát triển; không viết như checklist đo lường hoặc chẩn đoán.
5. Không dùng một Activity hoặc một lần hoàn thành nhiệm vụ làm bằng chứng đạt Factor/Target.
6. Ranh giới GT-01/GT-02, TD-02/GT-02, TD-03/TD-05/TD-06 và TD-04/TD-08 cần được giữ nhất quán khi mapping.

## 5. Duyệt độ tuổi của Target

- Bảng làm việc: `05_Age_Applicability_Register.md`. Mọi ô đang là `RV` (cần rà), không phải bằng chứng là hợp tuổi.
- Với mỗi Target và mỗi nhóm tuổi, người duyệt trả lời: có liên quan không; tập ở tuổi này có hợp không; cần người lớn hỗ trợ, giám sát tới đâu; điều kiện gia đình có ảnh hưởng cách hiểu không.
- Không suy ra tuổi từ tên Target. Không biến nhóm tuổi thành mốc bắt buộc hay đạt / không đạt. Quyết định về an toàn hoặc không hiển nhiên phải ghi lý do và nguồn.
- Các bước: kiểm đủ dòng (script) → AI và chuyên gia đề xuất kèm nguồn → chủ sản phẩm duyệt → cập nhật bảng.
- Chưa duyệt xong thì không dùng bảng này để lọc tuổi khi xếp lịch.

## 6. Mô tả và theo dõi Target (làm sau)

- Các trường dự kiến cho mỗi Target: mô tả ngắn; gồm / không gồm; dấu hiệu quan sát được; loại bằng chứng; giới hạn khi diễn giải.
- Làm sau khi thuật toán chạy ổn: cách ghi quan sát, tần suất, quy tắc theo dõi tiến triển, giao diện.
- Làm xong hoạt động không có nghĩa là đạt Target. Không dùng một dấu hiệu đơn lẻ để chấm điểm, gắn nhãn hay chẩn đoán.
- Trước khi diễn giải, xét cơ hội thực hành, hướng dẫn, môi trường và mức hỗ trợ. Không có thú nuôi, vườn hay sân khấu không phải bằng chứng thiếu năng lực.

## 7. Chỗ mâu thuẫn khi gộp Bảng 1 vào Registry (24/12/2026)

Nội dung giữ nguyên như Bảng 1, chưa sửa. Chờ chủ sản phẩm chọn.

| # | Chỗ | Mâu thuẫn | Đề xuất |
|---|---|---|---|
| 1 | NM-02, mục tiêu "duy trì sự tập trung sâu" và thách thức "khủng hoảng sự chú ý" | Chú ý thuộc TD-09, trụ cột TT-02 | Chuyển hai ý sang TT-02 |
| 2 | TQ-01, bao gồm "Kiểm soát yếu tố gây xao nhãng" | TD-09 đã gồm "Lọc bỏ thông tin gây xao nhãng" | TQ-01 đổi thành "Dọn trước thứ dễ gây xao nhãng khi bắt đầu việc" (hành vi); việc lọc trong đầu để ở TD-09 |
| 3 | TAM-05, bao gồm "Nghi thức ngắt kết nối số" | DS-08 đã gồm "Thực hành ngắt kết nối số chủ động" | Bỏ ở TAM-05 |
| 4 | THAN-01, bao gồm "Kiểm soát đường huyết và chất kích thích"; NM-01, dấu hiệu "cáu gắt do tụt đường huyết" | Định nghĩa THAN-01 loại trừ đánh giá, điều trị chuyển hóa | Đổi thành "Hạn chế đồ ngọt, chất kích thích" và "Dễ cáu gắt khi đói" |
| 5 | TT-04, bao gồm "Lập kế hoạch", "Kiên trì", "Thiết lập mục tiêu" | TQ-02, TQ-04 thuộc TT-01; chính TT-04 ghi ở phần không bao gồm | Bỏ các ý này ở TT-04 |
| 6 | Thở, thả lỏng để điều hòa căng thẳng bằng cơ thể | Spec cũ xếp vào THAN-04; định nghĩa THAN-04 đã loại trừ | Xếp vào TAM-03 như một cách điều tiết cảm xúc |
| 7 | TT-01, cảnh báo 🟠 "Khó tập trung, hiếu động… cả ở nhà lẫn ở trường" | Dấu hiệu chính về chú ý, thuộc TD-09 | Chuyển sang TT-02, vẫn cần tìm nguồn trước khi dùng |

## 8. Nội dung chuyển từ Bảng 1, chờ duyệt

- 41 yếu tố: Bao gồm, Không bao gồm, Dấu hiệu cảnh báo, Nhãn. Riêng cảnh báo của TD-08, TD-09 do AI soạn (ô đỏ trong Excel).
- 7 trụ cột: toàn bộ nội dung chi tiết.
- Cảnh báo 🟠, 🔴 ghi "Cần nguồn" ở sheet "Cảnh báo 3 mức": tìm nguồn trong `knowledge/ref-kho-nguon.md` trước, thiếu mới tìm thêm.
- Cách duyệt: ghi vào cột "Ý kiến của bạn" trong Excel, hoặc nhắn trực tiếp. Duyệt mục nào thì đổi dòng "Nội dung chi tiết" của mục đó trong Registry thành "đã duyệt".

## 9. Đề xuất đang chờ

`CP-NAT-07` (hành động bảo vệ môi trường): xem `app-design-document/change-proposal/`.
