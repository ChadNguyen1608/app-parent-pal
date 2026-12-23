# ParentBestPal — Taxonomy Model & Data Contracts v1.1

**Status:** Review baseline; architecture rules consolidated from approved decisions.  
**Updated:** 2026-12-24 — counts aligned with Master Development Target Registry v1.1 (365 Targets); Activity mapping roles added (section 3A).

## 1. Purpose

Taxonomy cung cấp cấu trúc chuẩn để hệ thống hiểu trẻ có thể phát triển ở những miền nào, các năng lực cụ thể nào cần được cân nhắc và hoạt động nào có thể tạo cơ hội thực hành. Taxonomy không tự đánh giá trẻ và không tự động quyết định thay phụ huynh.

## 2. Entities and relationships

| Entity | Vai trò | Quan hệ chính | Không được hiểu là |
|---|---|---|---|
| Pillar | Nhóm miền phát triển cấp cao | 1 Pillar → nhiều Factor | Target để chấm điểm |
| Factor | Miền phát triển cấp sản phẩm | Mỗi Factor thuộc 1 Pillar; có thể map tới nhiều Component và nhiều Target | Một hành vi đơn lẻ hoặc chẩn đoán |
| Component | Nhóm khía cạnh taxonomy độc lập, giúp phân biệt coverage bên trong Factor rộng | Mapping với Factor; hiện mỗi Component có 1 Primary Factor; có thể có Related mapping khi có căn cứ | Skill, Activity hoặc cấp con bắt buộc của Factor |
| Development Target | Đối tượng phát triển cụ thể, là lớp chuẩn để mô tả điều muốn hỗ trợ | Mỗi Target có đúng 1 Primary Factor; có thể có 0/1 Primary Component; có thể có Related Factors | Chỉ là Skill; checklist chấm điểm; kết quả của Activity |
| Target Type | Phân loại bản chất của Target | Mỗi Target có 1 Target Type chính | Assessment Type |
| Development Condition | Điều kiện quan hệ/môi trường hỗ trợ phát triển | Liên quan tới bối cảnh/điều kiện chăm sóc | Target mà trẻ phải đạt |

### Relationship rules

1. `Pillar 1:N Factor`.
2. `Factor ↔ Component` là mapping relationship độc lập; không mã hóa Factor làm parent của Component ID.
3. `Factor 1:N Primary Development Target`; một Target chỉ có một Primary Factor để tránh double ownership.
4. `Development Target → Component` là optional. Nếu Factor có Component phù hợp thì gán Component; nếu không, Target map trực tiếp tới Factor.
5. `Related Factor` là secondary relevance có rationale; `Related` không đồng nghĩa `Covered` và không được tính như Primary coverage.
6. Không tự động map mọi Target trong một Component vào mọi Activity gắn Component đó.
7. Activity completion không chứng minh Target achievement.

## 3. Target Type taxonomy

| Target Type | Định nghĩa ngắn | Ví dụ dùng đúng |
|---|---|---|
| Skill | Năng lực học được để thực hiện hành động/quy trình | Tool Manipulation; Negotiation |
| Knowledge | Hiểu biết khai báo hoặc quy trình | Basic First Aid Knowledge |
| Awareness | Nhận biết trạng thái, tín hiệu, rủi ro hoặc bối cảnh | Traffic Hazard Recognition |
| Capacity | Năng lực chức năng nền tảng về thể chất/nhận thức/cảm giác | Aerobic Endurance; Sustained Attention |
| Value / Disposition | Định hướng giá trị, thái độ, niềm tin hoặc động lực tương đối bền | Self-Efficacy |
| Habit / Behavior | Mẫu hành vi lặp lại có thể quan sát | Personal Hygiene |

Target Type không phải cách đo. Một Target có thể cần nhiều loại evidence khác nhau.

## 3A. Activity ↔ Target mapping roles

Quyết định của Product Owner, 24/12/2026. Mỗi liên kết Activity ↔ Target có đúng một vai trò:

| Role | Tên hiển thị | Ý nghĩa | Dùng để |
|---|---|---|---|
| `Primary` | Mục tiêu chính | Hoạt động rèn trực tiếp Target này | Xác định mục tiêu chính, trụ cột, theo dõi "Mục tiêu phát triển" |
| `Supporting` | Mục tiêu phụ | Có rèn, không phải trọng tâm | Mục tiêu phụ |
| `Suggested` | Gợi ý bổ trợ | Hoạt động không rèn đủ Target này; nên có hoạt động khác đi kèm | Chỉ để gợi ý thêm |

- `Suggested` không bắt buộc, không chặn hoạt động và không tính vào "Mục tiêu phát triển".
- Component của một Activity được suy ra từ Target đã gắn; không gán Component riêng.
- Mapping không phải chờ Age Applicability của từng Target. Khi xếp lịch, độ tuổi lọc theo biến thể của hoạt động.

## 4. Development Conditions — TAM-01

TAM-01 `Sự gắn bó & An toàn tâm lý` tiếp tục được biểu diễn dưới dạng Development Conditions, không ép thành Development Targets. Các condition hiện có: Attachment Security; Psychological Safety; Supportive Caregiving; Relational Trust. Cần quản lý như điều kiện quan hệ/môi trường, không phải năng lực trẻ phải đạt.

## 5. Current baseline counts

- 7 Pillars.
- 41 Factors.
- 30 Active Components (CMP-0010 retired from Active Registry; legacy only).
- 365 approved Development Targets (349 Batch 1–4 + 16 Batch 5).
- 130 Target-to-Component assignments; 235 direct Factor-to-Target assignments.
- 40 Factors have one or more Target records; no Factor has a Target decomposition gap; TAM-01 is represented as Development Conditions.
- 8 arts/nature `CP-*` candidates remain outside the approved set and have no `DT-` ID.

## 6. Not in scope for this package

- The Activity ↔ Target mapping records themselves. They live in the Activity knowledge base (`Database-design-document`), not in this package; only the mapping roles are defined here (section 3A).
- Age-specific developmental expectations for every Target.
- Observable indicators, evidence collection, progress scoring or assessment rubrics for every Target. These are future operationalization work; do not block taxonomy-level packaging.
- New Factor creation. Research gaps remain separate until reviewed and approved.
