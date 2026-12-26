# Parent-Pal: hướng dẫn cho Claude

Repo này chứa **tài liệu** của Parent-Pal (thư mục `app-design-document/`) và **bản thử lập lịch** dạng một trang HTML chạy trên artifact claude.ai (thư mục `prototype/`, xem `prototype/README.md`). Code bản thử Expo cũ đã được gỡ ngày 28/10/2026; muốn xem hoặc khôi phục, dùng lịch sử git (commit `9abc286` là bản cuối còn code).

## Dựng app

**Phương án A (app Expo cho 5 tính năng: nhắc giờ, vùng GPS, ghi âm, chụp ảnh, thông báo đẩy) tạm dừng từ 15/11/2026** (D-31). Mã trong `mobile/`, `supabase/` giữ để tham khảo, không dựng tiếp. Spec cũ: `app-design-document/product-design-document/Phase 04 - Pre-Development/11 Prototype and Validation/spec-phuong-an-a-app-android.md`.

**App thật làm bằng Flutter, thuật toán chạy trên Supabase** (D-119, 27/12/2026); app Expo `apps/mobile` không dựng tiếp. Khuôn dữ liệu giữa hai bên: `app-design-document/agent-design-document/algo.khuon-lich-app.md`.

Đang làm **nấc 1 của MVP (A-lite E1)**: phụ huynh điền biểu mẫu, thuật toán xếp lịch (không AI), lịch đồng bộ sang app của con (D-16). Tài liệu thiết kế ở `app-design-document/` (mục lục `app-design-document/README.md`: 4 nhóm product-design-document, Database-design-document, agent-design-document, build-document); quyết định ở `app-design-document/product-design-document/Owner_Decision_Log_20261115.md`.

- Mỗi bước một nhánh, một PR. Không đẩy thẳng lên `main`.
- Claude tự merge PR khi CI đạt và đã tự kiểm. PR đụng tới thiết kế sản phẩm (luồng, câu chữ hiển thị, quy tắc nghiệp vụ, dữ liệu thu thập, quyền riêng tư) thì trao đổi với chủ sản phẩm trước khi merge (D-62).
- Repo công khai: không commit khóa, `.env`, `google-services.json`, khóa ký, dữ liệu thật của trẻ.
- Khóa Claude API chỉ nằm trong secret của Supabase; app gọi qua Edge Function `pal-chat`, có ẩn danh và lớp an toàn chạy trước.
- `prototype/index.html` là hành vi chuẩn để chuyển sang app; giữ nguyên, không xóa. Từ 15/11/2026, chỗ nào bản thử khác `app-design-document/agent-design-document/algo.quy-tac-lap-lich.md` thì theo spec (danh sách ở `prototype/README.md`).
- Tạo tài khoản, dự án dịch vụ hay phát sinh chi phí: hỏi chủ sản phẩm trước.
- Giai đoạn test (D-71): dữ liệu lưu trên dự án Supabase chính đều là dữ liệu test, xóa hết trước khi phát hành thật; được lưu toàn bộ dữ liệu, lọc bớt trước khi phát hành. Gói dịch vụ và Pal: D-68, D-69.
- Ghi kết quả test trên máy thật vào `app-design-document/product-design-document/Phase 06 - Testing and QA/20 Device and Compatibility Testing/ref-nhat-ky-test.md`.

## Sản phẩm

App đồng hành nuôi con cho phụ huynh trẻ ở Việt Nam. Trung tâm là **Pal**, một người bạn trò chuyện có trí nhớ, giúp phụ huynh **thực thi** việc nuôi dạy con (kế hoạch, nhắc lịch, trò chơi, sách, thực đơn), không chỉ liệt kê thông tin.

- Pal xưng "mình", gọi phụ huynh theo cách họ chọn khi làm quen ("chị Lan" lần đầu, sau đó "chị").
- Nguyên tắc trò chuyện: **nghe trước, khuyên sau, gợi ý dịch vụ sau cùng**. (Từ 03/12/2026 bỏ cơ chế "phụ huynh đang buồn" / `PARENT_DISTRESS`, xem `app-design-document/agent-design-document/pal/spec-agent-pal.md` mục 2.)
- Pal không hùa theo khi phụ huynh muốn dùng đòn roi: phản biện nhẹ nhàng, thẳng thắn.
- Pal không chẩn đoán. Gọi là "đồng hành", không gọi là "tư vấn tâm lý". App không thay thế khám bệnh.

## Quyết định sản phẩm đã chốt (giữ cho lần dựng app sau)

