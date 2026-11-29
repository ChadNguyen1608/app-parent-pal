# Thiết kế cơ sở dữ liệu cho Pal

Cập nhật 29/11/2026. Trạng thái: **nháp đã duyệt cấu trúc**, nội dung còn chờ chuyên gia và bước kiểm tra data. Người soạn: AI, chủ sản phẩm duyệt cấu trúc.

Thư mục này gom các bảng dữ liệu mà Pal dùng để tư vấn giáo dục: 4 bảng cấu trúc, bảng ưu tiên kỹ năng, bảng chuyên đề, và quy tắc cách Pal trả lời theo từng luồng.

## 1. Danh mục

| # | Bảng | File duyệt (Excel) | Spec | Dữ liệu máy đọc | Trạng thái |
|---|---|---|---|---|---|
| 1 | Bảng 1 · Con người: 2 tầng, 7 trụ cột, 40 yếu tố | `excel/cau-truc-bang-01-con-nguoi.xlsx` (v5) | `spec-bang-01-con-nguoi-tru-cot.md` (nội dung cũ hơn Excel, hệ mã vẫn đúng) | `data/elements.json` | Mã đóng băng |
| 2 | Bảng 2 · Môi trường & Chủ thể: MT-01..06, 22 điểm kiểm tra, CT-01..09, tham số bối cảnh | `excel/cau-truc-bang-02-moi-truong-chu-the.xlsx` | `spec-bang-02-moi-truong-chu-the.md` | `data/b02.json` | v2, chờ duyệt AT-15, AT-16 |
| 3 | Bảng 3 · Hoạt động: 101 HĐ, chủ đề môn học, tình huống làm bối cảnh | `excel/cau-truc-bang-03-hoat-dong.xlsx` | `spec-bang-03-04-v5.md` | `data/activities_v5.json`, `data/chu_de_v5.json`, `data/sit_tam_v5.json` | v5 |
| 4 | Bảng 4 · Phương pháp: 23 MH, 52 dụng cụ – kỹ thuật, 174 bài luyện | `excel/cau-truc-bang-04-phuong-phap.xlsx` | `spec-bang-03-04-v5.md` | `data/methods_v5.json`, `data/tools_v5.json`, `data/bl_v5.json` | v5 |
| 5 | Bảng ưu tiên kỹ năng (UT-, UTN-) | `excel/cau-truc-bang-uu-tien-ky-nang.xlsx` | `spec-bang-uu-tien-ky-nang.md` | `data/ut_v1.json` | v1.1, đã duyệt 29/11 |
| 6 | Bảng chuyên đề (CDE-, LC-, CM-, YC-, PL-) · chuyên đề đầu tiên CDE-01 Du học | `excel/chuyen-de-01-du-hoc.xlsx` | `spec-chuyen-de.md`, `content-chuyen-de-du-hoc.md` | `data/cde01_du_hoc.json` | Cấu trúc v0.2; nội dung du học nháp, 8 dữ kiện chờ kiểm chứng |
| 7 | Cách Pal trả lời theo 3 luồng (LT-, L2-, L3-) | (không có Excel) | `spec-luong-tu-van.md` | `data/targets_v3.json` (bảng mục tiêu luồng 3) | v0.5, nháp |

Tên file Excel trên máy chủ sản phẩm: "Cấu Trúc - Bảng 1 - Con Người", "Cấu Trúc - Bảng 2 - Môi Trường & Chủ Thể", "Cấu Trúc - Bảng 3 - Hoạt Động", "Cấu Trúc - Bảng 4 - Phương Pháp", "Cấu Trúc - Bảng Ưu Tiên Kỹ Năng (UT)", "Chuyên đề - Du học (CDE-01)". Trên repo dùng tên không dấu, chữ thường, nối gạch ngang theo quy ước của repo.

Bảng 3 và Bảng 4 được tách từ file chung `HD_PP_CC_BL_v5.xlsx` khi đưa lên repo; nội dung giữ nguyên. Hai trang làm việc của vòng phản biện ("Phản biện & xử lý", "So sánh 19 câu v4→v5") không đưa lên.

## 2. Các bảng nối với nhau thế nào

```
Bảng 1 (yếu tố) ◄── mọi bảng khác trỏ vào mã yếu tố
   ▲
   ├── Bảng 3 Hoạt động ── dùng ──► Bảng 4 Phương pháp, Dụng cụ – Kỹ thuật
   │        ▲                         Bài luyện ─ trỏ bối cảnh ─► HĐ hoặc tình huống SIT
   │        └── Bảng 2 lọc theo bối cảnh gia đình (không gian, thời gian, ngân sách, người trông)
   ├── Bảng ưu tiên (UT) ── xếp yếu tố thành nhóm A/B/C/D/N ──► Pal chọn HĐ, bài luyện nhóm A, B trước
   └── Chuyên đề (CDE) ── chỉ khi được kích hoạt ──► thêm lựa chọn, mốc, mục tiêu; nâng mức ưu tiên (UTN)
Spec luồng tư vấn ── quy tắc Pal dùng tất cả các bảng trên để trả lời (luồng 1 nhanh, 2 ngắn hạn, 3 dài hạn)
```

## 3. Quy ước chung
- **Mã ổn định:** không đánh số lại. Mục đổi tên, chuyển bảng hay bị bỏ vẫn giữ mã và ghi trạng thái.
- **Dữ kiện có thời hạn** (chính sách, học phí, visa) chỉ nằm ở Bảng 05 (PL-), có ngày hiệu lực và hạn rà soát.
- **Sức khỏe, dinh dưỡng:** chỉ thông tin đã kiểm chứng, không chẩn đoán, luôn gợi ý gặp bác sĩ. Môn dễ chấn thương chỉ kèm cảnh báo.
- Nội dung do AI soạn ghi `người soạn: AI`, không tự chuyển sang "đã duyệt".

## 4. Việc còn mở
- Bước kiểm tra data: nguồn còn thiếu ở Bảng 2, 3, 4; 8 dữ kiện du học trong hàng đợi CK-; chuyển nguồn NG-663..672 vào kho nguồn.
- Lỗ hổng dữ liệu từ bảng ưu tiên: DS-04 chưa có bài luyện; TQ-02, TQ-04, DS-01, DS-03, GT-01 chưa có hoạt động Gốc.
- Spec Bảng 1 cần cập nhật theo Excel v5 (TD-08, mở rộng TAM-02, GT-02).
- Các spec liên quan chưa đưa vào thư mục này (đang ở project Parent-Pal trên claude.ai): `spec-khung-du-lieu-theo-lop-agent.md`, `spec-dau-hieu-an-toan.md`, `spec-quy-tac-chon-hoat-dong.md`, `spec-can-doi-va-bmi.md`. Quy tắc lập lịch chuẩn: `documents/pal/spec-quy-tac-lap-lich.md`.
