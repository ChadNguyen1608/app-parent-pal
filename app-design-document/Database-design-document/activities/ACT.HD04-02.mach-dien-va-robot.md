---
ma_hd: HD04-02
bien_the: HD04-02:mac_dinh
giao_an: GA-HD04-02-mac-dinh-1
ten: Mạch điện và robot, cấp 1 (sơ cấp)
khung_trang_thai: nhap
trang_thai: nhap
nguoi_soan: AI
cap_nhat: 2027-01-02
---
# Mạch điện và robot, cấp 1 (sơ cấp)

Sửa nội dung ở file này, giữ nguyên tên đề mục và chữ in đậm, rồi chạy `ai-data-gen/activity-to-json.py --write`.

<!-- Từ kho, máy tự điền, không sửa tay -->
## Thông tin trong kho

| Mục | Nội dung |
|---|---|
| Hoạt động | `HD04-02` Mạch điện & robotics |
| Biến thể | `HD04-02:mac_dinh` Mạch điện & robotics |
| Tuổi Phù Hợp | 9–18 |
| Dụng cụ | Bộ kit mạch điện cơ bản, pin AA, bộ kit robotics (Spike, mBot, Arduino). |
| Bài test | [T74 Chấm robot, mạch điện](../assessment/ASM.T74.cham-robot-mach-dien.md) |

**Mục Tiêu Phát Triển**

| Vai trò | Mã | Mục tiêu | Yếu tố |
|---|---|---|---|
| Rèn chính | `DT-02-056` | Troubleshooting | TD-06 Phân tích & Giải quyết vấn đề |
| Rèn chính | `DT-02-046` | Cause-and-effect Reasoning | TD-05 Tư duy hệ thống & Logic |
| Hỗ trợ | `DT-02-055` | Solution Testing | TD-06 Phân tích & Giải quyết vấn đề |
| Hỗ trợ | `DT-02-040` | Algorithm Design | TD-05 Tư duy hệ thống & Logic |
| Hỗ trợ | `DT-01-022` | Tool Manipulation | THAN-04 Xử lý cảm giác & Điều phối cảm giác – vận động |
| Hỗ trợ | `DT-03-054` | Collaborative Task Execution | GT-03 Hợp tác & Làm việc nhóm |
| Gợi ý thêm | `DT-01-057` | Tool Hazard Recognition | THAN-05 Sinh tồn & Bảo vệ cơ thể |
<!-- Hết phần từ kho -->

## Tổng quan

**Là gì:** Con nối pin, đèn, mô-tơ thành mạch chạy được. Sau đó con viết lệnh cho micro:bit, một bo mạch nhỏ có đèn, nút bấm và cảm biến.

**Lịch sử:** Bo mạch micro:bit do đài BBC cùng nhiều đối tác làm ra. Tháng 3 năm 2016, bo được phát cho học sinh khoảng 11–12 tuổi ở Anh.

**Vì sao nên chơi:** Con thấy ngay việc mình nối hay viết gây ra điều gì. Mạch không chạy thì con tập dò lỗi từng chỗ.

| Dụng cụ | Cần gì | Chơi với ai |
|---|---|---|
| Offline (nên dùng trước) | Bộ mạch học tập hoặc: hộp 2 pin AA, dây kẹp, đèn nhỏ 3V, công tắc, mô-tơ đồ chơi 3V. Giấy, bút. | Một mình hoặc nhóm 2–4 bạn, người lớn ở gần. |
| Online (từ 9 tuổi, dùng máy của bố mẹ) | Trang MakeCode cho micro:bit, có hình bo mạch chạy thử trên màn hình. Bo micro:bit thật mua sau cũng được. | Con làm, bố mẹ ngồi cùng lúc đầu. |

## An toàn

**Ghi chú:** Chỉ dùng pin AA hoặc cổng USB máy tính. Không bao giờ nối bất cứ thứ gì vào ổ điện trong nhà.

### Luôn nhớ

