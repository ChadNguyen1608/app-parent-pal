# Tài liệu thiết kế agent Pal

Thư mục chứa tài liệu dùng để dựng agent AI Pal (`pal-agent`). Người soạn: AI; nội dung chờ chủ sản phẩm và chuyên gia duyệt.

| File | Nội dung |
|---|---|
| `spec-agent-pal.md` | Spec agent `pal-agent`: nhiệm vụ, kiến trúc trên Supabase, kho kiến thức, prompt, chi phí, quyết định 03–04/12/2026 |
| `spec-tri-nho-pal.md` | Khung trí nhớ 4 lớp (hồ sơ, dòng thời gian, việc đang theo dõi, về chính phụ huynh): phạm vi, nguyên tắc, luồng duyệt trước khi lưu, bảng phác thảo, trường hợp đồng cần thêm. Chưa bật |
| `pal/spec-quy-tac-lap-lich.md` | Quy tắc lập lịch của Pal, nguồn chuẩn (sàn, Family bar, tải, khoảng trống, thứ tự ưu tiên, người trông, sức khỏe) |
| `pal/spec-thuat-toan-goi-y-va-xep-lich.md` | Thuật toán gợi ý hoạt động và xếp lịch v0.5: lớp gợi ý (độ xám, dải, menu), lớp xếp lịch (thùng tải, khoảng trống, thứ tự ưu tiên), vòng đời hoạt động, quyết định QD-01..38, tiêu chí kiểm thử |
| `spec-quy-tac-tra-loi-cua-pal.md` | Bộ quy tắc Pal dùng khi trả lời: phạm vi, an toàn (AT-01..16), nguyên tắc trò chuyện, quy trình LH-02, gợi ý hoạt động, lịch, tra mạng, quyền riêng tư, đầu ra |

Liên quan: `app-design-document/agent-design-document/Spec_Ket_Noi_Pal_Agent_v0.1.md` (hợp đồng cổng–agent), `app-design-document/product-design-document/Agent-Development-Master-Workflow.md` (quy trình dựng agent, không phải quy tắc trả lời).

Quy ước: mọi tài liệu do bên agent (dựng AI Pal) soạn đặt trong thư mục này (chủ sản phẩm chốt 04/12/2026).
