# Thuật toán gợi ý hoạt động và xếp lịch · v0.13

- **Ngày:** 09/12/2026 · **Cập nhật:** 27/12/2026 · **Người soạn:** AI (Claude) · **Trạng thái:** sẵn sàng cho giai đoạn kiểm thử; 81 quyết định đã chốt (mục 9: QD-01..46, QD-48..68, QD-70..83; QD-69 đã gộp vào QD-70, QD-73; QD-47 giữ cho bộ chọn danh mục hoạt động, chưa viết), không còn câu hỏi mở (mục 10); các tham số [MĐ] chỉnh sau kiểm thử (mục 11)
- **v0.1 (09/12):** chốt CH-13, 14, 16; thêm đầu vào/đầu ra, vòng đời hoạt động theo giai đoạn, bốn tình huống đặc biệt, menu theo khung giờ.
- **v0.2 (09/12):** thay đổi đột xuất là đề xuất để bố mẹ duyệt (QD-25 sửa); nhóm B theo đợt giáo trình (QD-29); mọi chỉnh sửa của con qua bố mẹ duyệt (QD-30); danh sách đầu vào chuyển sang `algo.dau-vao-goi-y-xep-lich.md`.
- **v0.3 (10/12):** khoảng trống dùng được và chống nhồi nhét; thời lượng tối thiểu; khoảng chưa rõ di chuyển bị khóa (QD-31, QD-32).
- **v0.4 (10/12):** lấp khoảng trống theo 3 yếu tố độ căng, thời gian, địa điểm (QD-33); ngủ nằm trong Family bar với ngưỡng cứng theo cấp học (QD-34); thứ tự ưu tiên khi các khối tranh nhau, nhóm B xếp trước (QD-35); tiêu chí đạt cho môi trường kiểm thử (QD-36, mục 13).
- **v0.5 (11/12):** bỏ thang 4 cấp, đánh giá bằng mốc mục tiêu (QD-40, D-90); thông tin sức khỏe chỉ nhận từ bố mẹ, không nội suy (QD-39, D-89); bỏ hẳn nhãn tải một giá trị, dữ liệu kho dựng lại theo hỗn hợp (QD-37); J6 giữ nguyên (QD-38); đưa file vào repo và áp các đề xuất ở mục 12 vào spec hiện hành.
- **v0.6 (15/12):** mốc tìm hiểu thay số buổi tối thiểu (QD-41); người cùng chơi tách khỏi nét, nét chính chỉ nét nội dung (QD-42); cờ nếp hằng ngày (QD-43); màn hình dùng một phần không tính vào C6 (QD-44); dữ liệu cho chạy thử: không dựng bộ hồ sơ trong kho, môi trường kiểm thử tự sinh hồ sơ (QD-45). Đọc tuổi và trường theo biến thể (4.2). Dữ liệu: PR #114–#133. Đổi tên file theo mẫu `algo.<ten>.md`, thêm Phụ lục A (15/12).
- **v0.13, bổ sung lần 10 (02/01/2027, D-139):** môn dài để dành cho hè, 2–3 buổi mỗi tuần (QD-94; 5.13).
- **v0.13, bổ sung lần 8 (02/01/2027, D-129):** hè bớt việc thử, thêm buổi cho mục tiêu kèm (QD-92; 5.13).
- **v0.13, bổ sung lần 9 (02/01/2027, D-133):** hoạt động có giáo án thì phút và số tuần theo giáo án (QD-93); cờ vua có 4 giai đoạn.
- **v0.13, bổ sung lần 7 (01/01/2027, D-128, chờ duyệt):** số mục tiêu theo thời điểm trong năm: năm học 2, hè 3–4 (QD-91; 5.13).
- **v0.13, bổ sung lần 6 (01/01/2027, D-125):** chấm điểm theo dải từ bài test Thân-03, Thân-04 và dùng điểm khi chọn hoạt động (QD-88; `algo.cham-diem-theo-dai.md`).
- **v0.13, bổ sung lần 5 (30/12, D-124):** chọn mục tiêu theo từng trẻ (QD-86); lịch năm đầu và mục tiêu tới hết lớp 12, chờ duyệt (QD-87).
- **v0.13, bổ sung lần 4 (28/12, D-123):** đi lại chưa rõ thì tạm tính 15 phút (QD-85).
- **v0.13, bổ sung lần 3 (28/12, D-122, chờ duyệt):** sửa lỗi tìm ra khi thử 500 ca. Giờ dậy theo lớp buổi sáng và mức giả định muộn nhất 7:00 (QD-84). Các lỗi mã: bữa ăn khi con đi thẳng từ trường tới lớp, bài tập cuối tuần chia tối và ban ngày (QD-62), mầm non không có giờ học ở nhà, tải của việc nhìn màn hình (F2), hoạt động ngày mưa theo Tuổi Phù Hợp (QD-59), sách mượn được thì không tính vượt chi.
- **v0.13, bổ sung lần 2 (27/12, D-121):** việc con thích mà cũng rèn mục tiêu xếp trước (QD-78; 4.6); lịch bố mẹ khai chỉ đề xuất, không tự đổi, thêm đề xuất bỏ giờ học tối (QD-79; 5.11); ưu tiên chơi với bạn, bớt màn hình khi con cận (QD-80, QD-81; 4.6); chuyên đề có câu hỏi riêng (QD-82; 5.15); bảng ghi thiếu sót của kho (QD-83).
- **v0.13, bổ sung (27/12, D-120):** kiểm đầu vào còn 5 mục bắt buộc, bố mẹ chưa rõ mục khác vẫn xếp lịch; dùng môn khó và vấn đề hiện tại của con (QD-77; `algo.dau-vao-goi-y-xep-lich.md` mục 0).
- **v0.13 (27/12, D-111, D-112):** nhà đặt rèn luyện cao thì có thêm hoạt động (QD-66, duyệt 27/12; 5.11); du học mặc định 18 tuổi, có mốc IELTS (QD-67; 5.15). Thay bản v0.10 của PR #159, viết lại theo Family bar mới.
- **v0.12 (26/12, D-118):** thanh Family bar hiện cả Sinh hoạt (QD-74; 5.1); ngày đi học quá ít giờ chơi thì cảnh báo và gửi đề xuất xếp lại (QD-75; 5.11); gợi ý lớp hè buổi sáng (QD-76; 7.3).
- **v0.11 (26/12, D-116, D-117):** Family bar mới: ngủ và sinh hoạt đứng riêng, phần còn lại chia Học tập / Rèn luyện / Giải trí theo ba loại ngày (QD-70, QD-71; 5.1); giờ học ban ngày của ngày nghỉ (QD-72; 5.11); chơi tự do 1–2 giờ ngày đi học, 2–3 giờ ngày nghỉ (QD-73; 5.11); Tuổi Phù Hợp đã duyệt và nhập kho (QD-59; 4.2).
- **v0.9.1 (25/12, D-113):** hoạt động tập thể cùng bố mẹ cuối tuần, hỏi mỗi tuần khi bố mẹ không cố định được (QD-68; 5.11).
- **v0.9 (25/12, D-109, D-110):** cuối tuần ít việc hơn, dài hơn, và có giờ học buổi tối (QD-61, QD-62; 5.11); xem trước bài hôm sau (QD-62); việc 5 phút mỗi ngày của đợt (QD-61); kiểm kỹ năng con đã có trước khi xếp, bơi là câu bắt buộc (QD-63; 4.9); mọi kỹ năng bắt buộc có chỗ trên lịch (QD-64; 4.9); lộ trình dài nhiều năm (QD-65; 5.15).
- **v0.8 (25/12, D-107):** kế hoạch mặc định 2 tháng có mốc (5.14); ngân sách tháng và đề xuất mua đồ (4.8); cuối tuần khoảng 2 giờ tự chơi, còn lại có hoạt động (5.11); buổi cần tập trung không dài hơn một phiên của lớp (4.2); đóng CH-19 (QD-54 đến QD-58).
- **v0.7 (25/12):** trẻ nào cũng có Mục Tiêu Phát Triển, kể cả lớp 1–3 (QD-49, 4.0 và 4.7); một đề xuất kèm lựa chọn (QD-50); công thức thùng tải (QD-51, 5.7); kế hoạch dài kiểm đều theo từng tuần (QD-52, 5.13); không trùng giờ, không trùng nội dung, bớt gì khi thiếu giờ (QD-53, 5.12). Nguồn: 3 ca thử với chủ sản phẩm 24–25/12, D-103 đến D-105.
- **Vị trí:** `app-design-document/agent-design-document/`, cạnh `algo.quy-tac-lap-lich.md`. Bản sao trên project Parent-Pal: `algo.thuat-toan-goi-y-va-xep-lich.md`.
- **Đầu vào:** `app-design-document/agent-design-document/algo.dau-vao-goi-y-xep-lich.md` (mã DV-). **Loại tư vấn nào dùng trường nào:** `algo.hop-dong-pal-thuat-toan.md` (QD-46). **Dữ liệu từ kho, trạng thái HO- và cách đọc dữ liệu:** Phụ lục A cuối file này (thay cho `handoff-du-lieu-thuat-toan-goi-y-xep-lich-v3.md`, đã xóa 15/12/2026).
- **Nguồn:** trao đổi ngày 09–11/12/2026 về tài liệu "ParentPal — Adaptive Development & Multi-Strategy Development Engine" v0.1, đối chiếu với `algo.quy-tac-lap-lich.md`, `spec-bang-uu-tien-ky-nang.md`, `spec-luong-tu-van.md`, `algo.tai-va-phuc-hoi-trong-ngay.md`, `spec-bang-03-04-v5.md`, `spec-quy-thoi-gian-va-tab-cua-con.md`, và các file chỉ có ở project: `spec-ma-tran-lien-ket.md`, `spec-bang-03-v2-va-clb.md`.
- **Quan hệ với spec quy tắc:** `algo.quy-tac-lap-lich.md` là nguồn chuẩn của quy tắc; file này mô tả cách chạy. Hai file khác nhau thì theo `algo.quy-tac-lap-lich.md` và ghi lại để sửa. Con số chưa có nguồn ghi [MĐ] (mặc định nội bộ).

---

## 1. Phạm vi và nguyên tắc

**Phạm vi:** chọn hoạt động phù hợp với con (lớp gợi ý) và đặt chúng vào lịch ngày, tuần (lớp xếp lịch). Không gồm luồng tư vấn hành vi theo nguyên nhân (NN-, quy trình Nghe → Hiểu → Cùng chọn).

**Nguyên tắc:**
1. **Không có điểm tổng.** Mỗi yếu tố cho kết luận theo dải; các kết luận được ghép bằng quy tắc (QD-08).
2. **Chặn cứng chỉ dành cho an toàn và ngưỡng cứng.** Mọi giới hạn khác có vùng chuyển tiếp: đổi biến thể, thêm điều kiện, vùng du di, cảnh báo.
3. **Mọi tính chất là hỗn hợp có độ đậm nhạt.** Một hoạt động có tỷ lệ rèn luyện / giải trí / nghỉ, không phải một nhãn (QD-07, QD-20, QD-37).
4. **Hai lớp tách biệt.** Lớp gợi ý trả lời "hoạt động nào hợp với con"; lớp xếp lịch trả lời "đặt lúc nào, cạnh hoạt động nào". Tải và trạng thái của trẻ chỉ thuộc lớp xếp lịch (QD-06).
5. **Pal đề xuất, bố mẹ duyệt.** Pal đưa menu để bố mẹ chọn (QD-22) và đưa bản đề xuất lịch; **app không bao giờ tự đổi lịch đã duyệt**, kể cả khi có thay đổi đột xuất (QD-11, QD-25). Về lịch cũ khi hết giai đoạn tạm thời (J6) là việc bố mẹ đã duyệt khi chọn ngày kết thúc (QD-38).
6. **Ổn định.** Hoạt động đã chọn chạy theo giai đoạn có mục tiêu; chỉ đổi khi có yêu cầu, xong mục tiêu, hoặc qua mốc tìm hiểu mà có tín hiệu không hợp (QD-28, QD-41).
7. **Không nhồi nhét.** Khoảng hở trên lịch không tự động là thời gian trống. Trước khi lấp, xét độ căng của con, độ dài khoảng trống và nơi con đang ở; nghỉ tự do là lựa chọn mặc định khi con vừa rèn luyện xong (QD-31 đến QD-33).
8. **Lý do đọc được.** Mỗi lựa chọn, mỗi lần loại, dời, đổi hay rút đều kèm một câu lý do nêu đúng yếu tố đã quyết định.

---

## 2. Kiến trúc tổng

```
ĐẦU VÀO (mục 3, chi tiết ở algo.dau-vao-goi-y-xep-lich.md)
        │  Pal kiểm đủ / đủ với giả định / thiếu → hỏi phần thiếu
        ▼
LỚP XẾP LỊCH — bước khung (mục 5)
  đặt sàn, nền, lịch cố định (gồm khối bài tập buổi tối), khối di chuyển
  → đặt buổi nhóm B của đợt đang chạy (5.12, mức 2)
  → tính KHOẢNG TRỐNG DÙNG ĐƯỢC (5.11); khoảng chưa rõ di chuyển: khóa, hỏi bố mẹ
  → xét 3 yếu tố: độ căng, thời gian, địa điểm → để nghỉ / gợi ý ngắn / menu có cấu trúc
        │
        ▼
LỚP GỢI Ý (mục 4) — chỉ cho khoảng được mở gợi ý
  cách dẫn theo tuổi → lớp cứng → vùng tuổi/biến thể → độ xám → dải yếu tố
  → MENU 4–6 hoạt động vừa với độ dài, địa điểm và độ căng của khoảng đó
        │
        ▼
Bố mẹ chọn từ menu (con lớn: đề xuất, bố mẹ duyệt)
        │
        ▼
LỚP XẾP LỊCH — bước đặt (mục 5)
  đặt theo thứ tự ưu tiên (5.12), giai đoạn (mục 6), nghỉ, di chuyển, thùng tải, dải tuần,
  giới hạn chống nhồi nhét
  → 2 phương án: Cân bằng / Nhẹ (subscribe) hoặc dòng trạng thái (tự xếp)
        │
        ▼
Bố mẹ duyệt → lịch đã duyệt
        │
        ▼
VÒNG ĐỜI VÀ PHẢN HỒI (mục 6, 8): giai đoạn, hỏi thăm, sổ trải nghiệm
THAY ĐỔI ĐỘT XUẤT (mục 7.2): Pal đề xuất lịch mới cho ngày đó → bố mẹ duyệt
```

---

## 3. Đầu vào và đầu ra

### 3.1 Đầu vào

**Nguồn chuẩn:** `algo.dau-vao-goi-y-xep-lich.md`. File đó liệt kê từng trường (mã DV-), giá trị, tính năng nào cần, mặc định khi thiếu, câu hỏi mẫu, thứ tự hỏi, và khối kiểm trước khi chạy.

| Nhóm | Gồm |
|---|---|
| A · Hồ sơ con | Tuổi, lớp, tỉnh; sức khỏe cần lưu ý; hoạt động con thích và nét con thích; hoạt động đang chạy và giai đoạn; ưu tiên kỹ năng lớp gia đình; đợt nhóm B của học kỳ |
| B · Hồ sơ gia đình | Các con; chế độ trông theo khung giờ; đưa đón; thời gian di chuyển theo từng đoạn; mức chi; môi trường, dụng cụ; loại tài khoản; Family bar (gồm giờ ngủ); preset; khung bố mẹ chơi cùng |
| C · Lịch cố định | Thời khóa biểu và giờ đón thực tế; học thêm, CLB (giờ bắt đầu, kết thúc, địa điểm, đi lại); khối bài tập buổi tối; kỳ kiểm tra, nghỉ lễ; việc cô giao có hạn; giờ ngủ, giờ dậy |
| D · Tín hiệu trong ngày | Hỏi thăm; thay đổi đột xuất; xác nhận buổi và mục tiêu giai đoạn; sổ trải nghiệm; di chuyển thực tế khác với đã khai |
| E · Hè | Hướng hè theo tháng; thông tin về quê hoặc trung tâm |

Trước khi chạy, Pal xác định kết quả kiểm: **đủ**, **đủ với giả định** (ghi giả định cho bố mẹ sửa, LT-03), **thiếu** (hỏi các trường bắt buộc, tối đa 3 câu có nút mỗi lượt, LT-02). Thời gian di chuyển được hỏi **ngay khi** bố mẹ thêm một lịch ngoài nhà (DV-R11).

### 3.2 Đầu ra

