# Montessori

- **Nhãn:** `phương_pháp` · **Nhóm chính:** 8 Môi trường giáo dục · **Nhóm phụ:** 6 (bản đồ §9.2)
- **Tuổi áp dụng:** chủ yếu mầm non (khoảng 3–6 tuổi); có cả lớp nhà trẻ và tiểu học
- **Người soạn:** AI (Claude) · **Trạng thái:** nháp · **Ngày tra cứu:** 28/10/2026 · **Hạn rà soát:** 10/2027
- **Quy trình:** 3 agent tìm nguồn, 1 agent khác mở lại và chấm từng nhận định (bản đồ §8). Chỉ dùng nhận định "khớp", hoặc "khớp một phần" đã sửa theo ghi chú.
- Mẫu bài: bản đồ §7.9. Cách Pal dùng bài này: bản đồ §1.3, `app-design-document/product-design-document/Phase 05 - Development/16 AI Agent and Integrations/guide-cach-pal-tra-loi.md` mục 7.

## Tóm tắt cho Pal

| Phụ huynh hỏi | Trả lời ngắn | Mã |
|---|---|---|
| Montessori có tốt không? | Có bằng chứng con học Montessori làm tốt hơn một chút về học tập và kỹ năng điều hành so với trường thường. Mức chênh nhỏ, phụ thuộc trường làm đúng hay không, và gần như mọi nghiên cứu ở Mỹ | KT-30102 |
| Montessori có giúp con bớt nhút nhát không? | **Chưa có nghiên cứu nào đo việc này.** Không có bằng chứng là giúp, cũng không có bằng chứng là hại | KT-30105 |
| Trường ghi "Montessori" có phải dạy Montessori không? | Chưa chắc. Ở Mỹ, tên này không được bảo hộ, trường nào cũng ghi được. Phải xem 5 thành phần cốt lõi | KT-30101, KT-30105 |
| Học Montessori thì con giỏi hơn lâu dài? | Chưa có bằng chứng. Nghiên cứu theo dõi đến 12 tuổi không thấy khác biệt về đọc, toán | KT-30104 |
| Chọn thế nào? | Xem 5 thành phần cốt lõi, hỏi về đào tạo giáo viên, **cho con học thử** | KT-30107 |

## KT-30101 — Phương pháp là gì
- Hiệp hội Montessori Mỹ (AMS) xác nhận một trường là trường Montessori khi có **đủ 5 thành phần cốt lõi** [NG-126]:
  1. **giáo viên được đào tạo** về Montessori;
  2. **lớp ghép nhiều độ tuổi**;
  3. **giáo cụ Montessori**;
  4. **trẻ tự chọn việc** để làm;
  5. **thời gian làm việc dài, không bị ngắt quãng**.
- AMS và Hội Montessori Quốc tế (AMI) là tổ chức của chính phương pháp, nên có lợi ích khi đặt chuẩn. Dùng danh sách này để **nhận ra** trường làm đúng, không phải để chứng minh hiệu quả.

## KT-30102 — Bằng chứng