- **Trí nhớ 4 lớp:** hồ sơ, dòng thời gian, việc đang theo dõi để Pal hỏi lại, về chính phụ huynh.
- **Hai phạm vi:** riêng (chỉ người kể thấy) và cả nhà. Cảm xúc của phụ huynh mặc định là riêng. Không đưa dữ liệu riêng của người này cho người lớn khác.
- **Minh bạch:** mọi thứ Pal nhớ phải hiện cho phụ huynh thấy và sửa, xóa, đổi phạm vi được.
- **Lớp an toàn chạy trước AI.** Tình huống khẩn chỉ đưa thông tin hỗ trợ. Với người lớn: 111 bảo vệ trẻ em, 113 công an, 115 cấp cứu. Với trẻ: không có kênh liên hệ ngoài bố mẹ ở bản này; mọi vấn đề của con đi qua bố mẹ (D-75).
- Không gửi tên con, trường, địa chỉ ra API hay công cụ tìm kiếm nước ngoài khi chưa ẩn danh.
- Có nhiều con mà phụ huynh không nêu tên: **hỏi lại**, không đoán.

## Tài liệu

Mục lục và quy ước đặt tên: `app-design-document/Database-design-document/knowledge/README.md`.

| File, thư mục | Nội dung |
|---|---|
| `app-design-document/Database-design-document/bang-01-con-nguoi.taxonomy/` | **Bảng 1, nguồn chuẩn:** 7 trụ cột, 41 yếu tố, Component, Target (mã `DT-`). Excel và spec Bảng 1 sinh từ đây, không sửa tay. Đề xuất chưa duyệt để ở `app-design-document/change-proposal/`, không để lẫn vào đây |
| `app-design-document/Database-design-document/knowledge/spec-ban-do-kien-thuc.md` | Bản đồ bộ kiến thức: phạm vi, nguyên tắc, khung 17 nhóm, trục tuổi, lưới độ phủ, cấu trúc dữ liệu, hai lớp kho, kiểm soát chất lượng. **Đọc trước khi viết hay xếp bất kỳ nội dung lời khuyên nào** |
| `app-design-document/Database-design-document/knowledge/ref-kho-nguon.md` | Kho nguồn có mã `NG-xxx` |
| `app-design-document/Database-design-document/knowledge/ref-hang-doi-kiem-chung.md` | Hàng đợi thông tin Pal tra trên mạng, chờ tìm bổ sung và duyệt |
| `app-design-document/Database-design-document/knowledge/by-age/` | Nội dung kiến thức theo giai đoạn tuổi (hiện có `age-00-06-early-childhood/`, `age-06-11-primary-school/`, `age-11-15-lower-secondary/`, `age-15-18-upper-secondary/`; nháp, người soạn AI) |
| `app-design-document/Database-design-document/knowledge/foundations/` | Kiến thức nền: lăng kính 4 nhu cầu tâm lý (an toàn, gắn kết, năng lực, tự chủ), sự tự tin theo tuổi, cơ chế tâm lý trong nuôi dạy |
| `app-design-document/Database-design-document/knowledge/seasonal/` | Nội dung theo mùa: bệnh hay tăng theo tháng và vùng, cách phòng, dấu hiệu cần đi khám |
| `app-design-document/Database-design-document/knowledge/soft-skills/` | Kỹ năng mềm: tổng quan 23 kỹ năng, 3 nhóm, giáo trình luyện tập theo cấp học (mầm non, tiểu học, THCS, THPT); nháp, người soạn AI |
| `app-design-document/Database-design-document/knowledge/methods/` | Bài phương pháp giáo dục và chăm sóc (Montessori, STEM, EASY…), có lợi hại và hiểu lầm |
| `app-design-document/Database-design-document/knowledge/ref-muc-quan-tam-tim-kiem.md` | Mức quan tâm tìm kiếm các phương pháp (Google Trends), thứ tự ưu tiên |
| `app-design-document/Database-design-document/knowledge/procedures/` | Thủ tục hành chính, xếp theo lĩnh vực (không theo tuổi); gồm các chương trình, chính sách hỗ trợ của Nhà nước cho trẻ và gia đình (tiêm chủng mở rộng, bảo hiểm y tế, học phí, hỗ trợ học tập, trợ cấp, bảo vệ trẻ em) |
| `app-design-document/agent-design-document/pal/guide-cach-pal-tra-loi.md` | Cách Pal trả lời câu hỏi lập kế hoạch |
| `app-design-document/agent-design-document/algo.quy-tac-lap-lich.md` | **Quy tắc lập lịch của Pal, nguồn chuẩn.** Đổi quy tắc thì sửa ở đây trước, rồi mới sửa skill `lap-lich-sinh-hoat-tre` và mã app. Bản thử `prototype/index.html` giữ nguyên từ 15/11/2026 |
| `app-design-document/agent-design-document/algo.thuat-toan-goi-y-va-xep-lich.md` | Thuật toán gợi ý hoạt động và xếp lịch (không điểm tổng, thùng tải theo hỗn hợp, khoảng trống, thứ tự ưu tiên), quyết định QD-01..46, QD-48, tiêu chí kiểm thử |
| `app-design-document/agent-design-document/pal/spec-agent-pal.md` | Spec agent Pal (`pal-agent`): nhiệm vụ, kiến trúc trên Supabase, kho kiến thức, prompt, chi phí, quyết định 03/12/2026. Hợp đồng kết nối chuẩn ở `app-design-document/agent-design-document/pal/spec-ket-noi-pal-agent.md` |
| `app-design-document/agent-design-document/pal/spec-quy-tac-tra-loi-cua-pal.md` | Bộ quy tắc Pal dùng khi trả lời (an toàn AT-, LH-02, gợi ý hoạt động, tra mạng, quyền riêng tư); agent `pal-agent` dựng prompt và lớp kiểm từ file này |
| `app-design-document/product-design-document/Phase 02 - Product Design/06 UX Design/spec-quy-thoi-gian-va-tab-cua-con.md` | Đặc tả quỹ thời gian, hoạt động cố định, giai đoạn tạm thời, tab của con |
| `app-design-document/agent-design-document/algo.tai-va-phuc-hoi-trong-ngay.md` | Căn cứ về thứ tự hoạt động, tải và phục hồi (NT-01 đến NT-09) |
| `app-design-document/build-document/guide-handoff-build-deploy.md` | Bàn giao build APK, kiểm trước PR, deploy Supabase. **Đọc trước khi build hay deploy** |
| `packages/algo/`, `packages/simulation/` | Bộ xếp lịch v0.13 (chọn hoạt động, kế hoạch nhiều tuần, lộ trình nhiều năm; chưa nối vào app) và bộ mô phỏng gia đình giả lập cùng bộ kiểm độc lập. Đọc README của từng gói; đổi quy tắc thì sửa spec `algo.*.md` trước. **Mặc định chỉ chạy 3 ca** (`src/chay-ba-ca.ts`: 2 tháng, có mốc, có ngân sách); chỉ chạy số lượng lớn khi chủ sản phẩm yêu cầu (D-107). Báo cáo mỗi ca phải có timeline và bảng thời gian theo ngày, đầu báo cáo có bảng tổng hợp chung (`src/bao-cao.ts`, D-108); mỗi ca cho thấy bước hỏi lại thông tin còn thiếu (D-109) |
| `prototype/` | Bản thử "Pal – Lập lịch cho con" (`index.html`) |
| `app-design-document/product-design-document/Phase 04 - Pre-Development/11 Prototype and Validation/spec-phuong-an-a-app-android.md` | **Đặc tả dựng app Android phương án A** (công nghệ, ràng buộc, các bước, điều kiện đạt) |
| `app-design-document/product-design-document/Phase 06 - Testing and QA/20 Device and Compatibility Testing/ref-nhat-ky-test.md` | Nhật ký test trên máy thật |
| `app-design-document/agent-design-document/pal/examples/` | Ví dụ câu trả lời chuẩn |

