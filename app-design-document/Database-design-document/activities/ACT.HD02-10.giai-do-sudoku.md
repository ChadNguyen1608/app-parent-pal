---
ma_hd: HD02-10
bien_the: HD02-10:sudoku
giao_an: GA-HD02-10-sudoku-1
ten: Sudoku, cấp 1 (sơ cấp)
khung_trang_thai: nhap
trang_thai: nhap
nguoi_soan: AI
cap_nhat: 2027-01-02
---
# Sudoku, cấp 1 (sơ cấp)

Sửa nội dung ở file này, giữ nguyên tên đề mục và chữ in đậm, rồi chạy `ai-data-gen/activity-to-json.py --write`.

<!-- Từ kho, máy tự điền, không sửa tay -->
## Thông tin trong kho

| Mục | Nội dung |
|---|---|
| Hoạt động | `HD02-10` Giải đố logic (Rubik, Sudoku, Tangram) |
| Biến thể | `HD02-10:sudoku` Sudoku, câu đố số |
| Tuổi Phù Hợp | 6–18 |
| Dụng cụ | Khối Rubik chuẩn, sách Sudoku, bộ Tangram. |
| Bài test | [T53 10 câu đố logic](../assessment/ASM.T53.10-cau-do-logic.md), [T54 Giải một khối Rubik 3x3](../assessment/ASM.T54.giai-mot-khoi-rubik-3x3.md) |

**Mục Tiêu Phát Triển**

| Vai trò | Mã | Mục tiêu | Yếu tố |
|---|---|---|---|
| Rèn chính | `DT-02-034` | Deductive Reasoning | TD-05 Tư duy hệ thống & Logic |
| Rèn chính | `DT-02-033` | Pattern Recognition | TD-05 Tư duy hệ thống & Logic |
| Rèn chính | `DT-02-041` | Spatial Visualization | TD-05 Tư duy hệ thống & Logic |
| Hỗ trợ | `DT-02-042` | Mental Rotation | TD-05 Tư duy hệ thống & Logic |
| Hỗ trợ | `DT-02-037` | Procedural Thinking | TD-05 Tư duy hệ thống & Logic |
| Hỗ trợ | `DT-02-067` | Sustained Attention | TD-09 Điều hòa sự chú ý |
| Hỗ trợ | `DT-04-016` | Persistence under Difficulty | TQ-04 Kiên trì & Hoàn tất mục tiêu |
| Gợi ý thêm | `DT-03-017` | Frustration Tolerance | TAM-04 Khả năng phục hồi tâm lý |
<!-- Hết phần từ kho -->

## Tổng quan

**Là gì:** Câu đố điền số sao cho mỗi hàng, cột và ô viền đậm không có số lặp. Con đi từ lưới 4x4 lên 6x6 rồi 9x9.

**Lịch sử:** Dạng hiện đại in lần đầu ở Mỹ năm 1979 với tên Number Place, nhiều khả năng do Howard Garns soạn. Tên sudoku đến từ Nhật Bản.

**Vì sao nên chơi:** Con tập suy luận loại trừ: chỉ điền khi biết chắc, rồi tự soát lại.

| Dụng cụ | Cần gì | Chơi với ai |
|---|---|---|
| Offline (nên dùng trước) | Giấy kẻ ô, bút chì, tẩy. Chép lưới trong từng buổi ra giấy. | Một mình, bố mẹ hỏi lý do khi con muốn. |

## An toàn

**Ghi chú:** Rủi ro thật là mỏi mắt, ngồi lâu và bực vì bí. Nghỉ trước khi con cáu, không ép giải cho xong.

### Luôn nhớ

- Ngồi bàn đủ sáng, lưới kẻ to, mắt cách giấy khoảng một cẳng tay.
- Khen cách nghĩ và việc thử lại, không bấm giờ để thúc.
- Con hỏi thì gợi chỗ nên nhìn, đừng điền hộ.
- Bút chì gọt nhọn để xa em nhỏ.

### Dừng lại khi

- Con dụi mắt, kêu mỏi đầu hoặc ngọ nguậy liên tục.
- Con bực, vò giấy: cất lại, hôm sau làm tiếp từ chỗ dở.

## Thời gian

**Qua sớm:** Con qua buổi kiểm tra sớm thì sang chặng sau. Con dưới 9 tuổi cứ chơi 4x4, 6x6 bao lâu cũng được, thích mới lên 9x9.

