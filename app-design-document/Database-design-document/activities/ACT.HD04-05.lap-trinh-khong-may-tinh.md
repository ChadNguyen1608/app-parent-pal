---
ma_hd: HD04-05
bien_the: HD04-05:mac_dinh
giao_an: GA-HD04-05-mac-dinh-1
ten: Lập trình không máy tính, cấp 1 (sơ cấp)
khung_trang_thai: nhap
trang_thai: nhap
nguoi_soan: AI
cap_nhat: 2027-01-02
---
# Lập trình không máy tính, cấp 1 (sơ cấp)

Sửa nội dung ở file này, giữ nguyên tên đề mục và chữ in đậm, rồi chạy `ai-data-gen/activity-to-json.py --write`.

<!-- Từ kho, máy tự điền, không sửa tay -->
## Thông tin trong kho

| Mục | Nội dung |
|---|---|
| Hoạt động | `HD04-05` Lập trình không máy tính (unplugged coding) |
| Biến thể | `HD04-05:mac_dinh` Lập trình không máy tính (unplugged coding) |
| Tuổi Phù Hợp | 5–10 |
| Dụng cụ | Giấy A4, bút màu, thẻ mũi tên tự vẽ, băng dính dán ô vuông trên sàn. |
| Bài test | [T57 Lập trình không máy tính](../assessment/ASM.T57.lap-trinh-khong-may-tinh.md) |

**Mục Tiêu Phát Triển**

| Vai trò | Mã | Mục tiêu | Yếu tố |
|---|---|---|---|
| Rèn chính | `DT-02-037` | Procedural Thinking | TD-05 Tư duy hệ thống & Logic |
| Rèn chính | `DT-02-040` | Algorithm Design | TD-05 Tư duy hệ thống & Logic |
| Hỗ trợ | `DT-02-057` | Solution Refinement | TD-06 Phân tích & Giải quyết vấn đề |
| Hỗ trợ | `DT-02-039` | Decomposition | TD-05 Tư duy hệ thống & Logic |
| Hỗ trợ | `DT-02-044` | Spatial Mapping | TD-05 Tư duy hệ thống & Logic |
<!-- Hết phần từ kho -->

## Tổng quan

**Là gì:** Con viết hoặc nói các bước để một người đóng vai robot làm theo. Chơi bằng giấy, thẻ mũi tên và ô vuông trên sàn.

**Lịch sử:** Giáo sư Tim Bell ở Đại học Canterbury (New Zealand) phát triển CS Unplugged, bộ trò chơi học khoa học máy tính không cần máy.

**Vì sao nên chơi:** Con tập nói rõ từng bước, đoán trước kết quả và tìm chỗ sai mà không cần màn hình.

| Dụng cụ | Cần gì | Chơi với ai |
|---|---|---|
| Offline (nên dùng trước) | Giấy, bút, thẻ mũi tên tự vẽ, băng dính giấy dán ô trên sàn, vài đồ chơi nhỏ làm đích. | Bố mẹ, anh chị em, 2–4 người. |

## An toàn

**Ghi chú:** Trò này đi lại trên sàn. Dọn lối, và nếu "robot" nhắm mắt thì bố mẹ đi sát bên.

### Luôn nhớ

- Lưới ô dán trên sàn phẳng, xa cầu thang, góc bàn, bếp.
- Đi chân trần hoặc dép không trơn, không đi tất trên sàn gạch.
- Robot không làm lệnh nguy hiểm như trèo, nhảy khỏi ghế, chạy.
- Kéo dùng loại đầu tròn.
- Đây là trò chơi. Không biến thành bài tập, không hối con.

### Dừng lại khi

- Con trượt ngã đau, đập đầu: dừng, xem kỹ. Bất tỉnh, nôn, khó thở thì gọi 115.
- Con cáu vì lệnh sai nhiều lần: bớt ô, đổi vai cho con làm robot.
- Anh chị em cãi nhau về lượt: nghỉ, thống nhất lượt rồi chơi tiếp.

## Thời gian

**Qua sớm:** Con làm đúng buổi kiểm tra ngay thì sang chặng sau. Chưa được thì chơi lại với lưới nhỏ hơn.

### Theo tuổi

