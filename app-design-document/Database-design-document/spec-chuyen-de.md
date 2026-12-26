# Cấu trúc chuyên đề (CDE-) cho Pal (v0.2, 29/11/2026)

- 27/12/2026 (D-121): thêm trường `cau_hoi_them`; CDE-02 gồm trường chất lượng cao, có câu hỏi trước, nội dung làm sau.
- v0.2: thêm mục 3 "Khi nào chuyên đề được kích hoạt", theo chốt của chủ sản phẩm ngày 29/11. Thêm trường `kich_hoat`.

File duyệt chuyên đề đầu tiên: `human-review-table/chuyen-de-01-du-hoc.xlsx`. Dữ liệu: `ai-data-gen/knowledge.chuyen_de_du_hoc.v1.json`. Nội dung tra cứu: `content-chuyen-de-du-hoc.md`.

**Mục đích.** Chuyên đề là một chủ đề lớn mà phụ huynh hỏi xuyên nhiều năm và nhiều trụ cột. Ví dụ: du học, chuyển cấp, dậy thì, điện thoại đầu tiên, có em bé, học nghề.

Chuyên đề **không phải một bảng mới đứng riêng**. Nó là một "vỏ" gom các bản ghi nằm ở các bảng đã có, cộng thêm hai loại bản ghi mới: lựa chọn (LC-) và mốc chuẩn bị (CM-). Nhờ vậy, khi Pal tư vấn chuyên đề, mọi gợi ý vẫn đi qua các trụ cột của Bảng 1, các hoạt động của Bảng 3 và các luật lọc, cân đối đang dùng.

Spec kiến trúc v2 đã có "Chủ đề" ở Bảng 01b với 3 lớp: gốc rễ, thực thi, quy trình. CDE- là bản mở rộng của chủ đề đó, có thêm dữ liệu để lập kế hoạch.

Chuyên đề đầu tiên: **CDE-01 Du học**, tách từ cẩm nang chủ sản phẩm cung cấp (`content-chuyen-de-du-hoc.md`).

## 1. Năm phần của một chuyên đề

| Phần | Mã | Trả lời câu hỏi | Lưu ở | Nối tới |
|---|---|---|---|---|
| Thẻ chuyên đề | `CDE-` | Chuyên đề là gì, ai hỏi, ở tuổi nào, kích hoạt khi nào | Bảng 00 (danh mục) | Nhóm bản đồ, yếu tố Bảng 1, luồng |
| Lựa chọn | `LC-` | Có những phương án nào, được và mất gì, hợp với ai | Bảng mới `lua_chon` | Điều kiện cần (yếu tố, mốc CM-), dữ kiện có hạn (PL-) |
| Mốc chuẩn bị | `CM-` | Ở mỗi chặng tuổi hay lớp cần xong việc gì, đạt mục tiêu gì, quyết định gì | Bảng mới `moc_chuan_bi` | Mục tiêu theo 7 trụ cột (đo được / quan sát), HD-, BL-, CLB- |
| Kỹ năng cần rèn sớm | `YC-` | Khoảng cách năng lực con sẽ gặp, rèn từ lúc nào | Bảng mới `yeu_cau_nang_luc` | Yếu tố Bảng 1, HD-, BL-, CC-, MH- |
| Quy trình, dữ kiện có thời hạn | `PL-` | Thủ tục, hạn nộp, chính sách, chi phí | **Bảng 05** (đã có) | `valid_from`, `review_due`, nguồn; hàng đợi CK- |
| Mẩu kiến thức | `KT-` | Văn bản để tra cứu (RAG) | kb (đã có) | Mỗi phần trên có một mẩu KT, theo quy tắc chia đoạn mục 6 của khung dữ liệu |

Chuyên đề còn có thể **nâng mức ưu tiên kỹ năng** khi được kích hoạt: các dòng UTN- trong bảng ưu tiên kỹ năng (`spec-bang-uu-tien-ky-nang.md` mục 5).

### Phân tách quan trọng
- **Kiến thức ổn định** nằm ở LC-, YC- và KT-, rà soát mỗi năm. Ví dụ: bản chất phương án, khác biệt cách học, kỹ năng cần có.
- **Dữ kiện có thời hạn** (visa, thời gian được ở lại, mức lương, học phí, hạn nộp) **chỉ** nằm ở Bảng 05 (PL-), có ngày hiệu lực và hạn rà soát. LC- chỉ trỏ tới PL-, không chép con số. Như vậy, khi chính sách đổi chỉ cần sửa một chỗ.
  - Ví dụ: cẩm nang ghi visa ở lại sau tốt nghiệp ở Anh là 2 năm. Từ 1/1/2027 con số này còn 18 tháng.
- **Mục tiêu** của chuyên đề viết theo 7 trụ cột và 2 loại (đo được / quan sát), giống mục tiêu của luồng 3. Pal gộp mục tiêu chuyên đề vào hồ sơ định hướng của con, không tạo bộ mục tiêu riêng.