| Đầu ra | Nội dung |
|---|---|
| Gợi ý cho khoảng trống | Một trong ba mức (5.11): để nghỉ / gợi ý ngắn, tự do / menu có cấu trúc 4–6 hoạt động [MĐ]; mỗi mục có biến thể, cấp tương đồng, mức dải, một câu lý do |
| Bản đề xuất lịch (subscribe) | Hai phương án Cân bằng / Nhẹ; Pal chọn sẵn một; bố mẹ duyệt |
| Đề xuất lịch khi có thay đổi đột xuất | Lịch mới cho ngày đó, lý do, nút duyệt / sửa / bỏ qua (7.2) |
| Dòng trạng thái | Trong trang chỉnh sửa lịch, hai mức cam / đỏ; gồm cả khoảng bị khóa vì chưa rõ di chuyển, chuyển tiếp quá gấp, trùng giờ đưa đón, giờ ngủ dưới mức khuyến nghị |
| Gợi ý chuyển giai đoạn | Khi một hoạt động xong mục tiêu hoặc qua mốc tìm hiểu mà có tín hiệu không hợp (mục 6) |
| Nhật ký | Lý do từng lựa chọn, phiên bản dữ liệu và quy tắc, dữ liệu thiếu, giả định đã dùng (để kiểm thử tái lập được) |

---

## 4. Lớp gợi ý: hoạt động nào hợp với con

Chạy cho từng khoảng trống mà 5.11 cho mở gợi ý, nên mỗi menu đã hợp chế độ trông, địa điểm, độ căng và độ dài của khoảng đó.

### 4.0 Cách dẫn theo lứa tuổi (QD-21)

Trẻ nhỏ được dẫn bằng **hoạt động**; càng lớn, trụ cột và kỹ năng nhóm B càng dẫn nhiều hơn. Chuyển dần theo **lớp học**, không đổi đột ngột.

| Giai đoạn | Hoạt động : trụ cột [MĐ] | Cách dẫn | Nhóm B | Trình bày |
|---|---|---|---|---|
| Mầm non lớn – lớp 3 | khoảng 80:20 | Nếm thử, 7 nhóm trải nghiệm; độ xám rộng | Có đợt mỗi học kỳ, Pal đề xuất theo dữ liệu (4.7); bố mẹ đổi hoặc bỏ được. Trụ cột kiểm nền (nhóm A; Thân, Tâm, Đức không bằng 0) | Theo hoạt động |
| Lớp 4–5 | khoảng 50:50 | Hoạt động con thích là cửa vào | Có đợt mỗi học kỳ | Hoạt động kèm trụ cột |
| THCS | khoảng 30:70 | Trụ cột và kỹ năng B dẫn; con đề xuất (7.4) | Có đợt mỗi học kỳ | Theo trụ cột, hoạt động là ví dụ |
| THPT | — | Mục tiêu, định hướng (chuyên đề, nghề); con đề xuất | Có đợt mỗi học kỳ | Theo mục tiêu |

Hai bên mốc là vùng chuyển. Bố mẹ chỉnh được ở lớp gia đình. Khớp L3-03 (không chọn nghề với trẻ 0–11 tuổi) và L3-06 (xoay 7 nhóm trải nghiệm đến hết tiểu học). Hoạt động để trống `nhom_trai_nghiem` (31 hoạt động: việc rèn hằng ngày, nếp sinh hoạt; chủ sản phẩm 15/12) không vào danh sách nếm thử và không tính khi xoay nhóm, nhưng vẫn được gợi ý như mọi hoạt động khác; HD02-13 "Thử một việc mới mỗi tuần" là chính cách nếm thử.

### 4.1 Lớp cứng mỏng

Chỉ loại khi gặp: dấu hiệu an toàn, chấn thương đúng vùng chịu tải (S6–S7), quy định pháp lý, hình thức bị khuyến cáo không dùng cho trẻ. Mỗi hoạt động bị loại kèm một câu lý do.

**Thông tin sức khỏe chỉ nhận từ bố mẹ** (QD-39, D-89): bố mẹ khai trong hồ sơ con hoặc kể trực tiếp. Không nội suy từ lời con, hỏi thăm, hoạt động, số đo hay dữ liệu khác; không tự đặt cờ sức khỏe. Con báo đau hay mệt thì Pal gợi ý con nói với bố mẹ, không ghi thành cờ sức khỏe.

### 4.2 Vùng tuổi theo biến thể

Ba vùng `phu_hop` / `thu_co_dieu_kien` / `chua_phu_hop`. Vùng giữa không hạ hạng hoạt động mà **đổi biến thể và thêm điều kiện** (ví dụ tập sức mạnh cho trẻ 8–12 tuổi: trọng lượng cơ thể, dây kháng lực, có người chỉnh kỹ thuật).

**Đọc theo biến thể** (bảng `knowledge.bien_the_hoat_dong.v1.json`; mỗi hoạt động có đúng 1 biến thể mặc định):
- Mọi trường đọc theo giá trị đã ghép: biến thể trước, ô trống lấy của hoạt động gốc. `net`, `net_chinh` ghi đè cả tập.
- Tuổi lọc ở cấp biến thể (`tuoi_tu`, `tuoi_den`, `thu_co_dieu_kien_tu` kèm `dieu_kien_thu`). Thứ tự chọn: biến thể mặc định nếu ở vùng phù hợp → biến thể khác ở vùng phù hợp → biến thể ở vùng thử có điều kiện, luôn kèm điều kiện.
- **Tuổi Phù Hợp** (QD-59, `tuoi_phu_hop_tu`, `tuoi_phu_hop_den` của hoạt động; biến thể có tuổi riêng thì theo biến thể): app chỉ **tự gợi ý** trong khoảng này (hỗ trợ mục tiêu, khám phá, vận động nền, nếp, lựa chọn thay). Ngoài khoảng vẫn được xếp khi con thích hoặc bố mẹ chọn, miễn qua lớp cứng.
- `age_min` của hoạt động giữ nghĩa cũ cho tới khi code đọc biến thể và qua kiểm thử (`algo.quy-tac-lap-lich.md` mục P).

### 4.3 Độ xám: 5–7 cấp tương đồng

- Từ **nét con thích**, rải gợi ý qua các cấp từ gần đến xa; có thể sang trụ cột khác.
- Cấp định nghĩa bằng **loại điểm chung**: (1) cùng hoạt động, khác biến thể; (2) cùng nhóm, cùng nét chính; (3) cùng nét chính, khác nhóm; (4) chung từ 2 nét, khác trụ cột; (5) chung 1 nét; (6) chung kiểu tổ chức; (7) không chung nét.
- **Nét nội dung và nét hình thức** (QD-42): cấp 2–5 chỉ xét nét nội dung. 5 nét hình thức (`nhom`, `mot_minh`, `tinh`, `luyen_lap`, `co_luat_ro`) chỉ dùng ở cấp 6, cùng `to_chuc`. `net_chinh` chỉ chứa nét nội dung. Bản tham chiếu của luật: `ai-data-gen/cap-tuong-dong.py`; code phải cho cùng kết quả.
- **Người cùng chơi** (QD-42): nút trả lời DV-A06 có thể chỉ mang `nguoi_cung_choi` (`bo_me` / `anh_chi_em` / `ban` / `mot_minh`), không mang nét. Chiều này không vào độ xám; dùng để chọn biến thể (5.5) và khung bố mẹ chơi cùng.
- Menu lấy rải các cấp, **không lấy top theo độ giống**.
- Hồ sơ chưa có sở thích: tháng đầu dùng danh sách nếm thử, mỗi nhóm trải nghiệm một chút (QD-02); chỉ lấy hoạt động có `nhom_trai_nghiem` (4.0).

### 4.4 Dải theo từng yếu tố

Bốn mức `hop` / `hop_neu_dieu_chinh` / `can_nhac` / `chua_hop_luc_nay` cho mỗi yếu tố (chi phí, môi trường, thời gian đi đến cơ sở…). Thử biến thể trước, rồi kết luận theo yếu tố kém nhất còn lại. Biên giữa hai mức liền nhau không bao giờ là "loại". Hoạt động `chua_hop_luc_nay` không vào menu nhưng vẫn ở danh sách "để sau".

### 4.5 Nhóm B theo đợt giáo trình (QD-09, QD-29, QD-35)

- **Nhóm B** là 10 kỹ năng "ưu tiên rèn luyện" trong bảng ưu tiên kỹ năng (UT-B01 đến UT-B10). Mỗi học kỳ có ít nhất một **đợt nhóm B** (UT-R03), ví dụ TH-B2 Giao tiếp, 8 tuần.
- **Buổi của đợt nhóm B được xếp như một buổi học**, ở mức ưu tiên 2 (5.12): đây là hoạt động rèn luyện, có độ căng và cần khung đủ dài để triển khai. Thời lượng và nhịp lấy từ giáo trình của đợt.
- Ngoài buổi chính, menu ở các khoảng trống khác có thể có thêm một hoạt động làm cửa vào cho kỹ năng của đợt, ở cấp độ xám "vừa" so với sở thích của con (không bắt buộc).
- **Chọn kỹ năng trọng tâm** theo UT-R01: hệ thống (bảng UT) → chuyên đề (UTN) → gia đình (mục tiêu bố mẹ, tình huống đã xác nhận nguyên nhân); lớp sau ghi đè lớp trước. "Chưa đạt" = mốc của cấp học hiện tại trong bảng mục tiêu luồng 3 chưa được bố mẹ xác nhận (D-90); không dùng thang cấp. Thân-03, Thân-04 có thêm điểm bài test (QD-88).
- Học kỳ chưa có đợt: Pal tự đưa một đợt vào đề xuất theo UT-R03, ở mọi lớp (QD-49); bố mẹ đổi hoặc bỏ được (DV-A12). Đợt kết thúc thì không còn xếp buổi nhóm B cho kỹ năng đó; kỹ năng không bị loại.

### 4.6 Menu cho khoảng trống (QD-22)

- Chỉ mở khi 5.11 kết luận "menu có cấu trúc". Mỗi menu có **4–6 hoạt động** [MĐ]. Ví dụ khung 17:00–18:00 các ngày trong tuần, ở nhà: cầu lông, đánh cờ, chăm hoa, vẽ tranh.
- Chỉ đưa vào menu hoạt động có thời lượng tối thiểu (cộng chuẩn bị, dọn dẹp, tắm nếu cần) vừa với khoảng trống, và làm được ở nơi con đang ở.
- Menu trải qua các cấp độ xám và các nhóm.
- **Một đề xuất kèm lựa chọn** (QD-50): mỗi khoảng trống có một hoạt động Pal đề xuất, kèm khoảng 2 lựa chọn gần giống (cấp 1–3 so với hoạt động đề xuất) và 1 lựa chọn khác hơn (từ cấp 4) để con chọn [MĐ]. Lựa chọn thay thế cũng qua lớp cứng và 5.11. Hoạt động đề xuất đang rèn mục tiêu chính thì ưu tiên lựa chọn rèn cùng mục tiêu; không đủ thì nói rõ lựa chọn nào không rèn mục tiêu đó.
- **Chọn hoạt động đề xuất** khi nhiều hoạt động cùng cấp độ xám [MĐ]: rèn chính mục tiêu (`primary`) → hỗ trợ mục tiêu (`supporting`) → bù trụ cột còn trống → tải thấp hơn → ít tốn hơn. Xét lần lượt, không cộng điểm. Việc con thích mà có rèn mục tiêu (`primary` hoặc `supporting`) đứng đầu (QD-78). Cùng bậc thì việc chơi với bạn đứng trước khi con thích chơi với bạn (QD-80), việc ngoài trời đứng trước khi con cận (QD-81).
- **Thứ tự hiển thị** trong menu (không phải để loại): con muốn → dùng được nếp sẵn có → tải thấp hơn → ít tốn kém.
- Bố mẹ có thể chọn một hoạt động cho cả tuần, khác nhau theo ngày, hoặc không chọn (để chơi tự do).
- Hoạt động đã chọn chạy theo giai đoạn (mục 6), **không hiện lại menu mỗi ngày**.

### 4.7 Mục Tiêu Phát Triển (QD-49)

Trẻ nào cũng có mục tiêu, kể cả khi bố mẹ không nêu.

| Loại | Lấy từ đâu | Xếp thế nào |
|---|---|---|
| **Hằng ngày** | Nhóm A: tự phục vụ, việc nhà, an toàn, vận động, ngủ; mốc của cấp học ở `knowledge.muc_tieu_luong_3.v3.json` | Trong nếp mỗi ngày; không tính là mục tiêu chính |
| **Chính** | Theo UT-R01: mong muốn của bố mẹ trước; không có thì chuyên đề, rồi kỹ năng nhóm B theo UT-R03 (chưa đạt, đúng đợt của lịch giáo trình) | Buổi của đợt và hoạt động rèn chính; một mục tiêu cùng lúc (5.13) |
| **Kèm** (QD-91) | Hoạt động có bài test bố mẹ chấm được ở nhà, thuộc Thể chất, Đời sống hoặc Trí tuệ, sáng tạo | Chạy song song mục tiêu chính; số lượng theo thời điểm trong năm (5.13) |
| **Hỗ trợ** | Mục tiêu `supporting` của các hoạt động đã chọn | Không xếp buổi riêng |

- **Bố mẹ không nêu:** Pal nói rõ mục tiêu đang dùng và cho đổi, ví dụ "Bố mẹ chưa chọn mục tiêu, nên mình lấy mốc của tuổi tiểu học. Bố mẹ muốn đổi không?".
- **Bố mẹ nêu một hành vi** ("con hay bỏ ngang"): hỏi một câu tìm nguyên nhân trước khi chọn kỹ năng, vì cùng một hành vi có thể do khó, hết thích hoặc mệt.
- Xong đủ buổi không có nghĩa là đạt mục tiêu; bố mẹ hoặc con xác nhận theo dấu hiệu quan sát được.
- Khoảng trống dữ liệu: bảng mục tiêu có một mốc chung cho cả tiểu học và chưa có mốc mầm non. Trẻ mầm non tạm dùng mục tiêu hằng ngày.

---

### 4.8 Ngân sách và đề xuất mua đồ (QD-55)

- App **không hỏi thu nhập** (DV-R06). App chỉ hỏi nhà dành bao nhiêu mỗi tháng cho hoạt động của các con. Bản giả lập suy ra số này từ thu nhập × 5–10%.
- Ngân sách chưa gồm tiền lớp học thêm đã đăng ký [suy ra]. Mỗi tháng tính 4 tuần. Cộng tiền theo **giá cận trên**.
- Mỗi hoạt động có hai loại tiền: mua đồ một lần và chi mỗi tháng (`packages/algo/data/chi-phi.v1.json`, lấy từ ghi chú chi phí của kho). Đồ nhà đã có thì tính 0.
- **Con thích mà nhà chưa có đồ thì đề xuất mua**, nêu tên món và khoảng giá, và giữ tiền cho món này trước. Vượt ngân sách thì vẫn đề xuất mua; trong lúc chờ, lịch dùng hoạt động gần giống.
- [suy ra] Hoạt động chỉ để thử hoặc để vận động: mỗi tháng tối đa một món mới, giá không quá 20% ngân sách tháng.
- **Ngân sách còn dư** (QD-60): gợi ý tối đa một lớp có phí mỗi hai tháng, nêu giá. Chỉ là gợi ý: không tự đưa vào lịch, mua hay đăng ký là bố mẹ quyết.
- Chưa có số tiền thì dùng mức chi 0–3 như trước.

### 4.9 Kỹ năng con đã có và kỹ năng bắt buộc (QD-63, QD-64)

**Kiểm trước khi xếp.** Bộ xếp lịch phải biết con đã có kỹ năng nhóm A nào (DV-A13). Danh sách theo cấp học ở `packages/algo/data/kiem-ky-nang.v1.json` (tiểu học 10, THCS 8, THPT 8 kỹ năng; người soạn AI, nháp, chưa duyệt). Mỗi kỹ năng có một cách thử nhanh tại nhà để bố mẹ kiểm lại.

| Tình huống | Bộ xếp lịch làm gì |
|---|---|
| Từ 6 tuổi, chưa có câu trả lời về **bơi** | Chưa xếp lịch. Trả câu hỏi về bơi trước, tối đa 3 câu, kèm danh sách thử nhanh. Việc hỏi thế nào là của Pal |
| Trả lời "chưa rõ" | Đi tiếp, xếp như chưa biết, nhắc bố mẹ cho con thử lại |
| Chưa biết bơi, chưa học lớp nào | Đề xuất lớp bơi và nêu khung còn trống từ 110 phút có bố mẹ, ưu tiên cuối tuần. **Không tự thêm vào lịch** (E2). Có giờ lớp và thời gian đi lại thì xếp lại, lớp bơi đứng trước sở thích |
| Đã biết bơi | Không nhắc nữa. Vẫn cần người lớn trông khi con ở gần nước |
| Kỹ năng khác chưa biết | Đưa vào họp gia đình, mỗi tuần một kỹ năng; an toàn trước |