| Nghiên cứu | Thiết kế, ở đâu | Kết quả chính | Giới hạn | Nguồn |
|---|---|---|---|---|
| Lillard và Else-Quest, 2006 | Xổ số chọn vào 1 trường công ở Milwaukee (Mỹ); 112 trẻ | **5 tuổi:** đọc và toán cao hơn; 80% trẻ Montessori hiểu được người khác có thể nghĩ khác mình (bài kiểm tra "niềm tin sai"), trẻ nhóm đối chứng ở mức may rủi. **12 tuổi:** **không khác** về đọc, toán | 1 trường, mẫu nhỏ | NG-119 |
| Lillard, 2012 | Không ngẫu nhiên; 172 trẻ ở trường tư, hơn 90% trẻ da trắng, gia đình thu nhập khá | Lớp Montessori **"cổ điển"** tiến bộ hơn ở **một số** mặt (kỹ năng điều hành, đọc…). Lớp **"Montessori pha trộn"** (thêm hoạt động ngoài phương pháp) **không khác** lớp thường | Không ngẫu nhiên; lớp cổ điển chỉ có 3 lớp. Tác giả nói cần nghiên cứu ngẫu nhiên để kết luận nhân quả | NG-120 |
| Lillard và cộng sự, 2017 | Xổ số vào 2 trường công ở Hartford (Mỹ), vùng nhiều hộ nghèo; 141 trẻ, theo dõi 3 năm | Học tập cao hơn mà **không đánh đổi kỹ năng xã hội hay việc thích đi học**. Hiểu suy nghĩ người khác cao hơn ở lần đo cuối. Kỹ năng điều hành cao hơn lúc 4 tuổi, nhưng nhìn chung không tăng nhanh hơn. Giải quyết tình huống xã hội: **không khác** | 2 trường; có trẻ rời khỏi nghiên cứu | NG-121 |
| Lillard và cộng sự, 2025 (PNAS) | Xổ số vào 24 trường công trên khắp nước Mỹ; 588 trẻ, từ 3 tuổi đến hết lớp mẫu giáo lớn (kindergarten) | **3–4 tuổi: không khác.** Hết lớp mẫu giáo lớn: đọc sớm, trí nhớ ngắn hạn, hiểu suy nghĩ người khác tốt hơn. Cơ quan đánh giá độc lập của Bộ Giáo dục Mỹ (WWC) phân tích lại: **toán, từ vựng, kỹ năng điều hành, giải quyết tình huống xã hội không khác có ý nghĩa** | Chỉ khoảng 21% gia đình được mời đồng ý tham gia; nhiều trẻ rời nghiên cứu; tuyển trong thời gian COVID; chưa biết kết quả sau mẫu giáo. Mới đọc bản tin và bản phân tích của WWC, chưa mở toàn văn | NG-122, NG-123 |
| Randolph và cộng sự, 2023 (tổng quan Campbell) | Gộp 32 nghiên cứu ở 8 nước (18 ở Mỹ), đến 2/2020 | So với trường thường: học tập cao hơn ở mức **nhỏ**; kỹ năng điều hành cao hơn (bằng chứng chất lượng vừa); kỹ năng xã hội cao hơn nhưng **bằng chứng chất lượng thấp**. Hiệu quả lớn hơn ở nghiên cứu ngẫu nhiên, ở trường tư, ở mầm non và tiểu học | Có dấu hiệu thiên lệch công bố; chỉ 10 trên 32 nghiên cứu áp dụng đầy đủ phương pháp; chỉ nghiên cứu tiếng Anh | NG-124 |
| Tiryaki và cộng sự, 2021 | Thổ Nhĩ Kỳ; 115 trẻ 3–5 tuổi; không ngẫu nhiên | Nhóm học theo chương trình Montessori có khả năng tự điều chỉnh, chú ý và kiềm chế cao hơn sau can thiệp | Mẫu nhỏ; mới đọc tóm tắt | NG-137 |

**Lưu ý khi dùng bằng chứng (bắt buộc nói khi trích):**
- Gần như mọi nghiên cứu chặt chẽ đều ở **Mỹ**, ở **trường công có giáo viên được AMI hoặc AMS đào tạo** [NG-122] [NG-124].
- Tác giả chính, Angeline Lillard, là nhà nghiên cứu hàng đầu và ủng hộ Montessori. Bà cũng là đồng tác giả bản tổng quan, và viết 3 trong các nghiên cứu được gộp [NG-124].
- "Mức nhỏ", "mức vừa" là cách Parent-Pal diễn giải các chỉ số hiệu quả trong tổng quan (chỉ số học tập 0,24; kỹ năng điều hành 0,36; xã hội 0,23). `đề xuất nội bộ`, cần chuyên gia duyệt cách diễn giải.

## KT-30103 — Lợi (có bằng chứng)
- Học tập và kỹ năng điều hành cao hơn trường thường ở mức nhỏ, theo tổng quan 32 nghiên cứu [NG-124].
- Trong nghiên cứu xổ số năm 2017, thành tích cao hơn **không phải đánh đổi** bằng kỹ năng xã hội hay việc thích đi học [NG-121].
- Một số nghiên cứu thấy trẻ hiểu suy nghĩ người khác tốt hơn [NG-119] [NG-121] [NG-122].
- Lúc 5 tuổi, trẻ Montessori chơi chung tích cực hơn ở sân chơi và lý luận về công bằng nhiều hơn [NG-119]. Đây là kết quả ở mức nhóm, trong 1 trường.

## KT-30104 — Hạn chế, rủi ro
- **Lợi thế có thể không kéo dài:** lúc 12 tuổi, đọc và toán không khác [NG-119]; nghiên cứu năm 2025 mới theo dõi đến hết mẫu giáo [NG-122].
- **Hiệu quả phụ thuộc trường làm đúng:** lớp Montessori pha trộn không khác lớp thường [NG-120]; hiệu quả lớn hơn khi áp dụng đầy đủ [NG-124].
- **Kết quả không đều:** cùng một nghiên cứu năm 2025, phân tích của tác giả và của cơ quan độc lập cho kết luận khác nhau về kỹ năng điều hành [NG-122] [NG-123].
- **Chi phí:** ở Việt Nam chủ yếu là trường tư. Học phí tra trên mạng: xem KT-30108, **chưa kiểm chứng**.