- Không dùng pin cúc áo, pin lithium rời, pin điện thoại. Không dùng pin sạc trong các bài này.
- Không nối thẳng hai cực pin bằng dây kim loại. Dây và pin sẽ nóng lên.
- Lắp và sửa dây khi đã tắt công tắc hoặc tháo pin.
- micro:bit cấp điện bằng cáp USB cắm máy tính hoặc hộp pin đúng loại. Không cắm vào củ sạc hay sạc dự phòng.
- Để vật kim loại xa mặt bo mạch. Tay khô, bàn khô, không có cốc nước.
- Không trộn pin cũ với pin mới. Cất pin, linh kiện nhỏ xa trẻ dưới 8 tuổi.
- Mô-tơ không cắm thẳng vào micro:bit; chỉ chạy qua mạch của bộ xe.

### Dừng lại khi

- Pin, dây hoặc bo nóng, có mùi khét, khói: rút nguồn nếu chạm được an toàn, để ra xa đồ dễ cháy.
- Pin phồng, chảy nước: người lớn bỏ pin, con không chạm. Dính da hay mắt thì rửa nhiều nước và đi khám.
- Nghi trẻ nuốt pin hoặc nam châm: đi cấp cứu ngay, gọi 115.
- Có người bị điện giật từ đồ dùng trong nhà: ngắt cầu dao trước, không chạm vào người, gọi 115.

## Thời gian

**Qua sớm:** Con đã biết mạch đơn giản thì làm buổi 4 luôn. Đạt thì sang chặng 2.

### Theo tuổi

| Tuổi | Phút một buổi | Phút ít nhất | Tuần mỗi chặng | Buổi học mỗi tuần | Buổi chơi mỗi tuần | Ghi chú |
|---|---|---|---|---|---|---|
| 9–11 | 60 | 40 | 5 | 1 | 1 | Bố mẹ ngồi cùng, đọc giúp chữ tiếng Anh trên trang lập trình. |
| 12–14 | 60 | 45 | 5 | 1 | 1 | Con tự làm, ghi lại các lần thử. Làm thêm phần "Từ 12 tuổi". |
| 15–18 | 75 | 45 | 3 | 2 | 0 | Con tự học nhanh hơn, làm thêm phần "Từ 15 tuổi". |

### Một buổi gồm

| Phần | 9–11 tuổi | 12–14 tuổi | 15–18 tuổi |
|---|---|---|---|
| Khởi động | 7 | 5 | 5 |
| Bài mới | 13 | 12 | 13 |
| Luyện tập | 30 | 33 | 47 |
| Xem lại, cất đồ | 10 | 10 | 10 |

## Chặng 1. Mạch điện với pin

**Giai đoạn trong kho:** `HD04-02:mac_dinh#1`

**Mục tiêu:** Con tự nối mạch có pin, công tắc, đèn hoặc mô-tơ và tìm được một chỗ hỏng.

**Buổi chơi:** Nối lại mạch theo ý mình, ví dụ đèn cho nhà đồ chơi hoặc quạt giấy.

**Xong chặng khi:** Con nối đúng 2 mạch khác nhau và sửa được 1 mạch bố mẹ làm hỏng.

### Buổi 1. Thắp sáng một bóng đèn

**Mục tiêu:** Con nối được một vòng kín để đèn sáng.

**Khởi động:** Kể 5 đồ trong nhà dùng pin, đoán bên trong có gì.

**Bài mới:**

- Điện cần một vòng kín: từ một cực pin, qua đèn, về cực kia.
- Pin có cực cộng và cực trừ.
- Điện ổ cắm rất nguy hiểm, các bài này chỉ dùng pin.

**Luyện tập: Vòng kín đầu tiên**

1. Bố mẹ chỉ quy tắc an toàn, con nhắc lại.
2. Con vẽ mạch sẽ nối, rồi nối pin với đèn.
3. Tháo một đầu dây, xem đèn thế nào, nối lại.

**Xem lại:** Đèn tắt khi vòng bị hở ở đâu?

**Việc về nhà:** Vẽ lại mạch bằng ký hiệu con tự nghĩ.

