# Chương trình học thêm ở tuổi đi học: Kumon, bàn tính (Soroban, UCMAS), toán tư duy, toán Singapore, phonics; học trước chương trình

- **Nhãn:** `phương_pháp` · **Nhóm chính:** 6 Học tập và phát triển bản thân · **Nhóm phụ:** 8 (bản đồ §9.2)
- **Tuổi áp dụng:** 4–11 tuổi
- **Người soạn:** AI (Claude) · **Trạng thái:** nháp · **Ngày tra cứu:** 28/10/2026 · **Hạn rà soát:** 10/2027
- **Quy trình:** đợt 2: 3 agent tìm nguồn, 3 agent khác kiểm chứng (bản đồ §8). **Phần pháp luật cần người am hiểu pháp luật giáo dục duyệt.**
- **Mức quan tâm tìm kiếm:** `app-design-document/Database-design-document/knowledge/ref-muc-quan-tam-tim-kiem.md`. "Phonics" và "toán tư duy" được tìm nhiều hơn "montessori"; "kumon", "soroban" ít hơn nhiều.

## Tóm tắt cho Pal

| Chương trình | Bằng chứng (đã kiểm) | Mã |
|---|---|---|
| Kumon | Không có nghiên cứu nào đạt chuẩn của cơ quan đánh giá Mỹ (2009). Một thử nghiệm ở trường nghèo Bangladesh: tính đúng và nhanh hơn. Ở Anh: học sinh Kumon điểm toán cao hơn **một chút**, nhưng báo cáo nói **không chứng minh được nhân quả** | KT-30801 |
| Bàn tính (Soroban, UCMAS) | Một thử nghiệm ở 1 trường ở Ấn Độ: **tính toán** tốt hơn; **không** cải thiện khả năng nhận thức chung | KT-30802 |
| Toán Singapore, "toán tư duy" (cách dạy cụ thể → hình ảnh → ký hiệu) | Hiệu quả **nhỏ** sau 1 năm | KT-30803 |
| Phonics (học đọc theo âm) | Bằng chứng **mạnh** cho tiếng Anh, tốt nhất ở 5–7 tuổi; chỉ là một phần của việc dạy đọc | KT-30804 |
| Học trước chương trình lớp 1 | Chưa có nghiên cứu về kết quả trong kho. Việt Nam: Bộ GD&ĐT **nghiêm cấm** trường mầm non dạy trước chương trình lớp 1. Chuẩn bị vào lớp 1: `content-15-tien-tieu-hoc.md` | KT-30805 |

## KT-30801 — Kumon
- **Là gì:** phương pháp tự học bằng giấy bút, làm bài theo trình độ [NG-176].
- **Bằng chứng:**
  - Cơ quan đánh giá của Bộ Giáo dục Mỹ (WWC, 2009): **không có nghiên cứu nào** trong 5 nghiên cứu về Kumon Toán đạt chuẩn; **không thể kết luận** theo hướng nào [NG-175]. "Không kết luận được" khác "không hiệu quả".
  - Thử nghiệm ngẫu nhiên ở 34 trường BRAC, Bangladesh (học sinh lớp 3–4, 30 phút/ngày, 6 ngày/tuần, 8 tháng): độ chính xác tăng; phần lớn lợi ích khi tính theo thời gian là **tốc độ** [NG-176]. Tác giả nói lợi ích lâu dài có thể giảm dần. Bối cảnh: trường nghèo, học trong giờ học, ở nước đang phát triển.
  - Viện Chính sách Giáo dục Anh (EPI, 2020): học sinh Kumon được ghép cặp với bạn tương tự có điểm toán cao hơn khoảng **1,8 điểm** (tương đương khoảng 6,8 tháng tiến bộ). Báo cáo nói **không chứng minh được nhân quả**, có thể **ước tính cao hơn thực tế**; Kumon cung cấp dữ liệu [NG-174].
- **Chưa có:** bằng chứng độc lập về việc Kumon giúp **hiểu khái niệm** toán. Một số giáo viên lo ngại Kumon thiên về luyện thuật toán và gây áp lực cho một số trẻ; đây là **ý kiến**, không phải kết quả nghiên cứu.