## KT-30105 — Hiểu lầm thường gặp (nhãn `hiểu_lầm`)
1. **"Cho con học Montessori để con bớt nhút nhát."**
   - Cả agent tìm nguồn và agent kiểm chứng đều **không tìm thấy nghiên cứu nào đo tính nhút nhát, sự thu mình hay lo âu xã hội** ở trẻ học Montessori, hay phân tích riêng nhóm trẻ nhút nhát.
   - Vậy bằng chứng **không cho thấy Montessori giúp** trẻ nhút nhát, **cũng không cho thấy làm trẻ thu mình hơn**. Nói "Montessori không ảnh hưởng gì đến nhút nhát" cũng là nói quá: đúng ra là **chưa được nghiên cứu**.
   - Bằng chứng về mặt xã hội chỉ ở mức nhóm: không thấy hại kỹ năng xã hội; có bằng chứng vừa phải, chưa thống nhất về hiểu suy nghĩ người khác [NG-121] [NG-124].
   - Điều có nguồn cho trẻ cần thời gian làm quen: giữ nếp sinh hoạt đều đặn, dễ đoán [NG-016]. Việc này cha mẹ làm được ở bất kỳ trường nào.
2. **"Trường có chữ Montessori là dạy Montessori."**
   - Hội Montessori Quốc tế tại Mỹ (AMI/USA): ở Mỹ, **tên Montessori không được bảo hộ**, trường nào cũng có thể gọi mình là trường Montessori [NG-125].
   - Năm 2018, Mỹ có hơn 4.000 trường gọi là Montessori; khoảng 1.250 trường là thành viên AMS và 204 trường được AMS kiểm định ○ [NG-127].
   - Ở Việt Nam: chưa tìm thấy quy định riêng về việc dùng tên Montessori. Báo chí đã đưa tin về cơ sở quảng cáo phương pháp nước ngoài mà không kiểm chứng được ○ [NG-135] [NG-136].
3. **"Học Montessori thì con sẽ giỏi hơn về lâu dài."** Chưa có bằng chứng: KT-30104.
4. **"Montessori hợp (hoặc không hợp) với trẻ tăng động giảm chú ý (ADHD)."** Chưa có nghiên cứu về kết quả học Montessori của trẻ ADHD. Bằng chứng không nói tốt, cũng không nói xấu.
5. **"Trẻ cần khuôn khổ thì không hợp Montessori."** Chưa có nghiên cứu nào kiểm tra điều này. Không nói với phụ huynh rằng Montessori "quá tự do" hay "lý tưởng" cho những trẻ này; khuyên quan sát lớp và cho học thử.

## KT-30106 — Có thể hợp, có thể khó với con thế nào
> **Toàn bộ bảng này là `đề xuất nội bộ`**: suy từ đặc điểm của môi trường học (KT-30101), **không có nghiên cứu** kiểm chứng cho từng nhóm trẻ. Chờ chuyên gia giáo dục mầm non duyệt. Pal dùng bảng để **gợi ý điều cần quan sát**, không để kết luận.

| Đặc điểm môi trường | Có thể thuận lợi khi con… | Có thể khó khi con… | Quan sát khi học thử |
|---|---|---|---|
| Trẻ tự chọn việc | thích tự khám phá, có hứng thú riêng | chưa quen tự bắt đầu, hay chờ người lớn bảo | Con có tự chọn được việc không, hay đứng nhìn lâu? Cô có giúp con bắt đầu không? |
| Thời gian làm việc dài, không bị ngắt | tập trung được lâu với việc mình thích | hiếu động, cần đổi hoạt động thường xuyên | Con ở lại với một việc bao lâu? Khi con chán, cô xử lý thế nào? |
| Lớp ghép nhiều độ tuổi | học được từ anh chị, thích giúp em nhỏ | ngại khi có nhiều bạn lớn hơn | Con chơi với ai? Có bạn lớn nào hướng dẫn con không? |
| Ít giờ học cả lớp theo cô | không thích ngồi nghe lâu | cần cô hướng dẫn trực tiếp nhiều | Cô có quan sát và đến gần con không? |

- **Trẻ "nghịch" và "nhút nhát" cùng lúc:** Pal hỏi lại hai điều này trông ra sao trong đời thường (bản đồ §1.3), không tự gán kiểu khí chất.
- Bất kể trường nào, với trẻ cần thời gian làm quen: nếp sinh hoạt đều đặn, dễ đoán [NG-016].