### Theo tuổi

| Tuổi | Phút một buổi | Phút ít nhất | Tuần mỗi chặng | Buổi học mỗi tuần | Buổi chơi mỗi tuần | Ghi chú |
|---|---|---|---|---|---|---|
| 6–8 | 15 | 10 | 5 | 2 | 1 | Bố mẹ chép sẵn lưới. Chưa xong thì để buổi sau. |
| 9–18 | 20 | 10 | 4 | 2 | 1 | Tự chép lưới. Lưới 9x9 có thể làm qua hai lần ngồi. |

### Một buổi gồm

| Phần | 6–8 tuổi | 9–18 tuổi |
|---|---|---|
| Khởi động | 2 | 2 |
| Bài mới | 3 | 4 |
| Luyện tập | 8 | 11 |
| Xem lại | 2 | 3 |

## Chặng 1. Lưới nhỏ 4x4 và 6x6

**Giai đoạn trong kho:** `HD02-10:sudoku#1`

**Mục tiêu:** Con tự giải lưới 4x4 và 6x6 và nói được lý do.

**Buổi chơi:** Con giải lại một lưới cũ hoặc tự đặt sudoku hình vẽ 4x4 đố bố mẹ.

**Xong chặng khi:** Con tự giải xong 5 lưới, trong đó có lưới 6x6.

### Buổi 1. Luật một số một lần, lưới 4x4

**Mục tiêu:** Con nói được luật và giải được một lưới 4x4.

**Khởi động:** Xếp 4 đồ khác nhau thành một hàng, không món nào lặp lại.

**Bài mới:**

- Lưới 4x4 có 4 hàng, 4 cột và 4 ô vuông nhỏ viền đậm, mỗi ô vuông gồm 2 x 2 ô.
- Mỗi hàng, mỗi cột, mỗi ô vuông có đủ 1, 2, 3, 4, không lặp.
- Dấu _ là ô trống cần điền. Không cần tính toán.

**Luyện tập: Lưới đầu tiên**

1. Chép ra giấy, kẻ đậm quanh bốn ô vuông. Lưới A: 1 _ _ 3, 2 3 4 _, 4 1 3 2, _ 2 _ _.
2. Con chỉ tay theo hàng, cột, ô vuông trước khi viết mỗi số.
3. Đáp án (bố mẹ che lại): A là 1 4 2 3, 2 3 4 1, 4 1 3 2, 3 2 1 4.

**Xem lại:** Vì sao ô đó phải là số ấy?

**Việc về nhà:** Chỉ cho người nhà ba hướng cần nhìn: hàng, cột, ô vuông.

**Hay nhầm:** Quên nhìn ô vuông nhỏ. Sửa: tô hai màu xen kẽ cho bốn ô vuông.

**Xong khi:** Con điền đủ lưới A, không số nào lặp.

### Buổi 2. Tìm hàng gần đầy

**Mục tiêu:** Con bắt đầu từ hàng, cột hay ô vuông còn thiếu ít số nhất.

**Khởi động:** Đọc 1, 2, 3, 4 rồi bỏ đi một số, đố con số nào thiếu.

**Bài mới:**

- Chỗ còn thiếu một số là chỗ dễ nhất.
- Điền xong một ô thì nhìn lại, thường có chỗ mới chỉ còn một ô trống.

**Luyện tập: Điền chỗ dễ trước**

1. Trước khi viết, con khoanh hàng hoặc cột thiếu ít nhất. Lưới B: _ 4 3 2, 3 2 _ 4, _ _ 4 _, _ 1 2 _.
2. Làm tiếp lưới sau theo cách đó. Lưới C: 1 3 2 4, _ _ _ 3, 4 _ _ 1, 3 _ _ _.
3. Đáp án (bố mẹ che lại): B là 1 4 3 2, 3 2 1 4, 2 3 4 1, 4 1 2 3; C là 1 3 2 4, 2 4 1 3, 4 2 3 1, 3 1 4 2.

**Xem lại:** Con bắt đầu ở đâu, vì sao?

**Việc về nhà:** Tìm một thứ trong nhà đang thiếu một món cho đủ bộ.

**Hay nhầm:** Điền từ ô góc trên rồi mắc kẹt. Sửa: tìm chỗ thiếu ít số nhất.

**Xong khi:** Con giải xong 2 lưới, nói được đã bắt đầu từ đâu.

