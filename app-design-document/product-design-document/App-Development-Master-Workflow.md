# App Development Master Workflow

- Phiên bản: v0.1 — Draft
- Phạm vi: Từ ý tưởng đến Production, vận hành và kết thúc vòng đời.
- Dự án tham chiếu: Parent Pal (Reference Project 001).
- Phương pháp mặc định: Hybrid (có thể thay bằng Agile, Waterfall hoặc phương pháp phù hợp).
- Trạng thái: Khung đề mục đề xuất, chưa được kiểm chứng qua toàn bộ vòng đời dự án hoặc đối chiếu đầy đủ với tiêu chuẩn SDLC quốc tế.

## 1. Quy tắc áp dụng

Master Workflow là khung tham chiếu; Project Workflow là phiên bản điều chỉnh cho từng dự án. Các phase có thể lặp lại hoặc thực hiện song song nếu đáp ứng phụ thuộc và điều kiện nghiệm thu.

| Phân loại | Ý nghĩa |
|---|---|
| REQUIRED | Bắt buộc |
| CONDITIONAL | Bắt buộc khi điều kiện áp dụng được đáp ứng |
| OPTIONAL | Tùy nhu cầu và quy mô |
| N/A | Không áp dụng; phải ghi lý do |

| Mức độ | Phạm vi |
|---|---|
| L1 — Lightweight | Công cụ đơn giản, thử nghiệm |
| L2 — Standard | Ứng dụng thương mại thông thường |
| L3 — Comprehensive | Hệ thống phức tạp, AI, dữ liệu nhạy cảm |

## 2. Master Workflow — 10 Phase

Giữ nguyên ID Step 01–30 của khung ban đầu. Các bước bổ sung trước và sau được đánh ID riêng; đề mục con là phần mở rộng, không thay đổi ID gốc.

### PHASE 00 — PROJECT INITIATION

- P00.1 Project Brief — Ý tưởng, mục tiêu và phạm vi sơ bộ.
- P00.2 Resources & Constraints — Ngân sách, nhân lực, thời gian, ràng buộc.
- P00.3 Initial Risk & Feasibility — Rủi ro và khả thi sơ bộ.
- P00.4 Project Classification & Workflow Tailoring — Chọn mức độ, phương pháp, phạm vi áp dụng.
- **M0 — Project Authorized:** Quyết định triển khai, điều chỉnh hoặc dừng.

### PHASE 01 — PRODUCT DISCOVERY

- **Step 01 — Product Vision:** Vấn đề, giá trị, mục tiêu, phạm vi; mô hình kinh doanh và khả thi.
- **Step 02 — User Research:** Người dùng, phân nhóm, nhu cầu, thị trường, đối thủ.
- **Step 03 — Feature Planning:**
  - 3.1 Feature Domains
  - 3.2 Feature Inventory & Scope Definition
  - 3.3 Prioritization & Dependencies
  - 3.4 Feature Interaction & Use Case Mapping
- **Step 04 — User Flow:** Luồng chính, luồng thay thế, ngoại lệ.
- **M1 — Product Defined:** Phạm vi sản phẩm và yêu cầu được xác nhận.

### PHASE 02 — PRODUCT DESIGN

- **Step 05 — Information Architecture:** Cấu trúc thông tin, điều hướng.
- **Step 06 — UX Design:** Journey, wireframe, interaction, accessibility.
- **Step 07 — UI Design:** Visual design, design system, components, trạng thái giao diện.
- **M2 — Design Ready:** Thiết kế đủ rõ để chuyển sang thiết kế hệ thống.

### PHASE 03 — SYSTEM DESIGN

- **Step 08 — Business Logic:** Quy tắc nghiệp vụ, trạng thái, quyền hạn, ngoại lệ, vòng đời dữ liệu.
- **Step 09 — System Architecture:** Kiến trúc, data model, API, integrations, infrastructure, security, non-functional requirements, AI architecture (nếu có).
- **Step 10 — Technical Specification:** Đặc tả từng module, API contract, schema, validation, error handling, acceptance criteria, test strategy.
- **M3 — System Spec Ready:** Đặc tả đủ rõ, truy vết được yêu cầu và xử lý phụ thuộc trọng yếu.

### PHASE 04 — PRE-DEVELOPMENT

- **Step 11 — Prototype & Validation:** Prototype, PoC công nghệ, kiểm chứng giả định và UX.
- **Step 12 — Development Planning & Setup:**
  - Task breakdown, backlog, dependencies, kế hoạch triển khai.
  - Repository, coding conventions, môi trường Dev/Staging/Production, CI/CD.
  - Test plan, Definition of Done, quản lý secrets, AI coding rules.
- **M4 — Development Ready:** Các rủi ro chặn triển khai được xử lý; task và môi trường sẵn sàng.

### PHASE 05 — DEVELOPMENT