| Tuổi | Phút một buổi | Phút ít nhất | Tuần mỗi chặng | Buổi học mỗi tuần | Buổi chơi mỗi tuần | Ghi chú |
|---|---|---|---|---|---|---|
| 5–6 | 20 | 15 | 4 | 1 | 1 | Lưới 3 x 3, dùng hình mũi tên, không cần biết đọc. |
| 7–8 | 25 | 20 | 4 | 1 | 1 | Lưới 4 x 4, con tự vẽ thẻ, dùng "lặp lại". |
| 9–10 | 30 | 20 | 4 | 1 | 1 | Lưới 5 x 5, con viết lệnh để người khác làm theo. |

### Một buổi gồm

| Phần | 5–6 tuổi | 7–8 tuổi | 9–10 tuổi |
|---|---|---|---|
| Khởi động | 4 | 5 | 5 |
| Bài mới | 4 | 5 | 6 |
| Luyện tập | 9 | 11 | 14 |
| Xem lại | 3 | 4 | 5 |

## Chặng 1. Ra lệnh theo thứ tự

**Giai đoạn trong kho:** `HD04-05:mac_dinh#1`

**Mục tiêu:** Con đưa được "robot" tới đích bằng chuỗi lệnh đúng thứ tự.

**Buổi chơi:** Giấu một món đồ, con ra lệnh cho bố mẹ đi tìm.

**Xong chặng khi:** Con xếp đúng ít nhất 4 thẻ lệnh và tìm ra 1 bước sai.

### Buổi 1. Bản đồ mũi tên

**Mục tiêu:** Con đưa một đồ chơi qua ô giấy bằng mũi tên.

**Khởi động:** Bố mẹ chỉ hướng, con bước theo: lên, xuống, trái, phải.

**Bài mới:**

- Mỗi mũi tên là một lệnh, đi đúng một ô.
- Lệnh làm từ trái sang phải, từng cái một.
- Nghĩ cả đường trước, rồi mới cho đi.

**Luyện tập: Đường tới kẹo giấy**

1. Vẽ lưới, đặt đồ chơi ở một góc, đích ở góc khác.
2. Con xếp thẻ mũi tên thành hàng.
3. Bố mẹ di đồ chơi đúng theo thẻ. Từ 7 tuổi thêm một ô chướng ngại.

**Xem lại:** Nếu đổi chỗ hai thẻ thì đồ chơi tới đâu?

**Việc về nhà:** Vẽ một đường mới cho bố mẹ thử.

**Hay nhầm:** Đẩy đồ chơi trước khi xếp xong thẻ. Sửa: xếp hết hàng thẻ rồi mới bắt đầu đi.

**Xong khi:** Đồ chơi tới đích đúng theo hàng thẻ.

### Buổi 2. Bố mẹ là robot

**Mục tiêu:** Con điều khiển người thật bằng 3 loại lệnh: tiến, quay trái, quay phải.

**Khởi động:** Trò "làm đúng như nói": vỗ tay 2 lần, dậm chân 1 lần.

**Bài mới:**

- Robot chỉ làm đúng điều được nói, không đoán thêm.
- Quay là đổi hướng mặt, chưa bước đi.
- Trái, phải tính theo phía của robot.

**Luyện tập: Robot trên sàn**

1. Dán lưới trên sàn, đặt một đích.
2. Con nói từng lệnh, bố mẹ làm thật đúng từng chữ.
3. Đổi vai: con làm robot. Bé 5–6 tuổi dán giấy màu ở tay trái để nhớ.

**Xem lại:** Câu nào robot không hiểu, nói lại thế nào cho rõ?

**Việc về nhà:** Ra 5 lệnh cho một người trong nhà làm theo.

**Hay nhầm:** Nói "đi ra kia". Sửa: đổi thành số bước và hướng quay.

**Xong khi:** Robot tới đích chỉ bằng ba loại lệnh.

### Buổi 3. Thuật toán của việc hằng ngày

**Mục tiêu:** Con xếp đúng thứ tự các bước của một việc quen thuộc.

**Khởi động:** Bố mẹ kể sai thứ tự chuyện đi ngủ, con bắt lỗi.

**Bài mới:**

- Thuật toán là danh sách bước để làm xong một việc.
- Có bước phải đứng trước: lấy kem rồi mới đánh răng.

**Luyện tập: Thẻ việc buổi sáng**

1. Con vẽ mỗi việc một thẻ: dậy, đánh răng, thay đồ, ăn sáng.
2. Xếp thẻ, bố mẹ diễn lại đúng theo thứ tự đó.
3. Từ 7 tuổi: viết 8 bước để trồng một hạt đậu hoặc rót cốc nước.

**Xem lại:** Bước nào đổi chỗ được, bước nào không?

