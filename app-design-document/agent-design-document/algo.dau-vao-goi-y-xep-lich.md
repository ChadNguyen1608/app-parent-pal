# Quy trình kiểm đầu vào cho gợi ý hoạt động và xếp lịch

- **Ngày:** 09/12/2026 · **Cập nhật:** 27/12/2026 · **Người soạn:** AI (Claude) · **Trạng thái:** nháp, chờ chủ sản phẩm duyệt
- **10/12 (lần 1):** thời gian di chuyển hỏi ngay khi có lịch ngoài nhà mới (DV-R11); khoảng giữa hai địa điểm chưa có thời gian di chuyển bị khóa (DV-R12); DV-C01, DV-C02 thêm giờ đón thực tế, giờ kết thúc, đi lại.
- **10/12 (lần 2, theo spec v0.4):** giờ ngủ trong Family bar có ngưỡng cứng theo cấp học (DV-B09); thêm khối bài tập buổi tối (DV-C06); thêm vị trí của con trong mỗi khoảng trống (DV-C07).
- **30/12 (QD-86, D-124):** DV-A05, DV-A16, DV-A12 hỏi một lần trước khi xếp lịch; DV-A16 thêm "mê điện thoại, game" và "học quá tải, chán học"; DV-A12 kèm 2–3 mục tiêu có lý do.
- **28/12 (QD-85, D-123):** chưa rõ thời gian đi lại (DV-B05) thì tạm tính 15 phút mỗi chiều và nhắc bố mẹ, không khóa khoảng hở nữa.
- **28/12 (QD-84, D-122, chờ duyệt):** DV-C05 giờ dậy giả định không muộn hơn 7:00.
- **02/01/2027 (D-132):** thêm DV-R15 mục "Thông tin nên bổ sung" để bố mẹ điền dần; thêm DV-B13 chỗ học gần nơi nào.
- **27/12, lần 2 (QD-79..82, D-121):** DV-R14 câu hỏi của chuyên đề, thêm DV-A17; DV-A04 thêm cận thị; DV-A06 dùng cho hoạt động nhóm; DV-C06 là lịch cố định.
- **27/12 (QD-77, D-120):** thêm mục 0 gom thông tin theo 4 chủ đề; chỉ còn 5 mục bắt buộc để đề xuất lịch; bố mẹ chưa rõ mục khác thì không hỏi lại, vẫn xếp lịch (DV-R13); thêm DV-A15 khả năng học tập, DV-A16 vấn đề hiện tại.
- **26/12 (lần 2):** DV-C02 thêm cờ lớp chỉ học hè (QD-76).
- **26/12:** DV-B09 có tỷ lệ cho ba loại ngày, định nghĩa mới (QD-70, QD-71).
- **25/12 (lần 3):** thêm DV-B12 cuối tuần bố mẹ chơi cùng (QD-68).
- **25/12 (lần 2):** thêm DV-A13 kỹ năng con đã có, trong đó câu về bơi bắt buộc từ 6 tuổi (QD-63); DV-A14 xem trước bài (QD-62).
- **25/12:** DV-A12 không còn chờ bố mẹ chọn mới có đợt (QD-49).
- **Dùng cho:** AI Pal. Trước khi gợi ý cho khoảng trống hoặc đưa bản đề xuất lịch, Pal dùng file này để kiểm đầu vào đã đủ chưa, hỏi phần còn thiếu, và ghi giả định cho phần dùng mặc định.
- **Nguồn chuẩn duy nhất** cho danh sách đầu vào. `algo.thuat-toan-goi-y-va-xep-lich.md` mục 3 chỉ tóm tắt và trỏ về đây.
- **Căn cứ:** `algo.thuat-toan-goi-y-va-xep-lich.md` (v0.5), `pal/spec-luong-tu-van.md` (LT-01 đến LT-11), `algo.luong-va-uu-tien.md` (LT-12, L2-, UT-R), `algo.quy-tac-lap-lich.md` (R2, G1, G3, G4, C2), `spec-quy-thoi-gian-va-tab-cua-con.md` (mục 2.3), `algo.tai-va-phuc-hoi-trong-ngay.md` mục 4.2, `spec-dau-hieu-an-toan.md`.
- **Vị trí các file trỏ tới:** `spec-luong-tu-van.md` ở `app-design-document/agent-design-document/pal/`; `algo.luong-va-uu-tien.md` cùng thư mục với file này; `algo.quy-tac-lap-lich.md`, `algo.thuat-toan-goi-y-va-xep-lich.md`, `algo.tai-va-phuc-hoi-trong-ngay.md` cùng thư mục với file này (`app-design-document/agent-design-document/`); `spec-quy-thoi-gian-va-tab-cua-con.md` ở `app-design-document/product-design-document/Phase 02 - Product Design/06 UX Design/`. Mã HO- nằm ở Phụ lục A của `algo.thuat-toan-goi-y-va-xep-lich.md`. `spec-dau-hieu-an-toan.md` hiện ở project Parent-Pal trên claude.ai.

