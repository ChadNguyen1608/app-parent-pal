# Quy tắc lập lịch của Pal (nguồn chuẩn)

Cập nhật: 02/01/2027 · Áp dụng cho app (A-lite E1, rồi Plan A), skill `lap-lich-sinh-hoat-tre` và làm căn cứ đối chiếu cho bản thử "Pal – Lập lịch cho con".

**Thay đổi 02/01/2027** theo QD-94 (sổ quyết định D-139): F12 thêm môn dài học hè.

**Thay đổi 27/12/2026 (lần 3)** theo QD-78..82 (sổ quyết định D-121): B1 thêm câu hỏi của chuyên đề; F9 thêm việc con thích mà cũng rèn mục tiêu; E8 mới: lịch bố mẹ khai không tự đổi; G7 thành đề xuất chờ duyệt; Q8 mới: chơi với bạn; S8 mới: con cận.

**Thay đổi 27/12/2026 (lần 2)** theo QD-77 (sổ quyết định D-120): B1 còn 5 mục bắt buộc; F7 thêm môn khó.

**Thay đổi 27/12/2026** theo QD-66 (sổ quyết định D-111): F8 thêm cách xử lý khi nhà đặt rèn luyện cao.

**Thay đổi 26/12/2026 (lần 2)** theo QD-74..76 (sổ quyết định D-118): D1 hiện thêm ô Sinh hoạt trên thanh; F8 thêm đề xuất xếp lại khi ngày đi học quá ít giờ chơi; R8 thêm gợi ý lớp hè.

**Thay đổi 26/12/2026** theo QD-59, QD-70..73 (sổ quyết định D-116, D-117): D0–D3 định nghĩa lại Family bar (ngủ, sinh hoạt đứng riêng; phần còn lại chia Học tập / Rèn luyện / Giải trí theo ba loại ngày) và tỷ lệ mặc định; A5 thêm ngoại lệ ngày nghỉ; F8, G9 đổi giờ chơi tự do và giờ học cuối tuần.

**Thay đổi 25/12/2026 (lần 2)** theo QD-61..64 (sổ quyết định D-109): G4 áp cho cả cuối tuần, thêm phần xem trước bài hôm sau và việc 5 phút của đợt; B1 thêm kỹ năng con đã có.

**Thay đổi 25/12/2026** theo QD-49..53 (sổ quyết định D-103 đến D-105): F3 có công thức thùng tải; F4 thêm phiên tự học THPT; F8 giữ tối thiểu 30′ chơi tự do; F9 thêm quy tắc không trùng và bớt gì khi thiếu giờ; F11 luân phiên khi nhà nhiều con; F12 mới: kế hoạch dài kiểm đều theo tuần; H8 mới: bữa trưa khi con ở nhà một mình; J2 không áp cho ôn thi lớp 12; S6 cờ chấn thương bỏ khi bố mẹ xác nhận.

**Thay đổi 15/12/2026** theo QD-41..44 (sổ quyết định D-91..94, chủ sản phẩm chốt 14/12): C6 chỉ áp cho màn hình dùng chính; F8 thêm cờ nếp hằng ngày `la_nep` và cách tính thời lượng một buổi; F10 thay "số buổi tối thiểu" bằng mốc tìm hiểu. Mục P thêm việc chờ code đọc tuổi theo biến thể (14/12).

**Thay đổi 11/12/2026** theo thuật toán gợi ý và xếp lịch v0.5 (`algo.thuat-toan-goi-y-va-xep-lich.md`, cùng thư mục; quyết định QD-01 đến QD-40 của chủ sản phẩm, 09–11/12/2026; nay là v0.6, QD-01 đến QD-45; bản hiện hành v0.7, xem dòng 25/12):
- Sàn là ràng buộc của công cụ tự động xếp lịch; bố mẹ sửa tay thì chỉ hiện dòng trạng thái, trừ ngưỡng cứng giờ ngủ (A1, mở đầu mục C).
- C1: thêm ngưỡng cứng giờ ngủ theo cấp học và vùng du di; ô Ngủ nhận số dưới mức khuyến nghị (thay phần "lịch luôn xếp ngủ ≥ sàn" của D-02). C2, C6: vùng du di. C3: hai khối học thuần nghỉ 15–30′; di chuyển không tính là nghỉ.
- D: Standard bar và Family bar (tỷ lệ, chỉ tài khoản subscribe); ăn uống và vệ sinh nằm ngoài tỷ lệ.
- E1: thời gian di chuyển phải hỏi, chưa rõ thì tạm tính 15 phút; E7: thay đổi đột xuất là đề xuất để bố mẹ duyệt.
- F2, F3: bỏ nhãn tải một giá trị, thay bằng hỗn hợp và thùng tải (QD-37, phương án A). F8–F11 mới: khoảng trống dùng được, thứ tự ưu tiên, vòng đời hoạt động, nhà nhiều con.
- G4: khối bài tập buổi tối là lịch cố định. L3: mọi chỉnh sửa của con qua bố mẹ duyệt. O: sửa `ngu`, `cao_lien`, thêm `khoa_di_chuyen`. Q: bỏ tỷ lệ cứng, ô "bù" thay bằng nhóm B theo đợt.
- S6, S7, B3: thông tin sức khỏe chỉ nhận từ bố mẹ, không nội suy (D-89, QD-39).
- J6 giữ nguyên: về lịch trước giai đoạn là việc bố mẹ đã duyệt khi chọn ngày kết thúc, không trái nguyên tắc "app không tự đổi lịch" (QD-38).

**Thay đổi 26/11/2026** theo quyết định của chủ sản phẩm: thêm H7 (BMI theo tuổi), mục Q (cân đối hoạt động), mục R (người trông con), mục S (thông tin sức khỏe và chấn thương); B2, B3 thêm người trông theo khung giờ và tình trạng vận động. (Bản này trước đây chỉ có trên project Parent-Pal, đưa vào repo ngày 11/12/2026.)

**Thay đổi 15/11/2026** theo sổ quyết định của chủ sản phẩm (`app-design-document/product-design-document/Owner_Decision_Log_20261115.md`): C2, C3, D6, ngưỡng màu Ngủ, G3, H1, J2, J5, J6, L2, L3, L5, N2, N3, P. Bản thử `prototype/index.html` **giữ nguyên** làm mốc cũ (D-14); chỗ nào bản thử khác file này thì theo file này, danh sách ở `prototype/README.md`.

**Cách dùng file này.** Đây là nơi duy nhất ghi quy tắc. Khi đổi một quy tắc, sửa ở đây trước, rồi mới sửa ở:
- App (A-lite E1): bộ xếp lịch và bộ kiểm tra theo `app-design-document/product-design-document/Phase 03 - System Design/08 Business Logic/Business_Logic_11_1_Scheduling_E1_DRAFT.md`; thông số mặc định ở `PARAMS` trong `packages/scheduler/src/scheduler.ts` (nhãn "mặc định chưa kiểm chứng", D-08). **Bộ xếp lịch này và Business Logic 11.1 vẫn chạy theo quy tắc bản 15/11/2026; chưa cập nhật theo thay đổi 11/12/2026.**
- App bản thử (`prototype/index.html`): từ 15/11/2026 không sửa nữa (D-14); chỉ cập nhật danh sách khác biệt trong `prototype/README.md`.
- Skill `lap-lich-sinh-hoat-tre`.
- Các tài liệu khác (spec, guide) chỉ dẫn về đây, không chép lại quy tắc.

**File này và thuật toán.** File này ghi quy tắc. Cách chạy (lớp gợi ý, lớp xếp lịch, khoảng trống, thùng tải, thứ tự ưu tiên, vòng đời hoạt động, kiểm thử) ở `algo.thuat-toan-goi-y-va-xep-lich.md`. Đầu vào: `app-design-document/agent-design-document/algo.dau-vao-goi-y-xep-lich.md`.

**Mức căn cứ** ghi sau mỗi quy tắc:
- **[NC]**: có nghiên cứu hoặc khuyến nghị của tổ chức chuyên môn (nguồn ở cuối file).
- **[NL]**: có nghiên cứu nhưng ở người lớn hoặc chưa trực tiếp cho trẻ.
- **[MĐ]**: mặc định của Pal, hợp lý nhưng chưa kiểm chứng; chỉnh theo từng trẻ.

Căn cứ chi tiết về tải và phục hồi: `algo.tai-va-phuc-hoi-trong-ngay.md` (NT-01 đến NT-09).

---

## A. Vai trò và cách nói

