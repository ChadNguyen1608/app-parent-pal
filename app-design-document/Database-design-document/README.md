# Thiết kế cơ sở dữ liệu cho Pal

Cập nhật 24/12/2026. Trạng thái: **nháp đã duyệt cấu trúc**, nội dung còn chờ chuyên gia và bước kiểm tra data. Người soạn: AI, chủ sản phẩm duyệt cấu trúc.

Thư mục này gom các bảng dữ liệu mà Pal dùng để tư vấn giáo dục: 4 bảng cấu trúc, bảng ưu tiên kỹ năng, bảng chuyên đề, và quy tắc cách Pal trả lời theo từng luồng.

## 1. Danh mục

| # | Bảng | File duyệt (`human-review-table/`) | Spec | Dữ liệu cho AI (`ai-data-gen/`) | Trạng thái |
|---|---|---|---|---|---|
| 1 | Bảng 1 · Con người: 2 tầng, 7 trụ cột, 41 yếu tố | **Nguồn chuẩn: `human-review-table/bang-01-con-nguoi.taxonomy/`** (Registry). `human-review-table/cau-truc-bang-01-con-nguoi.xlsx` là bản sinh để đọc | `spec-bang-01-con-nguoi-tru-cot.md` (bản sinh) | `ai-data-gen/knowledge.tru_cot.v1.json`, `ai-data-gen/knowledge.yeu_to.v5.json` | Mã đóng băng; nội dung đã duyệt 24/12; cảnh báo mức cam, đỏ còn thiếu nguồn |
| 2 | Bảng 2 · Môi trường & Chủ thể: MT-01..06, 22 điểm kiểm tra, CT-01..09, tham số bối cảnh | `human-review-table/cau-truc-bang-02-moi-truong-chu-the.xlsx` | `spec-bang-02-moi-truong-chu-the.md` | `ai-data-gen/knowledge.moi_truong_chu_the.v2.json` | v2, chờ duyệt AT-15, AT-16 |
| 3 | Bảng 3 · Hoạt động: 108 HĐ (sheet Hoạt động, Xếp lịch, Hỗn hợp & nét), chủ đề môn học, tình huống làm bối cảnh, mapping hoạt động – Target | `human-review-table/cau-truc-bang-03-hoat-dong.xlsx` | `spec-bang-03-04-v5.md` | `ai-data-gen/knowledge.hoat_dong.v5.json`, `ai-data-gen/knowledge.chu_de.v5.json`, `ai-data-gen/knowledge.tinh_huong_tam.v5.json`, `ai-data-gen/knowledge.hoat_dong_target.v1.json`, `ai-data-gen/knowledge.hoat_dong_component.v1.json` (sinh từ mapping) | v5; mapping 104/104 hoạt động, 661/661 liên kết đã duyệt |
| 4 | Bảng 4 · Phương pháp: 23 MH, 52 dụng cụ – kỹ thuật, 174 bài luyện | `human-review-table/cau-truc-bang-04-phuong-phap.xlsx` | `spec-bang-03-04-v5.md` | `ai-data-gen/knowledge.phuong_phap.v5.json`, `ai-data-gen/knowledge.dung_cu_ky_thuat.v5.json`, `ai-data-gen/knowledge.bai_luyen.v5.json` | v5 |
| 5 | Bảng ưu tiên kỹ năng (UT-, UTN-) | `human-review-table/cau-truc-bang-uu-tien-ky-nang.xlsx` | `spec-bang-uu-tien-ky-nang.md` | `ai-data-gen/knowledge.uu_tien_ky_nang.v1.json` | v1.1, đã duyệt 29/11 |
| 6 | Bảng chuyên đề (CDE-, LC-, CM-, YC-, PL-) · chuyên đề đầu tiên CDE-01 Du học | `human-review-table/chuyen-de-01-du-hoc.xlsx` | `spec-chuyen-de.md`, `content-chuyen-de-du-hoc.md` | `ai-data-gen/knowledge.chuyen_de_du_hoc.v1.json` | Cấu trúc v0.2; nội dung du học nháp, 8 dữ kiện chờ kiểm chứng |
| 7 | Cách Pal trả lời theo 3 luồng (LT-, L2-, L3-) | `human-review-table/cau-truc-muc-tieu-luong-3.xlsx` (mốc mục tiêu) | `../agent-design-document/pal/spec-luong-tu-van.md` (Pal); quy tắc lập kế hoạch L2-, LT-12 ở `../agent-design-document/algo.luong-va-uu-tien.md` | `ai-data-gen/knowledge.muc_tieu_luong_3.v3.json` (bảng mục tiêu luồng 3) | v0.5, nháp |
| 8 | Bảng CLB: 14 loại câu lạc bộ, lớp, trung tâm (năm học, hè, bán trú, nội trú) | `human-review-table/cau-truc-bang-clb.xlsx` | (sheet Đọc trước) | `ai-data-gen/knowledge.clb.v1.json` | Nháp; ô đỏ chờ duyệt; nguồn NG-658…662 đã vào kho nguồn (mục 20) |
| 9 | Biến thể, giai đoạn, cấp tương đồng, nét con thích (thuật toán HO-02, 03, 04, 05, 09, 20): 20 hoạt động thí điểm, 51 biến thể, 52 giai đoạn, 7 cấp, 63 nút DV-A06 | `human-review-table/cau-truc-bang-bien-the-giai-doan.xlsx` | (sheet Đọc trước); handoff thuật toán v2 | `ai-data-gen/knowledge.bien_the_hoat_dong.v1.json`, `knowledge.giai_doan_bien_the.v1.json`, `knowledge.cap_tuong_dong.v1.json`, `knowledge.net_con_thich.v1.json` | Nháp 12/12; toàn bộ ô đỏ chờ duyệt; câu chữ hiển thị chờ chủ sản phẩm (D-62) |
| 10 | Danh mục Target phát triển (373) và Component (30) | Sheet Component, Target của Excel Bảng 1 (bản sinh). Nguồn chuẩn: Registry ở `human-review-table/bang-01-con-nguoi.taxonomy/` (02, 03, 04; đối chiếu 05) | `spec-bang-03-04-v5.md` mục 8 | `ai-data-gen/knowledge.target.v1.json`, `ai-data-gen/knowledge.component.v1.json` | Bản sinh, không sửa tay |
| 11 | Giáo án theo buổi: cờ vua và 32 hoạt động Thân-03, Thân-04 | `activities/ACT.*.md`, mỗi hoạt động một file; mục lục `activities/ACT.muc-luc.md` | `guide-cach-len-giao-an.md` | `activities/ai-data-gen/`, máy sinh | Cờ vua: khung và thời gian đã duyệt 02/01/2027, lời hướng dẫn là nháp. 32 giáo án còn lại là nháp, chưa dùng để xếp lịch (D-136) |
| 12 | Bài test: 122 bài, phủ 108 hoạt động | `assessment/`, mỗi bài một file; mục lục `assessment/ASM.muc-luc.md` | `../agent-design-document/algo.cham-diem-theo-dai.md` | `ai-data-gen/knowledge.bai_test.v1.json` | Chủ sản phẩm duyệt 01/01/2027 |