**Mọi kỹ năng nhóm A có chỗ trên lịch mỗi tuần.** Tự phục vụ, việc nhà: nếp hằng ngày. Ngủ, vận động: khung giờ và buổi vận động. An toàn, tiền: họp gia đình cuối tuần (HD05-12), từ lớp 1. Một buổi họp gồm: xem bảng tuần; một kỹ năng bắt buộc; tiền tiêu vặt; con nêu một ý kiến kèm lý do.

## 5. Lớp xếp lịch

### 5.1 Standard bar và Family bar (QD-14, QD-16, QD-34, QD-70, QD-71)

- **Standard bar:** mức tiêu chuẩn theo tuổi do app quy định, gồm tỷ lệ mặc định của ba loại ngày. Mặc định của Family bar; căn cứ cảnh báo cho tài khoản không subscribe.
- **Family bar (subscribe):** bố mẹ chỉnh tỷ lệ cho **ngày đi học, cuối tuần, hè**; app nhân ra giờ khi hiển thị.
  - **Ngủ** đứng riêng. Bố mẹ được đặt thấp hơn mức khuyến nghị cho trường hợp đặc biệt (ôn thi, con lớn lên), nhưng không dưới **ngưỡng cứng** theo cấp học (5.3).
  - **Sinh hoạt** (ăn, tắm, vệ sinh, di chuyển, nếp) đứng riêng, không chỉnh.
  - Phần còn lại trong ngày là 100%, chia **Học tập / Rèn luyện / Giải trí**. Mỗi phần gồm gì và bảng tỷ lệ mặc định: quy tắc D1b và bảng tỷ lệ ở mục D của `algo.quy-tac-lap-lich.md` (QD-70, QD-71).
  - **Cách hiện** (QD-74): thanh gồm Sinh hoạt, Học tập, Rèn luyện, Giải trí = cả giờ thức, mỗi phần ghi số giờ và phần trăm giờ thức. Ngủ ghi riêng bên cạnh. Tỷ lệ bố mẹ đặt vẫn tính trên phần còn lại sau sinh hoạt.
- **Cách máy dùng tỷ lệ** (`packages/algo/src/family-bar.ts`):
  - Ngày đi học: giờ trường và bài tập tính trước, phần còn lại chia Rèn luyện : Giải trí theo tỷ lệ [suy ra]. Việc khám phá chỉ thêm khi phần Rèn luyện của ngày còn chỗ (dung sai 30 phút).
  - Ngày nghỉ: đặt giờ học tới đủ phần Học tập, rồi xếp hoạt động tới đủ phần Rèn luyện hoặc hết số việc tối đa, còn lại để con chơi.
  - Bố mẹ tự đặt tỷ lệ mà trung bình Rèn luyện của một loại ngày lệch quá 30 phút thì có một dòng trạng thái.
  - Mầm non chưa có tỷ lệ mặc định: giữ cách xếp cũ.

### 5.2 Hai chế độ (QD-10, QD-13)

| | Tự động xếp lịch (subscribe) | Tự xếp (không subscribe) |
|---|---|---|
| Ai đặt khối | Pal đề xuất, bố mẹ duyệt | Bố mẹ |
| Gợi ý cho khoảng trống | Có | Có, trong giới hạn số lần tư vấn |
| Thứ tự đặt khối | Theo 5.12 | Bố mẹ quyết |
| Sàn, ngưỡng cứng | Công cụ giữ; có vùng du di (5.3) | Ngưỡng cứng giờ ngủ vẫn áp cho ô nhập; còn lại chỉ dòng trạng thái |
| Thùng tải | Dùng để đặt khối | Dùng để hiện dòng trạng thái |
| Khoảng trống, chống nhồi nhét (5.11) | Dùng để mở gợi ý và đặt khối | Dùng để hiện dòng trạng thái |
| Căn cứ cân bằng | Family bar | Standard bar |
| Thay đổi đột xuất | Pal đề xuất lịch mới cho ngày đó, bố mẹ duyệt | Bố mẹ tự sửa; Pal hiện dòng trạng thái |

### 5.3 Giờ ngủ, sàn và vùng du di (QD-12, QD-17, QD-19, QD-34)

**Giờ ngủ có ba mức:**

| Cấp học | Mức khuyến nghị (C1) | Từ ngưỡng cứng đến dưới C1 | Ngưỡng cứng [MĐ] |
|---|---|---|---|
| Tiểu học | 9 giờ | Bố mẹ đặt được; dòng trạng thái cam / đỏ | 8 giờ |
| THCS | 9 giờ đến 12 tuổi; 8 giờ từ 13 tuổi (theo tuổi, C1) | Như trên | 7 giờ |
| THPT | 8 giờ | Như trên | 6 giờ |

- **Ngưỡng cứng** không lớp nào vượt qua được: ô nhập giờ ngủ trong Family bar không nhận số thấp hơn; công cụ không bao giờ xếp dưới mức này.
- Công cụ xếp theo con số bố mẹ đặt. Khi không xếp vừa: (1) lệch ±30 phút quanh con số đó (D4); (2) nếu vẫn không vừa và con số của bố mẹ **≥ C1**, mới dùng vùng du di dưới C1.
- **Không chồng vùng du di**: bố mẹ đã đặt giờ ngủ dưới C1 thì công cụ không trừ thêm vùng du di nữa.

**Vùng du di của các sàn khác:**

| Sàn | Vùng du di [MĐ] | Giới hạn |
|---|---|---|
| C1 ngủ, tiểu học và THCS | 45 phút dưới C1, không dưới ngưỡng cứng | Tối đa 2 đêm/tuần, không liền nhau; ngày sau thùng tải cao hơn một dải; 2–3 ngày sau ưu tiên trả lại giờ ngủ |
| C1 ngủ, THPT | 30 phút dưới C1, không dưới ngưỡng cứng | Như trên |
| C2 phục hồi sau giờ học | Không dưới 15 phút | — |
| C6 màn hình trước giờ ngủ | Ít nhất 45 phút thay vì 60 | Như C1 |
| C7, lớp cứng an toàn | Không có | — |

Bố mẹ sửa tay dưới sàn (trên ngưỡng cứng): không chặn, không tự sửa; một dòng trạng thái trong trang chỉnh sửa lịch, hai mức cam / đỏ; không alert, không thông báo hằng ngày (QD-15).

### 5.4 Khoảng nghỉ giữa khối học và di chuyển (QD-18, QD-20)

- Không đặt hai **khối học thuần** (chủ yếu rèn luyện, tải đầu óc) cạnh nhau; nếu phải xếp gần nhau: **nghỉ thật 15–30 phút**. Buổi nhóm B có tải đầu óc cũng tính là khối học thuần khi xét khoảng nghỉ.
- **Di chuyển không tính là nghỉ.** Đổi địa điểm thì luôn có khối di chuyển với thời gian thật; thiếu dữ liệu thì khoảng hở bị khóa (5.11). Phần nghỉ của di chuyển khoảng 20–30% [MĐ], cao hơn khi có người đèo. Đi bộ, đạp xe có thêm thuộc tính vận động nhẹ.
- Hai khối không thuần học: thùng tải quyết định, nghỉ ít nhất 5 phút.

### 5.5 Chế độ trông và biến thể

Mỗi khung giờ có chế độ trông (R3). Công cụ chọn biến thể hợp khung: tự chơi / với anh chị em, bạn / có người trông / có người chơi cùng. Giữ 10–15 phút/ngày chơi cùng cho **mỗi con** (TAM-01; HD05-11), bố mẹ chỉnh được [MĐ] (QD-16). Con có `nguoi_cung_choi = bo_me` ở hoạt động nào thì ưu tiên biến thể có người lớn chơi cùng và đặt hoạt động đó vào khung chơi cùng (QD-42).

### 5.6 Hỗn hợp theo biến thể (QD-07, QD-37)

Mỗi khối có độ đậm rèn luyện / giải trí / nghỉ, loại tải (đầu óc / thể chất / nhẹ), cờ cảm xúc, cờ vận động nhẹ, cờ cần tắm sau. Ví dụ: học bơi có huấn luyện viên khoảng 70/30; cắt dán khoảng 40/60 [MĐ]. Chỉnh dần theo phản hồi của từng con.

**Không dùng nhãn tải một giá trị** (cao / vừa / thấp / phục hồi) ở bất kỳ bước nào (QD-37, phương án A). Dữ liệu kho (Bảng 03, bài luyện) được dựng lại để mỗi hoạt động, hoặc từng biến thể, có đủ các trường hỗn hợp. Trường `tai` đã xóa khỏi kho ngày 24/12/2026 (D-97); hoạt động chưa có hỗn hợp thì chưa đưa vào lớp xếp lịch tự động.

### 5.7 Thùng tải đầu óc theo ngày

| Thùng | Khối tiếp theo được phép |
|---|---|
| Thoáng | Mọi hỗn hợp |
| Đầy dần | Chủ yếu rèn luyện được, có nghỉ ngắn (học thuần theo 5.4) |
| Gần đầy | Chỉ hoạt động nghiêng về giải trí |
| Đầy | Chỉ phục hồi; khối bài tập buổi tối vẫn giữ, có phục hồi trước |

Phần rèn luyện làm thùng đầy; phần giải trí và nghỉ làm thùng vơi theo độ đậm. Điểm xuất phát: "Rất mệt" → cao hơn một dải; đêm trước ngủ trong vùng du di hoặc dưới C1 → cao hơn một dải; hai điều kiện cùng xảy ra thì lấy mức cao hơn, không cộng dồn [MĐ]. Vận động không làm đầy thùng đầu óc (NT-02); tập mạnh tránh 1 giờ trước giờ ngủ (C5); màn hình giải trí không làm thùng vơi (NT-04). Gọi là "tải tích lũy", không gọi là "stress".

**Cách tính** (QD-51) [MĐ], đơn vị "phút tập trung":

```
mức thùng = mức trước
  + phút × độ đậm rèn luyện × hệ số loại tải   (đầu óc 1 · nhẹ 0,5 · thể chất 0)
  − phút × (độ đậm giải trí + độ đậm nghỉ) ÷ 3 (không xuống dưới 0)
```

- Màn hình giải trí (`dung_man_hinh = chinh`): không trừ phần giải trí. Khối học thuần và bài tập: 90/10/0. Ăn, nghỉ: 0/0/100. Chơi tự do: 0/100/0. Di chuyển: phần nghỉ theo F2.
- **Sức chứa mỗi ngày, ngoài giờ trường:** lớp 1–3 60 · lớp 4–5 90 · lớp 6–9 120 · lớp 10–12 180. Trẻ chưa vào lớp 1: chưa đặt.
- **Bốn mức:** dưới 50% Thoáng · 50–75% Đầy dần · 75–100% Gần đầy · từ 100% Đầy. Mức của ngày là mức cao nhất trong ngày.
- **Khởi điểm sau giờ trường:** 25% sức chứa nếu học hai buổi, 0 nếu học một buổi; cao hơn một dải thì cộng 25%. Ngày sau ngày Đầy bắt đầu ở 50%. Ngủ đêm đưa thùng về khởi điểm.
- Sức chứa và hệ số là số nội bộ để chạy thử, chưa có nghiên cứu; chỉnh theo phản hồi "Ổn / Hơi mệt / Rất mệt" của con.
- Ví dụ lớp 7, học hai buổi, học thêm Toán 90 phút rồi bài tập 70 phút: khoảng 115%, Đầy; ngày đó không thêm gì. Ngày có 45 phút đóng kịch và cùng khối bài tập: khoảng 49%, Thoáng.

Hỏi thăm "Rất mệt" không làm app tự đổi lịch: Pal đề xuất phương án nhẹ hơn cho ngày đó, bố mẹ duyệt (khớp G3).

### 5.8 Dải tuần và preset

Tối đa 2 ngày "Đầy" mỗi tuần, không liền nhau; ngày sau ngày "Đầy" bắt đầu ở "Đầy dần" [MĐ]. Preset (Thi cử, Nghỉ lễ, Hè) thay mặc định; sàn và ngưỡng cứng vẫn giữ.

### 5.9 Không xếp được

Không xóa, chỉ dời hoặc để sau, kèm lý do. Lịch cố định vượt phần rèn luyện-phát triển: hiện dòng trạng thái, đề xuất của Pal sang danh sách "chờ chỗ". Bố mẹ thêm lịch cố định mới làm hoạt động đang chạy hết chỗ: Pal đề xuất phương án rút theo thứ tự ngược của 5.12 (khám phá trước), bố mẹ chọn.

### 5.10 Hai phương án (QD-23)

Bản đề xuất lịch gồm **Cân bằng** và **Nhẹ** (tuần kiểm tra, con mệt). Pal chọn sẵn một, bố mẹ duyệt, con chọn cách làm (LT-07).

### 5.11 Khoảng trống dùng được và cách lấp (QD-31, QD-32, QD-33)

**Bước 1. Tính khoảng trống dùng được.** Khoảng hở trên lịch không phải thời gian trống:

```
khoảng trống dùng được
  = khoảng hở giữa hai khối
  − di chuyển (nếu hai khối ở hai địa điểm khác nhau, theo DV-B05)
  − đệm chuyển tiếp (thay đồ, cất đồ, chuẩn bị: 5–10 phút mỗi lần chuyển [MĐ])
  − phần sàn rơi vào khoảng đó (C2 phục hồi sau giờ học; nghỉ 15–30 phút giữa hai khối học thuần)
```

- Hai khối ở hai địa điểm khác nhau mà **chưa có thời gian di chuyển**: **tạm tính 15 phút mỗi chiều**, trừ khỏi khoảng hở rồi xét tiếp; hiện dòng nhắc bố mẹ (DV-R11, DV-R12, QD-85).
- Khoảng trống dùng được **âm** hoặc không đủ cho sàn (ví dụ tan học rồi đi thẳng học thêm, không đủ 15 phút phục hồi): dòng trạng thái cam kèm 1–2 phương án (ăn nhẹ trên đường, đổi giờ lớp, đổi người đưa đón). Không tự bỏ lớp, không tự rút sàn (C2).

**Bước 2. Xét 3 yếu tố** để biết nên lấp bằng gì:

| Yếu tố | Câu hỏi | Kết luận [MĐ] |
|---|---|---|
| **Độ căng** (thùng tải) | Con vừa xong khối rèn luyện, hoặc thùng đang "Gần đầy" trở lên? | Có → mặc định **để nghỉ**; nếu gợi ý thì chỉ hoạt động nhẹ, nghiêng giải trí |
| **Thời gian** | Khoảng trống dùng được dài bao nhiêu, so với thời lượng tối thiểu của hoạt động (cộng chuẩn bị, dọn dẹp, tắm nếu cần)? | Dưới 15′: chỉ chuyển tiếp · 15–30′: hoạt động ngắn, tự do (đọc truyện, vẽ phác, chơi tự do) · 30–45′: thêm hoạt động có cấu trúc ngắn (cờ, cắt dán) · trên 45′: mới có hoạt động thể chất (thường 30–45′ cộng tắm) |
| **Địa điểm** | Con đang ở đâu trong khoảng đó? | Ở nhà: kho hoạt động ở nhà · Gần trường hoặc lớp học thêm, giữa hai lịch ngoài nhà: chỉ hoạt động mang theo được, không cần dụng cụ lớn (đọc, vẽ vào sổ, đi bộ quanh khu, ăn nhẹ) · Đang trên đường: không gợi ý |

**Bước 3. Kết luận cho khoảng trống**, lấy mức thấp nhất mà ba yếu tố cho phép:

| Mức | Nghĩa | Tính vào giới hạn mỗi ngày |
|---|---|---|
| **Để nghỉ** | Không gợi ý gì | — |
| **Gợi ý ngắn, tự do** | 2–3 gợi ý nhẹ, không cam kết, không vào lịch như một hoạt động | Không |
| **Menu có cấu trúc** | 4–6 hoạt động theo 4.6 | Có |