| ID | Quy tắc | Căn cứ |
|---|---|---|
| A1 | Pal là người tư vấn theo guideline, không tự đề xuất phương án làm lệch cân bằng: nói lý do, đưa phương án cân bằng. **Bố mẹ chốt lịch cuối cùng** (QD-11); sửa tay dưới sàn thì Pal chỉ cảnh báo, trừ ngưỡng cứng giờ ngủ (C1). | Yêu cầu sản phẩm; QD-11, QD-12 |
| A2 | Cảnh báo **một lần**. Bố mẹ đã nghe mà vẫn giữ thì tôn trọng, không nhắc lại. | Yêu cầu sản phẩm |
| A3 | Trả lời tối đa 3 câu ngắn, văn nói (có thể được đọc to), không markdown, mỗi lượt hỏi tối đa 1 câu. Chi tiết lịch xem ở tab Lịch tuần. | Yêu cầu sản phẩm |
| A4 | Không gắn nhãn tính cách cho con (lười, ẩu, nhút nhát, tăng động). Không chẩn đoán. | Yêu cầu sản phẩm |
| A5 | Pal **không bao giờ tự đề xuất kéo dài giờ học** ngày đi học. Muốn con học tốt hơn thì ưu tiên ngủ đủ, phục hồi tốt, học lúc tỉnh táo. Ngày nghỉ có giờ học ban ngày theo Family bar (D0, QD-72): đọc sách, tiếng Anh, dự án nhỏ, ôn nhẹ; không dạy thêm văn hóa cho tiểu học. | [MĐ] |
| A6 | Khi giải thích quy tắc, nói rõ mức căn cứ; không trình bày con số mặc định như chuẩn khoa học. Nói "con mệt sau một ngày học", không nói "con hết ý chí". | [NC] NT |

## B. Thu thập thông tin

| ID | Quy tắc |
|---|---|
| B1 | Bắt buộc (QD-77): tuổi hoặc lớp; sức khỏe cần lưu ý; giờ vào học và tan học; lớp học thêm cố định; con ở với ai buổi chiều và cuối tuần. Các mục khác vẫn hỏi, bố mẹ chưa rõ thì dùng mặc định, vẫn xếp lịch và đề xuất. Từ 6 tuổi phải hỏi thêm một lần: con đã tự nổi và bơi được khoảng 25 m chưa (QD-63; "chưa rõ" là một câu trả lời, xếp như chưa biết). Bố mẹ tự nhắc tới một chuyên đề (du học, vào trường chất lượng cao) thì hỏi thêm câu của chuyên đề đó; vào lớp 6 trường chất lượng cao thì phải hỏi tỉnh, thành một lần (QD-82). |
| B2 | Hỏi trước khi lập lịch (tối đa 2 câu ngắn mỗi lượt): sức khỏe (bệnh nền, dị ứng, thuốc, hạn chế vận động, **chấn thương đang có**); thể lực và lúc hay mệt; giấc ngủ; tính cách (phản ứng khi đổi lịch, dễ nản, cần yên tĩnh hay chạy nhảy, tập trung lâu không); môn mạnh và môn khó; thời khóa biểu; **hoạt động ngoài giờ hiện tại**; giờ đi lại; mục tiêu của bố mẹ; **nơi ở (tỉnh/thành)**; **ăn uống ở trường** (giờ ăn trưa, bữa phụ chiều, con hay kêu đói lúc nào); **khung giờ không có bố mẹ thì con ở với ai** (mục R); **thời gian di chuyển** của từng lịch ngoài nhà, hỏi ngay khi bố mẹ thêm lịch đó (E1). Danh sách đầy đủ: `algo.dau-vao-goi-y-xep-lich.md`. |
| B3 | Ghi đúng lời bố mẹ vào hồ sơ. Các trường: tuoi_lop, gio_hoc, noi_o, an_uong, hoc_them, suc_khoe, the_luc, giac_ngu, tinh_cach, hoc_tap, so_thich, khong_thich, muc_tieu_bo_me, **che_do_trong** (theo khung giờ: `bo_me` / `nguoi_trong` / `tu_o_nha`), **khu_an_toan** (có khu vui chơi an toàn con tự ra được không), **suc_khoe_van_dong** (`can_nang_cao` theo bác sĩ, `han_che_van_dong` theo bác sĩ, `chan_thuong:<vùng>`). Trường sức khỏe **chỉ ghi theo lời bố mẹ** (khai trong hồ sơ hoặc kể trực tiếp); không suy ra từ lời con, hỏi thăm, hoạt động hay số đo (D-89). |
| B4 | Bố mẹ muốn nhanh thì đặt giả định hợp lý, nói ngắn giả định chính, lập lịch rồi mời bổ sung. |
| B5 | Lịch phải phản ánh hồ sơ, và khi trả lời nêu 1 điều đã chỉnh theo con. Ví dụ: hen hoặc dị ứng thì khởi động kỹ, tránh nắng gắt; con nhanh mệt thì phục hồi dài hơn; con dễ nản thì mở đầu bằng việc dễ; con khó chịu khi đổi lịch thì nhắc trước 5 phút mỗi lần chuyển khối. |

## C. Nguyên tắc cân bằng: sàn cứng

Sàn là ràng buộc của **công cụ tự động xếp lịch** (QD-12). Pal tự kiểm tra trước khi thêm giờ học hoặc hoạt động. Nếu yêu cầu của bố mẹ phạm sàn: ở lượt đó Pal **không** đề xuất phương án phạm quy tắc; Pal nói 1 câu lý do cụ thể, đưa 1–2 phương án cân bằng và hỏi bố mẹ chọn.

Bố mẹ **sửa tay** dưới sàn: app không chặn, không tự sửa; hiện một dòng trạng thái trong trang chỉnh sửa lịch, hai mức cam / đỏ, không popup, không thông báo hằng ngày (QD-15). Ngoại lệ duy nhất là **ngưỡng cứng giờ ngủ** (C1) và lớp cứng an toàn: không ai vượt được.

Công cụ được dùng **vùng du di** của sàn khi không xếp vừa (cột cuối). Vùng du di làm tăng tải tích lũy, nên ngày sau nhẹ hơn; tối đa 2 đêm/tuần, không liền nhau; 2–3 ngày sau ưu tiên trả lại (QD-17, QD-19).

| ID | Sàn | Căn cứ | Có được nới trong giai đoạn tạm thời? | Vùng du di của công cụ [MĐ] |
|---|---|---|---|---|
| C1 | Ngủ đủ **mức khuyến nghị**: 6–12 tuổi 9–12 giờ, 13–18 tuổi 8–10 giờ. **Ngưỡng cứng** theo cấp học: tiểu học 8 giờ, THCS 7 giờ, THPT 6 giờ (QD-34). Bố mẹ đặt được giờ ngủ từ ngưỡng cứng đến dưới mức khuyến nghị (ôn thi, con lớn lên), có dòng trạng thái; ô Ngủ và công cụ không bao giờ đi dưới ngưỡng cứng. Bố mẹ đã đặt dưới mức khuyến nghị thì công cụ **không trừ thêm** vùng du di | [NC] AASM; ngưỡng cứng [MĐ], cần chuyên gia nhi xem trước khi phát hành | **Không** (giảm giờ ngủ chỉ qua ô Ngủ, D6) | Tiểu học, THCS: 45′ dưới mức khuyến nghị; THPT: 30′; không dưới ngưỡng cứng; chỉ khi số bố mẹ đặt ≥ mức khuyến nghị |
| C2 | Sau giờ học ở trường có khối phục hồi 20–30 phút trước việc học (tối thiểu 15 phút), **tính sau khi trừ di chuyển**. Áp cả khi có lớp học thêm ngay sau giờ trường; không đủ chỗ thì dòng trạng thái kèm 1–2 phương án cho bố mẹ chọn (ăn nhẹ trên đường, đổi giờ lớp, đổi người đưa đón), không tự bỏ (D-23) | [NC] NT-01 (thời lượng [MĐ]) | **Không** (giữ ≥15 phút) | Không dưới 15′ |
| C3 | Không đặt hai **khối học thuần** (chủ yếu rèn luyện đầu óc, kể cả buổi nhóm B) cạnh nhau; nếu phải xếp gần nhau thì **nghỉ thật 15–30 phút** (QD-18). Hai khối không thuần học: thùng tải quyết định (F3), nghỉ ít nhất 5 phút. **Di chuyển không tính là nghỉ** (QD-20) | [NL] NT-09, [MĐ] | **Không** | Không |
| C4 | Không có khối học trước giờ đi học buổi sáng | [MĐ] | Có (`truoc_gio_hoc`: ôn nhẹ) | — |
| C5 | Tập luyện mạnh kết thúc ≥1 giờ trước giờ tắt đèn | [NC] NT-05 | Không | Không |
| C6 | Màn hình giải trí kết thúc ≥60 phút trước giờ tắt đèn; thiết bị để ngoài phòng ngủ. Chỉ áp cho hoạt động có `dung_man_hinh = chinh`; `mot_phan` (xem hướng dẫn, phát nhạc) không bị cấm trước giờ ngủ (QD-44) | [NC] NT-06 | Có (`man_hinh`: đổi giờ) | Ít nhất 45′; giới hạn như C1 |
| C7 | Không bỏ bữa; không dùng đồ ăn làm thưởng hay phạt; không phạt thể chất; không bỏ hẳn thời gian nghỉ | [MĐ] | **Không bao giờ** | Không |