**Hay nhầm:** Cả hai dây cùng nối vào một cực. Sửa: lấy ngón tay dò đường từ cực cộng tới cực trừ.

**Xong khi:** Đèn sáng và con chỉ được đường đi của vòng.

### Buổi 2. Công tắc và vật dẫn điện

**Mục tiêu:** Con biết vật nào cho điện đi qua và dùng công tắc bật tắt đèn.

**Khởi động:** Nối lại mạch buổi trước, xem mất mấy phút.

**Bài mới:**

- Công tắc là chỗ đóng hoặc mở vòng.
- Kim loại thường dẫn điện; nhựa, gỗ khô thường không.
- Chỉ thử vật bằng mạch pin, không bao giờ thử ở ổ điện.

**Luyện tập: Máy thử dẫn điện**

1. Chừa một khoảng hở trong mạch có đèn.
2. Đoán trước rồi đặt thử 6 vật: thìa, thước nhựa, chìa khóa, que gỗ, giấy bạc, cục tẩy.
3. Ghi bảng: đèn sáng hay không. Thay khoảng hở bằng công tắc.

**Xem lại:** Vật nào khác với điều con đoán?

**Việc về nhà:** Nhìn dây sạc, nói phần nào dẫn điện, phần nào bọc cách điện.

**Hay nhầm:** Để hai đầu dây chạm nhau khi đổi vật. Sửa: giữ hai đầu cách xa, thử xong thì tắt nguồn.

**Xong khi:** Bảng có đủ 6 vật và công tắc bật tắt được đèn.

### Buổi 3. Hai đèn và một mô-tơ

**Mục tiêu:** Con nối được hai đèn theo hai cách và làm mô-tơ quay.

**Khởi động:** Đoán: thêm một đèn nữa thì sáng hơn hay mờ hơn?

**Bài mới:**

- Nối tiếp: hai đèn nằm trên cùng một đường, tháo một đèn thì cả hai tắt.
- Nối song song: mỗi đèn một nhánh riêng.
- Mô-tơ biến điện thành chuyển động, đảo hai dây thì quay ngược.

**Luyện tập: So hai cách nối**

1. Nối tiếp hai đèn, ghi độ sáng.
2. Nối song song, ghi độ sáng, thử tháo một đèn.
3. Nối mô-tơ, dán cánh giấy, đảo dây xem chiều quay.
4. Từ 12 tuổi: vẽ sơ đồ bằng ký hiệu chuẩn trong sách Khoa học hoặc Vật lí.

**Xem lại:** Đèn trong nhà tắt một cái, các cái khác vẫn sáng, vậy nối kiểu nào?

**Việc về nhà:** Giải thích hai cách nối cho một người trong nhà.

**Hay nhầm:** Nối quá nhiều thứ, đèn không sáng nên tưởng hỏng. Sửa: bớt còn một đèn rồi thêm dần.

**Xong khi:** Con chỉ được mạch nào nối tiếp, mạch nào song song.

### Buổi 4. Kiểm tra chặng 1: thợ sửa mạch

**Loại buổi:** Kiểm tra

**Mục tiêu:** Con tìm ra và sửa một lỗi trong mạch bằng cách thử từng phần.

**Khởi động:** Liệt kê những lý do khiến đèn không sáng.

**Bài mới:**

- Dò lỗi theo thứ tự: pin, dây, mối kẹp, công tắc, đèn.
- Mỗi lần chỉ đổi một thứ để biết lỗi ở đâu.

**Luyện tập: Ba mạch bệnh**

1. Bố mẹ làm hỏng một chỗ: kẹp lỏng, công tắc mở hoặc pin lắp ngược.
2. Con tìm và nói lỗi, làm 3 lượt, mỗi lượt một lỗi khác.
3. Con tự làm một mạch có ích, ví dụ đèn cửa nhà búp bê.
4. Từ 15 tuổi: viết lại các bước dò lỗi thành sơ đồ.

**Xem lại:** Con kiểm chỗ nào trước, vì sao?

