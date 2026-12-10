# Tài liệu thuật toán và agent Pal

Người soạn: AI; nội dung chờ chủ sản phẩm và chuyên gia duyệt. Sắp xếp lại ngày 11/12/2026.

Thư mục có hai phần:
- **Gốc thư mục:** thuật toán gợi ý hoạt động và xếp lịch. Tài liệu mới về thuật toán và đề xuất liên quan đặt ở đây.
- **`pal/`:** Pal trả lời phụ huynh (agent `pal-agent`): spec agent, quy tắc trả lời, cách trả lời, trí nhớ, hợp đồng kết nối với cổng, ví dụ.

## Thuật toán gợi ý và xếp lịch

| File | Nội dung |
|---|---|
| `spec-quy-tac-lap-lich.md` | **Quy tắc lập lịch, nguồn chuẩn.** Sàn và ngưỡng cứng, Standard bar / Family bar, hoạt động cố định, hỗn hợp và thùng tải, khoảng trống, thứ tự ưu tiên, giai đoạn tạm thời, tab của con, an toàn, cân đối (Q), người trông (R), sức khỏe (S). Đổi quy tắc thì sửa ở đây trước |
| `spec-thuat-toan-goi-y-va-xep-lich.md` | Cách thuật toán chạy (v0.5): lớp gợi ý (độ xám, dải, menu), lớp xếp lịch (thùng tải, khoảng trống, thứ tự ưu tiên), vòng đời hoạt động, tình huống đặc biệt, quyết định QD-01..38, tiêu chí và ca kiểm thử |
| `procedure-dau-vao-goi-y-xep-lich.md` | Danh sách đầu vào (mã DV-), mặc định khi thiếu, câu hỏi mẫu, thứ tự hỏi, khối kiểm trước khi chạy |
| `ref-tai-va-phuc-hoi-trong-ngay.md` | Căn cứ về thứ tự hoạt động, tải và phục hồi (NT-01 đến NT-09) |

Chỉ ở project Parent-Pal trên claude.ai: `handoff-du-lieu-thuat-toan-goi-y-xep-lich-v2.md` (dữ liệu cần bổ sung cho thuật toán, mã HO-) và `handoff-hoan-thien-kho-du-lieu-v3.md` (việc của kho dữ liệu, mã KD-). Bản cũ đã xóa; file mới có số phiên bản trong tên.

## Pal trả lời (`pal/`)

| File | Nội dung |
|---|---|
| `pal/spec-agent-pal.md` | Spec agent `pal-agent`: nhiệm vụ, kiến trúc trên Supabase, kho kiến thức, prompt, chi phí, quyết định 03–04/12/2026 |
| `pal/spec-quy-tac-tra-loi-cua-pal.md` | Bộ quy tắc Pal dùng khi trả lời: phạm vi, an toàn (AT-01..16), nguyên tắc trò chuyện, quy trình LH-02, gợi ý hoạt động, lịch, tra mạng, quyền riêng tư. Agent dựng prompt và lớp kiểm từ file này |
| `pal/guide-cach-pal-tra-loi.md` | Lớp trình bày câu trả lời cho câu hỏi định hướng, lập kế hoạch, phương pháp |
| `pal/spec-tri-nho-pal.md` | Khung trí nhớ 4 lớp: phạm vi, nguyên tắc, luồng duyệt trước khi lưu |
| `pal/spec-ket-noi-pal-agent.md` | Hợp đồng kết nối cổng `pal-chat` ↔ agent `pal-agent` (v0.2) |
| `pal/ref-cach-lam-viec-cong-pal-va-agent.md` | Cách làm việc giữa bên cổng và bên agent (D-84) |
| `pal/examples/` | Ví dụ câu trả lời chuẩn |

Liên quan: `app-design-document/product-design-document/Agent-Development-Master-Workflow.md` (quy trình dựng agent); `app-design-document/Database-design-document/spec-luong-tu-van.md` (3 luồng tư vấn).

Quy ước: mọi tài liệu do bên agent (dựng AI Pal, thuật toán) soạn đặt trong thư mục này (chủ sản phẩm chốt 04/12/2026 và 11/12/2026).