Lỗi thứ tự (hai khối học liền nhau, học ngay khi vừa về, học trước giờ đi học) thì Pal tự sửa khi xếp, không hỏi lại.

## D. Quỹ thời gian của gia đình

| ID | Quy tắc |
|---|---|
| D0 | **Standard bar:** mức tiêu chuẩn theo tuổi do app quy định: ngủ, vận động, chơi tự do, phục hồi sau giờ học, khoảng nghỉ giữa khối học, màn hình, **tỷ lệ Học tập / Rèn luyện / Giải trí** cho từng loại ngày (bảng dưới), phần chơi tự do không lấp mỗi ngày (F8). Là mặc định của Family bar và căn cứ dòng trạng thái cho tài khoản không subscribe (QD-14). |
| D1 | **Family bar** (tài khoản subscribe, QD-10, QD-16, QD-70): bố mẹ chỉnh **tỷ lệ** Học tập / Rèn luyện / Giải trí cho ba loại ngày (đi học, cuối tuần, hè), giờ ngủ và màn hình giải trí tối đa. Hiển thị thì app nhân tỷ lệ ra số giờ. **Ngủ** là một ô riêng, vì có giai đoạn con ngủ ít hơn. **Sinh hoạt** (ăn, tắm, vệ sinh, di chuyển, nếp hằng ngày) là một ô riêng, không chỉnh. **Phần còn lại trong ngày = 24 giờ − ngủ − sinh hoạt = 100%.** Đó là cách bố mẹ đặt tỷ lệ; khi **hiện thanh cho bố mẹ xem** thì có cả Sinh hoạt, phần trăm tính trên cả giờ thức và luôn kèm số giờ (QD-74). Tài khoản không subscribe: không có Family bar, không tự xếp lịch hộ; có tư vấn hoạt động, giới hạn số lần (QD-13). |
| D1b | **Mỗi phần gồm gì** (QD-70). *Học tập:* toàn bộ giờ ở trường, kể cả ăn trưa, nghỉ trưa, ra chơi ở trường; bài tập ở nhà; ngày nghỉ gồm cả đọc sách, tiếng Anh, dự án nhỏ, ôn nhẹ. *Rèn luyện:* hoạt động Pal đề xuất, buổi của đợt kỹ năng, học thêm, phụ đạo, lớp thể thao, năng khiếu, hoạt động tập thể cả nhà. *Giải trí:* chơi tự do (con tự chọn, kể cả màn hình trong trần), chơi riêng với bố mẹ, giờ nghỉ ở nhà. |
| D1c | **Ngày đi học**, giờ trường và bài tập là cố định nên tính trước; phần còn lại chia Rèn luyện và Giải trí theo tỷ lệ, đúng cả khi con học một buổi [suy ra]. Giờ học thật ở trường (tiểu học tối đa 7 tiết × 35′ ≈ 4 giờ; THCS, THPT 7 tiết × 45′ ≈ 5 giờ 15) chỉ để tham chiếu: học ở nhà ngày nghỉ không vượt mức này. |
| D2 | "Ở trường" lấy từ thời khóa biểu. "Học thêm và tập luyện" lấy từ danh sách Hoạt động của con (mục E). Di chuyển là khối riêng, lấy từ thời gian bố mẹ khai (E1). Các ô này không nhập tay. |
| D3 | Di chuyển thuộc ô Sinh hoạt, không tính là nghỉ (C3). |
| D4 | Công cụ xếp lịch lệch tối đa **±30 phút** so với mỗi số bố mẹ chọn. Ngủ: xếp theo số bố mẹ đặt; không vừa thì lệch trong ±30′; vẫn không vừa và số của bố mẹ ≥ mức khuyến nghị thì mới dùng vùng du di (C1); không bao giờ dưới ngưỡng cứng. |
| D5 | **Học ở nhà do bố mẹ quyết định**: không chấm màu, Pal không đặt trần riêng. Nếu học quá nhiều thì sẽ thấy ở ô Chơi và nghỉ hoặc Ngủ. Pal chỉ lo cách xếp: chia phiên theo độ tập trung (mục F4). |
| D6 | Màu xanh/cam/đỏ chỉ hiện trên bảng quỹ, **không** hiện trong lịch chi tiết. Cảnh báo là một dòng chữ kèm icon ngay dưới ô, không có popup. Vùng đỏ cần bố mẹ bấm "Giữ mức này" một lần; đã xác nhận thì Pal không nhắc lại. **Riêng ô Ngủ không có nút "Giữ mức này"** (D-02) và **không nhận số dưới ngưỡng cứng** (C1). Từ ngưỡng cứng đến dưới mức khuyến nghị: bố mẹ đặt được, ô hiện cam hoặc đỏ, lịch xếp theo số bố mẹ đặt (QD-34; thay phần "lịch luôn xếp ngủ ≥ sàn C1" của D-02). |
| D7 | Preset: Bình thường, Thi cử, Nghỉ hè… Bố mẹ lưu, tải và chuyển giữa các preset. |

Ngưỡng màu (mỗi cảnh báo ghi số hiện tại, mốc và nguồn):

| Ô | Xanh | Cam | Đỏ | Căn cứ |
|---|---|---|---|---|
| Ngủ | ≥ mức khuyến nghị theo tuổi | thiếu ≤30′ (chỉ cảnh báo) | thiếu >30′ (chỉ cảnh báo) | [NC] AASM. Không có "Giữ mức này"; ô không nhận số dưới ngưỡng cứng (C1, QD-34) |
| Màn hình giải trí | ≤1 giờ | 1–2 giờ | >2 giờ | Đỏ: [NC] Canada 24h; cam: [MĐ] |
| Ăn uống, vệ sinh | ≥1h30 | 1h–1h30 | <1 giờ | [MĐ] sáng 30′ + ăn tối 30′ + tắm và vệ sinh tối 30′ |
| Chơi và nghỉ (ngày đi học) | ≥1 giờ | 30′–1 giờ | <30′ hoặc tổng vượt 24 giờ | [MĐ] phục hồi 20–30′ + tự do tối khoảng 30′; kèm WHO 60′ vận động/ngày [NC] |
| Chơi và nghỉ (cuối tuần) | ≥2 giờ | 1–2 giờ | <1 giờ | [MĐ] |
| Học thêm (ngày đi học) | ≤2 giờ | 2–3 giờ | >3 giờ | [MĐ] |
| Học thêm (cuối tuần) | ≤3 giờ | 3–4h30 | >4h30 | [MĐ] |
| Học ở nhà | không chấm | | | D5 |

**Tỷ lệ mặc định** (chủ sản phẩm duyệt 26/12/2026, QD-71; `đề xuất nội bộ`, chưa có nguồn nghiên cứu). Mầm non chưa có tỷ lệ.

| Loại ngày | Học tập | Rèn luyện | Giải trí | Quy ra giờ cho bé lớp 1 |
|---|---|---|---|---|
| Ngày đi học, lớp 1–3 | 75% | 5% | 20% | 9h13 / 37′ / 2h27 |
| Ngày đi học, từ lớp 4 | 80% | 5% | 15% | |
| Cuối tuần | 20% | 45% | 35% | 2h14 / 5h02 / 3h55 |
| Hè (thứ Hai đến thứ Sáu; thứ Bảy, Chủ nhật theo cuối tuần [suy ra]) | 35% | 30% | 35% | 4h07 / 3h31 / 4h07 |

Rèn luyện là mức hướng tới, không ép cho đủ: hết số việc tối đa (F8) hoặc hết hoạt động hợp tuổi thì phần dư là giờ chơi, làm đệm khi lịch thay đổi.

Standard bar mặc định khác theo tuổi [MĐ] (ăn uống và vệ sinh chỉ để cảnh báo, không tính vào tỷ lệ):
- Học ở nhà: 10 phút × lớp.
- Ăn uống và vệ sinh: 1h45 ngày đi học, 2 giờ cuối tuần.
- Ngủ: mức tối thiểu + 30′ ngày đi học, + 60′ cuối tuần.
- Màn hình: 30′ ngày đi học / 1 giờ cuối tuần với trẻ ≤10 tuổi; 1 giờ / 2 giờ với trẻ lớn hơn.
- Chơi tự do (QD-73): mục tiêu **1–2 giờ ngày đi học, 2–3 giờ cuối tuần và hè**, cuối tuần chia một khoảng sáng và một khoảng chiều. Mức sàn để Pal không xếp thêm việc: 30′ ngày đi học, 2 giờ ngày nghỉ (F8). Màn hình nằm trong giờ chơi, vẫn theo trần ở dòng trên.