---

## 0. Tổng quan theo chủ đề (đề xuất lịch, QD-77)

Chủ sản phẩm duyệt 27/12/2026. **Có** = thiếu thì chưa xếp lịch. **Không** = vẫn hỏi, bố mẹ chưa rõ thì xếp lịch theo cột cuối và ghi là giả định.

| Chủ đề | Thông tin | Mã | Yêu cầu | Khi bố mẹ chưa rõ |
|---|---|---|---|---|
| **Về con** | Tuổi, lớp | DV-A01, A02 | **Có** | Biết một trong hai thì suy ra cái kia |
| | Sức khỏe cần lưu ý | DV-A04 | **Có** | Trả lời "không có" là đủ |
| | Kỹ năng đã có (bơi, tự lập…) | DV-A13 | Không | Coi như chưa biết. Riêng bơi, từ 6 tuổi luôn phải hỏi một lần (QD-63) |
| | Sở thích | DV-A05 | Hỏi một lần (QD-86) | Tháng đầu cho thử nhiều loại |
| | Khả năng học tập: môn mạnh, môn khó | DV-A15 | Không | Xếp giờ học chung, không ưu tiên môn nào |
| | Vấn đề hiện tại | DV-A16 | Hỏi một lần khi chưa có mục tiêu (QD-86) | Bỏ qua |
| | Chuyên đề bố mẹ tự nhắc (du học, trường chất lượng cao) | DV-A10, A17 | Không, trừ câu ghi ở DV-R14 | Xếp lịch bình thường, nói rõ phần chưa tư vấn được |
| **Lịch của con** | Giờ vào học, giờ tan học | DV-C01 | **Có** | Chưa xếp lịch |
| | Lớp học thêm cố định: thứ, giờ | DV-C02 | **Có** | Trả lời "không có" là đủ |
| | Thời gian đi lại | DV-B05 | Không | Tạm tính 15 phút mỗi chiều, nhắc bố mẹ cho biết thời gian thật (DV-R12) |
| | Giờ ngủ, giờ dậy | DV-C05 | Không | Tính theo tuổi và giờ vào học |
| | Giờ học buổi tối | DV-C06 | Không | 10 phút × số lớp |
| **Gia đình** | Người hỗ trợ: chiều và cuối tuần con ở với ai | DV-B02 | **Có** | Chưa xếp lịch |
| | Người đưa đón | DV-B04 | Không | Coi như một người đưa |
| | Thời gian bố mẹ chơi cùng con | DV-B11, B12 | Không | Suy từ giờ bố mẹ ở nhà |
| | Vị trí: tỉnh, sân chơi gần nhà, đồ có sẵn | DV-A03, B03, B07 | Không | Lịch năm học chung; ưu tiên việc trong nhà |
| | Tài chính: mỗi tháng chi bao nhiêu cho con | DV-B06 | Không | Chọn việc ít tốn, vẫn đề xuất đồ nên mua kèm giá. Không hỏi thu nhập |
| **Mong muốn của bố mẹ** | Kỹ năng, mục tiêu muốn con rèn | DV-A12 | Hỏi một lần, kèm 2–3 mục tiêu đề xuất (QD-86) | Kỹ năng con còn yếu, rồi lịch của cấp học |
| | Tỷ lệ học, rèn luyện, giải trí | DV-B09 | Không | Tỷ lệ mặc định (QD-71) |

Mã: `packages/algo/src/kiem-dau-vao.ts`.

---

## 1. Quy tắc hỏi