- **Step 13 — Foundation & Infrastructure:** Hạ tầng, framework, authentication, nền tảng dùng chung.
- **Step 14 — Backend & Database:** Business services, API, persistence, migrations.
- **Step 15 — Frontend & Mobile App:** UI, state management, client logic, accessibility.
- **Step 16 — AI Agent & Integrations:** AI, công cụ, dịch vụ ngoài, data/content pipeline nếu áp dụng.
- **Step 17 — Feature Integration:** Tích hợp end-to-end, code review, xử lý phụ thuộc.
- **M5 — Feature Complete:** Tính năng trong phạm vi release đã được xây dựng và tích hợp.

### PHASE 06 — TESTING & QUALITY ASSURANCE

- **Step 18 — Unit & Integration Testing**
- **Step 19 — End-to-End & Automated Testing:** Bao gồm regression.
- **Step 20 — Device & Compatibility Testing:** Thiết bị thật, giả lập, hệ điều hành, mạng.
- **Step 21 — Security, Performance & AI Evaluation:** Bảo mật, tải, độ ổn định, an toàn AI nếu áp dụng.
- **Step 22 — User Acceptance Testing (UAT)**
- **M6 — Quality Approved:** Đạt tiêu chí nghiệm thu; rủi ro còn lại được ghi nhận và phê duyệt.

### PHASE 07 — RELEASE & DEPLOYMENT

- **Step 23 — Beta Testing:** Internal/closed/open beta tùy dự án.
- **Step 24 — Production Readiness:** Cấu hình, backup, migration, rollback, compliance, release checklist.
- **Step 25 — Production Deployment & Distribution:** Backend, web, App Store/Google Play hoặc kênh phân phối phù hợp.
- **Step 26 — Monitoring & Rollout:** Smoke test, staged rollout, giám sát, rollback khi cần.
- **M7 — Production Released:** Bản chính thức đã deploy và được xác minh trên môi trường Production.

### PHASE 08 — OPERATIONS & EVOLUTION

- **Step 27 — Monitoring & Incident Management:** Observability, cảnh báo, incident response, disaster recovery.
- **Step 28 — Analytics & User Feedback:** Đo KPI, phản hồi, đánh giá sản phẩm.
- **Step 29 — Maintenance & Optimization:** Bug fix, security updates, chi phí, hiệu năng, technical debt.
- **Step 30 — Feature Iteration & Scaling:** Phiên bản tiếp theo, mở rộng, cải tiến liên tục.
- **M8 — Stable Operations:** Đạt các chỉ tiêu vận hành đã xác định; có cơ chế bảo trì và cải tiến.

### PHASE 09 — RETIREMENT & DECOMMISSIONING

- P09.1 Retirement Decision & Plan
- P09.2 User Notification & Transition
- P09.3 Data Export, Retention & Deletion
- P09.4 Infrastructure Shutdown & Archival
- P09.5 Final Review
- **M9 — Product Retired:** Dịch vụ đã đóng an toàn, nghĩa vụ còn lại được xử lý.

## 3. Cross-cutting Workstreams — Công việc xuyên suốt

- Business, Market & Product Management
- Project Management, Budget & Risk
- Requirements Traceability & Change Management
- Security, Privacy, Safety & Compliance
- Data, Content & Knowledge Governance
- DevOps, Infrastructure & Disaster Recovery
- Quality Management & Accessibility
- AI Engineering & AI-assisted Development (nếu áp dụng)
- Documentation & Version Control

### 3.1 AI Engineering — Đề mục có điều kiện

- AI use cases & execution policy
- Model selection & cost management
- Agent orchestration & state management
- System prompts & context engineering
- Tool calling & MCP
- RAG & knowledge governance
- Cache & model router
- Permissions & guardrails
- Evaluation, observability & human oversight

## 4. Ngoại lệ và điều chỉnh theo dự án

| Loại dự án | Điều chỉnh chính |
|---|---|
| Simple App / Utility | Rút gọn nghiên cứu và thiết kế |
| Prototype / PoC | Có thể dừng trước Production nếu đó là mục tiêu |
| MVP | Thu hẹp phạm vi, không bỏ qua yêu cầu an toàn và chất lượng thiết yếu |
| Internal Tool | Có thể bỏ thương mại hóa, phân phối qua app store |
| Offline App | Backend/cloud có thể N/A |
| Non-AI App | AI Engineering có thể N/A |
| AI-first App | Mở rộng AI/Data Engineering và đánh giá AI |
| Game | Bổ sung game design, art/content pipeline, gameplay testing |
| Enterprise App | Mở rộng integration, audit, security, UAT |
| HealthTech / FinTech / ChildTech | Mở rộng compliance, chuyên môn, safety và privacy |
| Existing App / Upgrade | Bắt đầu từ đánh giá hiện trạng và gap analysis |
| Legacy Migration | Bổ sung migration, compatibility, rollback |

## 5. Quality Gates & Deliverables

Mỗi milestone M0–M9 cần có:

- Deliverables và tiêu chí nghiệm thu phù hợp với dự án.
- Kết quả thực tế và bằng chứng kiểm chứng.
- Danh sách vấn đề mở, rủi ro và phụ thuộc.
- Trạng thái: NOT_STARTED / IN_PROGRESS / BLOCKED / IN_REVIEW / APPROVED / N/A.
- Quyết định: Proceed / Revise / Hold / Stop.