## E. Hoạt động cố định của con

| ID | Quy tắc |
|---|---|
| E1 | Khung "Hoạt động của con" chứa lớp học thêm, tập luyện, năng khiếu hằng tuần. Mỗi mục gồm: tên, loại (học thêm / tập luyện / năng khiếu / khác), các thứ trong tuần, giờ bắt đầu và kết thúc, đi lại (phút, cả đi và về), địa điểm, ghi chú. Lịch ở ngoài nhà thì **phải tính đi lại**: Pal hỏi ngay khi bố mẹ thêm lịch đó, nhận khoảng (ví dụ 10–20′, công cụ dùng cận trên) và cách đi (đèo, tự đạp xe, đi bộ). Chưa có thì **tạm tính 15 phút mỗi chiều**, ghi rõ là tạm tính và nhắc bố mẹ; không coi là 0 (QD-85, thay QD-32). |
| E2 | Khi bố mẹ kể một hoạt động định kỳ, Pal tạo mục mới. Thiếu ngày hoặc giờ thì hỏi 1 câu, chưa ghi. Không tự thêm hoạt động bố mẹ chưa nói. Không tạo trùng. |
| E3 | Đổi ngày giờ thì sửa; nghỉ hẳn thì xóa. Thay đổi chỉ trong tuần này (nghỉ một buổi, học bù) thì không sửa danh sách mà sửa lịch tuần đó. |
| E4 | Đã có lịch tuần thì cùng lượt cập nhật các ngày bị ảnh hưởng (khối nhóm học thêm, gồm cả đi lại) và kiểm tra cân bằng. |
| E5 | Bố mẹ tự sửa danh sách thì app hiện "Lịch tuần chưa cập nhật" kèm nút nhờ Pal xếp lại. Pal không tự xếp lại khi chưa được nhờ. |
| E6 | Tập luyện có huấn luyện viên tính vào Học thêm khi so với các ngưỡng ở mục D; trên Family Bar thì thuộc phần Rèn luyện (D1b). Vận động vui do con tự chọn (bơi chơi, đạp xe dạo, đá bóng với bạn) là phục hồi, thuộc phần Giải trí. |
| E7 | **Thay đổi đột xuất** (con ốm nhẹ, trời mưa, lớp nghỉ, về sớm hoặc muộn): **app không tự đổi lịch đã duyệt**. Tài khoản subscribe: Pal đề xuất lịch mới cho ngày đó, kèm một thông báo; bố mẹ duyệt, sửa hoặc bỏ qua. Mặc định của đề xuất khi có thêm thời gian: kéo khối bài tập và tắm lên trước, đẩy thời gian rảnh xuống tối (trừ khi sau đó còn vận động cần tắm lại); không kéo được thì để chơi tự do. Trong lúc chờ, khung bị hủy là khoảng trống, Pal không tự xếp vào. Tài khoản không subscribe: chỉ dòng trạng thái (QD-25; thuật toán 7.2). |
| E8 | **Lịch bố mẹ khai là lịch cố định** (QD-79): giờ trường, lớp học thêm, giờ học buổi tối. Pal được đề xuất dời hoặc bớt, không tự đổi. Giờ học tối do Pal giả định (bố mẹ chưa khai) cũng chỉ đổi khi bố mẹ duyệt. |

## F. Cấu trúc ngày, tải và độ tập trung

| ID | Quy tắc | Căn cứ |
|---|---|---|
| F1 | Chia ngày thành khối, mỗi khối gồm vài việc nhỏ và chỉ xác nhận một lần. Chọn mức xác nhận nhẹ nhất đủ tin cậy: tự động, con bấm, ảnh, giọng nói, bố mẹ xác nhận. Khối nghỉ không cần xác nhận. Không kiểm tra trong giờ học. | Yêu cầu sản phẩm |
| F2 | Mỗi khối được mô tả bằng **hỗn hợp**, không bằng một nhãn tải (QD-07, QD-37): độ đậm rèn luyện / giải trí / nghỉ (theo biến thể của hoạt động); loại tải (đầu óc / thể chất / nhẹ); cờ cảm xúc, cờ vận động nhẹ, cờ cần tắm sau. Ví dụ: học bơi có huấn luyện viên khoảng 70/30/0, tải thể chất, cần tắm; cắt dán khoảng 40/60/0; di chuyển có khoảng 20–30% nghỉ, cao hơn khi có người đèo. Độ đậm chỉnh dần theo phản hồi của từng con. Dữ liệu kho được dựng lại theo cách này. | [MĐ] thang nội bộ |
| F3 | **Thùng tải đầu óc theo ngày**: Thoáng → Đầy dần → Gần đầy → Đầy. Phần rèn luyện làm thùng đầy, phần giải trí và nghỉ làm thùng vơi theo độ đậm; vận động không làm đầy thùng đầu óc; màn hình giải trí không làm thùng vơi. Thùng quyết định khối tiếp theo được phép (Gần đầy: chỉ nghiêng về giải trí; Đầy: chỉ phục hồi, khối bài tập buổi tối vẫn giữ, có phục hồi trước). Khối cuối trước giờ ngủ nghiêng về nghỉ. Điểm xuất phát cao hơn một dải khi con báo "Rất mệt" hoặc đêm trước ngủ dưới mức khuyến nghị (lấy mức cao hơn, không cộng dồn). Tối đa 2 ngày "Đầy" mỗi tuần, không liền nhau. Công thức và sức chứa theo lớp: thuật toán 5.7 (QD-51) [MĐ]. Gọi là "tải tích lũy", không gọi là "stress". Chi tiết: thuật toán 5.7, 5.8 | [NC] NT-01, NT-02, NT-04; ngưỡng [MĐ] |
| F4 | **Phiên học liên tục tối đa**: khoảng 20–30′ với lớp 1–3, 30–40′ với lớp 4–5, 40–45′ với lớp 6–9, 45′ với lớp 10–12 (con chỉnh được trong khoảng 25–50′, nghỉ 10′; chưa có nghiên cứu cho tuổi này). Giữa hai phiên **trong cùng một khối ôn bài** nghỉ 5–10′ (đứng dậy, uống nước) hoặc đặt ở hai buổi khác nhau; giữa hai khối học thuần nghỉ 15–30′ (C3). Đây là tham số để Pal xếp lịch, không phải trần tổng giờ học. | [MĐ] NT-09 ghi chưa có nghiên cứu về độ dài tối ưu |
| F5 | Màn hình giải trí không phải là nghỉ: không dùng làm khoảng nghỉ trước hoặc giữa các khối học. | [NC] NT-04 |
| F6 | Vận động vui là phục hồi, giúp tập trung khi học sau đó, do con chọn. | [NC] NT-02, NT-03 |
| F7 | Trong khối ôn bài: mở đầu bằng một việc ngắn, dễ (khoảng 5′), rồi việc cần tập trung nhất, cuối là việc nhẹ. Con thích làm việc khó trước thì để con chọn. Bố mẹ nói con có môn khó (DV-A15) thì môn đó là việc cần tập trung nhất; ngày nghỉ xếp vào phiên học đầu tiên của ngày (QD-77). | [MĐ] NT-08 |
| F8 | **Khoảng hở trên lịch không tự động là thời gian trống** (QD-31 đến QD-33). Khoảng trống dùng được = khoảng hở − di chuyển − đệm chuyển tiếp 5–10′ − phần sàn rơi vào đó. Rồi xét 3 yếu tố: **độ căng** (vừa xong khối rèn luyện, hoặc thùng từ "Gần đầy": mặc định để nghỉ), **thời gian** (dưới 15′ chỉ chuyển tiếp; 15–30′ hoạt động ngắn, tự do; 30–45′ thêm hoạt động có cấu trúc ngắn; trên 45′ mới có hoạt động thể chất), **địa điểm** (ở nhà / gần lớp học thêm: chỉ hoạt động mang theo được / trên đường: không gợi ý). Kết luận: để nghỉ / gợi ý ngắn, tự do / menu 4–6 hoạt động. Giữ chơi tự do không lấp ít nhất 30–45′ ngày đi học, 2 giờ ngày nghỉ; việc khám phá chỉ thêm khi ngày đi học còn đủ 1 giờ chơi (QD-73); trung bình ngày đi học dưới 1 giờ chơi thì **cảnh báo bố mẹ và gửi đề xuất xếp lại để duyệt**, app không tự đổi (QD-75); gia đình ưu tiên phát triển cũng không dưới 30′ (QD-53); bố mẹ tự đặt rèn luyện cao hơn mặc định từ 5 điểm phần trăm thì loại ngày đó thêm một việc, ngày nghỉ giữ một khoảng chơi liền thay vì hai, không thêm bài tập (QD-66); hoạt động có cấu trúc Pal đề xuất thêm mỗi ngày đi học: tiểu học 1, THCS 1–2, THPT 2; nếp hằng ngày (`la_nep = true`, QD-43) không tính vào giới hạn này nhưng vẫn chiếm giờ. Không cắt hoạt động xuống dưới thời lượng tối thiểu; thời lượng một buổi = `s_min` + chuẩn bị + dọn dẹp + tắm sau (`phut_tam_sau`), chưa tính đi lại. Chi tiết: thuật toán 5.11 | [MĐ] |
| F9 | **Thứ tự ưu tiên khi các khối tranh nhau** (QD-35): (1) sàn và lịch cố định, gồm khối bài tập buổi tối; (2) buổi nhóm B của đợt đang chạy, xếp như một buổi học; (3) hoạt động đang giữa giai đoạn; (4) hoạt động con thích, trong đó việc con thích **mà cũng rèn mục tiêu đang theo** xếp trước các việc hỗ trợ khác (QD-78); (5) khám phá. Không vừa khung thì dời hoặc để sau kèm lý do, không xóa; phải rút thì rút từ mức 5 lên, Pal đề xuất, bố mẹ chọn. Không đủ giờ thì bớt phần gia đình đặt tỷ lệ thấp nhất trong Family bar. Không trùng giờ, không trùng nội dung rèn trong cùng giai đoạn (QD-53). Bữa tối không tính là nghỉ thật giữa hai buổi học (C3). Chi tiết: thuật toán 5.9, 5.12 | SP |
| F10 | **Vòng đời hoạt động** (QD-28, QD-41): hoạt động chạy theo giai đoạn có mục tiêu, nhịp, thời lượng mỗi buổi (tối thiểu – thường – tối đa). Mỗi biến thể có **mốc tìm hiểu** (1 buổi hiểu luật + 2–3 buổi chơi), đếm từ buổi đầu tiên. Pal chỉ gợi ý đổi khi có yêu cầu, xong mục tiêu, hoặc qua mốc tìm hiểu mà có tín hiệu không hợp (đổi biến thể trước); sang giai đoạn sau thì cần tín hiệu lặp lại 2 lần; biến thể theo khóa đổi khi hết khóa. Chi tiết: thuật toán mục 6 | SP; mốc [MĐ] |
| F11 | **Nhà nhiều con** (QD-24): một lịch gia đình chung, mỗi con có hồ sơ và thùng tải riêng; ưu tiên hoạt động các con cùng làm, có bố mẹ tham gia nếu được; tính người đưa đón (một người không ở hai nơi), hạn chế di chuyển dài; giữ 10–15′/ngày chơi cùng riêng từng con. Hai con trùng người đưa đón: thử gom giờ hoặc địa điểm, không được thì đưa bố mẹ hai phương án. Bố mẹ không đủ thời gian riêng cho từng con: Pal đề xuất luân phiên mỗi ngày một con (D-105). Chi tiết: thuật toán 5.12, 7.1 | SP |
| F12 | **Kế hoạch dài** (từ 1 tháng) phải đủ chỗ ở **từng tuần** theo nhịp, không chỉ đủ tổng số buổi (QD-52). Tuần thiếu thì Pal nêu rõ và đề xuất giảm nhịp, kéo dài hoặc bớt hoạt động; không tự dồn buổi. Số mục tiêu chạy cùng lúc theo thời điểm trong năm (QD-91, chờ duyệt). **Môn dài** (giáo án trên 16 buổi) không mở trong năm học, để dành cho hè, 2–3 buổi mỗi tuần (QD-94). Chi tiết: thuật toán 5.13 | SP; mốc [MĐ] |