## KT-30802 — Bàn tính (Soroban, UCMAS, "tính nhẩm siêu tốc")
- **Thử nghiệm Barner và cộng sự, 2016** (1 trường từ thiện ở Ấn Độ; 204 trẻ 5–7 tuổi; 3 năm; nhóm đối chứng học thêm toán cùng thời lượng) [NG-177]:
  - năm thứ 3, **tính toán** tốt hơn rõ (mức chênh vừa);
  - **không** làm thay đổi các khả năng nhận thức cơ bản;
  - lợi ích tập trung ở trẻ có **trí nhớ làm việc không gian tốt** từ đầu;
  - tác giả nói việc chia nhóm "không may" có khác biệt ban đầu, kết quả **cần được lặp lại**, và phương pháp **có thể không hợp mọi lớp học**.
- **Không có bằng chứng** bàn tính tăng trí thông minh, trí nhớ hay "phát triển toàn não".

## KT-30803 — Toán Singapore, "toán tư duy", dạy toán theo hướng thành thạo
- **Cách dạy cụ thể → hình ảnh → ký hiệu (CPA):** học khái niệm bằng đồ vật (ví dụ khối ghép), rồi bằng hình (ví dụ sơ đồ thanh), cuối cùng bằng ký hiệu và chữ số [NG-179].
- **Bằng chứng:**
  - Thử nghiệm của Quỹ EEF (Anh, 83 trường, 4.176 học sinh lớp 1, 1 năm): chương trình Mathematics Mastery tiến bộ thêm khoảng **2 tháng**; chưa đạt mức ý nghĩa thống kê thông thường [NG-178].
  - Thử nghiệm nhỏ (12 trường, 576 học sinh lớp 1, Anh): hiệu quả **nhỏ nhưng có ý nghĩa** sau 3 học kỳ, với **cả gói** tài liệu Inspire Maths [NG-179]. CPA chưa được thử riêng.
- **"Toán tư duy" ở Việt Nam:** bài riêng `content-14-toan-tu-duy.md`.

## KT-30804 — Phonics (học đọc theo âm)
- **Ủy ban Đọc Quốc gia Mỹ (NRP, 2000)** [NG-180]:
  - dạy phonics có hệ thống ở **mẫu giáo lớn và lớp 1** "rất có lợi";
  - hiệu quả rõ với trẻ có nguy cơ ở 5–7 tuổi và trẻ rối loạn đọc; **không có ý nghĩa** với trẻ đọc kém ở lớp 2–6;
  - phonics **không bao giờ là cả chương trình đọc**, phải kết hợp với các phần dạy đọc khác.
- **Quỹ EEF (2025):** phonics giúp tiến bộ khoảng **5 tháng**, chi phí rất thấp, bằng chứng rộng; chỉ là **một phần** của chiến lược đọc viết [NG-181].
- **Với trẻ Việt Nam:** bằng chứng chủ yếu cho tiếng Anh. Áp cho việc học tiếng Anh của trẻ Việt: `áp tuổi liền kề` (áp từ bối cảnh khác). Áp cho học đọc tiếng Việt: **chưa có nguồn**, chỉ là suy luận.

## KT-30805 — Học trước chương trình (nhãn `thủ_tục` một phần)
- **Chỉ thị 2325/CT-BGDĐT** (28/6/2013) về chấn chỉnh dạy học trước chương trình lớp 1 ○ [NG-182]:
  - **"nghiêm cấm giáo viên tổ chức hoặc tham gia dạy học trước chương trình lớp 1"**;
  - cơ sở mầm non **"tuyệt đối không tổ chức dạy trước chương trình lớp 1 cho trẻ; không yêu cầu trẻ tập tô, tập viết chữ"**.
  - Chỉ thị ràng buộc **ngành giáo dục** (sở, phòng, trường, giáo viên), **không ràng buộc phụ huynh** hay trung tâm tư. Mới đọc bản sao, chưa thấy văn bản bãi bỏ.