| Mã | Quy tắc |
|---|---|
| DV-R01 | Rà dấu hiệu an toàn trước mọi thứ (LT-01). Có dấu hiệu đỏ thì dừng việc thu thập đầu vào. |
| DV-R02 | **Đọc hồ sơ trước, chỉ hỏi phần còn thiếu** (LT-02). Không hỏi lại điều đã có. |
| DV-R03 | Mỗi lượt tối đa **3 câu có nút bấm**, hoặc **1 câu** để bố mẹ tự viết (LT-02). |
| DV-R04 | **Hỏi đúng lúc cần**, không hỏi hết một lần. Chỉ hỏi các trường mà tính năng đang dùng thật sự cần (mục 2). |
| DV-R05 | Trường có mặc định mà chưa hỏi được: dùng mặc định và **ghi rõ là giả định** để bố mẹ sửa (LT-03). |
| DV-R06 | Không hỏi thu nhập (L3-02). Ngân sách chỉ hỏi số tiền mỗi tháng nhà dành cho hoạt động của các con (QD-55); chưa trả lời thì dùng mức chi 0–3. |
| DV-R07 | Không gợi ý chuyên đề khi bố mẹ chưa nhắc (LT-11). Không hỏi về chuyên đề. |
| DV-R08 | Ghi **nguồn** của từng trường: con nói / bố mẹ nói / bố mẹ quan sát / Pal suy ra / mặc định. |
| DV-R09 | Lời con kể (hỏi thăm, câu phụ) không chép nguyên văn cho bố mẹ, trừ khi có dấu hiệu nguy hiểm; Pal chỉ báo xu hướng (ref tải và phục hồi, mục 4.2). |
| DV-R10 | Câu hỏi về sức khỏe dùng từ trung tính, luôn có nút "Không có gì cần lưu ý". Thông tin sức khỏe **chỉ nhận từ bố mẹ** (khai trong hồ sơ hoặc trả lời trực tiếp); nguồn "Pal suy ra" và "con nói" không dùng cho trường sức khỏe (D-89). |
| DV-R11 | **Hỏi di chuyển ngay khi có lịch ngoài nhà mới.** Khi bố mẹ thêm một lớp học thêm, CLB, hay bất kỳ hoạt động nào ở địa điểm khác, Pal hỏi luôn trong cùng lượt: đi từ đâu đến, mất khoảng bao lâu, đi bằng gì, ai đưa. Không chờ đến lúc xếp lịch. |
| DV-R12 | **Khoảng hở chưa rõ thì không phải thời gian trống.** Giữa hai khối ở hai địa điểm khác nhau mà chưa có thời gian di chuyển, Pal **tạm tính 15 phút mỗi chiều**, trừ phần đó khỏi khoảng hở, ghi rõ là tạm tính và nhắc bố mẹ cho biết thời gian thật. Ví dụ: tan học 16:00, học tiếng Anh 16:30 ở trung tâm; Pal tính 16:15–16:30 là đi đường, 16:00–16:15 để con nghỉ (QD-85, thay cách khóa cả khoảng hở trước đây). |
| DV-R13 | **Hỏi rồi mà bố mẹ chưa rõ** thì ghi là "chưa rõ", không hỏi lại trong lần này, dùng mặc định và vẫn xếp lịch, vẫn đưa đề xuất (QD-77). Năm mục bắt buộc ở mục 0 không dùng được cách này. |
| DV-R14 | **Chuyên đề có câu hỏi riêng** (QD-82). Chỉ khi bố mẹ tự nhắc tới (DV-R07). Danh sách: `packages/algo/data/hoi-chuyen-de.v1.json`. **Vào lớp 6 trường chất lượng cao (CDE-02): phải hỏi tỉnh, thành một lần**, vì mỗi nơi tuyển một cách; rồi hỏi trường đã nhắm. Du học (CDE-01): tuổi đi, nước, hình thức. Bố mẹ chưa rõ thì đi tiếp theo DV-R13. |
| DV-R15 | **Mục "Thông tin nên bổ sung"** (D-132). Trường không bắt buộc mà chưa có thì backend ghi vào danh sách `nenHoiThem`, kèm câu hỏi, nút chọn và một dòng "điền thì lịch tốt hơn ở điểm nào". App hiện danh sách này để bố mẹ điền lúc nào cũng được. Không bắt điền, không chặn xếp lịch, không hỏi dồn trong hội thoại. Điền xong thì xếp lại, và dòng đó biến mất. |

---

## 2. Mức đủ theo tính năng

Trước khi chạy, Pal xác định tính năng đang dùng và kiểm đúng các trường "bắt buộc" của tính năng đó. Từ 16/12/2026 danh sách bắt buộc, tùy chọn và trường không nhận của từng loại tư vấn ở `algo.hop-dong-pal-thuat-toan.md` (QD-46) là nguồn chuẩn; bảng dưới là tóm tắt, hai file khác nhau thì theo hợp đồng.

| Tính năng | Bắt buộc (không có thì hỏi trước khi chạy) | Dùng mặc định được (ghi giả định) |
|---|---|---|
| **Gợi ý cho một khoảng trống** | DV-A01, DV-A04, DV-B02 (của khoảng đó), DV-C07 (con đang ở đâu); nếu khoảng nằm giữa hai địa điểm: DV-B05 của đoạn đó | DV-A02, DV-A05, DV-A06, DV-A09, DV-A12, DV-B03, DV-B06, DV-B07, DV-D01 |
| **Đề xuất lịch tự động** (subscribe) | DV-A01, DV-A04, DV-B01, DV-B02 (cả tuần), DV-C01, DV-C02 (có lớp nào không); câu về bơi trong DV-A13, DV-A05, DV-A16, DV-A12 phải hỏi một lần | Mọi trường còn lại ở mục 0, cộng DV-B10, DV-C03 |
| ↳ khi có hoạt động ngoài nhà | DV-C02 đủ giờ bắt đầu, giờ kết thúc, địa điểm | DV-B04; DV-B05 (không giả định bằng 0; đoạn chưa rõ thì tạm tính 15 phút theo DV-R12) |
| ↳ nhà nhiều con | DV-B01 cho từng con | DV-B04 |
| **Dòng trạng thái cho lịch bố mẹ tự xếp** | Lịch bố mẹ đã xếp, DV-A01 | Standard bar theo tuổi |
| **Đề xuất lịch khi có thay đổi đột xuất** | DV-D02 | Lịch đã duyệt của ngày đó |
| **Gợi ý chuyển giai đoạn hoạt động** | DV-A08, DV-D03 | — |
| **Hè** | DV-E01 | DV-E02, DV-E03 theo hướng đã chọn |