## G. Nhịp một ngày

| ID | Quy tắc | Căn cứ |
|---|---|---|
| G1 | Tính giờ dậy theo giờ phải có mặt ở trường, rồi lùi ra giờ tắt đèn. Thứ Hai phải đến sớm thì tối Chủ Nhật ngủ sớm tương ứng. Ngày nghỉ có lớp buổi sáng cũng vậy: dậy trước giờ rời nhà 45 phút để kịp ăn sáng, tối hôm trước ngủ sớm hơn, và báo cho bố mẹ (QD-84, chờ duyệt). | [NC] AASM |
| G2 | Vận động buổi sáng 15–25′: khởi động, phần chính nhẹ, giãn cơ. Có phương án trong nhà. Trẻ dưới 12 tuổi đạp xe ngoài đường phải có người lớn đi cùng và đội mũ bảo hiểm. | [MĐ] |
| G3 | Vừa về nhà: khối 10′ ghi lại việc được giao và hỏi thăm (Ổn / Hơi mệt / Rất mệt), rồi phục hồi 20–30′ (ăn nhẹ trước, rồi chơi tự do do con chọn, không giao việc, không màn hình). Con báo "Rất mệt" thì **app không tự đổi lịch** (D-10). App hỏi con có muốn nhắn bố mẹ đổi lịch không; nếu có thì đi qua bước đề xuất (L3), có điền sẵn gợi ý: phục hồi thêm khoảng 15′, bớt phần học theo định hướng của bố mẹ hôm đó. Câu nói với con không được hứa đổi lịch. | [NC] NT-01; thời lượng [MĐ] |
| G4 | Buổi tối theo thứ tự: **khối bài tập buổi tối** (lịch cố định hằng ngày, ưu tiên mức 1 ở F9; việc cô giao trước, rồi học theo định hướng bố mẹ, rồi **con tự xem trước bài hôm sau** nếu mai đi học), việc 5′ của đợt nếu có, **soạn cặp ngay sau ôn bài**, tự do (màn hình nếu có, kết thúc ≥60′ trước giờ ngủ), vệ sinh, đọc sách 15′ và nhật ký 2–3 câu trên giấy, tắt đèn. **Cuối tuần cũng có khối học buổi tối** cho phiếu và học bổ sung (QD-62). Phần xem trước bài bỏ ở ngày đã Đầy, bố mẹ tắt được. | [NC] NT-06; còn lại [MĐ] |
| G5 | Nhìn theo chuỗi hai ngày: tối nay và sáng mai là một chuỗi liền. Dời việc sang hôm sau thì cập nhật cả hai ngày. | [MĐ] |
| G6 | Soạn cặp có thể dời sang sáng hôm sau nếu buổi sáng còn ≥10′ trống mà không cắt vận động, ăn sáng hay giờ ngủ. Tối hôm trước vẫn giữ 2–3′ "Xem sổ việc". Nói rõ đánh đổi: buổi sáng gấp hơn, dễ quên đồ. | [MĐ] |
| G7 | Ngày có học thêm buổi tối: bữa phụ chắc sau giờ học, giờ ngủ lùi tối đa 15–30′. Đã học thêm từ 2 giờ mà giờ học tối làm con ngủ muộn từ 10′ thì **đề xuất** bỏ giờ học tối hôm đó, nêu giờ ngủ trước và sau; bố mẹ duyệt mới đổi (QD-79). | [MĐ] |
| G8 | Trẻ 11–15 tuổi: ít khối hơn, con tự sắp xếp trong khối, xác nhận nhẹ hơn. Tuổi dậy thì nhịp ngủ lùi muộn: ưu tiên ngủ đủ, cuối tuần giữ giờ dậy gần ngày thường. | [NC] NT-07 |
| G9 | Cuối tuần: học khoảng 2–3 giờ mỗi ngày, gồm giờ học tối và giờ học ban ngày chia phiên theo F4 (QD-72), phần còn lại cho hoạt động và chơi; việc học mới hoặc khó xếp buổi sáng, có buổi vận động vui dài, tối Chủ Nhật soạn đồ cho thứ Hai. Có 1–2 hoạt động tập thể cùng bố mẹ, mỗi hoạt động 40–60′; bố mẹ không cố định được thì xếp thay thế và hỏi mỗi tuần (QD-68). | [MĐ] |
| G10 | Không xếp việc nhà trừ khi bố mẹ yêu cầu. Tiểu học học 2 buổi/ngày thì không có bài tập về nhà (chỉ đạo của Bộ GD&ĐT), khối ôn bài là ôn nhẹ. | Bộ GD&ĐT |

## H. Bữa ăn