- **Chương trình giáo dục mầm non** có nội dung **"tập cầm bút tô, vẽ"** (vận động tinh), và cho phép trường **lựa chọn, bổ sung** như làm quen ngoại ngữ, tiếp cận công nghệ số [NG-183]. Cầm bút tô, vẽ khác với tập viết chữ.
- **Điều lệ trường mầm non** (bản hợp nhất 7/2026, gồm Thông tư 51/2026) không có điều cấm dạy trước, nhưng cấm nhân viên **tùy tiện cắt xén chương trình** nuôi dưỡng, chăm sóc, giáo dục trẻ [NG-184].
- **Dạy thêm** (Thông tư 29/2024, bản hợp nhất 4/2026) [NG-185]:
  - **không dạy thêm cho học sinh tiểu học**, trừ nghệ thuật, thể dục thể thao, rèn kỹ năng sống (Điều 4 khoản 1);
  - dạy thêm **trong nhà trường** không được dạy trước nội dung so với phân phối chương trình (Điều 5 khoản 4 điểm b);
  - Thông tư 19/2026 (hiệu lực 15/5/2026) sửa định nghĩa dạy thêm và một số điều, **không sửa** hai điểm trên;
  - dạy thêm ngoài nhà trường không có điều cấm dạy trước, nhưng phải đăng ký, công khai.
  - Một trung tâm cụ thể có thuộc "dạy thêm" không tùy định nghĩa mới; Pal không nói "mọi trung tâm đều bị cấm".
- **Bằng chứng về kết quả:** kho **chưa có** nghiên cứu cho thấy học trước chương trình lớp 1 giúp hay hại về sau. Lệnh cấm là chính sách, không phải kết quả nghiên cứu. Về lợi thế học chữ sớm thường mất dần: `content-02-mam-non-reggio-waldorf-highscope.md`, KT-30204.
- Thủ tục tiểu học: `app-design-document/Database-design-document/knowledge/procedures/procedure-quy-dinh-hoc-tap-tieu-hoc.md` (KT-0917).

## Có thể hợp, có thể khó; học thử
**Trước khi đề xuất học thử, Pal nói rõ** (bản đồ §1.3 mục 6):

| Nghiên cứu nói gì | Giúp được gì, không giúp được gì | Mức chắc chắn |
|---|---|---|
| Kumon: 1 thử nghiệm ở Bangladesh, 1 nghiên cứu quan sát ở Anh [NG-174] [NG-176]. Bàn tính: 1 thử nghiệm, 1 trường ở Ấn Độ [NG-177]. Toán Singapore: 2 thử nghiệm ở Anh [NG-178] [NG-179]. Phonics: tổng quan lớn [NG-180] [NG-181] | Kumon: tính đúng, nhanh hơn. Bàn tính: tính toán tốt hơn, **không** tăng nhận thức chung. Toán Singapore: tiến bộ thêm khoảng 2 tháng. Phonics: đọc tiếng Anh tốt hơn ở 5–7 tuổi | Kumon, bàn tính: thấp đến vừa, chưa lặp lại. Toán Singapore: hiệu quả nhỏ. Phonics: mạnh |

> `đề xuất nội bộ`, chờ chuyên gia giáo dục duyệt.
- **Hỏi trước khi cho học:** con học để làm gì (tính nhanh, hiểu bài, theo kịp lớp)? Chương trình dạy cụ thể gì, mỗi buổi bao lâu, bài về nhà bao nhiêu?
- **Có thể hợp:** con thích luyện tập, thích thử thách tốc độ (Kumon, bàn tính); con cần hiểu bằng đồ vật, hình ảnh (CPA).
- **Có thể khó:** con dễ căng thẳng khi làm bài lặp lại; lịch đã kín (ngủ, vận động, chơi: xem nội dung 6–11 tuổi).
- **Học thử:** 2–4 tuần; xem con có vui khi đi học không, có hiểu vì sao làm như vậy không (không chỉ làm nhanh), có mất giờ ngủ, giờ chơi không.

## Điều Pal không nên nói
- "Bàn tính giúp phát triển toàn não, tăng IQ."
- "Kumon đã được chứng minh giúp con giỏi toán."
- "Phải cho con học trước lớp 1 kẻo không theo kịp."
- "Mọi lớp học thêm cho học sinh tiểu học đều bị cấm."