## 2. Trường dữ liệu

Mọi bản ghi đều dùng phong bì chung (`spec-khung-du-lieu-theo-lop-agent.md` mục 3.1): `status`, `evidence`, `source_codes`, tuổi, `review_due`.

**`chuyen_de` (CDE-)**

| Trường | Ghi chú |
|---|---|
| `ma`, `ten` | Mã và tên chuyên đề |
| `cau_hoi` | Câu hỏi thật của phụ huynh |
| `kich_hoat` | Từ khóa và ý cho thấy bố mẹ đang nói tới chuyên đề (mục 3). Ví dụ CDE-01: du học, học ở nước ngoài, IELTS, TOEFL, SAT, học bổng nước ngoài, trường quốc tế, chương trình quốc tế, IB, A-level, AP, du học nghề, du học tại chỗ, visa du học |
| `cau_hoi_them` | Câu cần hỏi bố mẹ khi chuyên đề được kích hoạt, câu nào phải hỏi một lần (D-121). Bản đang dùng: `packages/algo/data/hoi-chuyen-de.v1.json` |
| `tuoi` | Tuổi áp dụng |
| `luong` | Luồng 1, 2 hoặc 3 |
| `nhom_ban_do` | Nhóm của bản đồ kiến thức |
| `yeu_to` | Mã yếu tố Bảng 1 |
| `han_ra_soat` | Hạn rà soát nội dung |

**`lua_chon` (LC-)**

| Trường | Ghi chú |
|---|---|
| `ma`, `cde`, `loai` | Loại: phương án / mốc tuổi / mô hình trường / điểm đến… |
| `ten`, `ban_chat` | Lựa chọn là gì |
| `uu`, `nhuoc` | Được và mất, rủi ro |
| `hop_voi` | Gia đình hay con như thế nào thì hợp |
| `dieu_kien` | Trỏ tới yếu tố và mốc CM- cần đạt |
| `du_kien_co_han` | Trỏ tới PL- hoặc CK- |

**`moc_chuan_bi` (CM-)**

| Trường | Ghi chú |
|---|---|
| `ma`, `cde`, `chang` | Lớp hoặc tuổi, đổi ra `age_from_m`, `age_to_m` khi nạp |
| `viec` | Việc cần xong ở chặng này |
| `muc_tieu` | Danh sách {trụ cột, yếu tố, mục tiêu, loại `do_duoc`/`quan_sat`, cách kiểm} |
| `hoat_dong` | Mã HD-, BL-, CLB- |
| `quyet_dinh` | Cửa phải quyết ở mốc này |

**`yeu_cau_nang_luc` (YC-)**

| Trường | Ghi chú |
|---|---|
| `ma`, `cde`, `ten` | Tên khoảng cách năng lực |
| `khac_biet` | Con sẽ gặp gì |
| `yeu_to` | Mã yếu tố Bảng 1 |
| `ren_som` | Cách rèn theo từng cấp học |
| `hoat_dong` | Mã HD-, BL-, CC-, MH- |

**Bảng 05 (PL-)**: dùng đúng các trường của Bảng 05. Thêm `pham_vi` (quốc gia hoặc tỉnh) và `trang_thai` (chưa đọc văn bản gốc / đã đối chiếu).

## 3. Khi nào chuyên đề được kích hoạt (chủ sản phẩm chốt 29/11/2026)

**Mặc định Pal dùng thiết kế gốc:** 7 trụ cột, hoạt động Bảng 3, phương pháp, dụng cụ, bài luyện Bảng 4, luật lọc và luật cân đối. Chuyên đề **chỉ** được dùng khi được kích hoạt.

| Trường hợp | Pal làm |
|---|---|
| Bố mẹ nhắc trực tiếp tới chuyên đề: câu hỏi có từ khóa hoặc ý trong `kich_hoat` / `cau_hoi`. Ví dụ "sau này cho con du học" | Kích hoạt. Chỉ lấy phần của chuyên đề trả lời đúng câu đang hỏi, không đưa cả chuyên đề (LT-04) |
| Hồ sơ định hướng đã ghi chuyên đề, vì bố mẹ nhắc ở một lần trước | Vẫn dùng ở các lần sau, có ghi rõ "theo điều bố mẹ chọn ngày …" |
| Bố mẹ không nhắc tới | **Không kích hoạt.** Pal không tự gợi ý chuyên đề, không đưa nút chọn có tên chuyên đề, không hỏi "bố mẹ có định cho con du học không" |
| Bố mẹ nói bỏ, ví dụ "thôi, chưa nghĩ tới du học" | Gỡ chuyên đề khỏi hồ sơ, quay về thiết kế gốc. Ví dụ: mục tiêu tiếng Anh về mức chương trình |

