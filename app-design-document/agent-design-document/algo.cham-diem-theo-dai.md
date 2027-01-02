# Chấm điểm theo dải · v1.1

- **Ngày:** 01/01/2027 · **Người soạn:** AI (Claude) · **Trạng thái:** chủ sản phẩm duyệt 01/01/2027 (D-125, QD-88). Bỏ D-90.
- **Đã có mã:** chấm điểm cho mọi bài (`packages/algo/src/cham-diem.ts`); bộ xếp lịch mới dùng điểm Thân-03, Thân-04 (`theo-diem.ts`).
- **v1.1 (01/01/2027, QD-90, D-127):** thêm bài test cho mọi hoạt động còn lại và cách chấm từng loại bài. Chủ sản phẩm duyệt bộ câu và mốc 01/01/2027, còn sửa khi cần. Bài sơ cứu (T83) cần người có chuyên môn y tế xem trước khi phát hành.
- **Dữ liệu bài test:** bài đã có file riêng thì sửa ở `Database-design-document/assessment/` (D-134), script ghi vào kho chung `Database-design-document/ai-data-gen/knowledge.bai_test.v1.json` (122 bài, phủ 108 hoạt động, người soạn AI, chủ sản phẩm duyệt 01/01/2027).
- Con số ghi [MĐ] là mặc định nội bộ.

## 1. Nguyên tắc

1. Giữ kết quả gốc (giá trị, ngày đo). Điểm luôn tính lại được từ kết quả gốc.
2. Chưa đo không phải là 0. Chưa đo thì không có điểm.
3. Không gộp thành điểm chung cho Factor, trụ cột hay cho con.
4. Làm xong hoạt động không tự cộng điểm.
5. Điểm chỉ dùng bên trong bộ xếp lịch. Phụ huynh thấy lời mô tả và việc nên làm, không thấy điểm, không so với trẻ khác.
6. Một ngưỡng chung cho nam và nữ. Tách nam nữ từ 12 tuổi: để sau (chủ sản phẩm 01/01/2027).

## 2. Cách tính một điểm

- Mỗi bài có bốn mốc theo tuổi, ứng với 2, 3, 4, 5 điểm. Kết quả nằm giữa hai mốc thì điểm tính theo phần đường đã đi được, làm tròn 0,1. Ví dụ 10 tuổi, chạy 5 phút: 745 m = 3,0; 772 m = 3,5; 800 m = 4,0.
- Dưới mốc 2 điểm thì kéo dài cùng độ dốc, thấp nhất 1,0.
- Điểm Component = số nhỏ hơn giữa điểm của bài và **điểm tối đa** của bài cho Component đó.
- Bài có điểm tối đa dưới 4 cho một Component là bài **gián tiếp**: chỉ nâng điểm (từ 3,0), không dùng để kết luận con yếu.
- Nhiều bài cùng đo một Component: lấy điểm cao nhất. Cùng một bài đo nhiều lần: lấy lần tốt hơn trong hai lần gần nhất, nên điểm chỉ hạ khi hai lần liên tiếp đều thấp.
- Kết quả quá 183 ngày [MĐ] thì nhắc đo lại; trong lúc chờ vẫn dùng.

## 3. Ngừng rèn luyện

Chỉ trừ khi biết ngày gần nhất con còn tập (`tapGanNhat`). Không biết thì không trừ.

| Component | Bắt đầu giảm sau | Mỗi tháng [MĐ] | Tối đa [MĐ] |
|---|---|---|---|
| Sức bền | 2 tuần | 0,3 | 1,0 |
| Sức mạnh cơ | 3 tháng | 0,1 | 0,5 |
| Dẻo dai | 1 tháng | 0,1 | 0,5 |
| Phối hợp, nhanh nhẹn, vận động tinh, thăng bằng, nhịp điệu | 1 tháng | 0,1 | 1,0 |