Quy tắc khi sửa tài liệu:
- Trục dọc là tuổi: tiền mang thai → thai kỳ → 0–6 → 6–11 → 11–15 → 15–18 → 18–24.
- Mỗi nội dung thuộc **1 nhóm chính** trong 17 nhóm: lớp **Nền** an toàn; cấp **A** phát triển cốt lõi (1–6); cấp **B** môi trường (7–12); **C1** định hướng xuyên suốt (13, 14, 16); **C2** định hướng giai đoạn (15, 17). Xếp nhóm theo cây quyết định và sổ quyết định phân loại trong bản đồ, không tự đặt nhóm mới.
- Không điểm tổng, không so sánh trẻ với trẻ khác; tín hiệu an toàn luôn được ưu tiên.
- Mọi ý trong lớp bằng chứng có mã nguồn; ý không có nguồn gắn nhãn `đề xuất nội bộ`; lời khuyên suy từ một cơ chế có nguồn nhưng chưa được kiểm trực tiếp gắn nhãn `suy từ lý thuyết` (bản đồ §2 mục 3a: trỏ tới cơ chế trong `foundations/`, Pal nói rõ "chưa có nghiên cứu kiểm trực tiếp", không dùng cho an toàn, sức khỏe, thuốc); lời khuyên mượn từ nhóm tuổi kề bên gắn nhãn `áp tuổi liền kề`; nguồn thứ cấp đánh dấu ○.
- Nội dung do AI soạn ghi `người soạn: AI` và không được tự chuyển sang "đã duyệt".
- **Nguồn trả lời** (bản đồ §1.1): Pal tìm trong kho chuẩn trước. Từ 15/11/2026, theo OD-05 (sổ quyết định `app-design-document/product-design-document/Owner_Decision_Log_20261115.md`, D-05): **chỉ câu hỏi giáo dục, đào tạo** (kể cả trường, trung tâm học) mới được tra trên mạng khi kho chưa có. Khi đó Pal báo cho phụ huynh trước, rồi đưa thông tin tra trên mạng kèm nguồn, gắn nhãn **chưa kiểm chứng**, và ghi vào `app-design-document/Database-design-document/knowledge/ref-hang-doi-kiem-chung.md` để tìm bổ sung và duyệt. Loại câu hỏi khác (thủ tục, cơ sở dịch vụ, giá…) chờ chính sách riêng; trong lúc chờ, Pal báo kho chưa có và chỉ nơi tra chính thức, không tra mạng thay. Không tra mạng cho chẩn đoán, thuốc, tình huống khẩn.
- **Phương pháp** (bản đồ §1.3): Pal dựa vào bài phương pháp để tư vấn có hợp với con không, sửa hiểu lầm có nguồn, không kết luận chắc chắn; **đề xuất cuối luôn là cho con học thử** (mọi phương pháp), ngay trước đó nói rõ nghiên cứu nói gì, giúp được gì, mức chắc chắn.
- **Trường, trung tâm cụ thể:** được nêu tên, chỉ đưa dữ kiện từ nguồn, gắn nhãn chưa kiểm chứng; **không nhận xét** chất lượng nếu kho chưa có.
- **Agent:** chỉ tạo agent (tìm nguồn, kiểm chứng) khi chủ sản phẩm cho phép. Không có agent thì Claude tự tìm, tự mở lại nguồn và ghi "chưa kiểm chứng độc lập".
- **Tâm lý trẻ** (bản đồ §7.10): với mỗi gợi ý, Pal kiểm việc đó nuôi hay làm tổn thương nhu cầu nào trong 4 nhu cầu; nghe nhu cầu đằng sau lời kể, không chẩn đoán. **Không chấm điểm tự tin, lòng tự trọng**; chỉ quan sát, mô tả theo từng việc, so con với chính con.
- **Hai lớp kho** (bản đồ §1.2): lớp bằng chứng (có nguồn) và lớp thực thi (trò chơi, món ăn, sách, cơ sở dịch vụ, sản phẩm; có chi phí). Mục đối tác hoặc sản phẩm mẫu có cờ "ẩn khi phát hành".
- Khi đổi tên hoặc chuyển file, sửa mọi đường dẫn trỏ tới nó trong repo (tài liệu, mã, script), kiểm tra mã nguồn `NG-xxx` được dùng đều có trong `ref-kho-nguon.md`, và cập nhật bản sao trong project Parent-Pal trên claude.ai.

## Viết tài liệu

- Viết tiếng Việt; tên tài liệu gốc và link nguồn giữ nguyên tiếng Anh.
- Chữ thường, nối bằng gạch ngang. Tên thư mục bằng tiếng Anh. Tên file có **tiền tố theo loại** bằng tiếng Anh (`spec-`, `guide-`, `ref-`, `content-`, `procedure-`, `example-`) và **phần mô tả bằng tiếng Việt không dấu**, ví dụ `content-03-tap-di-12-18-thang.md`. Chi tiết: `app-design-document/Database-design-document/knowledge/README.md`.
- Ngoại lệ (chủ sản phẩm 15/12/2026): file của thuật toán gợi ý và xếp lịch đặt tên `algo.<mo-ta>.md` (ví dụ `algo.quy-tac-lap-lich.md`), file JSON của kho đặt tên `knowledge.<ten>.v<so>.json`. Danh mục file thuật toán: doc "ParentPal - Scheduling Algorithm" trên claude.ai.
- Câu ngắn, rõ; bảng cho dữ liệu nhiều chiều; không dùng ký hiệu khó hiểu mà không giải thích.
