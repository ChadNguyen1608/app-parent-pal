# Hợp đồng Pal → thuật toán theo loại tư vấn

- **Ngày:** 16/12/2026 · **Người soạn:** AI (Claude) · **Trạng thái:** nháp, chờ chủ sản phẩm duyệt · **Phiên bản hợp đồng:** `v1`
- **Dùng cho:** Pal (AI) gửi yêu cầu cho thuật toán; thuật toán đọc yêu cầu và trả kết quả; môi trường kiểm thử sinh hồ sơ và đọc kết quả.
- **Quyết định:** QD-46 (D-96). Thay cho việc "hợp đồng chạy với môi trường kiểm thử": môi trường kiểm thử dùng đúng các hợp đồng này.
- **Quan hệ với file khác** (cùng thư mục `app-design-document/agent-design-document/`):
  - Định nghĩa từng trường (giá trị, mặc định, câu hỏi mẫu, ai trả lời): `algo.dau-vao-goi-y-xep-lich.md`. File này chỉ nói **loại tư vấn nào dùng trường nào**.
  - Cách thuật toán chạy: `algo.thuat-toan-goi-y-va-xep-lich.md`. Luồng và ưu tiên: `algo.luong-va-uu-tien.md`.

---

## 1. Quy trình tư vấn và các loại tư vấn

Quy trình tư vấn của chủ sản phẩm (16/12/2026) có 4 bước. Mỗi bước dùng một hoặc vài loại tư vấn.

| Bước | Ai làm | Loại tư vấn |
|---|---|---|
| 1. Nhận thông tin: con, điểm mạnh, điều cần rèn, mong muốn của bố mẹ | Pal (AI) tách thông tin thành các trường trong hợp đồng | (không gọi thuật toán) |
| 2. Đề xuất bộ hoạt động cân bằng các trụ cột | Thuật toán | HĐ-2 Danh mục hoạt động |
| 3. Bố mẹ chốt, lập kế hoạch hoạt động cho cả khoảng định hướng (ví dụ lớp 6 đến hết lớp 9), tách khỏi lịch sinh hoạt | Thuật toán | HĐ-3 Lộ trình định hướng |
| 4. Lịch cụ thể theo tuần, tháng; thay đổi liên tục | Thuật toán | HĐ-1, HĐ-4, HĐ-5, HĐ-6, HĐ-7 |

| Mã | Loại tư vấn (`loai`) | Ví dụ câu hỏi | Trạng thái thuật toán |
|---|---|---|---|
| HĐ-1 | `goi_y_khoang_trong` | "Tối nay con chơi gì?" | Có trong spec v0.7 (mục 4, 5.11) |
| HĐ-2 | `danh_muc_hoat_dong` | "Con 8 tuổi hợp với hoạt động nào?", "Con nhút nhát, nên cho con làm gì?" | Chưa có; spec ở bước tiếp theo |
| HĐ-3 | `lo_trinh_dinh_huong` | "Định hướng cho con lớp 6 đến hết cấp 2" | Chưa có; spec sau HĐ-2 |
| HĐ-4 | `lich_tuan` (gồm `dong_trang_thai` khi bố mẹ tự xếp) | "Xếp lịch tuần cho con", "Lịch mình tự xếp có ổn không?" | Có trong spec v0.7 (mục 5) |
| HĐ-5 | `thay_doi_dot_xuat` | "Chiều nay lớp bơi nghỉ" | Có (mục 7.2) |
| HĐ-6 | `chuyen_giai_doan` | "Con học cờ 2 tháng rồi, tiếp thế nào?" | Có (mục 6) |
| HĐ-7 | `he` | "Hè này con về quê 1 tháng" | Có (mục 7.3) |

Câu hỏi hành vi, cảm xúc (LH-02) không gọi thuật toán trực tiếp: đi qua quy trình Nghe → Hiểu → Cùng chọn của Pal trước, rồi mới gọi HĐ-1 hoặc HĐ-2 nếu cần hoạt động.

---

## 2. Quy tắc chung