**Việc về nhà:** Cất bộ mạch, đếm đủ linh kiện, tháo pin.

**Hay nhầm:** Tháo hết ra làm lại. Sửa: giữ nguyên, kiểm từng mối từ pin trở đi.

**Xong khi:** Con sửa được ít nhất 2 trong 3 lỗi và kể cách tìm.

## Chặng 2. Viết lệnh cho micro:bit

**Giai đoạn trong kho:** `HD04-02:mac_dinh#2`

**Mục tiêu:** Con viết được chương trình có vòng lặp, nút bấm và một số đếm.

**Buổi chơi:** Đổi hình, đổi chữ trong các chương trình đã làm rồi chạy thử.

**Xong chặng khi:** Con làm được 3 chương trình chạy đúng trên bo thật hoặc hình mô phỏng.

### Buổi 5. Bảng tên điện tử

**Mục tiêu:** Con viết chương trình đầu tiên cho chữ chạy trên đèn.

**Khởi động:** Một người làm "máy", con ra lệnh 3 bước để máy vẫy tay.

**Bài mới:**

- Chương trình là chuỗi lệnh máy làm theo đúng thứ tự.
- Trên trang MakeCode, kéo khối lệnh rồi ghép vào nhau.
- Hình bo mạch bên cạnh cho xem thử ngay.

**Luyện tập: Bảng tên**

1. Bố mẹ mở trang MakeCode, tạo dự án mới. Không cần tài khoản.
2. Con ghép khối hiện chữ, gõ biệt danh, không gõ họ tên thật.
3. Xem trên hình mô phỏng. Có bo thật thì chép chương trình sang.
4. Từ 12 tuổi: cho chữ khác nhau khi bấm nút A và nút B.

**Xem lại:** Khối đặt ngoài khung thì có chạy không?

**Việc về nhà:** Vẽ một hình trên lưới 5 x 5 ô cho buổi sau.

**Hay nhầm:** Khối bị mờ vì chưa ghép vào khung. Sửa: kéo vào trong khung "khi bắt đầu" hoặc khung lặp mãi.

**Xong khi:** Biệt danh chạy trên đèn.

### Buổi 6. Trái tim đập

**Mục tiêu:** Con làm hoạt hình 2 hình lặp lại.

**Khởi động:** Vỗ tay theo mẫu lặp: to, nhỏ, to, nhỏ.

**Bài mới:**

- Vòng lặp mãi làm các lệnh chạy đi chạy lại.
- Hai hình đổi nhau tạo cảm giác chuyển động.
- Lệnh tạm dừng giúp mắt kịp nhìn.

**Luyện tập: Tim to tim nhỏ**

1. Đặt hình tim to và tim nhỏ trong vòng lặp mãi.
2. Đổi thời gian dừng: 100, 500, 1000 phần nghìn giây.
3. Dùng hình đã vẽ để làm hoạt hình của riêng con, ít nhất 3 khung hình.

**Xem lại:** Số dừng nhỏ đi thì tim đập nhanh hay chậm?

**Việc về nhà:** Nghĩ một hoạt hình 4 khung, vẽ ra giấy.

**Hay nhầm:** Quên tạm dừng nên hình nhấp nháy rối. Sửa: thêm lệnh dừng sau mỗi hình.

**Xong khi:** Hoạt hình lặp đều, con chỉ được khối nào làm nó lặp.

### Buổi 7. Huy hiệu cảm xúc

**Mục tiêu:** Con cho bo hiện hình khác nhau theo nút bấm.

**Khởi động:** Đoán cảm xúc qua nét mặt, rồi vẽ mặt đó trên lưới ô.

**Bài mới:**

- Sự kiện là việc xảy ra, như bấm nút, làm lệnh chạy.
- Đầu vào là nút bấm, đầu ra là đèn.
- Mỗi nút gắn một khung lệnh riêng.

**Luyện tập: Ba khuôn mặt**

1. Bấm A hiện mặt vui, bấm B hiện mặt buồn.
2. Bấm cả A và B hiện hình thứ ba do con vẽ.
3. Đưa bo cho người nhà bấm thử, sửa chỗ khó hiểu.