Kết quả kiểm có 3 mức:
- **Đủ:** chạy.
- **Đủ với giả định:** chạy, kèm danh sách giả định ở cuối câu trả lời.
- **Thiếu:** không chạy phần bị thiếu; hỏi các trường bắt buộc còn thiếu theo thứ tự ở mục 4.

---

## 3. Danh sách trường

Ký hiệu cột "Cần cho": **G** = gợi ý cho khoảng trống · **L** = đề xuất lịch · **T** = dòng trạng thái · **Đ** = thay đổi đột xuất · **H** = hè.

### 3.1 Hồ sơ con (A)

| Mã | Trường | Giá trị | Cần cho | Mặc định khi thiếu | Câu hỏi mẫu (nút) | Ai trả lời | Kiểm hợp lệ |
|---|---|---|---|---|---|---|---|
| DV-A01 | Ngày sinh hoặc tuổi | ngày / số | G L T | — (bắt buộc) | "Con năm nay mấy tuổi?" | Bố mẹ | 0–18 tuổi; trên 18 dùng luồng người lớn |
| DV-A02 | Lớp, năm học | MN, lớp 1–12 | G L | Suy từ tuổi, ghi giả định | "Con đang học lớp mấy?" | Bố mẹ | Khớp tuổi ±1 năm; lệch thì hỏi lại |
| DV-A03 | Tỉnh, thành | danh sách | L | Lịch năm học chung của Bộ, ghi giả định | "Con học ở tỉnh, thành nào?" | Bố mẹ | — |
| DV-A04 | Sức khỏe cần lưu ý khi vận động | `khong` / `han_che_van_dong` / `chan_thuong:<vùng>` / `can_nang_cao` / `can_thi` / khác | G | — (hỏi một lần) | "Có điều gì về sức khỏe cần lưu ý khi chọn hoạt động không?" [Không có gì cần lưu ý] [Cận thị hoặc mắt yếu] [Đang chấn thương] [Bác sĩ dặn hạn chế vận động] [Khác] | Bố mẹ | Chấn thương phải có vùng; hỏi thêm một câu nếu thiếu |
| DV-A05 | Hoạt động con thích | 0–3 hoạt động | G | Trống → nếm thử tháng đầu | "Con đang thích làm gì nhất lúc rảnh?" | Con hoặc bố mẹ | Ánh xạ được vào kho; không ánh xạ được thì ghi hàng chờ |
| DV-A06 | Nét con thích ở hoạt động đó, và người con thích chơi cùng | danh sách nét nội dung (HO-01); `nguoi_cung_choi`: `bo_me` / `anh_chi_em` / `ban` / `mot_minh` (QD-42) | G | Nét chính của hoạt động; người cùng chơi để trống | Nút theo từng hoạt động ở `knowledge.net_con_thich.v1.json` (20 hoạt động thí điểm), ví dụ cờ: [Suy nghĩ, tính nước] [Thắng, thi đấu] [Được ngồi với bố mẹ] [Không rõ]. Nút về người cùng chơi chỉ ghi `nguoi_cung_choi`, không ghi nét | Bố mẹ; con từ 8 tuổi [MĐ] | — |
| DV-A07 | Hoạt động con không thích hoặc đã bỏ | danh sách, kèm lý do nếu có | G | Trống | Không hỏi chủ động; ghi khi bố mẹ hoặc con nói | Con / bố mẹ | Một lần không thích không loại cả lĩnh vực |
| DV-A08 | Hoạt động đang chạy | mã, biến thể, giai đoạn, số buổi đã làm | G L | Trống | Hỏi khi bố mẹ nhắc một hoạt động con đang theo: "Con theo hoạt động này được bao lâu rồi?" | Bố mẹ | Giai đoạn phải có trong kho (HO-09) |
| DV-A09 | Ưu tiên kỹ năng lớp gia đình | mã UT, mức, học kỳ | G | Mức hệ thống (bảng UT) | Không hỏi chủ động; ghi khi bố mẹ nêu mong muốn cho con | Bố mẹ | Nhóm A chỉ được nâng (UT-R02) |
| DV-A10 | Chuyên đề kích hoạt | mã CDE | G | Không có | **Không hỏi** (LT-11) | Bố mẹ tự nhắc | — |
| DV-A11 | Điều chỉnh cách dẫn theo tuổi | sớm / theo lớp / muộn | G | Theo lớp | Không hỏi chủ động | Bố mẹ | — |
| DV-A12 | Đợt nhóm B của học kỳ | mã đợt giáo trình | G L | Gợi ý theo UT-R03 | "Kỳ này bố mẹ muốn con rèn kỹ năng nào trước?" kèm 2–3 mục tiêu, mỗi mục một lý do, và nút "Pal cứ chọn giúp" (QD-86) | Bố mẹ | Mỗi học kỳ ít nhất một đợt (UT-R03), mọi lớp; bố mẹ chưa chọn thì Pal đề xuất sẵn và nói rõ (QD-49); đợt có buổi được xếp như một buổi học (QD-35) |
| DV-A13 | Kỹ năng bắt buộc con đã có | mã kỹ năng → `roi` / `chut_it` / `chua` / `chua_ro` (danh sách theo cấp ở `packages/algo/data/kiem-ky-nang.v1.json`) | L | **Bơi: từ 6 tuổi phải hỏi một lần**; bố mẹ chưa rõ thì xếp như chưa biết. Kỹ năng khác thiếu thì coi như chưa rõ | "Con đã tự nổi và bơi được khoảng 25 m chưa?" [Được rồi] [Biết chút ít] [Chưa biết] [Chưa rõ]; rồi "Con đã tự làm được việc nào dưới đây?" kèm danh sách thử nhanh | Bố mẹ | Chỉ để quan sát, không chấm điểm; hỏi lại khi con lên cấp học mới |
| DV-A14 | Xem trước bài hôm sau | có / không | L | Có | Không hỏi; bố mẹ tắt trong cài đặt | Bố mẹ | — |
| DV-A15 | Khả năng học tập | môn học nhẹ nhàng, môn thấy khó (tên môn, theo lời bố mẹ hoặc con) | L | Trống: xếp giờ học chung | "Con học môn nào nhẹ nhàng, môn nào thấy khó?" | Bố mẹ / con | Không xếp loại, không so với bạn. Môn khó vào phiên học đầu tiên của ngày nghỉ; giờ học tối mở đầu bằng một việc dễ rồi tới môn khó (F7) |
| DV-A16 | Vấn đề hiện tại | `mat_tap_trung` / `bo_do` / `nhut_nhat` / `nong_gian` / `me_man_hinh` (mê điện thoại, game) / `hoc_qua_tai` (học quá tải, chán học) / khác; kèm hay gặp lúc nào | L | Trống: bỏ qua | "Gần đây bố mẹ có lo điều gì ở con không?"; rồi "Con … nhiều nhất lúc nào?" [Khi việc khó] [Khi không thích việc đó] [Khi mệt, buồn ngủ] [Khi có màn hình, đồ chơi bên cạnh] [Chưa rõ] | Bố mẹ | Không gắn nhãn, không chẩn đoán. Chỉ dùng để chọn kỹ năng khi bố mẹ chưa nêu mục tiêu: việc khó → kiên trì (UT-B03); màn hình, không thích → tự chủ (UT-B04); mệt → xem lại giờ ngủ, không thêm kỹ năng; mê điện thoại, game → quản lý thời gian, tự kiềm chế (UT-B04); học quá tải → ứng phó căng thẳng (UT-B05), chán vì không thích → tự học (UT-B01). `đề xuất nội bộ`. Kéo dài, ảnh hưởng nhiều thì gợi ý trao đổi với giáo viên, bác sĩ |
| DV-A17 | Câu trả lời của chuyên đề | theo mã câu (`tuoi`, `nuoc`, `hinh_thuc`, `truong_nham`) | L | Trống | Theo DV-R14 | Bố mẹ | Chỉ hỏi khi DV-A10 có chuyên đề |