Không đồng nhất tài liệu hoàn thành với tính năng đã build, test hoặc deploy. Kiểm thử cần bắt đầu từ sớm, không đợi đến Phase 06. Production Release phải có bằng chứng triển khai thực tế.

## 6. Quy tắc AI triển khai tuần tự

1. Xác định Project Workflow, phân loại từng bước và xin duyệt phạm vi áp dụng.
2. Đọc các tài liệu đã duyệt và phụ thuộc trước khi triển khai mục tiếp theo.
3. Giữ ID đề mục ổn định; triển khai lần lượt theo phụ thuộc, không tự ý bỏ mục.
4. Phân biệt dữ kiện, giả định, đề xuất, quyết định đã duyệt và kết quả kiểm chứng.
5. Ghi các câu hỏi cần chủ dự án quyết định vào Decision Log; ghi nội dung cần nghiên cứu vào Research Backlog (MR-###).
6. Không tự sửa baseline đã duyệt; lập Change Proposal khi cần thay đổi.
7. Cuối mỗi Step, tổng kết deliverables, vấn đề mở và câu hỏi cần chốt.
8. Cuối mỗi Phase, thực hiện coverage audit, kiểm tra nhất quán, quality gate và xin phê duyệt.
9. Với công việc thực thi, chỉ đánh dấu hoàn thành khi có bằng chứng build/test/deploy tương ứng; báo blocker nếu thiếu quyền, công cụ hoặc dữ liệu.
10. Lưu checkpoint để AI khác hoặc phiên chat khác có thể tiếp tục mà không mất ngữ cảnh.

## 7. Cấu trúc tài liệu đầu ra đề xuất

```text
App-Development-Document/
  00_Master_Workflow.md
  01_Project_Workflow.md
  02_Progress_and_Milestones.md
  03_Decision_Log.md
  04_Research_Backlog.md
  05_Change_Log.md
  Phase_00_Project_Initiation/
  Phase_01_Product_Discovery/
  Phase_02_Product_Design/
  Phase_03_System_Design/
  Phase_04_Pre_Development/
  Phase_05_Development/
  Phase_06_Testing_QA/
  Phase_07_Release_Deployment/
  Phase_08_Operations_Evolution/
  Phase_09_Retirement/
```

Mỗi thư mục Phase có thể chia thành Step và Substep tương ứng. Master Workflow chỉ là bản đồ tổng thể; không chứa toàn bộ đặc tả dự án. Có thể hợp nhất các tài liệu đã duyệt thành Master Document khi cần.

## 8. Prompt tái sử dụng cho AI

> Sử dụng App Development Master Workflow này làm khung tham chiếu cho dự án của tôi. Trước tiên, xác định loại dự án, mục tiêu, ràng buộc, mức độ triển khai và các bước REQUIRED, CONDITIONAL, OPTIONAL, N/A. Đề xuất Project Workflow để tôi duyệt. Sau đó triển khai tuần tự từng Phase, Step và Substep theo phụ thuộc; tạo tài liệu Markdown cho từng mục, giữ nguyên ID, duy trì Decision Log, Research Backlog, Change Log và Progress Tracker. Không tự ý bỏ qua đề mục, sửa quyết định đã duyệt hoặc chuyển qua quality gate chưa được phê duyệt. Phân biệt giả định với dữ kiện đã kiểm chứng. Cuối mỗi Step, trình bày kết quả, vấn đề mở và câu hỏi cần tôi quyết định. Cuối mỗi Phase, kiểm tra coverage và tính nhất quán. Khi thực hiện build, test và deploy, chỉ xác nhận thành công dựa trên bằng chứng thực tế; ghi rõ blocker nếu thiếu quyền hoặc công cụ. Tiếp tục đến mục tiêu vòng đời đã thống nhất và tổng hợp bộ tài liệu hoàn chỉnh.

## 9. Quản lý phiên bản và kiểm chứng quy trình

- v0.1: Khung tổng kết ban đầu từ Parent Pal.
- v0.x: Cập nhật từ retrospective và gap analysis theo từng phase thực tế.
- v1.0: Chỉ đề xuất chốt sau khi kiểm chứng đủ phạm vi và được chủ dự án phê duyệt.
- Các dự án tiếp theo: Tiếp tục cải tiến theo bằng chứng; không tự động thay đổi baseline.

## 10. Giới hạn của bản hiện tại

- Đây là khung đề mục, không phải bộ đặc tả hoặc checklist nghiệm thu chi tiết.
- Phase 00, Phase 09 và các đề mục mở rộng là đề xuất tổng quát hóa; không tự động thay đổi Product Blueprint của Parent Pal.
- Chưa kiểm chứng đầy đủ các phase sau của Parent Pal và chưa thực hiện audit SDLC quốc tế.
- AI có thể hỗ trợ hoàn thiện tài liệu qua nhiều lượt làm việc; tài liệu không thay thế việc phát triển, kiểm thử, phê duyệt và triển khai thực tế.