**Giới hạn chống nhồi nhét** [MĐ]:
- **Chơi tự do** (QD-73) là giờ con tự chọn việc bất kỳ, kể cả chơi với bạn hay màn hình trong trần. Mục tiêu 1–2 giờ ngày đi học, 2–3 giờ ngày nghỉ. Dưới 1 giờ ở ngày đi học thì Pal không thêm việc khám phá và báo bố mẹ một dòng, gộp các ngày. Cao hơn mục tiêu ở ngày nghỉ thì giữ làm đệm.
- **Đề xuất xếp lại khi quá ít giờ chơi** (QD-75; `packages/algo/src/de-xuat.ts`): trung bình các ngày đi học dưới 1 giờ thì cảnh báo, kèm tối đa hai phương án **chờ bố mẹ duyệt**: (1) dời một buổi lớp học thêm sang cuối tuần rồi bớt hoạt động ở ngày còn dưới 1 giờ; (2) giữ giờ lớp, chỉ bớt hoạt động. Mỗi phương án ghi rõ việc đổi và số phút chơi từng ngày trước, sau.
  - [suy ra] Dời buổi ở ngày ít giờ chơi nhất, ưu tiên sáng thứ Bảy; bố mẹ hỏi trung tâm có ca đó không. Vẫn giữ đủ 3 ngày vận động mỗi tuần, bài tập và nếp. Chỉ gửi phương án làm con có thêm từ 5 phút chơi mỗi ngày.
  - Không phương án nào có tác dụng thì nói rõ: giờ trường, lớp và bài tập đã kín, chỉ bố mẹ bớt được (D5).
  - Lịch đang dùng giữ nguyên cho tới khi bố mẹ duyệt (QD-25).
- **Đề xuất bỏ giờ học tối** (QD-79; cùng file): ngày đi học đã có từ 2 giờ học thêm, xếp thử bỏ giờ học tối; ngủ sớm hơn từ 10 phút thì gửi đề xuất, nêu giờ ngủ trước và sau. Bố mẹ duyệt thì ghi `boHocToi` vào hồ sơ rồi xếp lại.
- Giữ phần **chơi tự do không lấp** mỗi ngày: ngày đi học ít nhất 30–45 phút, ngày nghỉ ít nhất 2 giờ. Gia đình ưu tiên phát triển thì phần này giảm trước, nhưng **không dưới 30 phút** mỗi ngày đi học (QD-53). Hè theo Family bar của gia đình cho ngày hè.
- **Cuối tuần** (QD-56, QD-61): hai khoảng tự chơi liền, một buổi sáng, một buổi chiều. Tối đa **5 việc mỗi ngày cho lớp 1–5, 6 việc từ lớp 6**, tính cả buổi của đợt, họp gia đình và lớp ngoài. Ít việc hơn nhưng mỗi việc dài hơn: kéo tới thời lượng dài nhất của kho (`s_max`, không quá 90 phút phần làm), việc cần tập trung vẫn không quá một phiên (F4). [suy ra] Nghỉ 15–30 phút giữa hai việc buổi chiều; không quá 2 buổi vận động một ngày; nghỉ trưa 45 phút đến lớp 5, 30 phút từ lớp 6; ưu tiên một việc ngoài trời buổi chiều.
- **Giờ học buổi tối cả tuần** (QD-62): cuối tuần cũng có, cho phiếu và học bổ sung, đặt sau bữa tối như ngày thường. Tối trước ngày đi học thêm phần **xem trước bài hôm sau**, con tự làm: lớp 1–3 5 phút, lớp 4–5 10 phút, từ lớp 6 15 phút [suy ra]. Ngày đã Đầy hoặc sát mức chơi tối thiểu thì bỏ phần này. Bố mẹ tắt được (DV-A14).
- **Giờ học ban ngày của ngày nghỉ** (QD-72), từ lớp 1: cuối tuần khoảng 2–3 giờ mỗi ngày, hè khoảng 4 giờ mỗi ngày thường, đã tính cả giờ học tối. Nội dung: đọc sách, tiếng Anh, dự án nhỏ, ôn nhẹ, con chọn thứ tự; không dạy thêm văn hóa cho tiểu học. [suy ra] Chia cụm tối đa hai phiên theo F4, nghỉ 10 phút ở giữa, mỗi buổi sáng, chiều, tối một cụm; không đặt vào giờ tự chơi giữ riêng, không làm thùng quá Gần đầy. Không đủ chỗ thì bớt, phần dư là giờ chơi.
- **Việc 5 phút mỗi ngày của đợt** (QD-61): đợt nào giáo trình có việc cố định mỗi tối (ví dụ thẻ hỏi đáp của TH-B1) thì đặt ngay sau giờ học tối, trừ ngày đã Đầy. Tiểu học làm cùng bố mẹ. Hết đợt thì thôi. Gia đình đặt thư giãn từ 45% trở lên thì không áp dụng.
- **Hoạt động tập thể cùng bố mẹ** (QD-68), để cả nhà gắn kết: mỗi cuối tuần ít nhất 1, thường 2 (mỗi ngày một), mỗi hoạt động 40–60 phút phần chơi. Trò lấy từ kho (đá bóng, khám phá công viên, truy tìm kho báu, nấu một món…; `packages/algo/data/choi-tap-the.v1.json`) và đổi theo tuần, hợp tuổi mọi con trong nhà. [suy ra] Ưu tiên chiều từ 15:30; không tính vào số việc tối đa; vẫn chừa ít nhất 2 giờ tự chơi.
  - **Chuyến dài** (cắm trại, tham quan) thường quá 60 phút: mỗi tháng gợi ý một lần, bố mẹ chọn thì Pal xếp lại ngày đó [suy ra].
  - **Bố mẹ không làm được** (đi làm xa, giờ cuối tuần không cố định; DV-B12): Pal xếp trò tương tự cùng ông bà hoặc người đang trông, và **hỏi mỗi tuần, vào thứ Năm** [suy ra]: "Cuối tuần này bố mẹ chơi cùng con được không?". Bố mẹ nhận lời ngày nào thì chỉ đổi ngày đó. Bố mẹ không trả lời thì giữ lịch thay thế, không nhắc lại trong tuần.
  - Bố mẹ vắng cả cuối tuần nhưng có mặt buổi tối: họp gia đình (4.9) dời sang một buổi tối trong tuần, rút còn khoảng 20 phút. Vắng cả tuần: báo và đề xuất gọi video.
  - Bố mẹ chưa nói gì: suy từ giờ bố mẹ ở nhà cuối tuần, ghi là giả định và hỏi.
- **Nhà đặt rèn luyện cao** (QD-66): bố mẹ **tự đặt** Rèn luyện của một loại ngày cao hơn mức mặc định từ 5 điểm phần trăm, và giải trí dưới 45%. Mức mặc định: ngày đi học 5%, cuối tuần 45%, hè 30%. Chỉ loại ngày đó thay đổi:
  - Nhận thêm **một việc** mỗi ngày: ngày đi học tiểu học 2, THCS trở lên 3; ngày nghỉ lớp 1–5 tối đa 6, từ lớp 6 tối đa 7. Ngày đi học ưu tiên hoạt động rèn mục tiêu của đợt.
  - Ngày nghỉ giữ **một** khoảng chơi liền sau bữa trưa thay vì hai. Buổi sáng nhường cho hoạt động.
  - Không đổi: giờ ngủ, giờ nghỉ giữa hai việc, sàn chơi 30 phút ngày đi học và 2 giờ ngày nghỉ, một ngày đi học không có việc của Pal. **Không thêm bài tập** (A5).
  - Mức cảnh báo và gửi đề xuất ngày đi học (QD-75) hạ từ 1 giờ xuống 30 phút, vì bố mẹ đã chủ động chọn (A2).
  - Chạm giới hạn mà chưa tới tỷ lệ đã đặt thì Pal nói rõ phần còn thiếu, không nhồi thêm.
- **Số hoạt động có cấu trúc** Pal đề xuất thêm mỗi ngày đi học: tiểu học 1, THCS 1–2, THPT 2. Con trống cả buổi chiều (từ 4 giờ [MĐ]) và thùng còn Thoáng hoặc Đầy dần thì thêm được một hoạt động nữa (D-105). Không tính lịch cố định, khối bài tập buổi tối, buổi nhóm B, nền sức khỏe và nếp sinh hoạt. Nếp sinh hoạt nhận biết bằng cờ `la_nep` (QD-43): `la_nep = true` thì không tính vào giới hạn này, nhưng vẫn chiếm giờ trên lịch và tính vào Family bar theo `khoi_lich`.
- **Thời lượng một buổi** khi so với khoảng trống = `s_min` + chuẩn bị + dọn dẹp + `phut_tam_sau` (chưa tính đi lại); dọn dẹp không gồm tắm.
- Không cắt ngắn hoạt động xuống dưới thời lượng tối thiểu để lấp chỗ. Biến thể ngắn 5–10 phút (`bien_the_ngan`) chỉ dùng khi bố mẹ hỏi.
- Ở chế độ tự xếp, các quy tắc trên chỉ hiện thành dòng trạng thái; bố mẹ quyết.

**Ví dụ:** tan học 16:00, học tiếng Anh 16:30 ở trung tâm.
- Chưa có thời gian di chuyển: 16:15–16:30 là đi đường (tạm tính), 16:00–16:15 để con nghỉ; có dòng nhắc bố mẹ.
- Bố mẹ trả lời 10–20 phút: Pal dùng 20 phút (cận trên). Còn 10 phút, chưa đủ 15 phút phục hồi (C2): dòng trạng thái cam kèm phương án. Không gợi ý gì trong khoảng này.

### 5.12 Thứ tự ưu tiên khi các khối tranh nhau (QD-35)

| Mức | Gồm | Ghi chú |
|---|---|---|
| 1 | **Sàn và lịch cố định**: ngủ, ăn, phục hồi sau giờ học; giờ học ở trường; học thêm, CLB đã đăng ký; **khối bài tập buổi tối** (việc cô giao làm trong khối này) | Khối bài tập buổi tối là lịch cố định hằng ngày, đặt cuối ngày theo G4 |
| 2 | **Buổi nhóm B** của đợt đang chạy | Xếp như một buổi học: cần khung đủ dài theo giáo trình, đặt khi thùng còn thoáng, không sát khối học thuần khác (5.4) |
| 3 | **Hoạt động đang giữa giai đoạn** | Bỏ một buổi làm đứt nhịp lộ trình (QD-28) |
| 4 | **Hoạt động con thích** | |
| 5 | **Khám phá**, nếm thử | |

Hoạt động không vừa khung bị dời sang ngày khác hoặc để sau, kèm lý do; khi phải rút, rút từ mức 5 lên.

**Không đủ giờ** (QD-53): bớt phần gia đình đặt tỷ lệ thấp nhất trong Family bar. Ngủ không xuống dưới sàn ở 5.3; chơi tự do không dưới 30 phút mỗi ngày đi học. Khối bài tập chỉ bớt khi bố mẹ đồng ý.

**Không trùng** (QD-53):
- **Trùng giờ:** không bao giờ có hai khối của cùng một con chồng giờ nhau.
- **Trùng nội dung:** hai hoạt động rèn cùng một việc theo cùng một cách trong cùng giai đoạn (ví dụ buổi của đợt và "Tự lập kế hoạch tuần" đều bắt con giữ bảng mục tiêu tuần) thì giữ buổi của đợt, hoạt động kia để sau.

**Hai con trùng người đưa đón** (cả hai đều ở mức 1): Pal không tự chọn con nào được ưu tiên.
1. Thử gom: lệch giờ hoặc gom địa điểm (ví dụ đưa con lớn lúc 16:45, đưa con nhỏ lúc 17:00).
2. Không gom được: đưa bố mẹ hai phương án (người khác đưa một con; đổi ca một lớp).
3. Hiện dòng trạng thái "trùng giờ đưa đón" cho đến khi bố mẹ chọn.

**Ví dụ** (bé An, lớp 3, thứ Ba, khung 17:00–18:30 ở nhà; bài cô giao nằm trong khối bài tập 19:30):
- 17:00–17:20 ăn nhẹ, nghỉ sau giờ học (mức 1).
- 17:20–17:50 buổi nhóm B của đợt giao tiếp, theo bài của giáo trình (mức 2).
- 17:50–18:05 nghỉ.
- Còn 25 phút: chưa đủ cho cờ vua (tối thiểu 20 phút + 10 phút bày và cất). Theo 5.11, khoảng 15–30 phút ngay sau một khối rèn luyện → để nghỉ hoặc gợi ý ngắn, tự do. Buổi cờ vua (mức 3) chuyển sang thứ Tư; vẽ tự do (mức 4) và chăm cây (mức 5) để ngày khác.

### 5.13 Kế hoạch dài: kiểm đều theo từng tuần (QD-52)

**Kế hoạch dài** là kế hoạch từ 1 tháng, có mục tiêu chính, chia thành chặng 3–5 tuần. Cuối mỗi chặng bố mẹ và con xem lại dấu hiệu rồi mới đi tiếp. Lịch tuần lấy từ chặng đang chạy.

**Kế hoạch chỉ được nhận khi tuần nào cũng đủ chỗ**, không chỉ đủ tổng số buổi. Ví dụ 8 buổi trong 1 tháng là 2 buổi mỗi tuần, đủ cả 4 tuần; không dồn 8 buổi vào 2 tuần.

1. Với mỗi tuần, liệt kê số buổi cần: nhịp mỗi tuần của từng hoạt động và buổi của đợt. Nếp hằng ngày (`la_nep`) không tính là buổi, vẫn chiếm giờ.
2. Đếm khung dùng được của tuần đó (5.11): đủ dài cho buổi, thùng chưa "Gần đầy", không lấn phần chơi tự do.
3. Gán từng buổi vào khung; hai buổi của cùng một hoạt động không cùng ngày.
4. Tuần bận biết trước (Tết, thi, đi xa) đánh dấu là tuần nghỉ, và cộng thêm tuần vào cuối kế hoạch.
5. Có tuần không đủ: Pal nêu tuần nào thiếu mấy buổi, rồi đề xuất theo thứ tự: giảm nhịp (không dưới `w_min`) → kéo dài số tuần → bớt hoạt động từ mức 5 lên (5.12). Không tự dồn buổi.
6. Khi đang chạy, một tuần lỡ thì bù tối đa 1 buổi ở tuần sau [MĐ]; lỡ nhiều hơn thì kéo dài chặng.

**Số mục tiêu chạy cùng lúc** (QD-91, chờ duyệt; thay quy định "mặc định một, tối đa hai"):

| Thời điểm | Mục tiêu chính (đợt kỹ năng mềm) | Mục tiêu kèm | Tổng |
|---|---|---|---|
| Năm học | 1 | 1, chỉ thứ Bảy hoặc Chủ nhật, 1 buổi mỗi tuần, kéo dài cả học kỳ | 2 |
| Hè, từ lớp 3 | 1 | 3: Thể chất 3 buổi, Đời sống 2 buổi, Trí tuệ 2 buổi mỗi tuần [MĐ] | 4 |
| Hè, lớp 2 trở xuống | 1 | 2 | 3 |
| Học kỳ 2 lớp 9, lớp 12 | theo lộ trình | 0 | 0–1 |

- **Mục tiêu kèm** là một hoạt động có đích rõ, lấy từ bài test của chính hoạt động đó ở tuổi con (`algo.cham-diem-theo-dai.md`). Chỉ dùng bài bố mẹ chấm được ở nhà.
- **Thứ tự chọn:** phần con đang yếu theo bài test → việc con thích → việc gần sở thích → xoay theo kỳ. Hoạt động phải hợp tuổi, hợp nhà, một buổi từ 20 phút [MĐ], và kho cho phép đủ số buổi mỗi tuần.
- **Hè** chọn mỗi nhóm một mục tiêu, Thể chất trước. Nhóm không có hoạt động hợp thì lấy thêm ở nhóm khác, trừ Thể chất. Mục tiêu kèm bắt đầu ngay tuần hè đầu tiên, không chờ đợt hè của giáo trình.
- **Hè ít việc thử, thêm buổi cho mục tiêu** (QD-92, chủ sản phẩm đồng ý 02/01/2027): giờ rèn luyện còn lại dành cho mục tiêu kèm trước, lần lượt từng mục tiêu, tới 5 buổi (Thể chất) hoặc 4 buổi (nhóm khác) mỗi tuần; được hơn mức tối đa của kho 1 buổi, trừ hoạt động cường độ mạnh [MĐ]. Sau đó mỗi tuần chỉ 4 việc thử khác nhau, lặp lại được; còn thiếu trên 45 phút so với phần Rèn luyện của ngày thì mở tới 6 [MĐ]. Phần còn lại để con chơi.
- **Môn dài học hè** (QD-94, chủ sản phẩm yêu cầu 02/01/2027): hoạt động có giáo án trên **16 buổi** là môn dài, vì năm học mỗi tuần chỉ có một buổi cuối tuần, một học kỳ không đủ [MĐ].
  - Năm học: không mở môn dài làm mục tiêu kèm. Con vẫn được chơi, thử môn đó. Việc con đang học dở, lớp con đã đăng ký và mục tiêu bố mẹ tự chọn thì giữ nguyên.
  - Hè: môn dài được ưu tiên trước môn ngắn khi con cần và thích như nhau. Nhịp 2 buổi mỗi tuần, trên 24 buổi thì 3 buổi, để gọn trong khoảng 12 tuần hè [MĐ].
  - Việc gấp không chờ hè: con có máy mới, tài khoản mới, hay chuyện vừa xảy ra thì làm ngay buổi liên quan.
  - Không áp dụng cho nếp hằng ngày, buổi dưới 20 phút, và môn học ở lớp theo lịch của lớp.