- Mức chắc chắn: `classify_question` trả chuyên đề kèm độ tin. Nếu chưa chắc (ví dụ bố mẹ chỉ nói "muốn con giỏi tiếng Anh"), Pal **không** kích hoạt. Câu đó vẫn được trả lời bằng thiết kế gốc (yếu tố TD-02, GT-02).
- Khi chuyên đề đang tắt, các phần dùng chung vẫn được phép xuất hiện vì thuộc thiết kế gốc. Ví dụ: mốc chuyển cấp lớp 6, 9, 12 ở luồng 3; kỹ năng phản biện, tự học. Pal chỉ không đưa phần riêng của chuyên đề: phương án, điểm đến, mức IELTS, hồ sơ, visa, chi phí.

## 4. Pal dùng chuyên đề thế nào (khi đã kích hoạt)
1. `classify_question` trả về chuyên đề (CDE-) và độ tin, rồi gắn vào luồng phù hợp (thường là luồng 3).
2. **Bước "các mốc quyết định"** của luồng 3 thêm các quyết định riêng của chuyên đề, lấy từ CM- (trường `quyet_dinh`). Ví dụ: chọn chương trình cấp 3 trong nước hay quốc tế.
3. **Bước "mục tiêu"** gộp `muc_tieu` của CM- vào bảng mục tiêu của con. Ví dụ: khi gia đình chọn hướng du học, mục tiêu tiếng Anh chuyển sang mức du học.
4. **Bước "vòng trải nghiệm" và lộ trình** thêm hoạt động từ CM- và YC-. Các hoạt động này vẫn qua bộ gợi ý (`recommend`), luật lọc bối cảnh (Bảng 2) và luật cân đối.
5. Khi bố mẹ hỏi so sánh: Pal trình bày LC- theo điều kiện của gia đình, không khuyên chọn.
6. Khi cần con số: Pal đọc PL- còn hiệu lực. Nếu đã quá hạn rà soát thì tra lại (`web_lookup`), gắn "chưa kiểm chứng" và ghi hàng đợi CK-.
7. Mỗi chuyên đề có mục "Quy tắc Pal" riêng (ví dụ CDE-01: không hứa định cư, không hỏi thu nhập). Các quy tắc này chuyển vào danh mục QT- khi được duyệt.

## 5. Quy trình nạp một chuyên đề mới
1. Nhận tài liệu, ghi thành nguồn NG-, nhãn `internal` nếu là tài liệu nội bộ.
2. Tách nội dung thành LC-, CM-, YC-, PL-, KT- theo bảng ở mục 1. Lập danh sách từ khóa `kich_hoat`.
3. Nối mã: mỗi mục tiêu phải có mã yếu tố; mỗi hoạt động phải có mã HD-, BL- hoặc CLB-. Hoạt động chưa có trong Bảng 3 thì ghi vào danh sách đề xuất, chưa nhập dữ liệu.
4. Rà dữ kiện có thời hạn. Dữ kiện đã lỗi thời thì sửa và ghi nguồn mới; dữ kiện chưa kiểm được thì đưa vào CK-.
5. Đối chiếu với quy tắc chung: không chẩn đoán, không xếp hạng trường, không chọn nghề sớm (L3-03), trải nghiệm rộng trước khi đi sâu (L3-06).
6. Nếu chuyên đề nâng mức kỹ năng: thêm dòng UTN- vào bảng ưu tiên kỹ năng.
7. Thêm câu test vào bộ EV-, gồm ít nhất:
   - một câu có nhắc chuyên đề: phải kích hoạt;
   - một câu gần giống nhưng không nhắc: không được kích hoạt.
8. Xuất file duyệt cho người duyệt, rồi ghi bản nội dung KT- vào project.

## 6. Danh mục chuyên đề
| Mã | Chuyên đề | Trạng thái |
|---|---|---|
| CDE-01 | Du học | Nháp (29/11/2026) |
| CDE-02 | Chuyển cấp (vào lớp 1, lớp 6, lớp 10), gồm vào lớp 6 trường công chất lượng cao | Ứng viên, **nên làm tiếp theo**: đã có câu hỏi (27/12/2026), chưa có nội dung (GAP-001 ở `spec-bang-thieu-sot-kho.md`) |
| CDE-03 | Định hướng nghề nghiệp | Ứng viên (đã có chủ đề ở Bảng 01b) |
| CDE-04 | Dậy thì | Ứng viên |
| CDE-05 | Điện thoại, mạng xã hội đầu tiên | Ứng viên |
| CDE-06 | Có em bé, anh chị em | Ứng viên |

## 7. Việc còn mở
- Người duyệt xác nhận 3 bảng mới (`lua_chon`, `moc_chuan_bi`, `yeu_cau_nang_luc`) và dải mã PL-601 trở đi cho phần du học của Bảng 05.
- Hợp nhất mã chủ đề Bảng 01b với CDE- khi nạp vào CSDL.
- Chuyển các quy tắc Pal của từng chuyên đề vào danh mục QT-.