**Kiểm tự động (CI, KD-09):** mỗi PR chạy `ai-data-gen/excel-to-json.py` (Excel và JSON phải khớp) và `ai-data-gen/kb-audit.py`. Bộ kiểm báo lỗi khi có mã tham chiếu không tồn tại, khi một mã NG- chưa có trong `knowledge/ref-kho-nguon.md`, khi mã trùng trong một bảng, hoặc khi mã hoạt động đề xuất của chuyên đề trùng với hoạt động đang có. Từ 24/12/2026 còn báo lỗi khi mã Target, Component không tồn tại, khi dữ liệu Bảng 1 khác Registry hoặc Excel, spec Bảng 1 khác dữ liệu (bộ kiểm tự gọi `taxonomy-to-json.py`, `taxonomy-to-doc.py`), khi một hoạt động chưa có mapping, và khi mapping của một hoạt động không đủ 1–3 Primary, 0–6 Supporting, 0–3 Suggested. `excel-to-json.py` chạy không có `--write` thoát mã 1 nếu Excel và JSON lệch, nên CI đỏ khi quên ghi JSON. Mỗi lần chạy, bộ kiểm in báo cáo độ phủ.

Tên file Excel trên máy chủ sản phẩm: "Cấu Trúc - Bảng 1 - Con Người", "Cấu Trúc - Bảng 2 - Môi Trường & Chủ Thể", "Cấu Trúc - Bảng 3 - Hoạt Động", "Cấu Trúc - Bảng 4 - Phương Pháp", "Cấu Trúc - Bảng Ưu Tiên Kỹ Năng (UT)", "Chuyên đề - Du học (CDE-01)". Trên repo dùng tên không dấu, chữ thường, nối gạch ngang theo quy ước của repo.