### Buổi 3. Loại trừ và tự soát

**Mục tiêu:** Con giải lưới 4x4 ít số hơn và tự tìm ra lỗi của mình.

**Khởi động:** Bố mẹ viết một hàng 4 số có một số lặp, con bắt lỗi.

**Bài mới:**

- Một số đã có trong cột thì ô khác của cột đó không được mang số ấy.
- Xét từng số 1 đến 4: số này còn đặt được ở những ô nào.
- Giải xong thì soát đủ hàng, cột, ô vuông.

**Luyện tập: Soát như thám tử**

1. Con giải và nói to số bị loại. Lưới D: 2 3 4 1, _ _ _ _, _ 2 _ _, 4 _ _ 2.
2. Lưới thứ hai, tự soát trước khi xem đáp án. Lưới E: _ 1 _ _, 4 3 _ _, _ _ 1 2, _ _ 3 _.
3. Đáp án (bố mẹ che lại): D là 2 3 4 1, 1 4 2 3, 3 2 1 4, 4 1 3 2; E là 2 1 4 3, 4 3 2 1, 3 4 1 2, 1 2 3 4.

**Xem lại:** Con soát theo thứ tự nào?

**Việc về nhà:** Vẽ lại lưới A và giải lại một mình.

**Hay nhầm:** Đoán số rồi viết đậm. Sửa: chỉ viết khi nói được lý do.

**Xong khi:** Con giải 2 lưới và tự soát đủ 12 hàng, cột, ô vuông.

### Buổi 4. Lên lưới 6x6

**Mục tiêu:** Con hiểu ô vuông nhỏ mới là 2 hàng x 3 cột và giải được một lưới 6x6.

**Khởi động:** Đếm nhanh từ 1 đến 6, bố mẹ bỏ một số để con tìm.

**Bài mới:**

- Lưới 6x6 dùng số 1 đến 6.
- Ô viền đậm rộng 3 ô, cao 2 ô. Có 6 ô như vậy.
- Cách làm vẫn như 4x4: chỗ gần đầy làm trước.

**Luyện tập: Làm quen sáu số**

1. Kẻ đậm sau hàng 2, hàng 4 và sau cột 3. Lưới G: _ _ _ _ 6 4, 3 4 6 1 _ 2, _ 3 5 2 _ 6, 4 6 2 5 1 3, _ 5 3 _ 2 _, 2 1 _ _ 3 5.
2. Con viết dãy 1 đến 6 bên cạnh để khỏi sót.
3. Đáp án (bố mẹ che lại): G là 5 2 1 3 6 4, 3 4 6 1 5 2, 1 3 5 2 4 6, 4 6 2 5 1 3, 6 5 3 4 2 1, 2 1 4 6 3 5.

**Xem lại:** Lưới 6x6 khác 4x4 ở đâu?

**Việc về nhà:** Tự kẻ một lưới 6x6 trống có đường đậm đúng chỗ.

**Hay nhầm:** Coi ô viền đậm là 3 hàng x 2 cột. Sửa: kẻ đậm trước khi chép số.

**Xong khi:** Con kẻ đúng ô viền đậm và giải xong lưới G.

### Buổi 5. Ô chỉ còn một số

**Mục tiêu:** Con tìm được ô mà năm số kia đã bị loại.

**Khởi động:** Chỉ một ô bất kỳ, con đọc các số ô đó đã nhìn thấy quanh mình.

**Bài mới:**

- Chọn một ô trống, gạch các số đã có ở hàng, cột, ô viền đậm của nó.
- Chỉ còn một số thì điền.
- Còn hai số trở lên thì để đó, sang ô khác.

**Luyện tập: Gạch dần sáu số**

1. Với mỗi ô khó, viết 1 đến 6 ra lề rồi gạch. Lưới H: _ 6 _ _ 3 4, _ 4 _ 5 _ _, 4 _ _ 1 _ _, 2 5 1 _ _ 3, 5 1 3 _ 2 6, _ 2 4 _ _ _.
2. Con nói to: ô này chỉ còn số mấy, vì sao.
3. Đáp án (bố mẹ che lại): H là 1 6 5 2 3 4, 3 4 2 5 6 1, 4 3 6 1 5 2, 2 5 1 6 4 3, 5 1 3 4 2 6, 6 2 4 3 1 5.

**Xem lại:** Ô nào con phải gạch nhiều nhất?