- Tập duy trì thì không hao hụt: sức bền 2 buổi mỗi tuần, các phần khác 1 buổi mỗi tuần.
- Điểm ước tính không tự giảm xuống dưới 3,0. Tới 3,0 thì dừng và nhắc đo lại.
- Căn cứ và phần quy đổi: doc "Phương án chấm điểm theo dải cho 41 yếu tố" trên claude.ai.

## 4. Sang tuổi mới

- Đọc lại kết quả gốc theo mốc của tuổi hiện tại, chuyển dần theo tháng giữa hai tuổi kề nhau (cần `ngaySinh`; chưa có thì theo tuổi nguyên).
- Hai tuổi có mốc cách nhau trên 2 năm thì không nội suy. Tuổi không có mốc: giữ điểm lúc đo, nhắc làm bài khác.
- Giảm do tuổi và do hao hụt cộng lại cũng dừng ở 3,0.

## 5. Bộ xếp lịch dùng điểm

| Điểm | Việc làm |
|---|---|
| 1,0–1,9 | Cố đủ 2 buổi rèn chính mỗi tuần |
| 2,0–2,9 | Cố có 1 buổi, thêm buổi thứ hai khi còn chỗ |
| 3,0–3,9 | Giữ 1 buổi khi tuần còn suất |
| Từ 4,0 | App không tự thêm việc rèn lại phần đó. Đã ở mức này thì xuống dưới 3,7 mới tập lại |
| Chưa đo | Xếp như bình thường, app gợi ý một bài nên làm |

- Mỗi tuần chủ động bù tối đa **hai** Component: yếu nhất trước, các phần yếu còn lại xoay theo chặng 4 tuần, sau đó mới tới phần 3,0–3,9. Phần mà nhà không có hoạt động hợp thì nhường suất cho phần kế tiếp.
- Nền vận động vẫn đủ 3 ngày mỗi tuần, ưu tiên môn rèn phần chưa đạt.
- Không bỏ: việc con thích, việc đang theo, việc rèn mục tiêu bố mẹ chọn, lịch bố mẹ khai.
- Hoạt động rèn cả phần yếu và phần đã giỏi vẫn được chọn.

## 6. Cách chấm từng loại bài (QD-90)

Mỗi bài có trường `cach`:

| `cach` | Số bài | Con làm gì | Cách tính điểm |
|---|---|---|---|
| `bai_do` | 50 | Bài có số đo | Mục 2 |
| `danh_sach` | 36 | Danh sách việc theo nhóm tuổi | Chưa làm 0, cần nhắc 0,5, tự làm 1. Điểm = 1 + 4 × trung bình. Phải thấy ít nhất 60% số việc [MĐ] |
| `thoi_quen` | 8 | Đếm số lần trong 4 tuần | Điểm = 1 + 4 × số lần ÷ số lần cần, không quá 5 |
| `quan_sat` | 10 | Ít nhất 3 lần thấy thật trong 4 tuần | Mỗi lần 1–5, lấy trung bình, bước 0,5 |
| `san_pham` | 14 | Một sản phẩm hoặc một lần trình bày | Mỗi tiêu chí 1–5, lấy trung bình; phải chấm đủ tiêu chí |
| `mo_ta` | 4 | Câu hỏi để nhìn lại | Không chấm |

- **Thang quan sát:** 1 chưa làm dù được nhắc · 2 làm khi bố mẹ làm cùng · 3 làm khi được nhắc một lần · 4 tự làm phần lớn các lần · 5 tự làm, cả khi khó hoặc mới.
- **Thang sản phẩm:** 1 chưa có · 2 có, còn thiếu nhiều · 3 đủ như yêu cầu của tuổi · 4 rõ ràng, ít cần sửa · 5 vượt yêu cầu của tuổi.
- **Việc bắt buộc (an toàn):** chưa đạt, hoặc chưa kiểm, thì điểm không quá 2,9.
- **Khóa điểm:** mã Component; yếu tố chưa chia Component thì dùng mã yếu tố (ví dụ `TQ-02`).
- **Sang nhóm tuổi khác:** danh sách, quan sát và sản phẩm đổi bộ câu, nên giữ điểm cũ và nhắc làm lại.
- **Hao hụt:** ngôn ngữ, toán, logic (CMP-0022 đến 0031) giảm 0,15 mỗi tháng sau 1 tháng nghỉ, tối đa 1,0. An toàn, tự lo, thói quen, quan sát không hao hụt; quá 183 ngày thì nhắc kiểm lại.
- **Dùng điểm khi xếp lịch:** hiện chỉ Thân-03, Thân-04. Mở sang nhóm khác phải có quyết định riêng; điểm từ quan sát và sản phẩm chỉ được dùng để thêm hỗ trợ, không dùng để cắt hoạt động.