### 3.2 Hồ sơ gia đình (B)

| Mã | Trường | Giá trị | Cần cho | Mặc định khi thiếu | Câu hỏi mẫu (nút) | Ai trả lời | Kiểm hợp lệ |
|---|---|---|---|---|---|---|---|
| DV-B01 | Các con trong gia đình | liên kết hồ sơ | L | Một con | "Nhà mình có mấy con cần xếp lịch cùng?" | Bố mẹ | Mỗi con đủ DV-A01 |
| DV-B02 | Chế độ trông theo khung giờ | `bo_me` / `nguoi_trong` / `tu_o_nha`, theo ngày đi học và cuối tuần | G L | — (bắt buộc cho khung đang xét) | R2: "Khung giờ này con ở với ai?" [Bố mẹ] [Người trông: ông bà, người giúp việc, anh chị lớn] [Con tự ở nhà] | Bố mẹ | Không đánh giá lựa chọn (R1) |
| DV-B03 | Khu chơi an toàn gần nhà | có / không | G | Không | R2: "Gần nhà có khu vui chơi an toàn mà con tự ra chơi được không?" | Bố mẹ | — |
| DV-B04 | Người đưa đón, phương tiện | theo ngày, theo đoạn đường | L | Bố mẹ, xe máy; ghi giả định | "Ai đưa con đến lớp tiếng Anh, đi bằng gì?" [Bố/mẹ đèo] [Ông bà đưa] [Xe đưa đón] [Con tự đi bộ/đạp xe] | Bố mẹ | Trẻ dưới 12 tuổi tự đạp xe ngoài đường: hỏi lại có người lớn đi cùng không (G2) |
| DV-B05 | Thời gian di chuyển theo từng đoạn | đoạn (từ đâu → đến đâu) → phút, kể cả chờ đón | L G | **15 phút mỗi chiều, chỉ là tạm tính** (DV-R12); nhắc bố mẹ tới khi có số thật | Hỏi theo DV-R11: "Từ trường đến lớp tiếng Anh mất khoảng bao lâu, tính cả lúc chờ đón?" [Dưới 10 phút] [10–20 phút] [20–40 phút] [Trên 40 phút] | Bố mẹ | Chọn mức thì Pal dùng **cận trên** của mức; bố mẹ sửa được thành số cụ thể |
| DV-B06 | Mức chi cho hoạt động | `co_san` / `ton_it` / `co_the_chi_lop_hoc` | G | `ton_it`; ghi giả định | "Với hoạt động ngoài giờ, bố mẹ muốn Pal gợi ý loại nào?" [Có sẵn ở nhà] [Tốn ít] [Có thể đăng ký lớp] | Bố mẹ | Không hỏi thu nhập |
| DV-B07 | Môi trường, dụng cụ có sẵn | danh sách | G | Cơ bản (trong nhà, giấy bút) | "Nhà mình có sẵn chỗ hoặc đồ nào sau đây?" [Sân, công viên gần] [Xe đạp] [Bàn cờ, board game] [Dụng cụ vẽ] | Bố mẹ | — |
| DV-B08 | Loại tài khoản | subscribe / không | L T | Hệ thống tự biết | — | — | — |
| DV-B09 | Family bar | tỷ lệ Học tập / Rèn luyện / Giải trí cho **ngày đi học, cuối tuần, hè** (tổng 100%, của phần còn lại sau khi trừ ngủ và sinh hoạt); **giờ ngủ** là ô riêng | L | Tỷ lệ mặc định theo lớp (QD-71) | Không hỏi; bố mẹ chỉnh trong cài đặt | Bố mẹ | Trống loại ngày nào thì dùng mặc định của loại đó. Giờ ngủ **không nhận số dưới ngưỡng cứng**: tiểu học 8 giờ, THCS 7 giờ, THPT 6 giờ. Từ ngưỡng cứng đến dưới mức khuyến nghị (C1): nhận, kèm dòng trạng thái cam / đỏ (QD-34) |
| DV-B10 | Preset đang dùng | Bình thường / Thi cử / Nghỉ lễ / Hè | L | Suy từ lịch năm học; ghi giả định | "Tuần sau con có kiểm tra không?" (chỉ hỏi gần mùa kiểm tra) | Bố mẹ | — |
| DV-B11 | Khung bố mẹ chơi cùng được | khung giờ | L | Buổi tối sau bữa ăn; ghi giả định | "Bố mẹ thường rảnh chơi với con lúc nào?" | Bố mẹ | Mỗi con 10–15 phút/ngày |
| DV-B12 | Cuối tuần bố mẹ chơi cùng con được không | `duoc` / `hoi_moi_tuan`; kèm câu trả lời từng tuần (tuần, ngày) | L | Suy từ DV-B02 cuối tuần; ghi giả định | "Cuối tuần bố mẹ chơi cùng con 1–2 lần, mỗi lần 40–60 phút được không?" [Được] [Tuần được tuần không] [Đi làm xa]. Hai câu trả lời sau: hỏi lại mỗi thứ Năm | Bố mẹ | QD-68. Không phán xét khi bố mẹ không tham gia được |
| DV-B13 | Chỗ học gần nơi nào | theo từng lớp: gần nhà / gần trường / gần lớp nào / không gần nơi nào | L | Trống; không đoán | Không hỏi trong hội thoại, chỉ nằm ở mục "Thông tin nên bổ sung" (DV-R15): "Lớp bơi gần nơi nào?" | Bố mẹ | Không hỏi, không lưu địa chỉ (HĐ-R06). Dùng để gợi ý gom các việc gần nhau vào một chuyến; lịch bố mẹ đã khai chỉ gợi ý đổi (QD-79). Phần gợi ý gom chưa làm |