**Việc về nhà:** Dán thẻ buổi sáng lên tường và làm theo.

**Hay nhầm:** Bỏ bước vì tưởng ai cũng biết. Sửa: để bố mẹ làm đúng từng thẻ, con thấy thiếu gì thì thêm.

**Xong khi:** Người khác làm theo thẻ mà không cần hỏi thêm.

### Buổi 4. Kiểm tra chặng 1

**Loại buổi:** Kiểm tra

**Mục tiêu:** Con tự ra lệnh, làm theo lệnh và bắt được một lỗi.

**Khởi động:** Con chọn vai trước và nhắc luật của robot.

**Bài mới:**

- Dò lỗi: đọc từng lệnh, dùng ngón tay đi theo.
- Sửa đúng lệnh sai, giữ các lệnh còn lại.

**Luyện tập: Bốn nhiệm vụ nhỏ**

1. Xếp đúng 4 thẻ việc buổi sáng.
2. Ra lệnh từng bước cho bố mẹ tới đích. Con làm đúng 5 lệnh bố mẹ đọc.
3. Bố mẹ cố ý đặt sai một thẻ, con tìm và sửa.
4. Từ 7 tuổi: viết 8–10 bước cho một việc. Từ 9 tuổi: đưa cho người khác làm theo.

**Xem lại:** Con tìm ra bước sai bằng cách nào?

**Việc về nhà:** Kể cho một người nghe thuật toán là gì.

**Hay nhầm:** Xóa cả hàng lệnh khi sai. Sửa: chỉ thay đúng thẻ sai rồi chạy lại từ đầu.

**Xong khi:** Con làm được cả 3 việc đầu, bố mẹ chỉ nhắc nhiều nhất 1 lần.

## Chặng 2. Tô ô, sửa lỗi và lặp lại

**Giai đoạn trong kho:** `HD04-05:mac_dinh#2`

**Mục tiêu:** Con viết lệnh bằng ký hiệu, sửa được lỗi và dùng lệnh lặp.

**Buổi chơi:** Nghĩ điệu nhảy có đoạn lặp và ghi lại bằng hình.

**Xong chặng khi:** Con viết được lệnh có "lặp lại 3 lần" và chạy đúng.

### Buổi 5. Lập trình trên giấy kẻ ô

**Mục tiêu:** Con viết ký hiệu để người khác tô ra đúng hình.

**Khởi động:** Vẽ theo lời: bố mẹ tả một hình đơn giản, con vẽ.

**Bài mới:**

- Quy ước chung: mũi tên để sang ô, dấu X để tô ô.
- Bắt đầu luôn ở ô góc trên bên trái.
- Hai người phải hiểu ký hiệu giống nhau.

**Luyện tập: Hình bí mật**

1. Con vẽ hình trên lưới 3 x 3 hoặc 4 x 4, giấu đi.
2. Viết ký hiệu, đưa bố mẹ tô.
3. So hai hình. Từ 9 tuổi dùng lưới 5 x 5.

**Xem lại:** Hai hình khác nhau ở ô nào, do lệnh nào?

**Việc về nhà:** Làm một hình bí mật tặng người nhà.

**Hay nhầm:** Quên mũi tên chuyển ô nên tô chồng. Sửa: đọc lệnh và đặt ngón tay theo từng ký hiệu.

**Xong khi:** Bố mẹ tô ra đúng hình gốc.

### Buổi 6. Tiếp sức viết lệnh và bắt lỗi

**Mục tiêu:** Con đọc lệnh của người khác, tìm và sửa chỗ hỏng.

**Khởi động:** Xem lại một hình ở buổi trước, đọc to ký hiệu.

**Bài mới:**

- Lỗi trong chương trình là chuyện bình thường.
- Mỗi lượt được thêm một ký hiệu hoặc xóa một ký hiệu sai.

**Luyện tập: Tiếp sức**

1. Bố mẹ đưa một hình mẫu.
2. Hai người thay nhau chạy tới bàn, mỗi lượt viết một ký hiệu.
3. Xong thì chạy thử, tìm lỗi đầu tiên, sửa.
4. Đi bộ nhanh, không chạy nếu nhà chật.

**Xem lại:** Đọc lại lệnh người trước giúp gì?

**Việc về nhà:** Tìm một "lỗi" trong việc hằng ngày, ví dụ quên mang bình nước.

**Hay nhầm:** Viết tiếp mà không đọc phần đã có. Sửa: chỉ tay đọc lại từ đầu rồi mới thêm.