**Việc về nhà:** Làm 4x4 một lần cho nhanh tay: giải lại lưới E.

**Hay nhầm:** Gạch hàng và cột mà quên ô viền đậm. Sửa: đọc to đủ ba chỗ.

**Xong khi:** Con giải xong lưới H và giải thích được ít nhất 3 ô.

### Buổi 6. Số chỉ còn một chỗ

**Mục tiêu:** Con đổi câu hỏi: số này đặt được ở đâu trong hàng, cột hay ô đậm.

**Khởi động:** Bố mẹ chọn một số, con chỉ các hàng đã có số đó.

**Bài mới:**

- Chọn một hàng, một cột hoặc một ô đậm còn thiếu số 5 chẳng hạn.
- Xét từng ô trống, ô nào bị cột hay hàng khác chặn thì loại.
- Chỉ còn một ô nhận được số đó thì điền, dù ô ấy trông còn nhiều khả năng.

**Luyện tập: Đi tìm chỗ cho số**

1. Khi bí, con chọn một số và soi lần lượt 6 ô đậm. Lưới I: _ _ 4 _ 6 5, _ 6 _ _ 4 3, 3 _ _ _ 5 _, 6 _ 5 _ _ _, 4 _ 3 _ _ 6, _ _ 6 _ 2 4.
2. Đánh một chấm nhỏ vào ô vừa tìm bằng cách này rồi viết số.
3. Đáp án (bố mẹ che lại): I là 2 3 4 1 6 5, 5 6 1 2 4 3, 3 4 2 6 5 1, 6 1 5 4 3 2, 4 2 3 5 1 6, 1 5 6 3 2 4.

**Xem lại:** Lúc nào con đổi sang tìm chỗ cho số?

**Việc về nhà:** Đố bố mẹ: chỉ một số trong lưới I và hỏi vì sao nó ở đó.

**Hay nhầm:** Thấy ô còn hai số là đoán. Sửa: chuyển sang xét một số khác.

**Xong khi:** Con giải xong lưới I, chỉ được 1 ô tìm theo cách mới.

### Buổi 7. Kiểm tra chặng 1

**Loại buổi:** Kiểm tra

**Mục tiêu:** Con tự giải lưới nhỏ, không gợi ý, và tự soát.

**Khởi động:** Con tự nói luật và hai cách tìm số.

**Bài mới:**

- Gặp lưới mới: nhìn chỗ gần đầy, tìm ô một số, rồi tìm chỗ cho số.
- Bí quá thì nghỉ một phút rồi nhìn lại, không xóa hết.

**Luyện tập: Ba lưới tự làm**

1. Con làm lần lượt, không xem đáp án. Lưới F: _ 4 1 _, 1 3 4 _, _ _ 2 _, _ _ _ _.
2. Lưới J: _ 5 _ 4 _ _, 4 1 3 _ _ _, _ _ 4 _ 2 _, 1 _ 6 _ 5 _, 3 6 1 _ 4 2, 2 _ _ _ 3 1.
3. Lưới K: _ _ _ _ 6 2, 6 _ _ 3 _ _, _ _ _ 5 _ _, _ 3 _ 6 2 _, _ 1 6 _ 3 _, 3 4 _ 1 _ 6.
4. Đáp án (bố mẹ che lại): F là 2 4 1 3, 1 3 4 2, 3 1 2 4, 4 2 3 1; J là 6 5 2 4 1 3, 4 1 3 2 6 5, 5 3 4 1 2 6, 1 2 6 3 5 4, 3 6 1 5 4 2, 2 4 5 6 3 1; K là 1 5 3 4 6 2, 6 2 4 3 1 5, 2 6 1 5 4 3, 4 3 5 6 2 1, 5 1 6 2 3 4, 3 4 2 1 5 6.

**Xem lại:** So với buổi 1, giờ con làm gì khác?

**Việc về nhà:** Khoe một lưới đã giải cho người trong nhà.

**Hay nhầm:** Vội nên viết trùng số. Sửa: soát ô vừa điền theo ba hướng.

**Xong khi:** Con tự giải đúng ít nhất 2 trong 3 lưới. Cộng các buổi trước, con đã xong 5 lưới.

## Chặng 2. Lưới 9x9 dễ

**Giai đoạn trong kho:** `HD02-10:sudoku#2`

**Mục tiêu:** Con tự giải lưới 9x9 mức dễ.