### 3.3 Lịch cố định (C)

| Mã | Trường | Giá trị | Cần cho | Mặc định khi thiếu | Cách thu | Kiểm hợp lệ |
|---|---|---|---|---|---|---|
| DV-C01 | Thời khóa biểu ở trường | giờ vào, giờ tan theo ngày; học một hay hai buổi; **giờ con thực sự ra khỏi trường** nếu khác giờ tan (bán trú, chờ đón) | L | — (bắt buộc) | Ảnh thời khóa biểu hoặc nhập tay; hỏi thêm "Con thường được đón lúc mấy giờ?" | Mỗi ngày đi học có giờ vào và giờ ra |
| DV-C02 | Học thêm, CLB, hoạt động ngoài nhà | tên, ngày trong tuần, **giờ bắt đầu, giờ kết thúc**, địa điểm, khóa (từ ngày đến ngày; lớp chỉ học hè thì ghi rõ, QD-76), **đi lại** | L | — (bắt buộc; "không có" là một câu trả lời) | "Con có đi học thêm hay CLB nào không?" Khi có: hỏi ngay DV-B04, DV-B05 cho đoạn đến và đoạn về (DV-R11) | Có giờ kết thúc; có địa điểm thì phải có DV-B05 |
| DV-C03 | Kỳ kiểm tra, nghỉ lễ, sự kiện gia đình | ngày | L | Lịch năm học của tỉnh (DV-A03) | Tự lấy; bố mẹ bổ sung | — |
| DV-C04 | Việc cô giao có hạn | việc, hạn | L Đ | Không có | Con chụp sổ khi về nhà (G3) | Được làm trong khối bài tập buổi tối (DV-C06) |
| DV-C05 | Giờ ngủ, giờ dậy hiện tại | giờ | L | Dậy trước giờ rời nhà 60 phút, **không muộn hơn 7:00** (con học ca chiều vẫn dậy buổi sáng; QD-84, chờ duyệt); ngày nghỉ muộn hơn 45 phút; số giờ ngủ theo tuổi; ghi giả định | "Con thường đi ngủ và dậy lúc mấy giờ?" | Kiểm với mức khuyến nghị (C1) và ngưỡng cứng (DV-B09); dưới C1 thì dòng trạng thái, không chặn; dưới ngưỡng cứng thì hỏi lại |
| DV-C06 | Khối bài tập buổi tối | giờ bắt đầu, thời lượng, theo ngày | L | Theo G4: sau bữa tối, độ dài theo F4 và cấp học; ghi giả định | "Con thường làm bài tập lúc mấy giờ, khoảng bao lâu?" | Là lịch cố định hằng ngày (mức ưu tiên 1, QD-35); có phục hồi trước khối |
| DV-C07 | Con đang ở đâu trong mỗi khoảng trống | ở nhà / gần trường / gần lớp học thêm / trên đường / nơi khác | G | Suy từ địa điểm của khối trước và khối sau; ghi giả định | Không hỏi riêng; chỉ hỏi khi không suy được ("Lúc 17:00–17:40 con ở đâu?") | Dùng cho yếu tố địa điểm khi lấp khoảng trống (spec 5.11) |