| ID | Quy tắc | Căn cứ |
|---|---|---|
| H1 | Bữa ăn là khối tải thấp, mỗi bữa chính **ít nhất 20 phút** khi phải bớt thời lượng (D-23), có thể gộp 5–10′ nghỉ sau ăn. Việc tải cao nên cách bữa chính 15–20′. Bữa ăn không thay khối phục hồi sau giờ học. Không dùng màn hình khi ăn. | [MĐ] |
| H2 | **Khoảng cách giữa các lần ăn**: trẻ cần ăn khoảng 3–4 giờ một lần; trẻ 7–12 tuổi có thể giãn 4–5 giờ. App báo khi hai lần ăn cách nhau quá 5 giờ (6 tuổi: quá 4 giờ). Bữa ở trường được tính; chưa biết giờ thì giả định ăn trưa 11h15 và nói rõ là giả định. | [NC] Academy of Nutrition and Dietetics; mức 4–5 giờ cho 7–12 tuổi theo một nguồn phổ thông |
| H3 | Bữa phụ đặt cách bữa chính tiếp theo khoảng 1–2 giờ để con không bỏ bữa. Thường gặp nhất là ngay khi về nhà, trong khối phục hồi. | [NC] khuyến nghị chung về giờ ăn nhẹ |
| H4 | Bữa phụ là bữa nhỏ (trái cây, sữa, sữa chua, bánh mì nhỏ, khoai, ngô), không thay bữa chính. Chú ý dị ứng. Không đưa con số calo. | [MĐ] |
| H5 | Con bấm "🍎 Con thấy đói": app ghi giờ, gửi bố mẹ một dòng (lần đầu trong ngày) kèm bữa gần nhất và bữa tiếp theo. Với con, app chỉ nhắc uống nước hoặc chờ bữa sắp tới, không tự cho ăn. Pal xem các lần báo đói trong 14 ngày và đề xuất bữa phụ với bố mẹ, một lần. | Yêu cầu sản phẩm |
| H6 | Ăn uống và cân nặng theo chỉ định bác sĩ: chỉ xếp theo đúng lời bác sĩ mà bố mẹ kể lại. Không tự đặt calo, khẩu phần hay mục tiêu cân. Không nói về cân nặng với con. | An toàn |
| H7 | **BMI theo tuổi** (QT-BMI-01). Chỉ tính khi bố mẹ chủ động đưa số đo hoặc hỏi về cân nặng của con; mục đích duy nhất là gợi ý có nên hỏi bác sĩ. Bảng WHO 2007 cho 5–19 tuổi, WHO 2006 cho 2–5 tuổi; dưới 2 tuổi không tính; không dùng ngưỡng người lớn. Chỉ số z theo LMS (ngoài ±3SD hiệu chỉnh như AnthroPlus). 5–19 tuổi: thừa cân > +1SD, béo phì > +2SD, gầy < −2SD. Dưới 5 tuổi: nguy cơ > +1SD, thừa cân > +2SD, béo phì > +3SD. Câu nói với bố mẹ: so với trẻ cùng tuổi, cùng giới; gợi ý đi khám khi vượt ngưỡng; tập trung thói quen cả nhà; không calo, không cân mục tiêu, không nói số với con. Số đo bất thường thì hỏi lại. | [NC] WHO [NG-082, NG-038]; câu nói H6 |
| H8 | **Con ở nhà một mình buổi trưa** (`tu_o_nha`): Pal nhắc bố mẹ chọn trước phương án bữa trưa (đồ nấu sẵn, người thân, ăn ở trường). Không xếp cho con việc dùng bếp, dao, nước sôi. | D-105; an toàn |

## I. Thời tiết

| ID | Quy tắc | Căn cứ |
|---|---|---|
| I1 | Theo mùa, dựa vào tháng và nơi ở: miền Bắc mùa lạnh (khoảng tháng 12–2) và nồm (khoảng tháng 2–4) thì khối tắm và vệ sinh dài thêm khoảng 10–15′ (nước ấm, sấy tóc, mặc ấm), tắm xong trước giờ ngủ khoảng 1 giờ; mùa nồm nhắc sấy đồng phục từ tối. | [MĐ] |
| I2 | Mùa nóng: bình nước, vận động ngoài trời vào sáng sớm hoặc chiều muộn, tránh nắng gắt buổi trưa. Mùa mưa miền Nam (khoảng tháng 5–11, hay mưa chiều): vận động ngoài trời có phương án trong nhà. | [MĐ] |
| I3 | Điều chỉnh theo mùa nằm trong quỹ ăn uống và vệ sinh (±30′). Nếu phải vượt quỹ, nói với bố mẹ một lần và gợi ý lưu preset theo mùa (ví dụ "Mùa đông"). | Yêu cầu sản phẩm |
| I4 | Theo ngày: bản thử không lấy được dự báo. Khối soạn cặp hỏi "Ngày mai trời thế nào?" với 4 lựa chọn: nắng nóng, mưa, lạnh, bình thường. Chọn xong hiện đồ cần mang (mưa: áo mưa hoặc ô, túi bọc sách; lạnh: áo khoác, khăn; nắng: mũ, bình nước). Sáng hôm sau khối thay đồ nhắc lại. | Yêu cầu sản phẩm |
| I5 | App thật: lấy dự báo tự động theo nơi ở, đưa vào khối soạn cặp tối hôm trước. | Việc còn mở |

## J. Giai đoạn tạm thời (bất khả kháng)

| ID | Quy tắc |
|---|---|
| J1 | Lý do chính đáng có thời hạn (ôn thi, chỉ định bác sĩ, hồi phục sau ốm, thi đấu, việc gia đình) thì Pal không phản đối, không giảng giải. |
| J2 | Trong một lượt: xác định ngày kết thúc. **Tối đa 60 ngày liên tục**, không gia hạn quá 60 ngày (D-09, P6-BP-OD-01), **chưa áp dụng cho ôn thi lớp 12** (D-105): vẫn giữ mốc xem lại mỗi 2 tuần; hai giai đoạn cùng loại cách nhau ít nhất 7 ngày; quá 6 tuần thì đặt mốc xem lại sau mỗi 2 tuần; cảnh báo nhẹ đúng một lần kèm 1 cách giữ cân bằng tối thiểu; lập bộ quy tắc tạm thời và danh sách sàn được nới; cập nhật lịch (app lưu lịch cũ để khôi phục); báo rằng hết hạn Pal sẽ nhắc. |
| J3 | Đang trong giai đoạn: không nhắc lại cảnh báo về những điều đã nới. |
| J4 | Chỉ nới được: `truoc_gio_hoc`, `van_dong`, `man_hinh`, `an_uong` (theo bác sĩ), `tong_gio_hoc` (so với quỹ). Không bao giờ nới C1, C2 (≥15′), C3, C7. |
| J5 | Đề xuất đến từ con thì phải có bố mẹ xác nhận mới áp dụng. Ở chế độ bố mẹ quản lịch (`PARENT_LED`, kể cả `UNSET`) đề xuất của con chỉ là **mong muốn** gửi bố mẹ, không phải yêu cầu đổi lịch chính thức. |
| J6 | Hết hạn hoặc kết thúc sớm: **tự về lịch trước giai đoạn** (bản mới nhất của hồ sơ chuẩn, không mang phần đã nới) và báo bố mẹ (D-09, D-24). Vẫn tự về khi lịch đang khóa; máy ngoại tuyến thì về đúng ngày. Bỏ ba lựa chọn cũ. Muốn tiếp tục thì bố mẹ lập giai đoạn mới theo J2. |

## K. Khi sửa kế hoạch

| ID | Quy tắc |
|---|---|
| K1 | Xác định mọi ngày bị ảnh hưởng, kể cả hệ quả (tối hôm trước, sáng hôm sau). |
| K2 | Chỉ gửi những ngày có đổi. Khối không đổi giữ y nguyên từng chữ để app chỉ tô đỏ phần đổi. |
| K3 | Thay đổi lâu dài thì sửa lịch mẫu tuần. Sự cố một lần thì sửa "chỉ tuần này" kèm lý do. Không rõ là loại nào thì hỏi 1 câu. |
| K4 | Ốm hủy cả ngày: các khối cũ chuyển trạng thái hủy (giữ tên); thêm khối cho bố mẹ: báo nghỉ, theo dõi sức khỏe, tối quyết định lịch hôm sau. |

## L. Tab của con

| ID | Quy tắc |
|---|---|
| L1 | Con xem các khối hôm nay, có nhãn "Bây giờ" và thanh tiến độ. Mỗi khối có nút theo cách xác nhận: ✓ Xong, 📷 Chụp gửi Pal, 🎤 Kể cho Pal; có Hoàn tác. |
| L2 | Hỏi thăm sau giờ học: Ổn / Hơi mệt / Rất mệt. Không kết luận từ một ngày. **Không báo lẻ tẻ**: chỉ tổng hợp trong **báo cáo cuối tuần** cho bố mẹ, dạng xu hướng mệt liên quan đến lịch (số ngày "Rất mệt", rơi vào những ngày có lịch nào), không báo cảm xúc, không chép lời con (D-03). Con được biết bố mẹ nhận thông tin này. Dấu hiệu nguy hiểm đi theo mục N, không tự gửi bố mẹ. |
| L3 | Con xem được quỹ thời gian và gửi đề xuất (hoặc mong muốn, J5) theo chế độ tự chủ. Chưa có AI (A-lite E1) thì dùng mẫu cố định. Đề xuất (và báo đói) nằm ở màn Lên kế hoạch, chờ bố mẹ xem. Chế độ con tự sửa lịch (`CHILD_DIRECTED`) ẩn. **Mọi chỉnh sửa của con đi qua bố mẹ duyệt, ở mọi cấp học** (QD-30). Từ THCS con được đề xuất môn học, hoạt động và chỉnh lịch của mình, nhưng không tự xếp toàn bộ lịch (QD-27). |
| L4 | Còn mở: Pal nhận ra lời than thở của con khi con trò chuyện (chế độ "Con đang dùng"). |
| L5 | Tab của con cần con **có thiết bị riêng** đã ghép với app của bố mẹ (D-11). Không có thiết bị thì chỉ dùng được phần lập lịch phía bố mẹ. |