**Buổi chơi:** Con làm nốt lưới dở hoặc giải một lưới dễ trong báo, sách.

**Xong chặng khi:** Con tự giải xong 3 lưới 9x9.

### Buổi 8. Bản đồ lưới 9x9

**Mục tiêu:** Con đọc đúng hàng, cột, ô 3x3 và giải được lưới nhiều số.

**Khởi động:** Bố mẹ đọc hàng mấy cột mấy, con chỉ đúng ô.

**Bài mới:**

- Lưới 9x9 dùng số 1 đến 9, có 9 ô vuông 3x3.
- Luật không đổi: mỗi hàng, cột, ô 3x3 có mỗi số đúng một lần.
- Chia lưới thành ba dải ngang để đỡ rối.

**Luyện tập: Lưới lớn đầu tiên**

1. Chép cẩn thận, soát lại đề từng hàng. Lưới L: 8 3 6 _ 5 4 _ 1 _, _ _ 1 3 _ 8 _ 2 5, 2 5 4 7 1 _ 3 _ _, 1 _ 8 5 _ 3 _ 4 6, 3 6 5 9 _ 7 _ 8 _, _ _ _ 1 _ 6 _ _ 3, 6 _ 3 4 _ _ _ 5 _, _ 2 7 8 _ 1 6 9 4, 4 8 _ 6 7 _ _ 3 2.
2. Bắt đầu từ hàng, cột, ô 3x3 có nhiều số nhất. Chưa xong thì đánh dấu để làm tiếp.
3. Đáp án (bố mẹ che lại): L là 8 3 6 2 5 4 7 1 9, 7 9 1 3 6 8 4 2 5, 2 5 4 7 1 9 3 6 8, 1 7 8 5 2 3 9 4 6, 3 6 5 9 4 7 2 8 1, 9 4 2 1 8 6 5 7 3, 6 1 3 4 9 2 8 5 7, 5 2 7 8 3 1 6 9 4, 4 8 9 6 7 5 1 3 2.

**Xem lại:** Chỗ nào trong lưới lớn làm con rối nhất?

**Việc về nhà:** Nếu chưa xong, điền thêm vài ô trong 5–10 phút.

**Hay nhầm:** Chép đề lệch cột. Sửa: kẻ đậm hai đường chia mỗi chiều rồi mới chép.

**Xong khi:** Con chép đúng đề và điền đúng ít nhất 20 ô.

### Buổi 9. Quét từng số qua ba ô

**Mục tiêu:** Con dùng hai hàng đã có một số để tìm chỗ cho số đó ở ô thứ ba.

**Khởi động:** Chọn số 1, con đếm xem lưới L có bao nhiêu số 1.

**Bài mới:**

- Xét ba ô 3x3 nằm cạnh nhau.
- Hai ô đã có số 7 thì hai hàng ấy hết chỗ cho số 7.
- Ô thứ ba chỉ còn hàng còn lại. Làm tương tự theo cột.

**Luyện tập: Quét số**

1. Con quét lần lượt số 1 đến 9 rồi quét lại vòng nữa. Lưới M: 3 _ _ 1 4 2 _ _ _, _ 6 _ _ 3 _ 2 8 4, _ 4 2 _ 8 _ _ _ 1, _ 3 7 _ 1 _ _ _ 6, 2 1 _ 9 7 6 _ 5 3, _ _ _ 4 2 3 _ _ 7, _ _ 6 _ 5 1 _ _ _, 8 7 5 _ 9 4 1 6 _, 1 _ _ 7 _ 8 5 4 _.
2. Mỗi lần tìm được, dùng ngón tay vạch hai đường chặn cho bố mẹ xem.
3. Đáp án (bố mẹ che lại): M là 3 8 9 1 4 2 6 7 5, 7 6 1 5 3 9 2 8 4, 5 4 2 6 8 7 3 9 1, 9 3 7 8 1 5 4 2 6, 2 1 4 9 7 6 8 5 3, 6 5 8 4 2 3 9 1 7, 4 9 6 2 5 1 7 3 8, 8 7 5 3 9 4 1 6 2, 1 2 3 7 6 8 5 4 9.

**Xem lại:** Số nào tìm được nhiều chỗ nhất?

**Việc về nhà:** Làm tiếp các ô còn trống của lưới M.

**Hay nhầm:** Chỉ quét một vòng rồi bỏ. Sửa: điền thêm được số nào thì quét lại.