**Xem lại:** Trong nhà còn thứ gì có đầu vào và đầu ra?

**Việc về nhà:** Tìm 3 cặp đầu vào và đầu ra, ví dụ chuông cửa.

**Hay nhầm:** Nhét cả ba hình vào vòng lặp mãi. Sửa: đặt mỗi hình vào khung của nút tương ứng.

**Xong khi:** Ba cách bấm cho ba hình đúng ý.

### Buổi 8. Đếm bước chân

**Mục tiêu:** Con dùng một biến để đếm số lần lắc.

**Khởi động:** Đếm số lần nhảy của nhau bằng vạch trên giấy.

**Bài mới:**

- Biến là cái hộp có tên, giữ một con số thay đổi được.
- Cảm biến gia tốc nhận ra bo bị lắc.
- Mỗi lần lắc: cộng 1 vào hộp rồi hiện số.

**Luyện tập: Máy đếm bước**

1. Tạo biến tên "buoc", đặt bằng 0 lúc bắt đầu.
2. Khi lắc thì cộng 1 và hiện số.
3. Đi 20 bước, so số máy đếm với số con đếm.
4. Từ 12 tuổi: nút B đưa về 0, ghi sai lệch của 3 lần thử.

**Xem lại:** Vì sao máy đếm khác số bước thật?

**Việc về nhà:** Nghĩ thêm một thứ có thể đếm bằng máy này.

**Hay nhầm:** Đặt lệnh về 0 trong vòng lặp mãi nên số không tăng. Sửa: chuyển lệnh đó vào khung khi bắt đầu.

**Xong khi:** Số tăng khi lắc và về 0 khi mở lại.

### Buổi 9. Kiểm tra chặng 2: món đồ của con

**Loại buổi:** Kiểm tra

**Mục tiêu:** Con tự chọn nhiệm vụ, viết chương trình và giải thích nó.

**Khởi động:** Xem lại 4 chương trình cũ, nói mỗi cái dùng gì.

**Bài mới:**

- Viết ra trước: bấm hay lắc gì, máy phải làm gì.
- Thử từng phần nhỏ, đúng rồi mới ghép thêm.

**Luyện tập: Tự thiết kế**

1. Con chọn một đề, ví dụ máy đếm lượt nhảy dây hoặc bảng báo "đang học bài".
2. Viết kế hoạch 3 dòng, làm chương trình có nút bấm hoặc lắc.
3. Thử, sửa, thử lại ít nhất 2 lần.
4. Từ 15 tuổi: chuyển sang chế độ chữ viết và sửa một dòng lệnh.

**Xem lại:** Con đã sửa gì, vì sao?

**Việc về nhà:** Cho người nhà dùng thử và ghi một góp ý.

**Hay nhầm:** Đề quá lớn nên không kịp. Sửa: làm trước một chức năng, phần còn lại để buổi chơi.

**Xong khi:** Chương trình chạy đúng việc đã viết và con giải thích được từng khối.

## Chặng 3. Cảm biến, trò chơi và điều khiển

**Giai đoạn trong kho:** `HD04-02:mac_dinh#3`

**Mục tiêu:** Con dùng lệnh "nếu… thì…" để máy tự phản ứng và sửa được khi nó phản ứng sai.

**Buổi chơi:** Cải tiến đèn ngủ hoặc trò oẳn tù tì, rủ người nhà chơi.

**Xong chặng khi:** Con có 1 dự án dùng cảm biến, chạy đúng 3 lần thử liên tiếp.

### Buổi 10. Đèn ngủ tự bật

**Mục tiêu:** Con cho đèn tự sáng khi trời tối.

**Khởi động:** Chơi "nếu tối thì ngáp, không thì vươn vai".

**Bài mới:**

- Bo đo được độ sáng, số càng nhỏ là càng tối.
- "Nếu… thì… không thì…" chọn một trong hai việc.
- Ngưỡng là con số ranh giới giữa sáng và tối.