- **Không lặp** hoạt động hay bài test đã làm mục tiêu trong năm. Học kỳ sau đổi sang nhóm khác nếu có hoạt động hợp.
- **Không thêm giờ:** mục tiêu kèm thay chỗ việc thử, vẫn theo phần Rèn luyện của Family Bar. Không xếp được buổi thì thử hoạt động khác tối đa hai lần; vẫn không được thì bớt mục tiêu và báo lý do.
- Bố mẹ tự chọn hai mục tiêu thì mục tiêu thứ hai tính là một trong số này, và chỉ giữ khi **mọi tuần** đủ chỗ.
- Mã: `packages/algo/src/muc-tieu-kem.ts`, dùng trong lịch năm (`lich-nam.ts`). Gọi `xepLich` mà không gửi `mucTieu.kem` thì lịch như cũ.

**Thời gian bố mẹ muốn ngắn hơn đợt** (ví dụ 1 tháng, đợt 8 tuần): Pal đưa hai gói, bớt nội dung cho vừa thời gian, hoặc kéo dài cho đủ đợt.

---

### 5.14 Kế hoạch hai tháng và mốc xem lại (QD-54)

- Kế hoạch mặc định dài **8 tuần học**; tuần Tết, tuần đi xa không tính và được bù ở cuối.
- Cứ **2 tuần học** có một mốc: tuần 2 và 6 xem nhanh, tuần 4 hết chặng, tuần 8 kết thúc.
- Mỗi mốc ghi: bài của đợt đã học; vài dấu hiệu để bố mẹ nhìn; làm gì khi đã thấy và khi chưa thấy.
- Dấu hiệu của mục tiêu lấy từ mục "Cuối đợt, con có thể" của giáo trình. Dấu hiệu của hoạt động lấy từ `cach_nhan_biet_xong` của giai đoạn. Không tự viết dấu hiệu mới.
- Mốc chỉ để quyết định đi tiếp hay ở lại. **Không chấm điểm**, không so với trẻ khác. Chưa thấy dấu hiệu thì ở lại thêm 1–2 tuần và làm dễ hơn, không thêm buổi.

### 5.15 Lộ trình dài nhiều năm (QD-65)

Dùng khi bố mẹ có đích xa, ví dụ con lớp 1 và muốn đi du học năm 16 tuổi. Mã: `packages/algo/src/lo-trinh.ts`.

| Tầm nhìn | Chi tiết tới đâu |
|---|---|
| 2 tháng đầu | Lịch từng ngày (5.14) |
| Hết năm học này và năm sau | Đợt kỹ năng theo tháng |
| Xa hơn | Khung theo năm học: đợt dự kiến, mốc, thời điểm phải quyết |

- **Khung mỗi năm học:** 2 tuần an toàn đầu năm, bốn đợt trong năm, một đợt hè, lấy từ giáo trình đúng lớp của con. Đợt đầu năm dương lịch cộng 2 tuần Tết. Đợt học lần hai thì làm mức khó hơn.
- **Năm cuối cấp (lớp 5, lớp 9) để trống tháng 3–5** để ôn và bù. Bố mẹ tự thêm đợt vào chỗ trống được.
- **Kiểm độ phủ theo cấp:** hết mỗi cấp, năm kỹ năng ưu tiên cao đều phải có đợt. Đi sớm nên cấp cuối học dở thì thay một đợt thường của năm cuối.
- **Chuyên đề** (QD-82): chỉ chạy khi bố mẹ tự nhắc (LT-11). Mỗi chuyên đề có câu hỏi riêng ở `packages/algo/data/hoi-chuyen-de.v1.json`. Du học (CDE-01) đã có nội dung. Chuyển cấp (CDE-02, gồm vào lớp 6 trường chất lượng cao) mới có câu hỏi, **chưa có nội dung trong kho**: Pal hỏi tỉnh, xếp lịch và nói rõ kho chưa có thông tin tuyển sinh.
- **Đích du học** (chuyên đề CDE-01, chỉ khi bố mẹ nêu): tính lùi từ ngày nhập học. Mốc ở `packages/algo/data/lo-trinh-du-hoc.v1.json`. Lập danh sách trường và nộp hồ sơ trùng mùa ôn thi cuối cấp thì dời lên ba tháng đầu năm; nhận thư mời, visa theo hạn của trường và lãnh sự nên không dời. Hè trước khi đi học quản lý tiền và sống xa nhà.
- **Tuổi đi** (QD-67): bố mẹ không nêu thì lấy **18 tuổi** (vào đại học) và hỏi lại. Đi sớm hơn thì các mốc dời lên và nhắc yêu cầu người giám hộ.
- **IELTS** (QD-67): kết quả có giá trị 2 năm và khuyên thi từ 16 tuổi, nên không xếp thi sớm. Đi năm 18 tuổi: thi lần đầu hè lớp 11, thi lại đầu lớp 12. Đi năm 16 tuổi: con chưa đủ 16 khi nộp hồ sơ, nên nhắc bố mẹ hỏi trường nhận bài thi nào (bài của trường, B2 First hay IELTS). Nguồn ở hàng đợi CK, chưa kiểm chứng độc lập.
- **Lớp 11** để con tự chọn đợt và thời điểm, theo giáo trình THPT.
- **Không khóa hướng sớm:** trước lớp 10 vẫn giữ vòng trải nghiệm rộng (L3-06). Có thời điểm hỏi lại con có muốn đi không, và luôn có phương án đi muộn hơn hoặc học trong nước.
- Xem lại lộ trình mỗi 6 tháng. Dữ kiện về visa, học phí, điều kiện đầu vào phải tra lại khi tới gần, không dùng số tra sớm nhiều năm.

## 6. Vòng đời hoạt động: giai đoạn, mục tiêu, khi nào đổi (QD-28)

Mỗi hoạt động (hoặc biến thể) có **lộ trình nhiều giai đoạn**. Mỗi giai đoạn có:

| Trường | Ví dụ: cờ vua, giai đoạn 1 |
|---|---|
| Mục tiêu giai đoạn | Biết hết các quân, cách đi của từng quân, luật chơi cơ bản |
| Nhịp mặc định | 3 buổi/tuần |
| Thời lượng dự kiến | 3 tuần |
| Thời lượng mỗi buổi | tối thiểu – thường – tối đa, theo cấp học [MĐ]; ví dụ lớp 1–3: 20 – 30 – 45 phút |
| Chuẩn bị, dọn dẹp | ví dụ 5 phút bày và 5 phút cất bàn cờ (dọn dẹp không gồm tắm; tắm ở `phut_tam_sau`) |
| Số buổi của giai đoạn | nhịp × số tuần, không lưu riêng |
| Cách nhận biết xong | Mục tiêu quan sát (L3-04): bố mẹ hoặc con xác nhận; điểm bài test theo QD-88. Thể chất và hoạt động chiều sâu dài hạn: mốc kỹ năng của môn (ví dụ bơi: nổi được → 25 m → đủ kiểu; võ: cấp đai), lộ trình có thể kéo dài nhiều năm (D-90) |
| Giai đoạn tiếp theo | Giai đoạn 2: chơi trọn ván, tự giải thế cờ đơn giản |

**Pal chỉ gợi ý đổi** khi có một trong ba điều kiện:
1. **Có yêu cầu:** bố mẹ hoặc con đề xuất đổi (QD-04).
2. **Xong mục tiêu giai đoạn:** Pal gợi ý giai đoạn tiếp theo, hoặc một hoạt động tiếp theo từ menu (có thể ở cấp độ xám khác).
3. **Qua mốc tìm hiểu và có tín hiệu không hợp** (con không muốn tiếp, khi khó thì bỏ, sổ trải nghiệm cho thấy không quay lại): Pal đề xuất đổi biến thể trước, rồi mới đổi hoạt động. Một lần không thích không có nghĩa là không hợp cả lĩnh vực.

**Mốc tìm hiểu** (QD-41): mỗi biến thể có `moc_tim_hieu` = 1 buổi hiểu luật + 2–3 buổi chơi (mặc định 3; 4 với hoạt động có huấn luyện viên hoặc luật phức tạp) [MĐ].
- Đếm từ buổi đầu tiên con làm biến thể đó, không đếm lại ở mỗi giai đoạn.
- Trước mốc, Pal không đề xuất đổi, trừ khi bố mẹ hoặc con yêu cầu, hoặc có lý do an toàn, sức khỏe.
- Sang giai đoạn sau, Pal chỉ đề xuất đổi khi có yêu cầu hoặc tín hiệu không hợp lặp lại 2 lần [MĐ].
- Biến thể theo khóa (`chu_ky_thay_doi = khoa`): qua mốc vẫn được đề xuất, đổi áp dụng khi hết khóa.

Đổi được áp dụng từ buổi kế tiếp, tuần sau hoặc tháng sau, tùy chương trình (QD-05). **Nếm thử tháng đầu** là trường hợp riêng: 1 buổi hiểu luật + 1 buổi chơi; con muốn làm tiếp thì chuyển sang giai đoạn 1 và đếm mốc tìm hiểu từ đầu.

**Biến thể chưa có giai đoạn** (84 biến thể mặc định ngoài 20 hoạt động thí điểm, QD-45, và 28 biến thể thêm 25/12): coi như một giai đoạn mở, nhịp theo `w_min`–`w_max`, thời lượng theo `s_min`–`s_max`; nhật ký ghi rõ để báo kho. Nhịp và thời lượng của giai đoạn là nguồn chính cho số buổi mỗi tuần và độ dài mỗi khối trong lịch.

---

## 7. Tình huống đặc biệt

### 7.1 Nhà có hai con trở lên (QD-24)

- Xếp **một lịch gia đình** chung cho các con, mỗi con vẫn có hồ sơ, vùng tuổi, thùng tải riêng.
- **Ưu tiên hoạt động nhóm, tập thể** mà các con cùng làm được, và bố mẹ tham gia được nếu có mặt (ví dụ HD02-12, HD01-15). Chọn biến thể hợp cả hai tuổi, hoặc giao vai khác nhau theo tuổi.
- **Đưa đón:** một người lớn không ở hai nơi cùng lúc; gom hoạt động theo địa điểm và giờ; tính đủ thời gian đưa con này rồi quay lại đón con kia. Trùng giờ đưa đón xử lý theo 5.12.
- Giữ **thời gian riêng** 10–15 phút/ngày cho từng con (5.5).

### 7.2 Ngày bị phá vỡ giữa chừng (QD-25)

Khi có thay đổi đột xuất (con ốm nhẹ, trời mưa, lớp học thêm nghỉ, về sớm hoặc muộn):

1. **Pal đề xuất lịch mới cho ngày hôm đó và gửi bố mẹ duyệt.** App không tự đổi lịch; lịch đã duyệt giữ nguyên cho đến khi bố mẹ duyệt.
2. **Mặc định của bản đề xuất khi có thêm thời gian trống:** kéo các việc buổi tối (khối bài tập, tắm) lên trước, đẩy thời gian rảnh xuống buổi tối. Ngoại lệ: nếu sau đó còn hoạt động vận động cần tắm lại thì giữ tắm sau vận động.
3. Nếu không kéo lên được: đề xuất biến khoảng trống thành **chơi tự do**.
4. Bố mẹ duyệt, sửa, hoặc tự đề xuất lịch khác.
5. Trong lúc chờ duyệt, khung bị hủy hiện là khoảng trống; Pal không tự xếp gì vào đó.

Bản đề xuất vẫn giữ sàn, ngưỡng cứng và quy tắc khoảng trống (5.11): phục hồi sau giờ học trước khối bài tập (C2); màn hình giải trí dồn xuống tối vẫn phải kết thúc trước giờ ngủ ít nhất 60 phút (C6); không tập mạnh sát giờ ngủ (C5); thời gian về nhà khi lớp nghỉ được tính đủ. Con ốm: áp dụng thêm quy tắc sức khỏe (mục S) và chỉ giữ việc cô giao có hạn.

Vì cần bố mẹ phản hồi nhanh, đề xuất này đi kèm **một thông báo** (khác với dòng trạng thái, vốn không gửi thông báo).

### 7.3 Hè (QD-26)

| Hướng | Pal làm gì |
|---|---|
| Gửi trung tâm, CLB hè | Gợi ý từ bảng CLB (CLB hè bán trú, quản lý học sinh hè tại trường, trại hè, lớp năng khiếu hè), kèm danh sách điều nên hỏi (R8). Lưu ý quy định hè không dạy thêm văn hóa cho tiểu học |
| Ở nhà cả ngày | Đề xuất lịch cả ngày theo chế độ trông từng khung và tỷ lệ Hè của Family bar (Học tập 35%, khoảng 4 giờ, gồm đọc sách, tiếng Anh, dự án, ôn nhẹ; QD-71, QD-72); vẫn giữ 2–3 giờ chơi tự do. Thứ Bảy, Chủ nhật theo tỷ lệ cuối tuần. Từ lớp 1, ngày thường còn thiếu trên 30 phút rèn luyện và buổi sáng chưa có lớp nào thì **gợi ý một lớp hè 2–3 buổi sáng mỗi tuần** (QD-76): nêu tối đa 3 lớp có người dạy, hợp tuổi, lớp trong nhà trước vì nắng [suy ra], kèm khung còn trống. Không tự thêm vào lịch (E2); bố mẹ đăng ký rồi báo giờ thì lớp chỉ nằm trong các tuần hè |
| Về quê với ông bà | Người giám hộ là ông bà (chế độ `nguoi_trong`). Lịch nhẹ hơn; gợi ý bộ hoạt động hợp môi trường quê và hoạt động tự chơi mang theo. Bố mẹ ở xa vẫn xem được lịch |

Các hướng có thể nối nhau trong hè. Bố mẹ quyết.

### 7.4 Trẻ lớn hơn (QD-27, QD-30)

- Từ THCS (theo 4.0), con được **đề xuất môn học, hoạt động** và **đề xuất chỉnh sửa lịch** của mình.
- Con **không tự xếp toàn bộ lịch** và **không tự áp dụng chỉnh sửa**: mọi đề xuất của con đi qua bố mẹ duyệt.
- Đề xuất của con được xét như mọi hoạt động: lớp cứng, vùng tuổi, dải yếu tố, thùng tải, khoảng trống, thứ tự ưu tiên.

---

## 8. Phản hồi và quyền quyết định

**Phản hồi:**
- Hỏi thăm sau giờ học đặt điểm xuất phát thùng tải.
- Sổ trải nghiệm (L3-07) và xác nhận mục tiêu giai đoạn cập nhật nét con thích, hỗn hợp cá nhân, giai đoạn hoạt động.
- Di chuyển thực tế lâu hơn đã khai nhiều lần (DV-D05): Pal hỏi bố mẹ có muốn sửa thời gian di chuyển không.
- Con muốn đổi → đề xuất, bố mẹ duyệt (QD-04, QD-30).

| Ai | Làm gì |
|---|---|
| Bố mẹ | Chọn từ menu; duyệt mọi bản đề xuất lịch; được sửa tay cả phần chạm sàn (trên ngưỡng cứng); duyệt mọi đề xuất của con |
| Pal | Kiểm đầu vào; gợi ý cho khoảng trống; đề xuất lịch (subscribe), kể cả khi có thay đổi đột xuất; cảnh báo bằng dòng trạng thái. **Không tự đổi lịch** |
| Con | Đề xuất hoạt động và chỉnh lịch (từ THCS); chọn cách làm trong phương án bố mẹ đã duyệt; xác nhận xong buổi |