## 6b. Cách đo 41 yếu tố

| Cách | Điểm đến từ đâu | Yếu tố |
|---|---|---|
| 1. Bài đo có số | Vị trí giữa hai mốc theo tuổi | THAN-03, THAN-04, TD-02, TD-05 |
| 2. Danh sách việc con làm được | Chưa làm 0, cần nhắc 0,5, tự làm 1; điểm = 1 + 4 × tỷ lệ | THAN-05, DS-02, DS-04, DS-05, DS-06, DS-07, TQ-02, TQ-03, TD-07 |
| 3. Nhịp thói quen | Số ngày đạt trên số ngày cần, 4 tuần gần nhất; điểm = 1 + 4 × tỷ lệ | THAN-01, THAN-02, DS-08, TQ-01, TQ-04, DUC-02, TD-09 |
| 4. Quan sát tình huống thật | Chọn 1 trong 5 câu mô tả, ít nhất 3 tình huống trong 4 tuần, bước 0,5 | TAM-03, TAM-04, GT-01..05, DUC-01, DUC-03, DUC-04, TD-01, TD-03, TD-04, TD-06, TD-08, DS-01, DS-03 |
| 5. Chỉ mô tả, không chấm | Con so với chính con | TAM-01, TAM-02, TAM-05, DUC-05 |

- Yếu tố an toàn có mục bắt buộc: chưa đạt mục bắt buộc thì điểm không quá 2,9. Kết quả an toàn không giảm dần, mà phải kiểm lại sau 6 tháng và trước mỗi hè.
- Cách 4 chỉ dùng để thêm hỗ trợ khi thấp, không dùng để cắt hoạt động khi cao.
- Cách 2 và 4 đổi bộ câu theo cấp học. Việc mới ghi "chưa đo", không ghi 0.

## 7. Đầu vào và đầu ra

| Trường ở hồ sơ con | Nghĩa |
|---|---|
| `ketQuaTest[]` | `{ bai, giaTri?, chiTiet?, ngay }`, kết quả gốc. `giaTri` cho bài đo và thói quen; `chiTiet` cho danh sách, quan sát, sản phẩm |
| `ngaySinh` | `YYYY-MM`, để chuyển mốc theo tháng |
| `tapGanNhat` | Ngày gần nhất còn tập đủ mức duy trì, theo mã CMP- |
| `dangDuyTri` | Component đang ở trạng thái đạt tốt |

`chamDiem(con, ngay)` trả điểm từng Component: `diem` (đang dùng), `diemDo` (lúc đo), `uocTinh`, `doLai`. `baiCuaHoatDong(maHd, con, ngay)` trả các bài của một hoạt động hợp tuổi con. `baiNenLam(con, ngay)` trả một bài vận động nên làm tiếp. Nơi gọi tự lưu `dangDuyTri` và `tapGanNhat`; bộ xếp lịch không lưu gì.

## 8. Kiểm thử

`packages/algo/test/cham-diem.test.ts`: điểm theo dải, mốc xếp đúng chiều ở mọi bài, điểm tối đa, bài gián tiếp, sang tuổi, hao hụt, hai lần đo thấp, không có bài test thì lịch y như trước, đạt tốt hết vẫn đủ 3 ngày vận động; mọi hoạt động có bài, mọi bài chấm được ở mọi tuổi đã khai, việc an toàn bắt buộc, đổi nhóm tuổi, điểm ngoài vận động chưa làm đổi lịch.