**Xong khi:** Con tìm được ít nhất 5 ô bằng cách quét.

### Buổi 10. Ô một số trên lưới lớn

**Mục tiêu:** Con tìm ô mà tám số kia đã bị loại.

**Khởi động:** Đếm từ 1 đến 9, bố mẹ bỏ hai số, con tìm.

**Bài mới:**

- Chọn ô nằm ở chỗ đông số.
- Gạch các số thấy ở hàng, cột, ô 3x3.
- Còn đúng một số thì điền, rồi xét các ô bên cạnh.

**Luyện tập: Gạch dãy chín số**

1. Viết 1 đến 9 ra lề, gạch dần cho từng ô đáng ngờ. Lưới N: _ _ 1 _ 3 _ 9 _ _, 3 _ _ _ 9 _ _ 4 8, 4 8 _ _ 1 _ _ _ 3, _ 4 _ _ 7 1 2 3 _, _ 1 7 _ _ 3 _ 6 4, 2 6 _ _ _ _ 5 _ _, _ _ _ _ 8 4 7 9 1, _ _ 8 9 _ _ _ _ 5, 7 9 4 _ 5 2 3 8 _.
2. Dùng thêm cách quét khi gạch mãi không ra.
3. Đáp án (bố mẹ che lại): N là 6 7 1 4 3 8 9 5 2, 3 5 2 7 9 6 1 4 8, 4 8 9 2 1 5 6 7 3, 8 4 5 6 7 1 2 3 9, 9 1 7 5 2 3 8 6 4, 2 6 3 8 4 9 5 1 7, 5 2 6 3 8 4 7 9 1, 1 3 8 9 6 7 4 2 5, 7 9 4 1 5 2 3 8 6.

**Xem lại:** Con chọn ô để xét bằng cách nào?

**Việc về nhà:** Chọn một ô đã giải, giải thích lại cho bố mẹ.

**Hay nhầm:** Xét ô ở chỗ quá trống. Sửa: chọn ô có hàng, cột nhiều số.

**Xong khi:** Con điền được lưới N, sai không quá 2 ô và tự sửa được.

### Buổi 11. Ghi số nhỏ làm nháp

**Mục tiêu:** Con ghi các số còn có thể vào góc ô và nhớ gạch khi đã dùng.

**Khởi động:** Mỗi người nói hai số còn thiếu của một hàng trên lưới cũ.

**Bài mới:**

- Số nháp viết nhỏ, viết chì, ở góc ô.
- Chỉ ghi khi ô còn 2 hoặc 3 khả năng.
- Điền chắc một số thì gạch số nháp đó trong hàng, cột, ô 3x3.

**Luyện tập: Nháp gọn**

1. Quét trước, ghi nháp sau. Lưới O: 7 _ 6 _ _ 5 9 _ 1, _ _ 4 _ _ _ _ 3 7, 1 3 _ 8 _ _ 5 2 6, _ 7 _ _ _ 9 4 _ _, 4 9 2 _ 8 6 7 1 _, 5 _ _ 7 _ 2 _ 9 _, _ _ 1 4 6 8 3 _ _, 3 6 _ 9 _ _ _ _ _, _ _ _ _ _ _ 1 _ _.
2. Sau mỗi số điền chắc, con dọn nháp liên quan.
3. Đáp án (bố mẹ che lại): O là 7 8 6 3 2 5 9 4 1, 2 5 4 6 9 1 8 3 7, 1 3 9 8 7 4 5 2 6, 6 7 8 1 3 9 4 5 2, 4 9 2 5 8 6 7 1 3, 5 1 3 7 4 2 6 9 8, 9 2 1 4 6 8 3 7 5, 3 6 5 9 1 7 2 8 4, 8 4 7 2 5 3 1 6 9.

**Xem lại:** Số nháp giúp con thấy điều gì?

**Việc về nhà:** Kiểm nháp của một ô 3x3 xem còn sót gì.

**Hay nhầm:** Ghi nháp rồi quên gạch. Sửa: điền số xong thì gạch ngay.

**Xong khi:** Con giải lưới O, nháp không còn số đã dùng trong cùng hàng.

### Buổi 12. Số một chỗ trên hàng và cột

**Mục tiêu:** Con xét một hàng hoặc cột để tìm chỗ duy nhất của một số.

**Khởi động:** Nhắc lại cách làm ở buổi 6 bằng lời của con.