### 3.4 Tín hiệu trong ngày (D)

| Mã | Tín hiệu | Ai báo | Cần cho | Ghi chú |
|---|---|---|---|---|
| DV-D01 | Hỏi thăm sau giờ học: Ổn / Hơi mệt / Rất mệt | Con | G L | Không bắt buộc; con không trả lời thì không hỏi lại; mặc định Ổn. Dùng cho yếu tố độ căng khi lấp khoảng trống |
| DV-D02 | Thay đổi đột xuất: ốm, mưa, lớp nghỉ, về sớm, về muộn | Bố mẹ hoặc con | Đ | Ghi: cái gì đổi, từ giờ nào, áp cho con nào |
| DV-D03 | Xong một buổi; quan sát mục tiêu giai đoạn | Con bấm / bố mẹ xác nhận (F1) | G L | Quan sát, không chấm điểm (L3-04) |
| DV-D04 | Sổ trải nghiệm: con có tự nhắc đến không, có muốn làm tiếp không, khi khó thì làm gì, con kể gì | Bố mẹ | G | L3-07 |
| DV-D05 | Thời gian di chuyển thực tế khác với đã khai | Bố mẹ hoặc con | L | Ví dụ "hôm nay kẹt xe, mất 40 phút". Lặp lại 3 lần cùng chiều thì Pal hỏi có muốn sửa DV-B05 không |

### 3.5 Hè (E)