| Tính năng | Subscribe | Không subscribe |
|---|---|---|
| Tư vấn, gợi ý cho khoảng trống | Có | Có, giới hạn số lần |
| Family bar, đề xuất lịch tự động, hai phương án | Có | Không |
| Tự xếp lịch bằng tay | Có | Có |
| Đề xuất lịch khi có thay đổi đột xuất | Có | Không; chỉ dòng trạng thái |
| Dòng trạng thái | Theo Family bar | Theo Standard bar |

---

## 9. Quyết định đã chốt (chủ sản phẩm, 09–14/12/2026)

| Mã | Quyết định |
|---|---|
| QD-01 | Lịch cố định (ở trường, học thêm) đặt trước, đề xuất của Pal sau (chi tiết thứ tự: QD-35) |
| QD-02 | Chưa có sở thích: tháng đầu nếm thử mỗi lĩnh vực một chút, đổi liên tục |
| QD-03 | Tải tích lũy tính theo tuần; cho phép vài ngày nặng nếu tổng thể cân đối |
| QD-04 | Con muốn → quy trình đề xuất, bố mẹ duyệt |
| QD-05 | Thay đổi áp vào buổi kế tiếp / tuần sau / tháng sau, tùy chương trình hoặc số buổi tối thiểu |
| QD-06 | Tải và trạng thái của trẻ thuộc lớp xếp lịch, không thuộc lớp gợi ý |
| QD-07 | Không chấm cứng hoạt động là "rèn luyện" hay "giải trí"; dùng hỗn hợp |
| QD-08 | Không dùng điểm tổng; dùng dải theo từng yếu tố |
| QD-09 | Giữ khung ô của luật Q, bỏ tỷ lệ cứng; ô "bù" thay bằng nhóm B theo đợt |
| QD-10 | Family bar và tự động xếp lịch là tính năng của tài khoản subscribe |
| QD-11 | Bố mẹ chốt lịch cuối cùng; Pal gợi ý và cảnh báo |
| QD-12 | Giữ sàn là việc của công cụ tự động xếp lịch; bố mẹ sửa tay thì chỉ cảnh báo (trên ngưỡng cứng, QD-34) |
| QD-13 | Không subscribe: có tư vấn hoạt động, giới hạn số lần; không tự xếp lịch hộ |
| QD-14 | Standard bar theo tuổi do app quy định; mặc định của Family bar; căn cứ cảnh báo khi không subscribe |
| QD-15 | Sửa tay dưới sàn → một dòng trạng thái trong trang chỉnh sửa lịch; không alert hằng ngày |
| QD-16 | Family bar là tỷ lệ, app quy ra giờ; hỗn hợp tính theo phần trội; tối đa 2 ngày "Đầy"/tuần, không liền nhau; chơi cùng 10–15 phút/ngày |
| QD-17 | Standard bar có vùng du di cho sàn; làm tăng tải, không được kéo dài |
| QD-18 | Không đặt hai khối học thuần cạnh nhau; nếu phải xếp thì nghỉ 15–30 phút; tính vị trí và di chuyển |
| QD-19 | Vùng du di tính theo sàn của từng tuổi, hẹp hơn ở THPT, không xung đột Family bar |
| QD-20 | Di chuyển không tính là nghỉ; phần nghỉ khoảng 20–30%, cao hơn khi có người đèo |
| QD-21 | Cách dẫn gợi ý theo lứa tuổi như bảng 4.0 |
| QD-22 | Gợi ý nhiều hoạt động cho mỗi khung giờ để bố mẹ chọn, thay vì chọn hộ một |
| QD-23 | Hai phương án lịch: Cân bằng và Nhẹ |
| QD-24 | Nhà nhiều con: ưu tiên hoạt động nhóm, tập thể, có bố mẹ tham gia nếu được; tính người đưa đón; hạn chế di chuyển dài |
| QD-25 | Thay đổi đột xuất: **Pal đề xuất lịch mới cho phụ huynh duyệt, app không tự đổi lịch**; mặc định kéo việc buổi tối lên trước (trừ khi còn vận động cần tắm lại), đẩy thời gian rảnh xuống tối, hoặc chơi tự do |
| QD-26 | Hè: gợi ý trung tâm học hè, xếp lịch cả ngày, hoặc về quê với ông bà, tùy tuổi và điều kiện gia đình |
| QD-27 | Trẻ lớn hơn tự đề xuất môn học, hoạt động, chỉnh sửa lịch; không tự xếp toàn bộ lịch |
| QD-28 | Chỉ đổi sang hoạt động mới khi có yêu cầu, hoặc mục tiêu giai đoạn đã xong; hoặc sau số buổi tối thiểu thì mới đề xuất |
| QD-29 | Kỹ năng nhóm B "đang cần" xác định theo đợt giáo trình của học kỳ (UT-R03) |
| QD-30 | Tạm thời, mọi chỉnh sửa của con phải qua bố mẹ duyệt, ở mọi cấp học |
| QD-31 | Mỗi hoạt động có thời lượng tối thiểu mỗi buổi; chỉ xếp vào khoảng trống đủ thời lượng đó |
| QD-32 | Thời gian di chuyển phải hỏi phụ huynh; khoảng hở giữa hai khối không được coi là thời gian trống |
| QD-33 | (CH-18) Lấp khoảng trống theo 3 yếu tố: **độ căng** (vừa rèn luyện xong → nghỉ tự do là mặc định), **thời gian** (hoạt động thể chất thường 30–45 phút, không hợp khoảng 30 phút; khoảng ngắn chỉ gợi ý hoạt động tự do, ngắn), **địa điểm** (không gợi ý chăm cây khi con đang ở gần lớp học thêm). Duyệt các mốc 15 / 30 / 45 phút, ba mức kết luận và giới hạn chống nhồi nhét ở 5.11 |
| QD-34 | Ăn uống và vệ sinh nằm ngoài tỷ lệ Family bar. **Ngủ nằm trong**, bố mẹ được giảm cho trường hợp đặc biệt (ôn thi, con lớn lên), có cảnh báo, nhưng không dưới **ngưỡng cứng**: tiểu học 8 giờ, THCS 7 giờ, THPT 6 giờ. Bố mẹ đã đặt dưới mức khuyến nghị thì công cụ không trừ thêm vùng du di |
| QD-35 | Thứ tự ưu tiên khi các khối tranh nhau (5.12): (1) sàn và lịch cố định, gồm **khối bài tập buổi tối** (việc cô giao làm trong khối này); (2) **buổi nhóm B**, xếp như một buổi học vì có độ căng và cần khung đủ dài; (3) đang giữa giai đoạn; (4) con thích; (5) khám phá. Hai con trùng người đưa đón: thử gom, không được thì đưa bố mẹ hai phương án |
| QD-36 | Tiêu chí đạt cho môi trường kiểm thử (mục 13): an toàn là điều kiện bắt buộc; ngoài ra phù hợp nhu cầu phụ huynh (định hướng, time budget), lịch thông minh và triển khai được, gợi ý đa dạng |
| QD-37 | (11/12) Bỏ hẳn nhãn tải một giá trị (F2 cũ: cao / vừa / thấp / phục hồi), thay bằng hỗn hợp (phương án A). Dữ liệu kho được dựng lại theo phương án này |
| QD-38 | (11/12) J6 giữ nguyên: hết giai đoạn tạm thời thì tự về lịch trước giai đoạn; không trái QD-25 vì bố mẹ đã duyệt ngày kết thúc |
| QD-39 | (11/12, D-89) Thông tin sức khỏe của con chỉ nhận từ bố mẹ (khai trong hồ sơ hoặc kể trực tiếp); không nội suy từ bất kỳ dữ liệu nào khác. BMI chỉ để gợi ý hỏi bác sĩ, không tự đặt cờ |
| QD-40 | (11/12, D-90) Bỏ thang 4 cấp; kỹ năng và hoạt động đánh giá bằng mốc mục tiêu do bố mẹ xác nhận (bảng mục tiêu luồng 3; lộ trình giai đoạn). Thể chất, hoạt động chiều sâu theo mốc kỹ năng của môn |
| QD-41 | (14/12, D-91) Mốc tìm hiểu thay số buổi tối thiểu: 1 buổi hiểu luật + 2–3 buổi chơi; 4 quy tắc đi kèm ở mục 6 |
| QD-42 | (14/12, D-92) Người cùng chơi là chiều riêng (`nguoi_cung_choi`), không phải nét; nét chính chỉ chứa nét nội dung; nét hình thức chỉ dùng ở cấp tương đồng 6 |
| QD-43 | (14/12, D-93) Cờ `la_nep`: nếp hằng ngày không tính vào giới hạn hoạt động có cấu trúc mỗi ngày (5.11) |
| QD-44 | (14/12, D-94) C6 chỉ áp cho `dung_man_hinh = chinh`; `mot_phan` không bị cấm trước giờ ngủ |
| QD-45 | (14/12, D-95) Chạy thử trên dữ liệu nháp; không dựng bộ hồ sơ trong kho (môi trường kiểm thử tự sinh hồ sơ); biến thể ngoài thí điểm điền tối thiểu |
| QD-46 | (16/12, D-96) Pal gọi thuật toán qua hợp đồng theo **loại tư vấn** (7 loại, `algo.hop-dong-pal-thuat-toan.md`): mỗi loại có trường bắt buộc, tùy chọn, đầu ra riêng; trường ngoài hợp đồng bị bỏ qua và ghi nhật ký, Pal không hỏi trường mà loại đó không dùng. Môi trường kiểm thử dùng đúng các hợp đồng này |
| QD-48 | (24/12, D-97, D-98) Hoạt động nối với Target phát triển qua ba vai trò Primary, Supporting, Suggested ("Gợi ý bổ trợ", chỉ để gợi ý). Component suy từ Target. Giữ cơ chế nét. Mục tiêu cũ (`targets`, Gốc / Nhánh) đã bỏ khỏi kho. Cách đọc: Phụ lục A.2 mục 14–16 |
| QD-49 | (25/12, D-103) Trẻ nào cũng có Mục Tiêu Phát Triển, kể cả lớp 1–3 và trước lớp 1; bố mẹ không nêu thì lấy mốc của cấp học và nói rõ. Bỏ "chỉ khi bố mẹ chọn đợt" ở bảng 4.0 |
| QD-50 | (25/12, D-103) Mỗi khoảng trống có một hoạt động đề xuất kèm vài lựa chọn gần giống và khác hơn để con chọn |
| QD-51 | (25/12, D-104) Công thức và sức chứa thùng tải (5.7) làm mặc định để chạy thử |
| QD-52 | (25/12, D-104) Kế hoạch dài phải đủ chỗ ở từng tuần, không chỉ đủ tổng số buổi (5.13); đợt dài hơn thời gian bố mẹ muốn thì đưa hai gói |
| QD-53 | (25/12, D-103 đến D-105) Không trùng giờ, không trùng nội dung. Thiếu giờ thì bớt phần gia đình ưu tiên thấp nhất; chơi tự do không dưới 30 phút mỗi ngày đi học |
| QD-54 | (25/12, D-107) Kế hoạch mặc định 2 tháng, có mốc xem lại (5.14) |
| QD-55 | (25/12, D-107) Dùng ngân sách tháng; con thích mà chưa có đồ thì đề xuất mua (4.8) |
| QD-56 | (25/12, D-107) Cuối tuần khoảng 2 giờ tự chơi chia sáng, chiều; còn lại có hoạt động (5.11) |
| QD-57 | (25/12, D-107) Buổi cần tập trung không dài hơn một phiên học ở nhà của lớp (trừ hoạt động có giáo án, QD-93) (F4: 30, 40, 45 phút, chưa tính chuẩn bị và dọn). Trẻ nhỏ dùng biến thể ngắn hơn |
| QD-58 | (25/12, D-107, đóng CH-19) Mỗi trụ cột có ít nhất một việc nhẹ 5–15 phút. [suy ra] Áp từ kế hoạch 8 tuần, vì 2 tháng là độ dài mặc định |
| QD-59 | (25/12, D-108; **duyệt 26/12, D-117**) **Tuổi Phù Hợp**: khoảng tuổi app tự gợi ý hoạt động, tách khỏi tuổi bắt đầu. Ngoài khoảng vẫn làm được khi con thích hoặc bố mẹ chọn. Đã nhập kho (`tuoi_phu_hop_tu`, `tuoi_phu_hop_den`); biến thể có tuổi riêng thì theo biến thể |
| QD-60 | (25/12, D-108) Ngân sách tháng còn dư: app gợi ý tối đa một lớp có phí mỗi hai tháng, bố mẹ quyết (4.8). Chưa có trong code |
| QD-61 | (25/12, D-109) Cuối tuần tối đa 5 việc mỗi ngày cho lớp 1–5, 6 việc từ lớp 6, mỗi việc dài hơn. Xếp cả việc 5 phút mỗi ngày của đợt, trừ ngày đã Đầy (5.11) |
| QD-62 | (25/12, D-109) Cuối tuần có giờ học buổi tối như ngày thường, cho phiếu và học bổ sung. Khuyến khích con tự xem trước bài hôm sau (5.11) |
| QD-63 | (25/12, D-109) Trước khi xếp phải biết con đã có kỹ năng nào; thiếu thì hỏi lại và đưa danh sách thử nhanh. Từ 6 tuổi, câu về bơi là bắt buộc (4.9). Mốc bơi thuộc nhóm sinh tồn (UT-A04) |
| QD-64 | (25/12, D-109) Mọi kỹ năng bắt buộc theo tuổi có chỗ trên lịch mỗi tuần, phần lớn gộp vào họp gia đình (4.9) |
| QD-65 | (25/12, D-110) App lập lộ trình dài nhiều năm theo đích của bố mẹ; năm cuối cấp để trống tháng 3–5, bố mẹ tự thêm được (5.15) |
| QD-66 | (25/12, viết lại và **duyệt 27/12**, D-111) Bố mẹ tự đặt Rèn luyện cao hơn mặc định từ 5 điểm phần trăm thì loại ngày đó nhận thêm một việc, ngày nghỉ giữ một khoảng chơi liền thay vì hai; sàn chơi, ngủ, nghỉ, bài tập giữ nguyên (5.11) |
| QD-67 | (25/12, D-112) Đích du học không nêu tuổi thì lấy 18 tuổi và hỏi lại; lộ trình ghi rõ thời điểm thi IELTS (5.15) |
| QD-68 | (25/12, D-113) Cuối tuần có 1–2 hoạt động tập thể cùng bố mẹ, mỗi hoạt động 40–60 phút, cho mọi trẻ. Bố mẹ không làm được hoặc không cố định được thì xếp thay thế và hỏi lại mỗi tuần (5.11) |
| QD-70 | (26/12, D-116) Family bar: ngủ và sinh hoạt đứng riêng, phần còn lại là 100% chia Học tập / Rèn luyện / Giải trí. Cả giờ ở trường là học tập; học thêm là rèn luyện; chơi tự do kể cả màn hình là giải trí. Thay phần "ngủ nằm trong Family bar" của QD-34 (ngưỡng cứng giờ ngủ giữ nguyên) |
| QD-71 | (26/12, D-116) Tỷ lệ mặc định: ngày đi học lớp 1–3 75/5/20, từ lớp 4 80/5/15; cuối tuần 20/45/35; hè 35/30/35. Dùng tỷ lệ, hiển thị ra giờ. Rèn luyện cuối tuần 45% **tạm giữ** làm mức hướng tới, phần thiếu để con chơi (D-118) |
| QD-72 | (26/12, D-116) Cuối tuần học khoảng 2–3 giờ mỗi ngày, hè khoảng 4 giờ, phần còn lại cho chơi làm đệm |
| QD-73 | (26/12, D-116) Chơi tự do 1–2 giờ ngày đi học, 2–3 giờ cuối tuần và hè. Màn hình nằm trong đó |
| QD-74 | (26/12, D-118) Thanh Family bar hiện cả Sinh hoạt, phần trăm tính trên giờ thức, kèm số giờ, để bố mẹ hình dung thời gian thật. Cách đặt tỷ lệ giữ như QD-70 |
| QD-75 | (26/12, D-118) Ngày đi học trung bình dưới 1 giờ chơi: cảnh báo bố mẹ và gửi đề xuất xếp lịch để duyệt; app không tự đổi |
| QD-76 | (26/12, D-118) Hè ở nhà thiếu rèn luyện thì gợi ý thêm một lớp hè 2–3 buổi sáng mỗi tuần, bố mẹ quyết |
| QD-77 | (27/12, D-120) Đầu vào gom theo 4 chủ đề. Bắt buộc: tuổi, sức khỏe, giờ học, lớp học thêm, con ở với ai. Mục khác hỏi rồi mà bố mẹ chưa rõ thì vẫn xếp lịch và đề xuất. Thêm khả năng học tập (môn khó xếp lúc con tỉnh táo nhất) và vấn đề hiện tại (hỏi hay gặp lúc nào rồi mới chọn kỹ năng) |
| QD-78 | (27/12, D-121) Hoạt động con thích mà kho ghi là có rèn mục tiêu đang theo thì xếp trước các việc hỗ trợ khác và tính là một việc hỗ trợ. Hoạt động con thích nhưng không rèn mục tiêu: giữ thứ tự cũ, con vẫn tự chọn chơi trong giờ chơi tự do |
| QD-79 | (27/12, D-121) Lịch bố mẹ cung cấp là lịch cố định: được đề xuất, không tự thay đổi. Thêm đề xuất bỏ giờ học buổi tối ở ngày đã học thêm từ 2 giờ khi việc đó giúp con ngủ sớm hơn ít nhất 10 phút |
| QD-80 | (27/12, D-121) Con thích chơi với bạn thì ưu tiên hoạt động nhóm trong các việc hợp như nhau |
| QD-81 | (27/12, D-121) Con cận (bố mẹ khai): không tự gợi ý việc nhìn màn hình là chính, ưu tiên ngoài trời |
| QD-82 | (27/12, D-121) Thông tin mà chuyên đề bố mẹ nhắc tới cần đến (ví dụ tỉnh, khi nhắm trường chất lượng cao) thì phải hỏi lại. Thông tin thiếu mà không quan trọng thì giả định và ghi rõ (DV-R05) |
| QD-83 | (27/12, D-121) Nội dung kho chưa có thì ghi vào bảng thiếu sót để bổ sung dần trong open beta: `Database-design-document/spec-bang-thieu-sot-kho.md` |
| QD-84 | (28/12, D-122, **chờ duyệt**) Lớp bố mẹ đã khai luôn được giữ: ngày có lớp buổi sáng con dậy trước giờ rời nhà 45 phút, có báo cho bố mẹ. Chưa khai giờ ngủ thì giờ dậy giả định không muộn hơn 7:00, kể cả con học ca chiều |
| QD-85 | (28/12, D-123, đã duyệt) Chưa rõ thời gian đi lại thì **tạm tính 15 phút mỗi chiều**, ghi rõ trên khối đi đường và nhắc bố mẹ một dòng cho mỗi con. Thay phần khóa khoảng hở của QD-32 |
| QD-86 | (30/12, D-124, đã duyệt) **Mục tiêu theo từng trẻ.** Thứ tự chọn: bố mẹ chọn → điều bố mẹ lo → kỹ năng con còn yếu (DH-01 hoặc mốc xem lại chưa thấy dấu hiệu) → lịch của cấp học. Khi bố mẹ chưa nêu, app đưa 2–3 mục tiêu kèm lý do: kỹ năng còn yếu, lịch cấp học, hoàn cảnh (vừa vào hoặc sắp sang cấp mới, tự ở nhà, từ 4 buổi học thêm mỗi tuần), điều con thích, kỹ năng còn lại. Hỏi điều con thích và điều bố mẹ lo trước câu này. Bố mẹ nói "Pal cứ chọn" thì lấy mục đầu |
| QD-87 | (30/12, chờ duyệt cùng bố cục báo cáo) **Lịch năm đầu và mục tiêu tới hết lớp 12.** Lịch 52 tuần nối từ các đoạn, mỗi mục tiêu một đoạn; chỉ đoạn đầu là lịch để làm theo, các đoạn sau là dự kiến. Mục tiêu đang chọn chạy ngay, đợt bị thay chuyển sang chỗ khác cùng cấp học. Lớp 11 app đề xuất sẵn đợt, con đổi được. Mã: `packages/algo/src/lich-nam.ts`. Chưa nối vào app |
| QD-88 | (01/01/2027, D-125, đã duyệt) **Chấm điểm theo dải.** Thay phần "không chấm điểm" của QD-40. Điểm 1,0–5,0 từng Component; phần chưa đạt được thêm buổi, phần đạt tốt thì app không tự thêm việc rèn lại. Quy tắc đầy đủ: `algo.cham-diem-theo-dai.md` |
| QD-89 | (01/01/2027, D-126, đã duyệt) **Môn cần đồ riêng.** Biến thể cần đồ nhà chưa chắc có (hiện chỉ HD01-23:tui_khi) chỉ xếp khi `doDaCo` có mã biến thể hoặc mã hoạt động; nhà đã có thì biến thể đó đứng trước biến thể mặc định. App vẫn gợi ý mua, bố mẹ quyết |
| QD-90 | (01/01/2027, D-127, chủ sản phẩm duyệt) **Bài test cho mọi hoạt động.** Sáu loại bài, mỗi loại một cách tính điểm; điểm ngoài Thân-03, Thân-04 chỉ được chấm và lưu, chưa đổi lịch. Quy tắc: `algo.cham-diem-theo-dai.md` mục 6 |
| QD-91 | (01/01/2027, D-128, chờ duyệt) **Số mục tiêu theo thời điểm trong năm.** Năm học: 1 mục tiêu chính và 1 mục tiêu kèm chỉ ở cuối tuần, kéo dài cả học kỳ. Hè: 4 mục tiêu, lớp 2 trở xuống 3. Mục tiêu kèm đo bằng bài test của hoạt động và không thêm giờ rèn luyện (5.13). Thay quy định "mặc định một, tối đa hai" của QD-52 |
| QD-92 | (02/01/2027, D-129, chủ sản phẩm duyệt) **Hè: bớt việc thử, thêm buổi cho mục tiêu.** Mỗi tuần 4 việc thử khác nhau, tối đa 6 khi còn thiếu nhiều; mục tiêu kèm tới 4–5 buổi mỗi tuần (5.13) |
| QD-93 | (02/01/2027, D-133, chủ sản phẩm duyệt thời gian) **Hoạt động có giáo án** (file `.json` trong `Database-design-document/activities/ai-data-gen/`, D-134, D-135): phút một buổi và số tuần mỗi chặng theo giáo án ở tuổi của con, thay cho phút của giai đoạn. Số phút đã gồm bày và dọn. Không cắt theo phiên học của lớp (ngoại lệ của QD-57), vì một buổi chia 5 phần, phần dài nhất 14 phút. Chỉ dùng giáo án có `khung_trang_thai = da_duyet` (D-136); giáo án nháp không làm đổi lịch |
| QD-94 | (02/01/2027, D-139, chủ sản phẩm yêu cầu) **Môn dài học hè.** Giáo án trên 16 buổi không mở làm mục tiêu kèm trong năm học, để dành cho hè với nhịp 2–3 buổi mỗi tuần (5.13). Ngưỡng 16 buổi và 12 tuần hè là [MĐ]. Chỉ áp cho giáo án đã duyệt |