| Mã | Quy tắc |
|---|---|
| HĐ-R01 | **Mỗi yêu cầu khai đúng một `loai`.** Thuật toán chỉ đọc các trường có trong hợp đồng của loại đó. |
| HĐ-R02 | **Không nhận trường thừa.** Trường ngoài hợp đồng bị bỏ qua, không làm hỏng yêu cầu; thuật toán ghi tên trường vào `nhat_ky.truong_bo_qua`. Pal không hỏi bố mẹ những trường mà loại tư vấn đang dùng không cần (DV-R04). |
| HĐ-R03 | **Thiếu trường bắt buộc thì không chạy.** Kết quả `thieu`, trả danh sách trường thiếu và tối đa 3 câu hỏi tiếp theo thứ tự hỏi (`algo.dau-vao-goi-y-xep-lich.md` mục 4). |
| HĐ-R04 | **Trường tùy chọn không có thì dùng mặc định** và trả về trong `gia_dinh` để Pal nói với bố mẹ (DV-R05). |
| HĐ-R05 | **Mỗi trường kèm nguồn:** `bo_me_noi` / `bo_me_quan_sat` / `con_noi` / `pal_suy_ra` / `mac_dinh` (DV-R08). Trường sức khỏe chỉ nhận nguồn `bo_me_noi` (DV-R10, D-89). |
| HĐ-R06 | **Không gửi thông tin định danh.** Không có tên con, tên trường, địa chỉ. Con là mã hồ sơ; địa điểm là loại (`nha`, `truong`, `trung_tam`, `noi_khac`) kèm phút di chuyển. |
| HĐ-R07 | **Đầu ra của bước trước làm đầu vào bước sau** bằng mã và phiên bản, không chép lại nội dung: HĐ-2 → `DH-04` cho HĐ-3; HĐ-3 → `DH-05` cho HĐ-4. |
| HĐ-R08 | **Phiên bản hợp đồng** ghi ở mỗi yêu cầu (`hop_dong: v1`). Thêm, bỏ trường hoặc đổi bắt buộc thì tăng phiên bản và ghi ở mục 6. |
| HĐ-R09 | Môi trường kiểm thử sinh hồ sơ theo từng loại; mỗi loại có ít nhất một ca thiếu trường bắt buộc và một ca có trường thừa. |

---

## 3. Khuôn yêu cầu và kết quả

```
# Yêu cầu (Pal → thuật toán)
hop_dong: v2
loai: goi_y_khoang_trong            # một trong 7 loại ở mục 1
ho_so: <mã hồ sơ con>               # không có tên (HĐ-R06)
ngay: 2026-12-16                    # ngày theo giờ Việt Nam
truong:
  DV-A01: {gia_tri: 8, nguon: bo_me_noi}
  DV-B02: {gia_tri: {khung: "17:00-18:00", che_do: nguoi_trong}, nguon: bo_me_noi}
  ...

# Kết quả (thuật toán → Pal)
hop_dong: v2
loai: goi_y_khoang_trong
kiem: {ket_qua: du | du_voi_gia_dinh | thieu, thieu: [DV-…], cau_hoi_tiep: [DV-…], khoang_bi_khoa: [...]}
gia_dinh: [{truong: DV-…, gia_tri: …, ly_do: "chưa hỏi"}]
ket_qua: <theo loại, mục 4>
nhat_ky:
  ly_do: [...]                       # lý do từng lựa chọn, từng chỗ bỏ
  truong_bo_qua: [...]               # HĐ-R02
  du_lieu_nhap: [...]                # trường dữ liệu kho còn ô đỏ `ai_suy_ra` (QD-45)
  phien_ban: {spec: v0.9, hop_dong: v2, du_lieu: <tên file knowledge.*.v*.json>, tham_so: TS v1}
```

---

## 4. Hợp đồng từng loại

Ký hiệu: **bắt buộc** = thiếu thì không chạy (HĐ-R03); **tùy chọn** = thiếu thì dùng mặc định (HĐ-R04); **không nhận** = ví dụ trường thừa hay bị gửi nhầm, thuật toán bỏ qua (HĐ-R02).

### HĐ-1 · Gợi ý cho một khoảng trống (`goi_y_khoang_trong`)