**Xong khi:** Con sửa được một lỗi và hình ra đúng.

### Buổi 7. Vòng lặp

**Mục tiêu:** Con rút các lệnh giống nhau thành "lặp lại".

**Khởi động:** Nhảy theo: vỗ, vỗ, xoay, làm 3 lần.

**Bài mới:**

- Lặp lại giúp viết ngắn hơn cho cùng một việc.
- Ghi rõ lặp mấy lần và lặp những lệnh nào.
- Dùng ngoặc hoặc khung để gom các lệnh được lặp.

**Luyện tập: Rút gọn**

1. Viết điệu nhảy dài bằng hình.
2. Khoanh đoạn giống nhau, ghi số lần.
3. Từ 9 tuổi: so hai cách viết, đếm xem cách nào ít thẻ hơn.

**Xem lại:** Đoạn nào lặp được, đoạn nào không?

**Việc về nhà:** Tìm một việc lặp trong ngày, ví dụ chải răng.

**Hay nhầm:** Gom cả lệnh chỉ làm một lần vào khung lặp. Sửa: diễn thử từng lượt xem có thừa động tác.

**Xong khi:** Điệu nhảy viết gọn mà diễn vẫn giống bản dài.

### Buổi 8. Kiểm tra chặng 2

**Loại buổi:** Kiểm tra

**Mục tiêu:** Con viết chương trình có lặp, chạy thử và sửa tới khi đúng.

**Khởi động:** Con giải thích ký hiệu của mình cho bố mẹ.

**Bài mới:**

- Đoán kết quả trước khi chạy.
- Chạy sai thì sửa một chỗ rồi chạy lại.

**Luyện tập: Đường cầu thang trên sàn**

1. Đặt đích chéo góc, đường đi giống bậc thang.
2. Con viết lệnh, nói trước robot sẽ dừng ở đâu.
3. Bé 5–6 tuổi chỉ cần lặp một lệnh "tiến". Từ 7 tuổi lặp cả cụm lệnh.
4. Chạy thử và sửa tới khi tới đích.

**Xem lại:** Điều con đoán có đúng không?

**Việc về nhà:** Vẽ một hoa văn lặp cho khăn hoặc thiệp.

**Hay nhầm:** Đếm sai số lần lặp. Sửa: xòe ngón tay, mỗi lượt gập một ngón.

**Xong khi:** Robot tới đích bằng chương trình có lặp.

## Chặng 3. Sự kiện, điều kiện và việc lớn

**Giai đoạn trong kho:** `HD04-05:mac_dinh#3`

**Mục tiêu:** Con dùng "khi…" và "nếu… thì…" rồi tự thiết kế một trò chơi lệnh.

**Buổi chơi:** Chơi lại trò con tự nghĩ, đổi luật cho khó hơn.

**Xong chặng khi:** Con làm một trò có 2 luật "nếu… thì…" để người nhà chơi được.

### Buổi 9. Nút bấm thần kỳ

**Mục tiêu:** Con gắn hành động vào một việc xảy ra.

**Khởi động:** Bố mẹ vỗ tay thì con đứng, gõ bàn thì con ngồi.

**Bài mới:**

- Sự kiện là tín hiệu làm một việc bắt đầu.
- Không biết trước lúc nào sự kiện xảy ra.

**Luyện tập: Điều khiển từ xa bằng giấy**

1. Vẽ bảng có 3 nút màu.
2. Con ghi mỗi nút làm gì.
3. Người kia bấm bất kỳ, "robot" làm theo.
4. Từ 7 tuổi: một nút làm hai việc lặp lại.

**Xem lại:** Đồ nào ở nhà chỉ chạy khi được bấm?

**Việc về nhà:** Kể 3 sự kiện trong ngày, ví dụ chuông báo thức.

**Hay nhầm:** Làm hành động khi chưa ai bấm. Sửa: đứng yên chờ, thấy tín hiệu mới làm.

**Xong khi:** Con làm đúng 8 lần bấm liên tiếp theo bảng.

### Buổi 10. Nếu thì, không thì

**Mục tiêu:** Con chơi theo luật có hai nhánh.

**Khởi động:** Trò "nếu trời mưa thì che đầu, không thì đội mũ".

**Bài mới:**

- Điều kiện là câu hỏi trả lời được đúng hay sai.
- Đúng thì làm việc này, sai thì làm việc kia.

**Luyện tập: Thẻ may rủi**