**Bài mới:**

- Chọn hàng hoặc cột còn thiếu ít số.
- Với từng số thiếu, loại ô bị chặn bởi cột, hàng hoặc ô 3x3.
- Trong nháp, số chỉ xuất hiện một lần ở hàng thì điền.

**Luyện tập: Soi hàng soi cột**

1. Lưới này cần cách soi hàng, cột hoặc ô mới qua được. Lưới P: _ _ 4 _ 2 _ 1 _ _, _ 3 6 7 4 _ 2 _ _, _ _ _ 3 _ _ _ 4 6, _ _ _ 5 3 4 _ _ _, 2 4 8 _ _ _ _ _ _, 3 _ 5 _ 7 2 6 1 _, _ _ 3 _ 5 _ _ _ 9, _ _ 9 4 _ 8 _ 3 2, 8 _ _ _ _ 3 _ _ _.
2. Khoanh những ô con tìm được bằng cách soi.
3. Đáp án (bố mẹ che lại): P là 7 8 4 6 2 5 1 9 3, 9 3 6 7 4 1 2 8 5, 5 2 1 3 8 9 7 4 6, 1 6 7 5 3 4 9 2 8, 2 4 8 1 9 6 3 5 7, 3 9 5 8 7 2 6 1 4, 4 1 3 2 5 7 8 6 9, 6 7 9 4 1 8 5 3 2, 8 5 2 9 6 3 4 7 1.

**Xem lại:** Ô nào trông nhiều khả năng mà lại điền được?

**Việc về nhà:** Giải tiếp phần còn lại, nghỉ khi thấy mỏi.

**Hay nhầm:** Chỉ soi ô 3x3, bỏ quên hàng và cột. Sửa: soi lần lượt cả ba loại.

**Xong khi:** Con khoanh được ít nhất 2 ô tìm theo cách soi.

### Buổi 13. Cặp số đi đôi

**Mục tiêu:** Con nhận ra hai ô cùng chỉ nhận đúng hai số và loại hai số đó ở ô khác.

**Khởi động:** Tìm một hàng trong lưới cũ còn đúng hai ô trống.

**Bài mới:**

- Hai ô cùng hàng chỉ nhận được 2 hoặc 6 thì hai số ấy thuộc về hai ô đó.
- Các ô khác trong hàng được gạch 2 và 6.
- Cột và ô 3x3 cũng dùng được cách này.

**Luyện tập: Bắt cặp ở hàng 8**

1. Lưới này đã giải dở. Lưới Q: _ _ 1 9 5 3 2 8 4, 3 _ _ 7 2 4 1 9 6, 4 9 2 6 1 8 _ _ _, 8 _ _ 2 6 5 3 1 9, 1 _ _ 3 9 7 8 4 2, _ _ _ 4 8 1 6 5 7, 5 _ _ 1 3 _ 4 6 8, _ _ _ 5 7 _ 9 _ 1, _ 1 _ 8 4 _ _ _ _.
2. Ở hàng 8, con tìm hai ô chỉ nhận 2 hoặc 6. Đó là ô ở cột 1 và cột 6.
3. Gạch 2 và 6, xem ô hàng 8 cột 8 còn số mấy. Đó là số 3. Rồi giải tiếp.
4. Đáp án (bố mẹ che lại): Q là 7 6 1 9 5 3 2 8 4, 3 8 5 7 2 4 1 9 6, 4 9 2 6 1 8 5 7 3, 8 7 4 2 6 5 3 1 9, 1 5 6 3 9 7 8 4 2, 2 3 9 4 8 1 6 5 7, 5 2 7 1 3 9 4 6 8, 6 4 8 5 7 2 9 3 1, 9 1 3 8 4 6 7 2 5.

**Xem lại:** Cặp số giúp mở được ô nào?

**Việc về nhà:** Giải nốt lưới Q nếu còn ô trống.

**Hay nhầm:** Thấy hai số giống nhau ở hai ô khác hàng mà coi là cặp. Sửa: hai ô phải cùng hàng, cột hoặc ô 3x3.

**Xong khi:** Con giải thích được vì sao ô hàng 8 cột 8 là số 3.

### Buổi 14. Kiểm tra cuối cấp

**Loại buổi:** Kiểm tra

**Mục tiêu:** Con tự giải một lưới 9x9 dễ, không gợi ý.