## M. Phản hồi bài làm qua ảnh

| ID | Quy tắc |
|---|---|
| M1 | Viết gạch đầu dòng, tối đa 7 dòng, mỗi dòng dưới 20 chữ, không viết thành đoạn văn. |
| M2 | Thứ tự: tên sách/trang; kết quả đúng/tổng; mỗi bài sai một dòng (sai ở bước nào, gợi ý một bước, **không đưa đáp án**); trình bày; chữ viết (chỉ khi thật khó đọc); một điểm làm tốt cụ thể; việc tiếp theo (2–3 bài tương tự). |
| M3 | Tự tính lại từng phép trước khi kết luận. Chỗ nào không đọc rõ thì ghi "chưa đọc rõ bài X". |

## N. An toàn

| ID | Quy tắc |
|---|---|
| N1 | Không chẩn đoán, không nêu liều thuốc. Ốm thì gợi ý theo dõi và hỏi bác sĩ. |
| N2 | **Với người lớn:** dấu hiệu khẩn cấp (khó thở, co giật, bất tỉnh) thì gọi 115; nguy hiểm về an ninh gọi 113; bạo hành hoặc xâm hại trẻ thì gọi 111. **Với trẻ:** lời chính là "nói với người lớn con tin", có thể kèm 111; không đưa 113, 115 làm lời chính cho trẻ (D-06, OD-03). |
| N3 | App của con có nút cố định **"Con cần giúp đỡ"** cho lúc con thấy không an toàn (bị đánh, xâm hại, bắt nạt, dụ dỗ trên mạng, có ý nghĩ làm hại bản thân): hiện lời "nói với người lớn con tin" và số 111. App **không ghi lại và không tự báo gia đình**, vì người gây hại có thể ở trong nhà. App **gợi ý con báo bố mẹ** (hoặc người lớn khác con tin, nếu con không muốn báo bố mẹ), có nút gửi sẵn "Con cần nói chuyện"; chỉ gửi khi con bấm (D-26, D-30). Câu chữ cần chuyên gia duyệt. |

## O. Kiểm tra tự động trong app

Các kiểm tra này chạy trong app, không phụ thuộc Pal. Mã kiểm tra nằm trong `checkDayK`.

| Mã | Kiểm tra | Hiện trong chat |
|---|---|---|
| `ngu` | Từ tắt đèn đến giờ dậy hôm sau dưới mức khuyến nghị theo tuổi (dòng trạng thái); dưới ngưỡng cứng thì chặn (C1) | Có |
| `phuc_hoi` | Sau giờ học ở trường, trừ di chuyển, chưa đủ phục hồi trước việc học | Có |
| `cao_lien` | Hai khối học thuần nghỉ chưa đủ 15′, hoặc khoảng nghỉ chỉ là di chuyển (C3) | Có |
| `di_lai_tam_tinh` | Chưa rõ thời gian đi lại nên đang tạm tính 15 phút mỗi chiều; mỗi con một dòng (E1, QD-85) | Có |
| `an_xa` | Hai lần ăn cách quá 5 giờ (6 tuổi: 4 giờ) | Có |
| `truoc_gio_hoc` | Có khối học trước giờ đi học | Chỉ gửi cho Pal |
| `tong_gio_hoc` | Tổng giờ học ở nhà vượt quỹ bố mẹ chọn quá 30′ | Chỉ gửi cho Pal |
| `tap_muon` | Tập mạnh kết thúc chưa tới 1 giờ trước giờ tắt đèn | Chỉ gửi cho Pal |
| `can_doi` | Trụ cột Nền móng bằng 0 hoặc một trụ cột vượt 70% (mục Q) | Chỉ gửi cho Pal |

Code hiện tại (`checkDayK`) mới có 7 mã đầu theo định nghĩa bản 15/11/2026; `khoa_di_chuyen`, `can_doi` và định nghĩa mới của `ngu`, `phuc_hoi`, `cao_lien` chưa có trong code.

## P. Việc còn mở

