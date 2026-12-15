# app-design-document: mục lục

Từ 10/12/2026 thư mục này chỉ còn 4 nhóm tài liệu, và thư mục `documents/` ở gốc repo đã gộp vào đây. Các thư mục cũ (`01_Product_Vision` … `15_Dev_Planning`, `progress/`, `DOCUMENT_INDEX.md`) đã được dọn; bản có giá trị đã có trong `product-design-document/` hoặc được chuyển như bảng dưới. Muốn xem bản cũ: lịch sử git, commit `6ea22a2` là bản cuối còn đủ.

| Thư mục | Nội dung |
|---|---|
| [product-design-document/](product-design-document/) | Thiết kế sản phẩm theo giai đoạn (Phase 01–06), quy trình làm app và agent, **sổ quyết định** [Owner_Decision_Log_20261115.md](product-design-document/Owner_Decision_Log_20261115.md), nghiệp vụ ở `Phase 03 - System Design/08 Business Logic/` |
| [Database-design-document/](Database-design-document/) | Bảng dữ liệu Pal dùng để tư vấn và bộ sinh dữ liệu; **kho kiến thức** [knowledge/](Database-design-document/knowledge/README.md) (nội dung theo tuổi, phương pháp, thủ tục, quy ước đặt tên tài liệu) |
| [agent-design-document/](agent-design-document/) | Thuật toán gợi ý hoạt động và xếp lịch: quy tắc lập lịch (nguồn chuẩn), spec thuật toán, kiểm đầu vào, căn cứ tải và phục hồi. Thư mục [pal/](agent-design-document/pal/): Pal trả lời (spec agent, quy tắc trả lời, cách trả lời, trí nhớ, hợp đồng kết nối, ví dụ). Mục lục: [README](agent-design-document/README.md) |
| [build-document/](build-document/) | Build, deploy ([guide-handoff-build-deploy.md](build-document/guide-handoff-build-deploy.md)) và hand-off giữa phiên UI và backend ([UI_Backend_Handoff.md](build-document/UI_Backend_Handoff.md), [Backend_UI_Handoff_BE01-06.md](build-document/Backend_UI_Handoff_BE01-06.md)) |

## File chuyển chỗ ngày 10/12/2026

| Chỗ cũ | Chỗ mới |
|---|---|
| `agent-design-document/` (gốc repo) | `app-design-document/agent-design-document/` |
| `progress/Owner_Decision_Log_20261115.md` | `product-design-document/Owner_Decision_Log_20261115.md` |
| `progress/FamilySpace_Business_Logic_V1.0.md`, `Business_Logic_11_1…11_4`, `MVP_Step1_Module_List.md`, `Constraint_Register_Approved_Decisions.md` | `product-design-document/Phase 03 - System Design/08 Business Logic/` |
| `12_System_Architecture/Spec_Ket_Noi_Pal_Agent_v0.1.md`, `Note_Cach_Lam_Viec_Cong_Pal_Va_Agent.md` | `agent-design-document/pal/` (đổi tên 11/12/2026: `spec-ket-noi-pal-agent.md`, `ref-cach-lam-viec-cong-pal-va-agent.md`) |
| `progress/UI_Backend_Handoff.md`, `Backend_UI_Handoff_BE01-06.md` | `build-document/` |
| `documents/knowledge/` (gốc repo) | `Database-design-document/knowledge/` |
| `documents/README.md` | `Database-design-document/knowledge/README.md` |
| `documents/pal/algo.quy-tac-lap-lich.md`, `algo.tai-va-phuc-hoi-trong-ngay.md` | `agent-design-document/` (từ 11/12/2026) |
| `documents/pal/examples/` | `agent-design-document/pal/examples/` |
| `documents/pal/guide-cach-pal-tra-loi.md` | `agent-design-document/pal/` (từ 11/12/2026; trước đó ở Phase 05 của `product-design-document/`) |
| `spec-quy-thoi-gian-va-tab-cua-con.md`, `documents/app/*` | bản giống hệt đã có trong `product-design-document/` (Phase 02, 04, 06) |
| `documents/app-design-document/` (hồ sơ L4) | bản giống hệt đã có trong `product-design-document/Phase 01 …/03 Feature Planning/` |

Một số tài liệu cũ còn trích dẫn đường dẫn đã xóa (làm nguồn lịch sử); tra các đường dẫn đó trong commit `6ea22a2`.