| | Trường |
|---|---|
| Bắt buộc | DV-A01 tuổi · DV-A04 sức khỏe khi vận động · DV-B02 chế độ trông **của khung đang xét** · khung giờ đang xét (giờ bắt đầu, giờ kết thúc, ngày) · DV-C07 con đang ở đâu · DV-B05 nếu khoảng nằm giữa hai địa điểm |
| Tùy chọn | DV-A02, DV-A05, DV-A06, DV-A07, DV-A08, DV-A09, DV-A10, DV-A11, DV-A12, DV-B03, DV-B06, DV-B07, DV-D01 |
| Không nhận | DV-C01 thời khóa biểu, DV-C05 giờ ngủ, DV-B01 các con, DV-B09 Family bar, mọi trường DH- |
| Kết quả | Một trong ba mức (5.11): để nghỉ / gợi ý ngắn / menu 4–6 hoạt động. Mỗi mục: mã biến thể, cấp tương đồng, mức dải, một câu lý do |

### HĐ-2 · Danh mục hoạt động (`danh_muc_hoat_dong`)

| | Trường |
|---|---|
| Bắt buộc | DV-A01 tuổi · DV-A04 sức khỏe khi vận động |
| Tùy chọn | DV-A02 lớp · DV-A05, DV-A06, DV-A07 sở thích · DH-01 điểm mạnh, điều cần rèn · DV-A09 ưu tiên kỹ năng lớp gia đình · DV-A10 chuyên đề · DV-A12 đợt nhóm B · DV-B03, DV-B06, DV-B07 môi trường, mức chi · DH-06 sức chứa ước lượng |
| Không nhận | Mọi trường về giờ: DV-B02, DV-B05, DV-C01…C07, DV-D01; DH-03 khung định hướng (thuộc HĐ-3) |
| Kết quả | Bộ hoạt động xếp theo vai trò (nền sức khỏe, nhóm A, nhóm B, sở thích, khám phá theo 7 nhóm trải nghiệm); mỗi hoạt động có biến thể hợp tuổi, yếu tố và trụ cột nó rèn, một câu lý do; bảng độ phủ trụ cột, yếu tố (mô tả, không điểm); danh sách bị loại kèm lý do. Thuật toán chi tiết: spec bước 2 (QD-47, chưa viết) |

### HĐ-3 · Lộ trình định hướng (`lo_trinh_dinh_huong`)

| | Trường |
|---|---|
| Bắt buộc | DV-A01 tuổi · DV-A02 lớp · DH-03 khung định hướng · DH-04 danh mục đã chốt |
| Tùy chọn | DH-01 điểm mạnh, điều cần rèn · DH-02 nguyện vọng dài hạn · DV-A08 hoạt động đang chạy · DV-A09 · DV-A10 · DV-A12 · DV-D04 sổ trải nghiệm · DH-06 sức chứa ước lượng |
| Không nhận | Mọi trường về giờ trong ngày: DV-B02, DV-B05, DV-C01…C07, DV-D01, DV-D02 |
| Kết quả | Kế hoạch định hướng (mã, phiên bản): theo từng học kỳ trong khung, các hoạt động và đợt kỹ năng, giai đoạn của từng hoạt động, các mốc của cấp học, độ phủ trụ cột theo năm, điểm xem lại. Tách khỏi lịch sinh hoạt. Thuật toán chi tiết: spec bước 3 (chưa viết) |

### HĐ-4 · Lịch tuần (`lich_tuan`)

| | Trường |
|---|---|
| Bắt buộc | DV-A01 tuổi · DV-A04 sức khỏe · DV-C01 giờ học ở trường · DV-C02 lớp học thêm (hoặc "không có"; có thì đủ giờ, địa điểm) · DV-B02 con ở với ai **cả tuần** · nhà nhiều con: DV-B01 cho từng con. **Câu về bơi (DV-A13), từ 6 tuổi, phải hỏi một lần**; "chưa rõ" là một câu trả lời (QD-63, QD-77) |
| Tùy chọn | Các trường tùy chọn của HĐ-1 · DV-A03, DV-A15, DV-A16, DV-A17 · DV-B04, DV-B05, DV-B09, DV-B10, DV-B11, DV-B12 · DV-C03, DV-C04, DV-C05, DV-C06 · DH-05 kế hoạch định hướng hiện hành (để lấy hoạt động của học kỳ này; khi chưa có thì gợi ý theo khoảng trống như hiện nay). Bố mẹ chưa rõ thì gửi mã trường trong `chua_ro`, thuật toán dùng mặc định và không hỏi lại (DV-R13) |
| Không nhận | DH-01, DH-02, DH-03, DH-04 (đã nằm trong DH-05) |
| Kết quả | Gói trả phí: hai phương án Cân bằng / Nhẹ, Pal chọn sẵn một. Kèm `hoiMoiTuan` khi bố mẹ không cố định được cuối tuần: câu hỏi thứ Năm, trò nếu bố mẹ tham gia được, trò thay thế (QD-68); câu trả lời gửi lại qua DV-B12. Bố mẹ tự xếp (`che_do: tu_xep`): chỉ cần lịch bố mẹ đã xếp và DV-A01, trả dòng trạng thái cam / đỏ |