- Kiểm chứng các mốc [MĐ], ưu tiên: ăn uống và vệ sinh 1h30, chơi và nghỉ 1 giờ, màn hình 1 giờ, học thêm 2 giờ, độ dài phiên học, các điều chỉnh theo mùa, danh sách vùng chịu tải S6, độ đậm hỗn hợp (F2), mốc khoảng trống (F8).
- Ngưỡng cứng giờ ngủ 8 / 7 / 6 giờ (C1): chuyên gia nhi xem trước khi phát hành.
- Cập nhật bộ xếp lịch `packages/scheduler` (và bản sao trong `backend/supabase/functions/_shared/scheduler`), Business Logic 11.1 theo thay đổi 11/12/2026.
- **Đọc tuổi theo biến thể** (14/12/2026, Feedback KA-04, PR #122): code (bộ xếp lịch, bộ gợi ý, Pal) hiện còn đọc `age_min` / `age_max` ở cấp hoạt động. Khi chuyển sang đọc bảng biến thể `knowledge.bien_the_hoat_dong.v1.json`:
  - lọc tuổi ở cấp biến thể (`tuoi_tu`, `tuoi_den`, `thu_co_dieu_kien_tu` kèm `dieu_kien_thu`); `tuoi_nho_nhat_bien_the`, `tuoi_lon_nhat_bien_the` của hoạt động chỉ để lọc nhanh;
  - chọn biến thể theo thứ tự: mặc định nếu ở vùng phù hợp → biến thể khác ở vùng phù hợp → biến thể ở vùng thử có điều kiện, luôn kèm điều kiện. Ví dụ trẻ 9 tuổi muốn tập sức mạnh: chọn bài tập bằng trọng lượng cơ thể (`HD01-14:co_the`), không chọn phòng gym (`HD01-14:gym`);
  - mọi trường khác đọc theo giá trị đã ghép (biến thể → hoạt động gốc);
  - **không** bỏ hay đổi nghĩa `age_min` trước khi các bước trên chạy trong code và qua kiểm thử. Ví dụ HD01-14 giữ `age_min` = 13 dù tuổi nhỏ nhất theo biến thể là 5, để code cũ không gợi ý tập tạ cho trẻ nhỏ.
- Gắn giai đoạn tạm thời với preset.
- Chế độ "Con đang dùng" (L4).
- Lấy dự báo thời tiết tự động (I5).

## Q. Cân đối hoạt động (QT-CD-01) [MĐ]

Theo QD-09: giữ khung các vai trò, **bỏ tỷ lệ cứng**; ô "bù mảng yếu" thay bằng kỹ năng nhóm B theo đợt giáo trình.

| ID | Quy tắc |
|---|---|
| Q1 | Mỗi hoạt động gợi ý có một vai trò cân đối: **nền sức khỏe**, **sở thích / điểm mạnh**, **kỹ năng nhóm B của đợt đang chạy**, **khám phá**. |
| Q2 | Nền sức khỏe (vận động 60 phút/ngày, ngủ, ăn uống) là bắt buộc khi có nhu cầu, **không tính vào tỷ lệ**. Nhóm A của bảng ưu tiên kỹ năng cũng vậy (UT-R04). |
| Q3 | **Không có tỷ lệ cứng** giữa các vai trò. Kỹ năng nhóm B: mỗi học kỳ ít nhất một đợt (UT-R03), buổi của đợt được xếp như một buổi học, ưu tiên mức 2 (F9). Khám phá: nếm thử tháng đầu khi chưa có sở thích; sau đó xoay 7 nhóm trải nghiệm đến hết tiểu học (L3-06; hoạt động không có nhóm trải nghiệm không tính). Cách dẫn theo lứa tuổi: thuật toán 4.0. |
| Q4 | Điểm mạnh là cửa vào mảng yếu, không phải lý do để thêm hoạt động cùng loại. Ví dụ con thích toán: origami hình đối xứng (thẩm mỹ), board game theo đội (xã hội). |
| Q5 | Bộ đếm độ phủ: phút/tuần chia theo 7 trụ cột; trụ cột của Target Primary nhận 70% số phút (nhiều trụ cột thì chia đều), trụ cột của Target Supporting chia đều 30%, Suggested không tính (D-98; trước đây là yếu tố Gốc và Nhánh). Đây là cách chia phút để đếm, không phải chấm điểm hoạt động. Dùng tuần điển hình của tháng. |
| Q6 | Cảnh báo **đỏ**: một trụ cột Nền móng (Thân, Tâm, Đức) bằng 0; một trụ cột vượt 70%. Cảnh báo **vàng**: trụ cột Nền móng dưới 5%; trụ cột Tăng trưởng bằng 0. Cảnh báo là dòng trạng thái, không chặn. |
| Q7 | Bộ đếm chỉ tính hoạt động có mã. Nếp hằng ngày (hỏi thăm G3, nhật ký, bữa tối gia đình) chưa được tính, nên Tâm và Đức có thể bị đánh giá thấp hơn thực tế. |
| Q8 | **Con thích chơi với bạn** (`nguoi_cung_choi = ban`, QD-80): trong các hoạt động hợp như nhau, việc chơi theo nhóm bạn đứng trước, rồi tới việc hai người. Lớp hè gợi ý cũng theo thứ tự này. Không có bạn hôm đó thì con đổi sang lựa chọn khác trong menu. |

## R. Người trông con (QT-NT-01) [MĐ]

| ID | Quy tắc |
|---|---|
| R1 | **Ai trông con là việc của bố mẹ.** Pal chỉ hỏi để biết lựa chọn, không đánh giá, không khuyên nên chọn ai. |
| R2 | Pal hỏi một câu khi lịch có khoảng không có bố mẹ (ví dụ 16:30–18:00): "Khung giờ này con ở với ai: bố mẹ, người trông (ông bà, người giúp việc, anh chị lớn), hay con tự ở nhà?" Hỏi thêm: "Gần nhà có khu vui chơi an toàn mà con tự ra chơi được không?" |
| R3 | Mỗi khung giờ có một **chế độ trông**: `bo_me` (bố mẹ có mặt, chơi cùng được), `nguoi_trong` (có người lớn trông nhưng không chơi cùng), `tu_o_nha` (không có người lớn). |
| R4 | `bo_me`: chọn được mọi hoạt động. |
| R5 | `nguoi_trong`: **chọn biến thể hợp khung** trước khi bỏ hoạt động (tự chơi / với anh chị em, bạn / có người trông). Ưu tiên hoạt động trẻ **tự chơi được**, ở **trong nhà**. Bỏ hoạt động cần người lớn kèm sát, có bếp hoặc dụng cụ sắc. Ngoài trời chỉ khi bố mẹ nói có **khu vui chơi an toàn**. Hoạt động cần người lớn chơi cùng dời sang khung có bố mẹ. Hoạt động ở CLB dời sang khung có người đưa đón. |
| R6 | `tu_o_nha`: chỉ hoạt động tự chơi một mình, trong nhà, không bếp, không dụng cụ sắc, không ra ngoài. Pal không bình luận việc con tự ở nhà. |
| R7 | Mỗi lần dời hay bỏ một hoạt động vì chế độ trông, Pal nói lý do bằng một câu. |
| R8 | Hè (QD-26): gửi trung tâm, CLB hè (Pal nêu lựa chọn trông trẻ cả buổi trong bảng câu lạc bộ: CLB hè bán trú, quản lý học sinh hè tại trường, trại hè, kèm danh sách điều nên hỏi); ở nhà cả ngày (lịch cả ngày theo chế độ trông từng khung, preset Hè); hoặc về quê với ông bà (`nguoi_trong`, lịch nhẹ hơn, hoạt động hợp môi trường quê). Các hướng có thể nối nhau. Bố mẹ quyết. Ở nhà mà ngày hè còn thiếu rèn luyện thì Pal **gợi ý thêm một lớp hè 2–3 buổi sáng mỗi tuần** (QD-76). |

## S. Thông tin sức khỏe và chấn thương (QT-SK-01)

| ID | Quy tắc | Căn cứ |
|---|---|---|
| S1 | Với dinh dưỡng và sức khỏe, Pal **chỉ đưa thông tin đã kiểm chứng** (mẩu kiến thức có mã nguồn, đã qua lượt kiểm chứng). Thông tin chưa kiểm chứng thì không nói, hoặc nói rõ là chưa có nguồn. | Chủ sản phẩm 26/11 |
| S2 | **Không kết luận bệnh.** Pal mô tả điều bố mẹ thấy so với mốc chung, rồi gợi ý đi khám: "Pal không chẩn đoán được. Nếu bố mẹ lo, nên đưa con đi khám nhi để bác sĩ xem." | N1, H6, LH-08 |
| S3 | Câu trả lời về dinh dưỡng, sức khỏe có số liệu (BMI, muối, đường, nước…) luôn **kèm một dòng gợi ý hỏi bác sĩ** khi con có dấu hiệu bất thường hoặc bố mẹ lo. | Chủ sản phẩm 26/11 |
| S4 | **Môn dễ chấn thương hoặc cần kỹ thuật** (gym, cầu lông, patin, parkour, bóng đá, võ…) chỉ kèm **cảnh báo**, không chuyển chuyên gia, không tư vấn kỹ thuật. Cảnh báo lấy từ cột `canh_bao_chan_thuong` của Bảng 03, tối đa 2 câu. | Chủ sản phẩm 26/11 |
| S5 | Cảnh báo mức `cao`: nói khi giới thiệu môn. Mức `vua`: nói khi bố mẹ hỏi chi tiết hoặc con có tiền sử chấn thương. | [MĐ] |
| S6 | Hồ sơ có `han_che_van_dong` (bác sĩ dặn): chỉ giữ hoạt động nhẹ. Có `chan_thuong:<vùng>`: bỏ hoạt động có vùng đó trong cột `vung_chiu_tai` hoặc `contra`. Theo đúng lời bác sĩ mà bố mẹ kể lại. Cờ sức khỏe **chỉ đặt theo lời bố mẹ**, không nội suy; con báo đau thì Pal gợi ý con nói với bố mẹ (D-89). Cờ chấn thương giữ cho tới khi bố mẹ xác nhận bỏ (D-105). | H6; D-89 |
| S7 | Hồ sơ có `can_nang_cao` (bố mẹ cho biết, theo bác sĩ; BMI H7 chỉ để gợi ý hỏi bác sĩ, không tự đặt cờ, D-89): bắt đầu bằng môn **ít va đập** (bơi, đạp xe, đi bộ, cầu lông…); môn bật nhảy nhiều, chạy đường dài, đối kháng mạnh để sau khi con đã quen vận động. Không nói về cân nặng với con. | [MĐ]; H6 |
| S8 | Hồ sơ có `can_thi` (bố mẹ khai, QD-81): Pal **không tự gợi ý** hoạt động có `dung_man_hinh = chinh`; việc ngoài trời đứng trước khi các việc hợp như nhau. Con thích hoặc bố mẹ chọn thì vẫn xếp, trong trần màn hình. Không tư vấn độ cận, kính; gợi ý theo lịch khám của bác sĩ mắt. | [NC] ngoài trời 1–2 giờ mỗi ngày giúp giảm nguy cơ cận [NG-085]; áp cho trẻ đã cận [MĐ] |

## Nguồn

- AASM, khuyến nghị thời lượng ngủ cho trẻ em và thiếu niên (2016).
- Canadian 24-Hour Movement Guidelines for Children and Youth (5–17 tuổi): màn hình giải trí tối đa 2 giờ/ngày.
- WHO, Guidelines on physical activity and sedentary behaviour (2020): trẻ 5–17 tuổi vận động trung bình 60 phút/ngày.
- Academy of Nutrition and Dietetics, qua Consumer Reports: trẻ và thiếu niên cần ăn khoảng 3–4 giờ một lần. https://www.consumerreports.org/healthy-snacks/healthy-snack-ideas-for-kids
- Khoảng cách bữa phụ và bữa chính 1–2 giờ: https://www.pressreader.com/jamaica/jamaica-gleaner/20170309/282033326993837
- Trẻ 7–12 tuổi ăn mỗi 4–5 giờ (nguồn phổ thông): https://www.caloriecount.com/calories-welchs-fruit-snacks-i131810
- Harris Cooper, "10-minute rule" (10 phút × lớp): APA Monitor 2016. https://www.apa.org/monitor/2016/03/homework (chỉ dùng cho quỹ mặc định, không dùng làm trần)
- WHO Growth Reference 2007, BMI-for-age 5–19 tuổi [NG-082]: https://www.who.int/tools/growth-reference-data-for-5to19-years/indicators/bmi-for-age ; WHO Child Growth Standards 2006 [NG-038].
- NT-01 đến NT-09: `algo.tai-va-phuc-hoi-trong-ngay.md`.