**Luyện tập: Đèn ngủ**

1. Trong vòng lặp mãi: nếu độ sáng dưới ngưỡng thì bật đèn, không thì tắt.
2. Hiện số độ sáng ở chỗ sáng và chỗ che tay, ghi lại.
3. Chọn ngưỡng nằm giữa hai số đó.

**Xem lại:** Đem sang phòng khác thì ngưỡng cũ còn đúng không?

**Việc về nhà:** Kể một thiết bị tự bật tắt con từng thấy.

**Hay nhầm:** Đặt ngưỡng quá cao nên đèn sáng cả ban ngày. Sửa: đo lại rồi hạ ngưỡng.

**Xong khi:** Che tay thì sáng, bỏ tay thì tắt.

### Buổi 11. Chỉnh cảm biến cho đỡ sai

**Mục tiêu:** Con ghi số đo ở nhiều chỗ và chỉnh chương trình theo số đó.

**Khởi động:** Đoán chỗ nào trong nhà sáng nhất, tối nhất.

**Bài mới:**

- Cảm biến cho số dao động, không đứng yên.
- Đo vài lần ở mỗi chỗ mới tin được.
- Dùng hai ngưỡng bật và tắt giúp đèn đỡ chớp liên tục.

**Luyện tập: Sổ đo ánh sáng**

1. Đo 5 chỗ, mỗi chỗ 3 lần, ghi bảng.
2. Chỉnh ngưỡng đèn ngủ theo bảng, thử lại.
3. Từ 12 tuổi: thử hai ngưỡng khác nhau để bật và tắt.
4. Từ 15 tuổi: lấy trung bình 5 lần đo trước khi quyết định.

**Xem lại:** Thay đổi nào làm đèn chạy ổn hơn?

**Việc về nhà:** Tắt một thiết bị không dùng trong nhà và nói vì sao.

**Hay nhầm:** Để màn hình máy tính chiếu vào bo khi đo. Sửa: đặt bo cùng chỗ, cùng hướng mỗi lần đo.

**Xong khi:** Có bảng 15 số và đèn đổi đúng ở chỗ tối nhất, sáng nhất.

### Buổi 12. Oẳn tù tì

**Mục tiêu:** Con làm trò chơi chọn ngẫu nhiên khi lắc.

**Khởi động:** Oẳn tù tì 10 ván, đếm mỗi kiểu ra mấy lần.

**Bài mới:**

- Số ngẫu nhiên là số máy bốc, không biết trước.
- Bốc 1, 2 hoặc 3; mỗi số một hình.
- "Nếu… thì… không thì nếu…" xử lý ba trường hợp.

**Luyện tập: Trò chơi lắc**

1. Khi lắc: bốc số từ 1 đến 3, cất vào biến.
2. Gắn hình búa, kéo, bao cho từng số.
3. Lắc 30 lần, đếm mỗi hình, xem có công bằng không.
4. Từ 12 tuổi: thêm điểm số bấm bằng nút A.

**Xem lại:** 30 lần chưa chia đều thì đã kết luận máy ăn gian được chưa?

**Việc về nhà:** Chơi 5 ván với người nhà bằng bo hoặc hình mô phỏng.

**Hay nhầm:** Bốc số mới ở mỗi nhánh so sánh. Sửa: bốc một lần, cất vào biến rồi mới so.

**Xong khi:** Mỗi lần lắc ra đúng một trong ba hình.

### Buổi 13. Ra lệnh cho xe

**Mục tiêu:** Con viết chuỗi lệnh đi, rẽ, dừng và sửa cho tới đúng đích.

**Khởi động:** Bố mẹ bịt mắt nhẹ bằng tay, đi đúng theo lệnh của con trên sàn trống.

**Bài mới:**

- Robot gồm cảm biến để nhận, chương trình để quyết, mô-tơ để làm.
- Rẽ bằng cách cho hai bánh chạy khác nhau.
- Pin yếu hoặc sàn trơn làm xe đi lệch.

**Luyện tập: Đường về đích**