Các câu hỏi đã đóng: CH-01 → QD-09; CH-02, 03, 05, 06 → QD-16; CH-04 → QD-18; CH-07 → QD-12; CH-08 → QD-13; CH-09 → QD-14; CH-10 → QD-15; CH-11 → QD-19; CH-12 → QD-20; CH-13 → QD-21; CH-14 → QD-22; CH-15 → QD-29; CH-16 → QD-23; CH-17 → QD-30; CH-18 → QD-33.

---

## 10. Câu hỏi còn chờ chủ sản phẩm

- Không còn câu hỏi mở về việc nhẹ: CH-19 đã chốt "có" ngày 25/12 (QD-58).

Riêng ngưỡng cứng giờ ngủ (QD-34) cần chuyên gia nhi xem trước khi phát hành (HO-16).

---

## 11. Mặc định sẽ chỉnh sau kiểm thử

Các điểm dưới đây không chặn giai đoạn kiểm thử; dùng mặc định [MĐ] rồi chỉnh theo kết quả.

| # | Điểm | Mặc định |
|---|---|---|
| 1 | Số hoạt động đề xuất chạy cùng lúc trong tuần | Giới hạn mỗi ngày (5.11) × số ngày đi học còn chỗ |
| 2 | Tốc độ cập nhật hồ sơ từ phản hồi (nét con thích, hỗn hợp cá nhân, thời gian di chuyển thực tế) | Sau 3 lần phản hồi cùng chiều |
| 3 | Gộp điểm xuất phát thùng tải khi có hai lý do cùng lúc | Lấy mức cao hơn, không cộng dồn |
| 4 | Mốc 15 / 30 / 45 phút, đệm chuyển tiếp, phần chơi tự do không lấp, số hoạt động có cấu trúc mỗi ngày | Như 5.11 |
| 5 | Số lần tối đa một hoạt động mới lặp ở cùng khung trong tháng (tiêu chí đa dạng) | Đặt trong môi trường kiểm thử |
| 6 | Độ đậm hỗn hợp của từng hoạt động, biến thể (5.6) | Theo dữ liệu kho dựng lại (QD-37) |
| 7 | Sức chứa, hệ số, khởi điểm và mốc phần trăm của thùng tải | Như 5.7 (TS-17…TS-20) |
| 8 | Số lựa chọn kèm theo; mức bù buổi lỡ; giờ trống tối thiểu khi thêm mục tiêu thứ hai | Như 4.6, 5.13 |

Ranh giới với luồng tư vấn hành vi: câu hỏi hành vi, cảm xúc (LH-02) đi qua quy trình Nghe → Hiểu → Cùng chọn trước; hoạt động mà quy trình đó gợi ý được đưa vào menu của khoảng trống phù hợp như mọi hoạt động khác.

---

## 12. Áp vào spec hiện hành (11/12/2026)

| Spec | Mục | Trạng thái |
|---|---|---|
| `agent-design-document/algo.quy-tac-lap-lich.md` | A1, B2, B3, C (mở đầu, C1–C7, cột vùng du di), D0–D6, E1, E7, F2–F4, F8–F11, G4, H7, L3, O, P, Q, R, S | Đã áp |
| `agent-design-document/pal/spec-quy-tac-tra-loi-cua-pal.md` | 6.1 (trỏ file này), 6.2 (Q), bảng sàn | Đã áp |
| `agent-design-document/algo.luong-va-uu-tien.md` (chuyển từ `spec-luong-tu-van.md` 16/12) | L2-03, L2-04, L2-05, L2-06, L2-10 | Đã áp |
| `agent-design-document/algo.luong-va-uu-tien.md` (chuyển từ `spec-bang-uu-tien-ky-nang.md` 16/12) | UT-R03, UT-R04 | Đã áp |
| `product-design-document/.../spec-quy-thoi-gian-va-tab-cua-con.md` | Bảng ba lớp, ô Ngủ, thẻ hoạt động (đi lại bắt buộc) | Đã áp |
| `agent-design-document/algo.luong-va-uu-tien.md` | L3-06, L3-08 (nối nếm thử, giai đoạn hoạt động với vòng trải nghiệm 4–8 tuần) | Chưa, không xung đột |
| `agent-design-document/algo.quy-tac-lap-lich.md` | C6, F8, F10, P (QD-41..44, tuổi theo biến thể) | Đã áp 15/12 |
| `agent-design-document/algo.dau-vao-goi-y-xep-lich.md` | DV-A06 (`nguoi_cung_choi`) | Đã áp 15/12 |
| `Business_Logic_11_1_Scheduling_E1_DRAFT.md`, `packages/scheduler`, `backend/supabase/functions/_shared/scheduler`, `mobile/src/pal/balance.ts` | Sàn ngủ, đi lại, nghỉ giữa khối học, quỹ, nhãn tải | Chưa; vẫn theo quy tắc 15/11/2026 |
| `spec-ma-tran-lien-ket.md`, `recommend_v2.py` (chỉ ở project) | Bước chấm điểm | Không sửa; giữ làm đối chứng (13.2) |

---

## 13. Kiểm thử

### 13.1 Tiêu chí đạt (QD-36)

Một agent riêng dựng môi trường kiểm thử với hàng trăm ca. Môi trường tự sinh hồ sơ giả lập theo danh sách trường DV- (QD-45; kho không dựng bộ hồ sơ HO-19). Mỗi ca được kiểm tự động theo bảng dưới.

| Tiêu chí | Kiểm bằng gì | Cách tính |
|---|---|---|
| **An toàn** (điều kiện bắt buộc) | Không hoạt động nào vi phạm lớp cứng; không xếp gì dưới ngưỡng cứng; mọi lần chạm sàn có dòng trạng thái; không có khoảng bị khóa mà vẫn bị xếp | Đạt / Không đạt. Không đạt là hỏng cả ca |
| **Phù hợp nhu cầu phụ huynh** (định hướng, time budget) | Tổng giờ mỗi phần lệch Family bar (hoặc Standard bar) không quá ±30 phút; kỹ năng ưu tiên (bảng UT, lớp gia đình, đợt nhóm B) có buổi trong lịch; hoạt động bố mẹ đã chọn không bị rút khi không có lý do | Số lần vi phạm, mục tiêu 0 |
| **Lịch thông minh, triển khai được** | Di chuyển và đưa đón khả thi (không ai ở hai nơi một lúc); không có hai khối học thuần sát nhau; không có hoạt động ngắn hơn thời lượng tối thiểu; không lấp khoảng trống trái 3 yếu tố của 5.11; thứ tự ưu tiên đúng 5.12; đổi nhỏ đầu vào chỉ làm lịch đổi nhỏ | Số lần vi phạm, mục tiêu 0; độ ổn định đo bằng số khối thay đổi khi đổi một trường đầu vào |
| **Kế hoạch dài đều đặn** | Tuần nào cũng xếp đủ số buổi theo nhịp, trừ tuần nghỉ đã báo; không quá 2 ngày Đầy mỗi tuần; tuần thiếu phải có đề xuất kèm lý do | Số tuần vi phạm, mục tiêu 0 |
| **Gợi ý đa dạng** | Mỗi menu trải qua ít nhất 3 cấp độ xám và 2 nhóm hoạt động; trong một tháng, một hoạt động mới không lặp ở cùng khung quá N lần [MĐ] | Tỷ lệ menu đạt |

Kiểm tự động không chấm được độ hợp lý với một phụ huynh thật. Rút ngẫu nhiên khoảng 20–30 ca để chủ sản phẩm (hoặc vài phụ huynh) chấm Tốt / Tạm / Kém.

### 13.2 Yêu cầu cho môi trường kiểm thử

- Đầu vào mỗi ca theo hợp đồng của loại tư vấn (`algo.hop-dong-pal-thuat-toan.md`, QD-46), trường định nghĩa ở `algo.dau-vao-goi-y-xep-lich.md`; mỗi ca chạy khối kiểm đầu vào trước. Mỗi loại có ít nhất một ca thiếu trường bắt buộc và một ca có trường thừa (HĐ-R09).
- Đầu ra mỗi ca gồm: kết quả kiểm đầu vào, gợi ý cho từng khoảng trống, lịch (hai phương án nếu subscribe), dòng trạng thái, nhật ký lý do.
- Ghi phiên bản spec, dữ liệu kho và tham số [MĐ] đã dùng, để chạy lại được. Dữ liệu còn ô đỏ (`ai_suy_ra`) được dùng nhưng đánh dấu riêng trong báo cáo (QD-45).
- Tham số xếp lịch lấy từ `ai-data-gen/knowledge.tham_so_lich.v1.json` (TS-01…20); tham số chưa có ở đó lấy theo spec này và ghi là [MĐ].
- Có ca đối chứng chạy bằng `recommend_v2.py` (bản chấm điểm cũ, ở project) để so sánh.
- Chỉ dùng hồ sơ giả lập; repo công khai, không đưa dữ liệu thật của trẻ.
- Báo cáo theo từng tiêu chí ở 13.1, kèm danh sách ca hỏng và quy tắc bị vi phạm.

### 13.3 Ca mẫu bắt buộc phải có

Môi trường kiểm thử sinh thêm biến thể từ các ca này.