1. Làm 10 thẻ hai màu đỏ, xanh.
2. Luật: nếu thẻ đỏ thì con được 1 điểm, không thì bố mẹ được.
3. Lật từng thẻ, làm đúng luật.
4. Từ 9 tuổi: ghi số lên thẻ, thêm nhánh "không thì nếu số lớn hơn 5".

**Xem lại:** Đổi luật thì ai được nhiều điểm hơn?

**Việc về nhà:** Nói 2 câu "nếu… thì…" về việc ở nhà.

**Hay nhầm:** Làm cả hai nhánh. Sửa: hỏi câu điều kiện trước, rồi chỉ chọn một.

**Xong khi:** Con áp đúng luật cho cả 10 thẻ.

### Buổi 11. Chia việc lớn thành việc nhỏ

**Mục tiêu:** Con tách một nhiệm vụ thành 3 phần và lên kế hoạch trò chơi.

**Khởi động:** Dọn bàn học gồm những việc nhỏ nào? Kể ra.

**Bài mới:**

- Việc lớn dễ làm hơn khi chia thành phần.
- Làm và thử từng phần rồi mới ghép.

**Luyện tập: Thiết kế trò giải cứu**

1. Con chọn câu chuyện, ví dụ đưa thú bông về nhà.
2. Chia 3 phần: đi tới, nhặt đồ, quay về.
3. Viết lệnh và thử từng phần.
4. Thêm một luật "nếu gặp ghế thì rẽ".

**Xem lại:** Phần nào hay hỏng nhất?

**Việc về nhà:** Chuẩn bị thẻ và đồ cho buổi cuối.

**Hay nhầm:** Viết một hàng lệnh rất dài rồi mới thử. Sửa: xong mỗi phần thì chạy ngay.

**Xong khi:** Ba phần đều chạy được riêng.

### Buổi 12. Kiểm tra cuối cấp: trò chơi của con

**Loại buổi:** Kiểm tra

**Mục tiêu:** Con ghép lại thành trò chơi, người khác chơi được theo bản viết.

**Khởi động:** Đọc lại luật và ký hiệu.

**Bài mới:**

- Chương trình tốt thì người khác đọc và làm theo được.
- Nghe người chơi nói chỗ khó hiểu rồi sửa.

**Luyện tập: Mời cả nhà chơi**

1. Ghép 3 phần thành một hàng lệnh.
2. Bé 5–6 tuổi: ra lệnh 5 bước, sửa 1 lỗi.
3. Từ 7 tuổi: dùng "lặp lại" và "nếu… thì…".
4. Từ 9 tuổi: đưa bản viết cho người khác làm, so 2 cách và chọn cách ngắn hơn.

**Xem lại:** So với buổi đầu, giờ con ra lệnh khác thế nào?

**Việc về nhà:** Dạy trò này cho một người bạn hoặc người thân.

**Hay nhầm:** Nhắc miệng thay cho bản viết. Sửa: im lặng xem, chỗ nào người chơi kẹt thì viết thêm.

**Xong khi:** Người chơi tới đích theo bản viết của con.

## Nguồn

**Phần AI soạn:** Trò chơi cụ thể, lưới, mức theo tuổi, buổi chia việc, buổi kiểm tra, số phút và số tuần.

**Kiểm nguồn:** Khóa chính có bài không máy tính, ghi 15–30 phút; cấp đầu cho 4–6 tuổi, bài cấp hai không đọc thấy tuổi. Ghép hai cấp đầu thành 12 buổi, bỏ bài không hợp chủ đề. Mới đọc được một phần file. Khóa chính do agent soạn mở, agent chính chưa mở lại.

### Khóa học

| Khóa | Vai trò | Lấy gì |
|---|---|---|
| [CS Fundamentals, bài không máy tính, Code.org](https://code.org/curriculum/docs/k-5/complete.pdf) | Khóa chính | Thứ tự: bản đồ, di chuyển, thuật toán, giấy ô, tiếp sức, lặp, sự kiện, điều kiện. Thời lượng mỗi bài. |
| [Unplugged CS, San Francisco Unified School District](https://www.sfusd.edu/es/node/16700) | Đối chiếu | Chuỗi động tác bằng ký hiệu, chia việc thành phần, bài 30–35 phút. |
| [Kidbots, CS Unplugged](https://www.csunplugged.org/en/topics/kidbots/unit-plan/) | Đối chiếu | Trò điều khiển "robot người" theo nhóm tuổi. |

### Nguồn khác

- [Tim Bell, Wikipedia](https://en.wikipedia.org/wiki/Tim_Bell_(computer_scientist))