## KT-30107 — Học thử: điều cần xem và cần hỏi
**Trước khi đề xuất học thử, Pal nói rõ** (bản đồ §1.3 mục 6):

| Nghiên cứu nói gì | Giúp được gì, không giúp được gì | Mức chắc chắn |
|---|---|---|
| Nhiều nghiên cứu, gồm 3 nghiên cứu xổ số và 1 tổng quan 32 nghiên cứu, chủ yếu ở trường công Mỹ [NG-119]–[NG-124] | Học tập, kỹ năng điều hành tốt hơn trường thường ở **mức nhỏ**; không hại kỹ năng xã hội; **chưa có nghiên cứu** về trẻ nhút nhát; lợi thế có thể không kéo dài | Vừa: kết quả không đều giữa các phân tích; tác giả chính ủng hộ phương pháp; phụ thuộc trường làm đúng |

- **Đối chiếu 5 thành phần cốt lõi** (KT-30101) [NG-126]: có lớp ghép tuổi không; có giáo cụ Montessori không; trẻ có tự chọn việc không; có khoảng làm việc dài không bị ngắt không; giáo viên được đào tạo ở đâu.
- **Hỏi trường** (`đề xuất nội bộ`):
  - Giáo viên chủ nhiệm có chứng chỉ Montessori của tổ chức nào, khóa bao lâu?
  - Một ngày của lớp diễn ra thế nào? Khoảng làm việc tự chọn dài bao lâu?
  - Lớp có bao nhiêu trẻ, mấy cô, trẻ từ mấy tuổi đến mấy tuổi?
  - Học phí gồm những gì; các khoản thu thêm (ăn, xe, nhập học, học liệu)?
  - Cho học thử mấy buổi; phụ huynh có được quan sát lớp không?
- **Quan sát con** (`đề xuất nội bộ`): con có chịu vào lớp sau vài buổi không; về nhà con kể gì; con có ăn, ngủ như bình thường không. Học thử **vài buổi** thay vì một buổi, vì trẻ cần thời gian làm quen cần nhiều buổi hơn mới đánh giá được.

## KT-30108 — Ở Việt Nam
- **Chương trình tích hợp** với chương trình nước ngoài ở cơ sở giáo dục mầm non và phổ thông (Thông tư 04/2020/TT-BGDĐT):
  - phải có định hướng về phương pháp giáo dục và cách đánh giá kết quả (Điều 2);
  - được hội đồng thẩm định và **Bộ trưởng phê duyệt** (Điều 5);
  - cơ sở có vốn đầu tư nước ngoài báo cáo Sở GD&ĐT tài liệu dạy các nội dung bắt buộc trước khi thực hiện (Điều 7) [NG-133].
  - **Cần kiểm:** mới đọc bản dịch tiếng Anh không chính thức; chưa rõ một trường "theo phương pháp Montessori" có thuộc diện "chương trình tích hợp" không. Pal không dùng ý này để đánh giá một trường cụ thể. Hàng đợi CK-003.
- **Không dạy trước chương trình lớp 1 ở mầm non:** Phòng Giáo dục mầm non, Sở GD&ĐT TP.HCM đã yêu cầu tại một cuộc họp (8/2025) ○ [NG-134]. Văn bản cấp quốc gia: Chỉ thị 2325/CT-BGDĐT (2013) ○ [NG-182], ràng buộc ngành giáo dục, không ràng buộc phụ huynh (`content-08-kumon-ban-tinh-toan-tu-duy-phonics.md`, KT-30805).
- **Nghiên cứu ở Việt Nam:** có một bài về áp dụng nguyên tắc Montessori ở một số trường mầm non Việt Nam (Tạp chí Khoa học ĐHSP Hà Nội, 2020), **chưa đọc toàn văn**. Hàng đợi kiểm chứng: CK-004.
- **Học phí, danh sách trường:** chưa có trong kho. Pal tra mạng, gắn nhãn **chưa kiểm chứng** (bản đồ §1.1). Lần tra ngày 28/10/2026 cho Hà Nội: hàng đợi kiểm chứng CK-001, CK-002.

## Điều Pal không nên nói
- "Montessori sẽ giúp con hết nhút nhát" hoặc "Montessori không ảnh hưởng gì đến nhút nhát".
- "Montessori tốt nhất", "con học Montessori sẽ giỏi hơn".
- "Trường X dạy Montessori chuẩn", khi chưa kiểm chứng.
- Đánh giá xấu một trường cụ thể bằng tin báo chí.
- Dùng chi phí của trường công ở Mỹ để nói về học phí ở Việt Nam.
