# Bảng 1 · Con người: 7 trụ cột, 41 yếu tố, Component, Target

Bản chuẩn đã duyệt của Bảng 1. Trả lời câu hỏi: **con phát triển những gì**, gọi tên thế nào, mã nào, ranh giới ở đâu. Hoạt động, bài luyện, mục tiêu và cách Pal tư vấn đều trỏ về mã ở đây.

```
Tầng (2) → Trụ cột (7) → Yếu tố (41) → Target (373)
                              └─ Component (30): nhóm nhỏ, chỉ 6 yếu tố có
```

| File | Nội dung | Trạng thái |
|---|---|---|
| `01_Pillar_Registry.md` | 7 trụ cột | Tên và mã đã chốt |
| `02_Factor_Registry.md` | 41 yếu tố: định nghĩa, ranh giới | 41/41 định nghĩa đã duyệt |
| `03_Component_Registry.md` | 30 Component | Mã đã chốt; định nghĩa chưa duyệt |
| `04_Master_Development_Target_Registry.md` | 373 Target phát triển | Đã duyệt |
| `05_Age_Applicability_Register.md` | Độ tuổi của từng Target | Chưa duyệt dòng nào; chưa dùng để lọc tuổi |
| `06_Decision_Log.md` | Quyết định và lịch sử thay đổi | |
| `07_Data_Contracts.md` | Quan hệ giữa các lớp, loại Target, vai trò Primary / Supporting / Suggested | |
| `08_Viec_Con_Mo.md` | Khoảng trống, cặp dễ nhầm, việc duyệt tuổi | |

## Cách sửa

1. Ý tưởng mới (thêm Target, đổi định nghĩa…) viết vào `app-design-document/change-proposal/`.
2. Chủ sản phẩm duyệt thì nhập vào file ở đây, ghi `06_Decision_Log.md`, tăng số phiên bản **bên trong** file, rồi xóa đề xuất.
3. Chạy `ai-data-gen/taxonomy-to-json.py --write`, rồi `excel-to-json.py` và `kb-audit.py`.

## Quy tắc

- Không đổi, không dùng lại mã. Mã bỏ đi vẫn giữ trong lịch sử.
- Không thêm, xóa, gộp, đổi tên khi chưa có quyết định của chủ sản phẩm.
- Tên file không mang số phiên bản. Bản cũ xem lịch sử git.
- Làm xong hoạt động không có nghĩa là đạt Target.
