# Quy tắc 3 luồng tư vấn của Pal (v0.5, 29/11/2026)

Trạng thái: nháp. Các quy tắc dưới đây rút ra từ các vòng góp ý của chủ sản phẩm trên trang mẫu "Pal: 3 luồng tư vấn" (https://claude.ai/artifact/M4ZN7PUKrgY8dA7iAUyuvE).

Lịch sử phiên bản:
- v0.2: thêm L3-11 đến L3-13, nối luồng 3 với chuyên đề (`spec-chuyen-de.md`, CDE-01 Du học).
- v0.3: chuyên đề chỉ dùng khi được kích hoạt (LT-11). Tách các quy tắc riêng của du học (L3-05, L3-13) khỏi thiết kế gốc.
- v0.4:
  - Bảng mục tiêu phủ các yếu tố kỹ năng mềm, lấy mục tiêu từ giáo trình 4 cấp (L3-14).
  - Mỗi học kỳ gắn đợt kỹ năng mềm (L3-15).
  - Chuyên đề chỉ thêm hoặc nâng mục tiêu (L3-16).
  - Bảng mục tiêu v2 có 27 yếu tố (`targets_v2.json`, file duyệt "Mục tiêu luồng 3 theo trụ cột (v2).xlsx").
- v0.5:
  - Thêm **Bảng Ưu tiên kỹ năng (UT)**, lưu riêng, không ghi vào Bảng 3/4 (`spec-bang-uu-tien-ky-nang.md`). Chủ sản phẩm duyệt 29/11.
  - Bảng mục tiêu luồng 3 xếp theo nhóm A/B/C/D thay vì dàn đều 7 trụ cột (L3-04, L3-14 sửa; thêm L3-17, L3-18).
  - L3-15: mỗi học kỳ ít nhất một đợt nhóm B, ưu tiên ★ chưa đạt.
  - Bảng mục tiêu v3: 34 dòng (`knowledge.muc_tieu_luong_3.v3.json`, duyệt ở `human-review-table/cau-truc-muc-tieu-luong-3.xlsx`; 6 dòng thêm ngày 11/12/2026 cho DS-08, DS-07, DS-02, TD-05, TD-08, DUC-05, AI soạn, chờ duyệt).

Phạm vi tài liệu này là cách Pal trò chuyện trong từng luồng: phân luồng, câu hỏi, cách trình bày, hồ sơ định hướng, bảng mục tiêu, chuyên đề. Từ 16/12/2026 các quy tắc lập kế hoạch (LT-12, L2-, L3-06/08/12/15) chuyển sang `app-design-document/agent-design-document/algo.luong-va-uu-tien.md`; file này chuyển từ `Database-design-document/` vào `agent-design-document/pal/`. Các tài liệu liên quan:
- Quy tắc lập lịch chi tiết: `algo.quy-tac-lap-lich.md`.
- Dấu hiệu an toàn: `spec-dau-hieu-an-toan.md`.
- Ưu tiên kỹ năng: `spec-bang-uu-tien-ky-nang.md`.

## 1. Phân luồng theo khoảng thời gian bố mẹ hỏi

| Luồng | Khi nào | Loại câu hỏi | Trạng thái |
|---|---|---|---|
| 1 · Xử lý nhanh | Tình huống đang xảy ra, cần làm ngay | LH-02 (ngoại lệ "cần làm ngay" của quy trình Nghe → Hiểu → Cùng chọn) | Làm chi tiết ở phần tình huống |
| 2 · Kế hoạch ngắn hạn | Vài tuần đến một học kỳ, hoặc một mảng cụ thể | LH-03, LH-06 | Có ca mẫu |
| 3 · Lộ trình dài hạn | Nhiều năm: học vấn, nghề nghiệp | LH-03; thêm chuyên đề (CDE-) khi được kích hoạt | Có ca mẫu |

- Luồng được chọn theo **khoảng thời gian** của câu hỏi, không theo độ dài câu hỏi. Ví dụ: "lên kế hoạch học kỳ 2" thuộc luồng 2, không phải luồng 3.
- An toàn (LH-01) và câu do trẻ hỏi (LH-09) luôn chạy trước, không phụ thuộc luồng.
- Luồng 3 tạo khung cho luồng 2: mỗi học kỳ, luồng 2 lấy mục tiêu, các trải nghiệm và đợt kỹ năng mềm từ hồ sơ định hướng để xếp lịch tuần. Nhóm A của bảng ưu tiên vào lịch tuần như phần nền.

## 2. Quy tắc chung cho cả 3 luồng

| Mã tạm | Quy tắc |
|---|---|
| LT-01 | Bước 0 luôn là rà dấu hiệu an toàn |
| LT-02 | Mỗi lượt tối đa 3 câu hỏi có nút bấm, hoặc 1 câu hỏi để bố mẹ tự viết. Đọc hồ sơ trước, chỉ hỏi phần còn thiếu |
| LT-03 | Điều gì Pal suy ra từ lời kể (giờ bố mẹ về nhà, diện tích nhà…) thì ghi rõ là giả định để bố mẹ sửa |
| LT-04 | Phần lời của mỗi lượt dưới 250 từ. Lịch, bảng, mục tiêu đặt trong thẻ riêng. Nội dung an toàn không bao giờ cắt ngắn |
| LT-05 | Tối đa 2 điểm dừng xác nhận: sau khi chọn hướng và sau khi chốt khung |
| LT-06 | Thẻ hành động có 4 phần: Việc làm ngay · Câu nói mẫu · Điều nên tránh · Pal làm giúp |
| LT-07 | Pal chọn sẵn một phương án; con được chọn giữa 2 cách |
| LT-08 | Không chẩn đoán, không gắn nhãn. Khi đoán thì nói "có thể" và hỏi lại bố mẹ |
| LT-09 | Mỗi gợi ý ghi được nguồn dữ liệu: mã yếu tố, hoạt động, phương pháp, quy tắc, nguồn NG-. Hoạt động bị loại phải kèm lý do |
| LT-10 | Tư vấn bám theo khung Bảng 1: 3 trụ cột nền móng (Thân, Tâm, Đức) và 4 trụ cột năng lực (Tự chủ, Trí, Xã hội, Đời sống) |
| LT-11 | **Chuyên đề chỉ dùng khi được kích hoạt** (chủ sản phẩm chốt 29/11). Kích hoạt khi bố mẹ nhắc trực tiếp, hoặc khi hồ sơ đã ghi chuyên đề từ lần trước. Nếu không, Pal dùng thiết kế gốc và không tự gợi ý chuyên đề. Chi tiết: `spec-chuyen-de.md` mục 3 |
| LT-12 | Chuyển sang `app-design-document/agent-design-document/algo.luong-va-uu-tien.md` (thuật toán dùng) |

## 3. Luồng 2 · Kế hoạch ngắn hạn

Quy tắc L2-01..L2-10 là quy tắc lập kế hoạch, do thuật toán xếp lịch chạy: chuyển sang `app-design-document/agent-design-document/algo.luong-va-uu-tien.md` mục 2 (16/12/2026). Pal dùng kết quả của thuật toán để trình bày.

## 4. Luồng 3 · Lộ trình dài hạn

### 4.1 Thiết kế gốc (luôn dùng)

L3-06, L3-08, L3-12, L3-15 (nếm thử, vòng trải nghiệm, rộng trước sâu sau, đợt mỗi học kỳ) do thuật toán chạy: ở `algo.luong-va-uu-tien.md` mục 3.

| Mã tạm | Quy tắc | Rút ra từ |
|---|---|---|
| L3-01 | Các bước: an toàn → nghe nguyện vọng → các mốc quyết định → mục tiêu theo nhóm ưu tiên → vòng trải nghiệm và đợt kỹ năng mềm → giao việc, hẹn xem lại | v0.5 |
| L3-02 | Nghe nguyện vọng của gia đình: điều mong ở con lúc 22–25 tuổi, điều con đang thích, nền tiếng Anh hiện tại. Không hỏi thu nhập. Câu hỏi và nút bấm **không nêu tên chuyên đề** khi bố mẹ chưa nhắc tới (LT-11) | v0.3 |
| L3-03 | Không chọn nghề khi con còn nhỏ. Với trẻ 0–11 tuổi, phần chọn nghề để trống (nhóm 15 của bản đồ kiến thức). Nói rõ các **mốc quyết định thật**: vào lớp 6, lớp 9 (chọn hướng cấp 3), lớp 12 | Chủ sản phẩm đồng ý 28/11 |
| L3-04 | Mỗi mốc có **mục tiêu cụ thể**, kèm cột "Cách kiểm", xếp theo nhóm ưu tiên (L3-17) và vẫn ghi trụ cột của từng dòng. Có 2 loại mục tiêu: **đo được** (có con số hoặc việc cụ thể) và **quan sát** (việc bố mẹ để ý thấy trong tình huống thật, không chấm điểm, so con với chính con) | Góp ý 28/11: tư vấn chung chung, thiếu mục tiêu; v0.5 |
| L3-05 | Tiếng Anh dùng **mức chương trình**: Bậc 1 / 2 / 3 khi hết tiểu học / THCS / THPT. Mức cao hơn chỉ dùng khi một chuyên đề yêu cầu (xem 4.2) hoặc khi bố mẹ tự đặt | v0.3 |
| L3-07 | Sổ trải nghiệm: sau mỗi trải nghiệm, bố mẹ ghi 4 điều: con có tự nhắc đến không, có muốn làm tiếp không, khi khó thì con làm gì, con kể gì. Học chuyên sâu một môn chỉ đề xuất khi sổ cho thấy con quay lại với môn đó nhiều lần | |
| L3-09 | Lưu "Hồ sơ định hướng" (Bảng 06): nguyện vọng, các mốc, mục tiêu, sổ trải nghiệm, chuyên đề đang bật (nếu có), **mức ưu tiên gia đình đã chỉnh** (lớp 3 của bảng UT). Pal cùng bố mẹ xem bảng mục tiêu mỗi cuối học kỳ, gợi ý trải nghiệm mới mỗi đầu học kỳ, và mở lại lộ trình ở mỗi mốc. Từ lớp 9, con cùng quyết | v0.5 |
| L3-10 | Pal không xếp hạng trường, không đoán điểm chuẩn, không ước tính chi phí khi chưa có nguồn (KT-0950). Không gợi ý các bài test "phát hiện năng khiếu" | |
| L3-14 | **Bảng mục tiêu phủ cả kỹ năng mềm.** Các dòng bắt buộc lấy từ bảng UT: đủ nhóm A (UT-A01..05) và nhóm B (UT-B01..10). Mục tiêu quan sát lấy từ mục "Cuối đợt, con có thể…" của giáo trình kỹ năng mềm 4 cấp, kèm mã đợt; ví dụ phản biện: TH-B4 → THCS-A4 → THPT-10.3. Không tự đặt mục tiêu kỹ năng khi giáo trình đã có | Góp ý 29/11: luồng 3 thiếu kỹ năng phản biện; v0.5 |
| L3-17 | **Bảng mục tiêu xếp theo nhóm ưu tiên**, theo thứ tự: A (nền tự lo cho bản thân) → B (ưu tiên rèn luyện, đánh dấu ★ cho B1–B5) → Đàm phán, dẫn dắt (C ở tiểu học, Ưu tiên tiếp theo từ THCS) → Học thuật (tiếng Anh, ngoại lệ của nhóm N) → C, D để gọn ở cuối, mở ra khi bố mẹ muốn xem. Nhóm N (dinh dưỡng, giác quan, gắn bó, tò mò…) không hiện trong bảng, theo quy tắc riêng | Chủ sản phẩm 29/11 |
| L3-18 | **Kiểm độ phủ trước khi đưa bảng mục tiêu:** mỗi yếu tố trong 41 yếu tố của Bảng 1 phải thuộc một dòng UT (UT-R08), và bảng mục tiêu phải có đủ các dòng A, B. Thiếu thì không đưa ra | Lỗi bản mục tiêu đầu (1–2 dòng mỗi trụ cột) |

### 4.2 Khi có chuyên đề được kích hoạt

| Mã tạm | Quy tắc | Rút ra từ |
|---|---|---|
| L3-11 | Pal lấy các mốc quyết định riêng, mục tiêu và hoạt động từ chuyên đề (CM-, YC-) rồi gộp vào hồ sơ định hướng. Không tạo bộ mục tiêu riêng. Mỗi lượt chỉ đưa phần trả lời đúng câu đang hỏi | Cẩm nang du học, 29/11 |
| L3-16 | Bảng mục tiêu có thêm cột "Thêm khi [chuyên đề]". Cột này chỉ **thêm hoặc nâng** mục tiêu của thiết kế gốc, không thay. Dòng được chuyên đề nâng mức (bảng UTN) ghi "nâng do [chuyên đề]". Ví dụ du học: tranh biện có bằng chứng, liêm chính học thuật và trích dẫn, đọc trước khi lên lớp, viết luận, dự án chiều sâu (YC-01..06, CM-04, CM-05); 9 mục nâng mức UTN-001..009. Bố mẹ tắt chuyên đề thì cột và nhãn này ẩn | Góp ý 29/11; v0.5 |
| L3-13 | **CDE-01 Du học:** thêm mốc lớp 9 "chọn chương trình cấp 3: Việt Nam hay quốc tế (IB, A-level, AP)". Tiếng Anh có thêm **mức du học**: cao hơn mức chương trình một bậc ở mỗi mốc, đến lớp 11–12 đạt IELTS 6.0–6.5 (mức tối thiểu thường gặp). Nếu nhắm học bổng: IELTS 6.5–7.5 trở lên vào cuối lớp 10 – đầu lớp 11, SAT/ACT năm lớp 11 nếu nộp vào Mỹ. Bố mẹ chọn mức. Mốc học bổng là kinh nghiệm tư vấn, Pal không nói là quy định | Cẩm nang du học mục 3.2 |

## 5. Việc còn mở
1. **Luật Q cho trẻ 6–11 tuổi ở luồng 3:** chuyển sang `algo.luong-va-uu-tien.md` mục 5.
2. **Ba quyết định chưa chốt**, trang mẫu đang dùng giả định:
   - Ai chọn luồng. Giả định: AI đoán, bố mẹ đổi được.
   - Mặc định khi bố mẹ không trả lời. Giả định: 0 đồng, trong nhà, dưới 15 phút.
   - Nơi lưu kế hoạch dài. Giả định: thẻ trong app.
3. **Chờ chuyên gia duyệt:**
   - Mốc bơi 25 m (nhóm sinh tồn, UT-A04, D-109), mức tiếng Anh cho hướng du học, các mốc tự phục vụ, tự lập và tiền theo tuổi.
   - Giáo trình kỹ năng mềm chưa quy định năm nào là năm A, năm nào là năm B. Trang mẫu đang giả định năm A bắt đầu từ học kỳ 2 lớp 3; cần chốt khi nạp dữ liệu.
4. **Bảng ưu tiên v1.1:** đã duyệt 3 đề xuất ngày 29/11 (`spec-bang-uu-tien-ky-nang.md` mục 9). Bảng mục tiêu luồng 3 có thêm phần "Đàm phán, dẫn dắt" ngay sau nhóm B. Luồng 2 ghi rõ đợt nhóm B của học kỳ và nhóm A nằm trong phần nền.
5. **Lỗ hổng dữ liệu** (bảng UT mục 8):
   - DS-04 Tự lập sinh hoạt: 0 bài luyện, TH và THCS chưa có đợt riêng → soạn chuỗi bài luyện "tự lo cho bản thân" theo cấp.
   - TAM-04 Khả năng phục hồi tâm lý: có bài luyện nhưng chưa có hoạt động nào rèn chính (Target Primary) → thêm hoặc xem lại HĐ. TQ-02, TQ-04, DS-01, DS-03, GT-01 nay đã có.
6. **Kho nguồn:** đã giữ mã NG-663 đến NG-672 cho các nguồn dùng ở luồng 3 và CDE-01 (danh sách ở `content-chuyen-de-du-hoc.md`). Chuyển vào `ref-kho-nguon-2.md` ở bước kiểm tra data.
7. **Chuyên đề:** CDE-01 Du học đã có bản nháp. Ứng viên tiếp theo: chuyển cấp, định hướng nghề nghiệp, dậy thì, điện thoại đầu tiên. Mỗi chuyên đề mới kèm các dòng UTN nếu nó nâng mức kỹ năng.
8. **Bộ test EV-:** mỗi chuyên đề cần cặp câu "có nhắc → kích hoạt" và "không nhắc → không kích hoạt". Ví dụ cho CDE-01:
   - "Con lớp 3, sau này mình muốn cho con du học" → kích hoạt.
   - "Con lớp 3, mình muốn lên lộ trình phát triển dài hạn" → không kích hoạt, dùng thiết kế gốc, không có nhãn "nâng do du học".
   - Thêm cho L3-14, L3-18: bảng mục tiêu phải có đủ UT-A01..05, UT-B01..10.
9. **Luồng 1:** làm cùng phần tình huống (bảng nguyên nhân NN-).
10. Sau khi duyệt, chuyển các mã tạm LT-, L2-, L3-, UT-R vào danh mục quy tắc QT- (`spec-khung-du-lieu-theo-lop-agent.md` mục 4.4), và thêm vào bộ test EV-.
