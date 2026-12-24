# Bảng 1 · Con người: 7 trụ cột, 41 yếu tố, Component, Target

Bản chuẩn đã duyệt của Bảng 1. Trả lời câu hỏi: **con phát triển những gì**, gọi tên thế nào, mã nào, ranh giới ở đâu. Hoạt động, bài luyện, mục tiêu và cách Pal tư vấn đều trỏ về mã ở đây.

```
Tầng (2) → Trụ cột (7) → Yếu tố (41) → Target (373)
                              └─ Component (30): nhóm nhỏ, chỉ 6 yếu tố có
```

| File | Nội dung | Trạng thái |
|---|---|---|
| `01_Pillar_Registry.md` | 7 trụ cột: định nghĩa, phạm vi, mục tiêu, thách thức số, cảnh báo 3 mức | Tên và mã đã chốt; nội dung chi tiết chưa duyệt |
| `02_Factor_Registry.md` | 41 yếu tố: định nghĩa, bao gồm, không bao gồm, cảnh báo; bảng đổi mã cũ | 41/41 định nghĩa đã duyệt; các mục khác chưa duyệt |
| `03_Component_Registry.md` | 30 Component | Mã đã chốt; định nghĩa chưa duyệt |
| `04_Master_Development_Target_Registry.md` | 373 Target phát triển | Đã duyệt |
| `05_Age_Applicability_Register.md` | Độ tuổi của từng Target | Chưa duyệt dòng nào; chưa dùng để lọc tuổi |
| `06_Decision_Log.md` | Quyết định và lịch sử thay đổi | |
| `07_Data_Contracts.md` | Quan hệ giữa các lớp, loại Target, vai trò Primary / Supporting / Suggested | |
| `08_Viec_Con_Mo.md` | Khoảng trống, cặp dễ nhầm, chỗ mâu thuẫn, việc duyệt | |

## Cách sửa

1. Ý tưởng mới (thêm Target, đổi định nghĩa…) viết vào `app-design-document/change-proposal/`.
2. Chủ sản phẩm duyệt thì nhập vào file ở đây, ghi `06_Decision_Log.md`, tăng số phiên bản **bên trong** file, rồi xóa đề xuất.
3. Chạy lần lượt: `ai-data-gen/taxonomy-to-json.py --write` → `taxonomy-to-doc.py --write` → `kb-audit.py`.

## Bản dễ đọc

Cả hai do script sinh từ các file ở đây, không sửa tay:
- **Excel:** `../human-review-table/cau-truc-bang-01-con-nguoi.xlsx` (lọc, tra mã; có cột "Ý kiến của bạn", script giữ lại ý kiến khi sinh lại).
- **Trang đọc nhanh:** `../spec-bang-01-con-nguoi-tru-cot.md`.

## Quy tắc

- Không đổi, không dùng lại mã. Mã bỏ đi vẫn giữ trong lịch sử.
- Không thêm, xóa, gộp, đổi tên khi chưa có quyết định của chủ sản phẩm.
- Tên file không mang số phiên bản. Bản cũ xem lịch sử git.
- Làm xong hoạt động không có nghĩa là đạt Target.