### HĐ-5 · Thay đổi đột xuất (`thay_doi_dot_xuat`)

| | Trường |
|---|---|
| Bắt buộc | DV-D02 việc đột xuất (cái gì đổi, từ giờ nào, con nào) · lịch đã duyệt của ngày đó (mã, phiên bản) |
| Tùy chọn | DV-D01 · DV-C04 việc cô giao có hạn |
| Không nhận | Các trường hồ sơ đã nằm trong lịch đã duyệt; mọi trường DH- |
| Kết quả | Lịch mới cho ngày đó, lý do, để bố mẹ duyệt / sửa / bỏ qua (QD-25) |

### HĐ-6 · Chuyển giai đoạn (`chuyen_giai_doan`)

| | Trường |
|---|---|
| Bắt buộc | DV-A08 hoạt động đang chạy (biến thể, giai đoạn, số buổi đã làm) · DV-D03 các buổi đã xong, quan sát mục tiêu giai đoạn |
| Tùy chọn | DV-D04 sổ trải nghiệm · DV-A05, DV-A07 · DV-D01 |
| Không nhận | Mọi trường về giờ; DH-03, DH-04 |
| Kết quả | Một trong: giữ nguyên (chưa qua mốc tìm hiểu, QD-41) / đổi biến thể / sang giai đoạn tiếp / gợi ý hoạt động tiếp theo, kèm lý do |

### HĐ-7 · Hè (`he`)

| | Trường |
|---|---|
| Bắt buộc | DV-A01 · DV-A04 · DV-E01 hướng hè theo tháng · về quê: DV-E02 · trung tâm, CLB hè: DV-E03 và DV-B05 |
| Tùy chọn | Các trường tùy chọn của HĐ-1 · DH-05 |
| Không nhận | DV-C01 thời khóa biểu năm học, DV-C06 khối bài tập buổi tối |
| Kết quả | Lịch hè theo tháng với preset Hè; về quê: bộ hoạt động hợp môi trường quê và hoạt động mang theo được (dữ liệu HO-21 chưa có, dùng mặc định spec) |

---

## 5. Trường mới cho định hướng (DH-)

Định nghĩa chi tiết sẽ chuyển vào `algo.dau-vao-goi-y-xep-lich.md` mục 3.6 khi chủ sản phẩm duyệt.

| Mã | Trường | Giá trị | Dùng ở | Mặc định | Ghi chú |
|---|---|---|---|---|---|
| DH-01 | Điểm mạnh, điều cần rèn theo lời bố mẹ | danh sách `{yeu_to: <mã Bảng 1>, chieu: manh / can_ren, nguon, tom_tat}` | HĐ-2, HĐ-3 | Trống | Pal chuyển lời kể thành mã yếu tố và nhắc lại cho bố mẹ sửa (LT-03). Không chẩn đoán, không gắn nhãn (LT-08); chỉ nguồn `bo_me_noi`, `bo_me_quan_sat`. "Cần rèn" không phải "yếu" |
| DH-02 | Nguyện vọng dài hạn | văn bản ngắn + yếu tố liên quan (nếu có) | HĐ-3 | Trống | Điều bố mẹ mong ở con lúc 22–25 tuổi (L3-02). Không hỏi thu nhập |
| DH-03 | Khung định hướng | từ (lớp, học kỳ) đến (lớp, học kỳ) | HĐ-3 | Đến hết cấp học hiện tại | Ví dụ lớp 6 HK1 → lớp 9 HK2 |
| DH-04 | Danh mục đã chốt | mã kết quả HĐ-2 + phiên bản, danh sách mã biến thể bố mẹ giữ lại | HĐ-3 | — (bắt buộc ở HĐ-3) | Bố mẹ chốt từ kết quả HĐ-2 |
| DH-05 | Kế hoạch định hướng hiện hành | mã kết quả HĐ-3 + phiên bản | HĐ-4, HĐ-7 | Không có | Khi có, lịch tuần lấy hoạt động của học kỳ hiện tại từ đây |
| DH-06 | Sức chứa ước lượng | giờ/tuần cho hoạt động ngoài giờ, ngày đi học và cuối tuần | HĐ-2, HĐ-3 | Theo Standard bar của tuổi; ghi giả định | Dùng khi chưa có thời khóa biểu, để danh mục và lộ trình không quá tải từ đầu |