**Khởi động:** Con tự kể các cách đã học và chọn cách dùng trước.

**Bài mới:**

- Thứ tự nên thử: quét số, ô một số, số một chỗ, rồi ghi nháp.
- Soát cả lưới trước khi nói đã xong.

**Luyện tập: Lưới tự giải**

1. Con giải, được nghỉ giữa chừng. Lưới R: 1 2 _ 9 5 _ _ 3 _, _ 4 _ 1 _ _ 7 _ 6, _ 3 _ _ 8 _ _ 1 _, 5 _ 4 3 _ 7 _ 2 _, 3 _ _ 6 _ _ 4 _ 5, _ 9 6 _ 4 8 3 _ _, 7 _ 1 _ 6 9 _ _ 3, 9 6 _ _ _ 5 _ 8 7, 4 _ _ _ 7 _ 2 6 9.
2. Con tự soát 9 hàng, 9 cột, 9 ô 3x3.
3. Đáp án (bố mẹ che lại): R là 1 2 7 9 5 6 8 3 4, 8 4 9 1 2 3 7 5 6, 6 3 5 7 8 4 9 1 2, 5 1 4 3 9 7 6 2 8, 3 7 8 6 1 2 4 9 5, 2 9 6 5 4 8 3 7 1, 7 8 1 2 6 9 5 4 3, 9 6 2 4 3 5 1 8 7, 4 5 3 8 7 1 2 6 9.

**Xem lại:** Cách nào con dùng tự nhiên nhất? Cách nào còn lúng túng?

**Việc về nhà:** Nếu con muốn, giải thêm lưới S. Lưới S: 4 2 3 5 _ _ 7 _ 8, 5 _ _ _ 9 _ 2 _ _, 6 8 _ _ _ _ _ _ _, _ _ 1 2 3 _ 9 _ 5, _ 4 _ 6 5 _ 1 _ _, 3 _ 5 _ 8 4 _ _ _, _ _ _ _ _ 1 _ 7 6, _ 7 _ 9 6 5 8 _ _, _ _ _ 8 7 _ _ 1 _. Đáp án (bố mẹ che lại): S là 4 2 3 5 1 6 7 9 8, 5 1 7 3 9 8 2 6 4, 6 8 9 7 4 2 3 5 1, 8 6 1 2 3 7 9 4 5, 7 4 2 6 5 9 1 8 3, 3 9 5 1 8 4 6 2 7, 9 3 8 4 2 1 5 7 6, 1 7 4 9 6 5 8 3 2, 2 5 6 8 7 3 4 1 9.

**Hay nhầm:** Sai một ô rồi xóa cả lưới. Sửa: tìm hai số trùng, xóa từ đó.

**Xong khi:** Con giải đúng lưới R. Cộng lưới tập đã xong, con có ít nhất 3 lưới 9x9.

## Nguồn

**Phần AI soạn:** Toàn bộ lưới số và đáp án (kiểm bằng máy: mỗi lưới đúng một lời giải), lời hướng dẫn, trò khởi động, buổi kiểm tra, số phút, số buổi, số tuần.

**Kiểm nguồn:** Khóa chính có 20 bài kèm số phút, cho mọi lứa, do một trang cá nhân về sudoku phát hành; chỉ lấy các bài đầu. Thứ tự cỡ lưới theo tuổi lấy từ khóa đối chiếu. Chưa tìm được khóa của trường hay liên đoàn cho trẻ. Khóa chính do agent soạn mở, agent chính chưa mở lại.

### Khóa học

| Khóa | Vai trò | Lấy gì |
|---|---|---|
| [Sudoku Academy, MySudokuWorld](https://www.mysudokuworld.com/academy/learn) | Khóa chính | Thứ tự: luật, quét, ô một số, số một chỗ, cặp số; bài 5–20 phút. |
| [Sudoku in the classroom, Sudoku-Land](https://www.sudoku-land.com/en/sudoku-in-the-classroom.html) | Đối chiếu | Cỡ lưới theo tuổi, buổi mẫu 20 phút, để con giải thích lý do. |
| [Sudoku for Kids 4x4 and 6x6, LessonKind](https://lessonkind.pages.dev/resources/sudoku-for-kids-4x4-and-6x6.pdf) | Đối chiếu | Đi từ 4x4 sang 6x6. |

### Nguồn khác

- [Sudoku, Wikipedia](https://en.wikipedia.org/wiki/Sudoku)