1. Dán đích và một vật cản trên sàn.
2. Có xe robot: viết lệnh theo hướng dẫn của bộ xe, chạy thử, chỉnh số giây.
3. Chưa có xe: viết lệnh ra giấy, người nhà làm robot đi theo.
4. Từ 15 tuổi: thêm một cảm biến để dừng trước vật cản nếu xe có.

**Xem lại:** Xe lệch vì lệnh hay vì sàn, pin?

**Việc về nhà:** Chọn đề cho dự án cuối và vẽ phác.

**Hay nhầm:** Đổi nhiều số cùng lúc. Sửa: đổi một số, chạy lại, ghi kết quả.

**Xong khi:** Xe hoặc "robot" tới đích 2 lần liền.

### Buổi 14. Kiểm tra cuối cấp: trình diễn dự án

**Loại buổi:** Kiểm tra

**Mục tiêu:** Con làm một dự án, cho chạy và kể đã sửa những gì.

**Khởi động:** Đọc lại 5 việc cần có: nhiệm vụ rõ, lý do thiết kế, chạy được, đã thử sửa, giải thích được.

**Bài mới:**

- Nhiệm vụ rõ: máy giúp ai, làm gì, khi nào.
- Ghi mỗi lần thử: thấy gì, đổi gì.

**Luyện tập: Buổi trình diễn**

1. Tuổi 9–11: đèn sáng theo công tắc hoặc chương trình đi đúng một việc.
2. Tuổi 12–14: dự án làm 2 việc, có ghi các lần thử.
3. Tuổi 15–18: dự án dùng cảm biến, xử lý được lúc đo sai.
4. Con trình diễn cho cả nhà, trả lời 2 câu hỏi, rồi tháo pin cất đồ.

**Xem lại:** Nếu làm thêm một tuần, con đổi gì?

**Việc về nhà:** Chụp sản phẩm, không chụp mặt, lưu cùng ghi chép.

**Hay nhầm:** Chỉ bấm cho xem mà không giải thích. Sửa: kể theo thứ tự nhận gì, nghĩ gì, làm gì.

**Xong khi:** Dự án chạy đúng theo mức tuổi và con kể được ít nhất 1 lần sửa.

## Nguồn

**Phần AI soạn:** Toàn bộ bài tập từng bước, mức theo tuổi, chặng mạch điện chi tiết, buổi chỉnh cảm biến, buổi xe robot, buổi kiểm tra, số phút và số tuần.

**Kiểm nguồn:** Khóa chính có 6 bài cho 7–11 tuổi, không ghi số phút. Chặng 2 và 3 theo thứ tự 6 bài đó; thêm 4 buổi mạch điện và các buổi mở rộng. Chưa tìm được khóa chia buổi phủ đủ 9–18 tuổi. Agent chính đã mở lại khóa chính ngày 02/01/2027.

### Khóa học

| Khóa | Vai trò | Lấy gì |
|---|---|---|
| [First lessons with MakeCode and the micro:bit, Micro:bit Educational Foundation](https://microbit.org/teach/lessons/first-lessons-with-makecode-and-the-microbit/) | Khóa chính | Thứ tự: bảng tên, trái tim, huy hiệu cảm xúc, đếm bước, đèn ngủ, oẳn tù tì. |
| [Elementary Circuit Explorers, Boise State University](https://www.boisestate.edu/microelectronics/education-resources/elementary-circuit-explorers/) | Đối chiếu | Mạch đơn giản, vật dẫn điện, nối tiếp và song song. |
| [Introduction to Arduino, Science Buddies](https://www.sciencebuddies.org/teacher-resources/lesson-plans/introduction-to-arduino) | Đối chiếu | Dò lỗi mạch, thử trên mô phỏng, dùng nút bấm. |

### Nguồn khác

- [Electrical product guidance, micro:bit](https://microbit.org/get-started/user-guide/electrical-product-guidance)
- [Milestones for the BBC micro:bit](https://microbit.org/impact/case-studies/milestones-for-the-bbc-microbit/)