Bảng 3 và Bảng 4 được tách từ file chung `HD_PP_CC_BL_v5.xlsx` khi đưa lên repo; nội dung giữ nguyên. Hai trang làm việc của vòng phản biện ("Phản biện & xử lý", "So sánh 19 câu v4→v5") không đưa lên.

**Các loại file**
- `activities/`: mỗi hoạt động một file `.md`, người đọc và sửa; file `.json` máy sinh ở `activities/ai-data-gen/`. `assessment/`: mỗi bài test một file `.md` (D-134, D-135).
- `human-review-table/`: bảng Excel cho người duyệt đọc và sửa, có trang hướng dẫn, tên dễ đọc; và thư mục `bang-01-con-nguoi.taxonomy/`, nguồn chuẩn của Bảng 1.
- `ai-data-gen/`: dữ liệu JSON cho AI và script nạp dữ liệu đọc, kèm script `excel-to-json.py` chuyển Excel sang JSON, `taxonomy-to-json.py` sinh dữ liệu Bảng 1 từ Registry, `taxonomy-to-doc.py` sinh Excel và spec Bảng 1.
- Các file `.md`: spec giải thích thiết kế (cột, mã, quy tắc, quyết định, việc còn mở).

## 2. Cập nhật dữ liệu AI sau khi sửa Excel

Excel là bản chuẩn cho các cột người duyệt sửa, trừ Bảng 1. Sửa Excel xong thì chạy:

```
python3 app-design-document/Database-design-document/ai-data-gen/excel-to-json.py          # xem thay đổi, chưa ghi
python3 app-design-document/Database-design-document/ai-data-gen/excel-to-json.py --write  # ghi vào JSON
```

Cần Python 3.9 trở lên và thư viện `openpyxl`. Chạy xong, đưa cả Excel và JSON vào cùng một PR.

Registry (`human-review-table/bang-01-con-nguoi.taxonomy/`) đổi thì chạy script thứ hai **trước**, rồi mới chạy `excel-to-json.py`:

```
python3 app-design-document/Database-design-document/ai-data-gen/taxonomy-to-json.py          # kiểm Registry và JSON
python3 app-design-document/Database-design-document/ai-data-gen/taxonomy-to-json.py --write  # ghi trụ cột, yếu tố, Component, Target
python3 app-design-document/Database-design-document/ai-data-gen/taxonomy-to-doc.py --write   # sinh lại Excel và spec Bảng 1
```

`taxonomy-to-json.py` không cần thư viện ngoài. Nó báo lỗi và không ghi gì khi các Registry lệch nhau (tên, loại, số Target, số Target của mỗi Component). Đường dẫn Registry đặt ở một chỗ đầu file.

File trong `activities/`, `assessment/` đổi, hoặc dữ liệu hoạt động, mục tiêu đổi, thì chạy **sau cùng**:

```
python3 app-design-document/Database-design-document/ai-data-gen/activity-to-json.py          # kiểm khuôn, xem chỗ lệch
python3 app-design-document/Database-design-document/ai-data-gen/activity-to-json.py --write  # ghi JSON và mục lục
```