Ưu tiên kỹ năng theo mong muốn của bố mẹ dùng lại DV-A09 (lớp gia đình của bảng UT, UT-R10), không tạo trường mới.

---

## 6. Lịch sử phiên bản hợp đồng

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v1 | 16/12/2026 | Bản đầu: 7 loại tư vấn, quy tắc HĐ-R01..R09, trường DH-01..06 |
| v2 | 25/12/2026 | HĐ-4: thêm trường bắt buộc DV-A13 (câu về bơi, từ 6 tuổi), trường tùy chọn DV-A14; kết quả thêm danh sách thử nhanh kỹ năng và lớp nên học (QD-62, QD-63). Mới áp trong `packages/algo`; pal-agent nối sau |
| v2.1 | 25/12/2026 | HĐ-4: thêm trường tùy chọn DV-B12 (bố mẹ chơi cùng cuối tuần), kết quả thêm `hoiMoiTuan` (QD-68). Không đổi trường bắt buộc. Mới áp trong `packages/algo` |
| v2.2 | 27/12/2026 | HĐ-4: còn 5 mục bắt buộc và câu bơi phải hỏi một lần; DV-A03, DV-B04, DV-B05, DV-C05 thành tùy chọn; DV-C02 thành bắt buộc; thêm DV-A15, DV-A16, danh sách `chua_ro` (QD-77). Khuôn yêu cầu gửi bộ xếp lịch không đổi. Mới áp trong `packages/algo` |
| v2.3 | 27/12/2026 | HĐ-4: có chuyên đề CDE-02 thì DV-A03 phải hỏi một lần; thêm DV-A17, giá trị `can_thi` ở DV-A04, trường `boHocToi`; kết quả thêm loại đề xuất `ngu_muon` (QD-79..82). Mới áp trong `packages/algo` |
| v2.4 | 28/12/2026 | HĐ-4: DV-B05 chưa rõ thì tính 15 phút mỗi chiều; trạng thái `di_lai_tam_tinh` thay `khoa_di_chuyen`; `khoangBiKhoa` luôn rỗng, khối `khoa` không còn sinh ra (QD-85). Khuôn yêu cầu không đổi. Mới áp trong `packages/algo` |
| v2.5 | 30/12/2026 | HĐ-4: DV-A05, DV-A16, DV-A12 hỏi một lần trước khi xếp; câu DV-A12 kèm `chon` (2–3 mục tiêu có lý do); DV-A16 nhận `null` khi bố mẹ không lo gì, thêm `me_man_hinh`, `hoc_qua_tai`; `mucTieu` nhận thêm `utConYeu`, `lyDoBoMe` (QD-86). Mới áp trong `packages/algo` |
| v2.6 | 01/01/2027 | Hồ sơ con nhận thêm `ketQuaTest`, `ngaySinh`, `tapGanNhat`, `dangDuyTri` (đều không bắt buộc); thêm hàm `chamDiem`, `baiNenLam` (QD-88). Không gửi thì lịch như cũ |
| v2.7 | 01/01/2027 | `ketQuaTest` có thêm `chiTiet` cho bài dạng danh sách, quan sát, sản phẩm; thêm hàm `baiCuaHoatDong` (QD-90) |
| v2.8 | 01/01/2027 | `mucTieu.kem` ở hồ sơ con và kết quả: mục tiêu kèm chạy song song (QD-91); thêm hàm `chonMucTieuKem`; `DoanNam.kem`. Không gửi thì lịch như cũ |
| v2.9 | 02/01/2027 | `nenHoiThem` thêm `loiIch` (DV-R15); lớp ngoài nhà thêm trường tùy chọn `ganVoi` (DV-B13). Không đổi trường bắt buộc |