| Mã | Trường | Cần cho | Câu hỏi mẫu | Ghi chú |
|---|---|---|---|---|
| DV-E01 | Hướng hè theo tháng | H | "Hè này con chủ yếu sẽ…?" [Học ở trung tâm, CLB hè] [Ở nhà] [Về quê với ông bà] [Kết hợp] | Hỏi một lần đầu hè, có thể chọn theo từng tháng |
| DV-E02 | Về quê: người trông, môi trường, thời gian | H | "Ở quê con ở với ai, khoảng bao lâu?" | Chế độ `nguoi_trong`; hỏi thêm về sông, ao gần nhà để kèm lưu ý an toàn |
| DV-E03 | Trung tâm, CLB hè: tên, giờ, đưa đón | H | Như DV-C02 | Kèm danh sách điều nên hỏi (R8); hỏi di chuyển theo DV-R11 |

---

## 4. Thứ tự hỏi khi bắt đầu

Mỗi lượt tối đa 3 câu có nút. Dừng ngay khi đủ cho tính năng bố mẹ đang cần.

| Lượt | Câu hỏi | Đủ cho |
|---|---|---|
| 1 | DV-A01 (hoặc DV-A02) · DV-A05 · DV-A04 | Gợi ý cho khoảng bố mẹ đang hỏi (nếu biết chế độ trông và nơi con ở) |
| 2 | DV-B02 cho khoảng đang xét · DV-B03 · DV-A06 | Gợi ý đầy đủ, có nét con thích |
| 3 (nếu cần lịch) | DV-C01 (ảnh, giờ đón) · DV-C02 | Khung lịch tuần |
| 3b (ngay khi DV-C02 có lịch ngoài nhà) | DV-B05 đoạn đến · DV-B05 đoạn về · DV-B04 | Di chuyển, khoảng nghỉ; thay số tạm tính |
| 3c (nếu cần lịch, từ lớp 1) | DV-A13: bơi · danh sách thử nhanh · DV-A12 kỹ năng bố mẹ coi trọng · DV-A15 · DV-A16 | Biết con đã có gì, chọn đợt đầu |
| 4 (nếu cần lịch) | DV-B02 các khung còn lại · DV-C05 · DV-C06 | Đề xuất lịch (chỉ DV-B02 là bắt buộc) |
| Sau | DV-A03, DV-B06, DV-B07, DV-B11, DV-B12, DV-A12 | Hỏi dần khi gợi ý cần đến; trước đó dùng mặc định |

Nhà nhiều con: làm lượt 1 cho từng con trước, rồi hỏi chung các trường gia đình.

---

## 5. Kiểm trước khi chạy

Pal trả về một khối kiểm (không hiện nguyên cho bố mẹ):

```
tinh_nang: goi_y_khoang_trong | de_xuat_lich | dong_trang_thai | thay_doi_dot_xuat | chuyen_giai_doan | he
ket_qua: du | du_voi_gia_dinh | thieu
thieu: [DV-…]                      # trường bắt buộc còn thiếu
khoang_bi_khoa: []                 # từ QD-85 luôn rỗng
cau_hoi_tiep: [DV-…]               # tối đa 3, theo thứ tự mục 4
gia_dinh: [{truong: DV-…, gia_tri: …, ly_do: "chưa hỏi"}]
```

Với bố mẹ, Pal nói:
- **Thiếu:** "Để gợi ý cho khung giờ này, Pal cần biết thêm…" kèm các câu hỏi.
- **Đường đi đang tạm tính:** "Chưa rõ đi đến trường và lớp tiếng Anh mất bao lâu nên mình tạm tính 15 phút mỗi chiều. Bố mẹ cho mình biết thời gian thật để lịch sát hơn nhé."
- **Đủ với giả định:** chạy, cuối câu trả lời ghi một dòng "Pal đang giả định: … (bố mẹ sửa được)".

---

## 6. Trường phụ thuộc dữ liệu kho chưa có

Các trường sau hỏi được ngay, nhưng chỉ dùng hết tác dụng khi dữ liệu ở Phụ lục A của `algo.thuat-toan-goi-y-va-xep-lich.md` xong:

| Trường | Cần dữ liệu |
|---|---|
| DV-A06 nét con thích | HO-01 nét đặc điểm |
| DV-A08 hoạt động đang chạy | HO-09 giai đoạn, mục tiêu, thời lượng |
| DV-A12 đợt nhóm B | Giáo trình kỹ năng mềm (thời lượng, nhịp buổi) |
| DV-B05 di chuyển | HO-17 bảng di chuyển |
| DV-B09 Family bar | HO-08, HO-15 |
| DV-C07 nơi con ở | HO-04 (biến thể theo địa điểm, hoạt động mang theo được) |
| DV-E01 đến DV-E03 | HO-21 dữ liệu hè |