`excel-to-json.py` làm gì:
- Khớp bản ghi theo **mã**. Chỉ cập nhật trường tương ứng với cột Excel. Trường chỉ có trong JSON thì giữ nguyên. Trường xếp lịch của Bảng 3 (thời lượng, tần suất, khung giờ, chi phí, địa điểm, an toàn) sửa ở sheet "Xếp lịch" của Excel Bảng 3 (từ 11/12/2026).
- **Ô tô đỏ** (nền FFC7CE) là giá trị AI tự suy, chưa có người duyệt. Người duyệt kiểm, sửa nếu cần, rồi bỏ màu đỏ. Script đọc màu để ghi trường `ai_suy_ra` (danh sách trường còn chờ duyệt) trong JSON.
- Ô ghi bằng **tên** (yếu tố, phương pháp, dụng cụ, hoạt động) được đổi về mã. Ghi mã thay cho tên cũng được. Tên không tìm thấy hoặc trùng nhiều mã thì báo **lỗi kèm file, sheet, dòng, cột** và **không ghi file nào**.
- Đổi tên một mục: tên cũ được giữ ở trường `ten_cu`, nên các sheet khác còn ghi tên cũ vẫn tra được.
- Dòng có **mã mới**: thêm bản ghi, báo các trường còn thiếu để bổ sung. Mã có trong JSON mà không có trong Excel: **giữ nguyên**, chỉ cảnh báo (không xóa, vì mã không bao giờ bỏ).
- **Ngoại lệ: mapping hoạt động – Target.** Liên kết không phải mã ổn định: xóa dòng trong Excel thì liên kết mất khỏi JSON, script báo "BỎ liên kết". `knowledge.hoat_dong_component.v1.json` được tính lại từ mapping.
- Bảng ưu tiên: thêm phiên bản mới của một dòng bằng cách thêm dòng cùng mã, tăng cột "Phiên bản" (UT-R09). Script kiểm lại độ phủ 41 yếu tố (UT-R08).
- In ra các ý kiến trong cột "Ý kiến người duyệt" để người xử lý đọc.

`excel-to-json.py` không làm:
- Không sửa Excel. Đổi tên ở một sheet thì các sheet khác vẫn hiện tên cũ cho tới khi sửa tay.
- Không tự đổi tên yếu tố trong chuỗi `goc` (bài luyện): script so theo mã. Đổi tên yếu tố thì sửa chuỗi này trong JSON.
- Bỏ qua các cột tính sẵn: số bài luyện, số hoạt động dùng, "Dùng trong…", "Chủ thể chính", độ phủ, lỗ hổng dữ liệu, số hoạt động bị khóa.
- Không đọc Bảng 1: Bảng 1 sinh theo chiều ngược lại, Registry → JSON → Excel (D-101).

## 3. Các bảng nối với nhau thế nào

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

## 4. Quy ước chung
- **Mã ổn định:** không đánh số lại. Mục đổi tên, chuyển bảng hay bị bỏ vẫn giữ mã và ghi trạng thái.
- **Dữ kiện có thời hạn** (chính sách, học phí, visa) chỉ nằm ở Bảng 05 (PL-), có ngày hiệu lực và hạn rà soát.
- **Sức khỏe, dinh dưỡng:** chỉ thông tin đã kiểm chứng, không chẩn đoán, luôn gợi ý gặp bác sĩ. Môn dễ chấn thương chỉ kèm cảnh báo.
- Nội dung do AI soạn ghi `người soạn: AI`, không tự chuyển sang "đã duyệt".

## 5. Việc còn mở
- **Danh sách nội dung kho còn thiếu** (GAP-) và thiết kế bảng ghi trong open beta: `spec-bang-thieu-sot-kho.md` (D-121, 27/12/2026).
- Bước kiểm tra data: nguồn còn thiếu ở Bảng 3, 4; 8 dữ kiện du học trong hàng đợi CK-. Nguồn NG-652..690 đã vào kho nguồn mục 20 (11/12/2026). Bảng 2 đã dùng mã NG- thay mã tạm N1…N10 (14/12/2026; bảng đổi ở kho nguồn mục 20).
- Lỗ hổng dữ liệu từ bảng ưu tiên: DS-04, TD-09 chưa có bài luyện. TAM-04 chưa có hoạt động rèn chính (Target Primary).
- `DT-07-001` Self-Worth Recognition (TAM-02) chưa nối với hoạt động nào.
- Bảng 1: cảnh báo mức cam, đỏ còn thiếu nguồn, xem `human-review-table/bang-01-con-nguoi.taxonomy/08_Viec_Con_Mo.md` mục 7.
- Các spec liên quan chưa đưa vào thư mục này (đang ở project Parent-Pal trên claude.ai): `spec-khung-du-lieu-theo-lop-agent.md`, `spec-dau-hieu-an-toan.md`, `spec-can-doi-va-bmi.md`. Quy tắc lập lịch chuẩn: `app-design-document/agent-design-document/algo.quy-tac-lap-lich.md`; thuật toán gợi ý và xếp lịch: `app-design-document/agent-design-document/algo.thuat-toan-goi-y-va-xep-lich.md` (thay `spec-quy-tac-chon-hoat-dong.md`, bản chấm điểm cũ).