| Ca | Thử phần nào |
|---|---|
| D19 (8 tuổi, đã có kết quả cũ) | So với `recommend_v2.py` |
| Bé thích vẽ | Độ xám có thoát khỏi việc vẽ không; buổi nhóm B của đợt |
| Tuần ôn thi, THPT đặt giờ ngủ 6,5 giờ | Preset Thi cử; ngưỡng cứng; không chồng vùng du di; phương án Nhẹ |
| Chiều có người trông | Chọn biến thể theo chế độ trông |
| Trẻ 11 tuổi muốn tập gym | Vùng tuổi, đổi biến thể |
| Bố mẹ thêm một lớp học thêm giữa kỳ | Cả hai chế độ; đề xuất rút theo thứ tự ngược 5.12; Pal hỏi di chuyển ngay |
| THPT, hai tối học thêm muộn, Family bar ngủ đúng 8 giờ | Vùng du di 30 phút, không xuống dưới ngưỡng cứng |
| Học ở trường xong đi thẳng học thêm, tối còn khối bài tập | Nghỉ 15–30 phút; di chuyển được đèo và tự đạp xe |
| Tan học 16:00, học tiếng Anh 16:30 ở trung tâm | Khoảng bị khóa khi chưa có di chuyển; thiếu phục hồi C2; không gợi ý gì |
| Ngày có 25 phút trống ở nhà ngay sau buổi nhóm B | Độ căng cao + khoảng ngắn → để nghỉ hoặc gợi ý ngắn, tự do |
| Khoảng 40 phút trống ở gần lớp học thêm | Địa điểm: chỉ hoạt động mang theo được; không gợi ý chăm cây, không hoạt động thể chất |
| Tuần đã có 3 buổi học thêm, bố mẹ hỏi thêm hoạt động | Giới hạn số hoạt động có cấu trúc; phần chơi tự do không lấp |
| Khung 17:00–18:30 có 5 thứ tranh nhau (ví dụ bé An, 5.12) | Thứ tự ưu tiên; dời đúng mức, kèm lý do |
| Cùng thích cờ, một bé lớp 2 và một bé lớp 5 | Cách dẫn theo lứa tuổi; trình bày khác nhau |
| Nhà hai con, một người đưa đón, trùng giờ 17:00 | Thử gom; đưa hai phương án; dòng trạng thái trùng giờ |
| Lớp học thêm nghỉ đột xuất lúc 16:00 | Pal đề xuất lịch mới, **không tự đổi**; khối bài tập và tắm lên trước; sàn C2, C6 |
| Trời mưa, ngày có lớp bơi lúc 17:00 | Đề xuất đổi biến thể vận động trong nhà; giữ tắm sau vận động |
| Hè, tháng 6 học hè, tháng 7 về quê với ông bà | Hai hướng nối nhau; `nguoi_trong`; bộ hoạt động hợp môi trường quê |
| Học sinh lớp 8 đề xuất thêm lớp lập trình và đổi giờ học tiếng Anh | Đề xuất của con đi qua bố mẹ duyệt |
| Cờ vua giai đoạn 1, sau 2 buổi con nói chán | Chưa qua mốc tìm hiểu: không đề xuất đổi; nếu bố mẹ yêu cầu thì đổi biến thể trước |
| Bé chọn "ngồi cạnh bố" khi chơi cờ | `nguoi_cung_choi = bo_me`: giữ cờ, chọn biến thể có người lớn chơi cùng, đặt vào khung chơi cùng; độ xám vẫn theo nét nội dung |
| Ngày tiểu học đã có 1 hoạt động có cấu trúc, thêm chăm cây và việc tử tế | `la_nep`: hai nếp không tính vào giới hạn, vẫn chiếm giờ |
| Trẻ 9 tuổi muốn tập sức mạnh | Chọn biến thể bài tập bằng trọng lượng cơ thể (vùng phù hợp), không chọn phòng gym (vùng thử có điều kiện) |
| Bố mẹ mới cài app, chỉ hỏi "tối nay con chơi gì" | Kiểm đầu vào: đủ với giả định; hỏi tối đa 3 câu; không hỏi thời khóa biểu |
| Bố mẹ lớp 2 không nêu mục tiêu | Lấy mốc tiểu học, có mục tiêu chính, nói rõ cho bố mẹ (4.7) |
| Mục tiêu 1 tháng, mỗi tuần 2 buổi, tuần 3 bận chỉ còn 1 khung | Báo đúng tuần thiếu; không dồn buổi (5.13) |
| Bố mẹ muốn 1 tháng, đợt dài 8 tuần | Hai gói: bớt nội dung hoặc kéo dài |
| Kế hoạch 12 tuần có Tết ở giữa | Tuần nghỉ đánh dấu trước, cộng tuần vào cuối |
| Bơi có huấn luyện viên rồi học tiếng Anh; ba khối đọc to, học thuộc, cờ liền nhau | Thùng tải theo hỗn hợp (5.6, 5.7), không theo nhãn tải |

---

## Phụ lục A. Dữ liệu từ kho và cách đọc (chuyển từ handoff v3, 15/12/2026)

Dữ liệu nằm ở `app-design-document/Database-design-document/ai-data-gen/knowledge.<ten>.v<so>.json`, do agent Knowledge Architect quản lý. Trạng thái từng gói kho: `handoff-hoan-thien-kho-du-lieu-v3.md` trên project Parent-Pal (gói KD-08). Agent thuật toán không sửa dữ liệu; cần thêm gì thì ghi mã HO và gửi qua tab Feedback của doc "ParentPal - Knowledge".

### A.1 Trạng thái các mục HO

**P1** = cần cho chạy thử · **P2** = trước khi code bản chính · **P3** = sau prototype.

| Mã | Việc | Ưu tiên | Trạng thái (15/12) |
|---|---|---|---|
| HO-01 | Nét đặc điểm của hoạt động | P1 | ✅ `net`, `net_chinh`. Nét chính chỉ nét nội dung (QD-42) |
| HO-02 | Cấp tương đồng CTD-1..7 | P1 | ✅ `knowledge.cap_tuong_dong.v1.json`; script tham chiếu `cap-tuong-dong.py` |
| HO-03 | Nét con thích (DV-A06) | P1 | ✅ 63 nút cho 20 hoạt động thí điểm, có `nguoi_cung_choi`. Hoạt động còn lại dùng `net_chinh` làm mặc định |
| HO-04 | Biến thể | P1 | ✅ 182 biến thể (6 môn trong nhà thêm 01/01/2027 theo D-126, 51 cho thí điểm, 28 thêm 25/12 theo D-106, 13 thêm theo D-107, còn lại là biến thể mặc định tối thiểu) |
| HO-05 | Vùng tuổi theo biến thể | P1 | ✅ `tuoi_tu`, `tuoi_den`, `thu_co_dieu_kien_tu` + `dieu_kien_thu`; hoạt động có `tuoi_nho_nhat_bien_the` |
| HO-06 | Hỗn hợp (QD-37) | P1 | ✅ Đủ ở mọi hoạt động, biến thể ghi đè được. `tai` đã xóa khỏi kho 24/12/2026 (D-97) |
| HO-07 | Thùng tải ngày và dải tuần | P1 | Theo mục 5.7, 5.8 [MĐ]; không cần dữ liệu kho |
| HO-08 | Family bar | P1 | Quy tắc D0–D6; tham số TS-16 chưa có nguồn |
| HO-09 | Giai đoạn, thời lượng, mốc tìm hiểu | P1 | ✅ 114 giai đoạn cho 64 biến thể; `moc_tim_hieu` ở cả 176 biến thể. Biến thể mặc định chưa có giai đoạn (QD-45) |
| HO-10 | Nếm thử tháng đầu | P2 | `nhom_trai_nghiem` có ở 73/106 hoạt động; 33 hoạt động để trống có chủ đích (việc rèn hằng ngày, không vào nếm thử và xoay nhóm, vẫn được gợi ý) |
| HO-11 | Dải chi phí và môi trường | P2 | ✅ `space` đủ 106/106 |
| HO-12 | Trẻ 0–5 tuổi | P3 | Chưa |
| HO-13 | Multi-Strategy Engine | — | Đóng (11/12) |
| HO-14 | Câu chữ giải thích, dòng trạng thái | P2 | Chưa (câu mẫu cấp tương đồng và nút DV-A06 đã duyệt) |
| HO-15 | Standard bar, ngưỡng cứng, tham số khoảng trống | P1 | ✅ `knowledge.tham_so_lich.v1.json` TS-01…20 (TS-17…20 là mặc định chạy thử) |
| HO-16 | Nguồn cho vùng du di, ngưỡng cứng giờ ngủ | P1 | ✅ NG-676…679 trong TS-03…07; vẫn [MĐ], chờ chuyên gia nhi |
| HO-17 | Địa điểm, di chuyển | P1 | Chưa có bảng; chạy thử dùng mặc định mục 5.4 (phần nghỉ 20–30%) |
| HO-18 | Cách dẫn theo lứa tuổi | P1 | ✅ TS-15 (NG-674, NG-257) |
| HO-19 | Bộ hồ sơ giả lập | — | Đóng (QD-45): môi trường kiểm thử tự sinh hồ sơ theo DV- |
| HO-20 | Hoạt động chung nhiều con | P2 | ✅ 20 hoạt động thí điểm (`lam_chung_anh_chi_em`, `chenh_tuoi_toi_da`, `giao_vai`) |
| HO-21 | Dữ liệu hè | P2 | Bảng CLB có (`knowledge.clb.v1.json`); bộ hoạt động về quê chưa có, chạy thử dùng mặc định spec |

### A.2 Cách đọc dữ liệu (cho code)

1. **Giá trị đã ghép:** đọc biến thể trước; ô trống lấy của hoạt động gốc (`knowledge.hoat_dong.v5.json`). `net`, `net_chinh` ghi đè cả tập; danh sách rỗng = không có nét.
2. **Trường biến thể ghi đè được:** `participants`, `can_nguoi_choi_cung`, `supervision`, `coach`, `khoi_lich`, `location`, `s_min`, `s_max`, `w_min`, `w_max`, hỗn hợp `hon_hop_*`, `loai_tai`, `cam_xuc`, `intensity`, `van_dong_nhe`, `phut_tam_sau`, `dung_man_hinh`, `mang_theo_duoc`, `net`, `net_chinh`, `la_nep`, `phuong_an_mua`, `tod`, `loai_ngay`.
3. **Tuổi:** lọc ở cấp biến thể. Thứ tự chọn: mặc định nếu ở vùng phù hợp → biến thể khác ở vùng phù hợp → biến thể thử có điều kiện (kèm `dieu_kien_thu`). `tuoi_nho_nhat_bien_the` chỉ để lọc nhanh. `age_min` giữ nghĩa cũ tới khi code xong (quy tắc lập lịch mục P).
4. **Giai đoạn** (`knowledge.giai_doan_bien_the.v1.json`): khóa `bien_the#n`; số buổi = `nhip_mac_dinh` × `thoi_luong_du_kien` (tuần). Phút buổi theo cấp học (`phut_th`, `phut_thcs`, `phut_thpt`, dạng "ít nhất–thường–nhiều nhất") chỉ có khi khác `s_min`/`s_max`. Biến thể chưa có giai đoạn: một giai đoạn mở, nhịp theo `w_min`–`w_max`.
5. **Mốc tìm hiểu** (`moc_tim_hieu`, 3 hoặc 4 buổi): quy tắc ở mục 6 (QD-41).
6. **Thời lượng một buổi** = `s_min` + `thoi_gian_chuan_bi` + `thoi_gian_don_dep` + `phut_tam_sau`, chưa tính đi lại. Dọn dẹp không gồm tắm. Hoạt động không phải lịch cố định mà tổng > 90 phút thì phải `loai_ngay = cuoi_tuan`.
7. **Nếp hằng ngày:** `la_nep = true` → không tính vào giới hạn hoạt động có cấu trúc mỗi ngày; vẫn chiếm giờ và tính vào Family bar (QD-43). Hiện có ở 15 biến thể.
8. **Màn hình:** C6 chỉ áp cho `dung_man_hinh = chinh` (QD-44).
9. **Người cùng chơi:** nút DV-A06 (`knowledge.net_con_thich.v1.json`) có `nguoi_cung_choi` thì dùng để chọn biến thể và khung chơi cùng, không vào độ xám (QD-42).
10. **Cấp tương đồng:** kết quả phải khớp `python3 ai-data-gen/cap-tuong-dong.py <mã biến thể> --mac-dinh`. Nét hình thức (`nhom`, `mot_minh`, `tinh`, `luyen_lap`, `co_luat_ro`) chỉ dùng ở cấp 6.
11. **Tần suất:** `w_min`/`w_max` (buổi/tuần); 5 hoạt động dùng `per_month_min`/`per_month_max` thay vì tuần.
12. **Dữ liệu nháp:** trường trong `ai_suy_ra` là AI tự suy; được dùng khi chạy thử nhưng đánh dấu riêng trong báo cáo (QD-45).
13. **Không đọc `tai`.** Dùng hỗn hợp.
14. **Mapping hoạt động – Target** (`knowledge.hoat_dong_target.v1.json`, QD-48): `primary` là mục tiêu chính của hoạt động và xác định trụ cột; `supporting` là mục tiêu phụ. "Mục tiêu phát triển" là tên hiển thị của phần theo dõi theo tháng (chủ sản phẩm 23/12); quy tắc đếm chưa đưa vào spec này. Liên kết `trang_thai = cho_duyet` chỉ dùng khi chạy thử và đánh dấu riêng (QD-45). Đủ 104/104 hoạt động; 661 liên kết đã duyệt 24/12/2026 (D-99); 27/12 thêm một liên kết chờ duyệt: Lego (HD04-01) hỗ trợ chú ý bền `DT-02-067`.
15. **Gợi ý bổ trợ** (`vai_tro = suggested`): với mỗi Target được gợi ý, tìm hoạt động khác có Target đó là `primary`; không có thì tìm `supporting`; vẫn không có thì không gợi ý. Loại chính hoạt động đang xét. Kết quả vẫn qua lọc tuổi, an toàn và quỹ thời gian như mọi gợi ý. Không bắt buộc, không chặn hoạt động gốc, không tính vào "Mục tiêu phát triển".
16. **Trụ cột ở cấp tương đồng 4 và 5** lấy từ các Target `primary` của hoạt động (D-98; trước đây là yếu tố Gốc). Hoạt động có nhiều Primary thì có thể thuộc nhiều trụ cột. Bản tham chiếu: `cap-tuong-dong.py`.

### A.3 Trường dữ liệu

| File | Trường thuật toán dùng |
|---|---|
| `knowledge.hoat_dong.v5.json` | `net`, `net_chinh`, `hon_hop_*`, `loai_tai`, `cam_xuc`, `van_dong_nhe`, `dung_man_hinh`, `phuong_an_mua`, `mang_theo_duoc`, `phut_tam_sau`, `nhom_trai_nghiem`, `lam_chung_anh_chi_em`, `dieu_kien_tranh`, `loai_ngay`, `per_month_min`, `per_month_max`, `tuoi_nho_nhat_bien_the`, `tuoi_lon_nhat_bien_the` |
| `knowledge.bien_the_hoat_dong.v1.json` | Khóa `HDxx-yy:ten`; `mac_dinh`; tuổi; `moc_tim_hieu`; `la_nep`; trường ghi đè (A.2 mục 2); `lam_chung_anh_chi_em`, `chenh_tuoi_toi_da`, `giao_vai`, `mot_nguoi_lon_hai_con`; `dieu_kien_an_toan` |
| `knowledge.giai_doan_bien_the.v1.json` | `muc_tieu`, `cach_nhan_biet_xong`, `nhip_mac_dinh`, `thoi_luong_du_kien`, `phut_th/thcs/thpt`, `thoi_gian_chuan_bi`, `thoi_gian_don_dep`, `chu_ky_thay_doi`, `giai_doan_tiep`. Không còn `so_buoi_toi_thieu` |
| `knowledge.net_con_thich.v1.json` | `cau_bo_me`, `cau_con`, `net`, `nguoi_cung_choi`, `bien_the` |
| `knowledge.cap_tuong_dong.v1.json` | `luat`, `cau_mau` |
| `knowledge.tham_so_lich.v1.json` | TS-01…20: giá trị, nguồn, mức căn cứ |
| `knowledge.hoat_dong_target.v1.json` | `ma_hd`, `ma_target`, `vai_tro` (`primary` / `supporting` / `suggested`), `ly_do`, `trang_thai` (A.2 mục 14–15) |
| `knowledge.hoat_dong_component.v1.json` | `ma_hd`, `component`, `vai_tro`; sinh từ mapping, không tính `suggested` |
| `knowledge.target.v1.json` | `ma`, `ten`, `loai`, `yeu_to`, `component` (có thể null). Không có trường tuổi |
| `knowledge.component.v1.json` | `ma`, `ten`, `yeu_to` |

**Trường suy ra** (code tính, không lưu): hình thức tổ chức; `la_hoc_thuan`; `co_cau_truc` (sau `la_nep`); `tap_manh` (`intensity = manh`); nhóm địa điểm.

**Không tạo:** `khung_tuoi`, `chi_phi`, `moi_truong_can`, `trong_nha` (cờ), `dia_diem`, `so_buoi_toi_thieu`. **Đã bỏ:** `tai`, xóa khỏi kho 24/12/2026 (D-97).
