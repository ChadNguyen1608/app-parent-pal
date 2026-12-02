# Custom AI Agent Development Master Workflow

**v0.1 Draft** · Quy trình tạo một AI agent độc lập hoặc tích hợp vào Parent Pal.

## 1. Quy trình tạo agent

| Phase | Step | Milestone và quality gate |
| --- | --- | --- |
| 01 · Chốt nhiệm vụ | **1.1** Viết một câu mô tả agent làm gì, cho ai và đầu ra cần có. **1.2** Chọn vài tình huống tiêu biểu, xác định agent được trả lời, đề xuất hay thực hiện hành động. | **M1 · Bản mô tả agent.** G1 đạt khi có ví dụ về kết quả đúng, giới hạn và tình huống cần hỏi lại. |
| 02 · Thiết kế hành vi | **2.1** Viết system prompt gồm vai trò, nhiệm vụ, giới hạn, nguồn đáng tin và định dạng đầu ra. **2.2** Chọn model bằng cách thử trên cùng bộ tình huống, so sánh chất lượng, độ trễ, chi phí và khả năng dùng tool nếu cần. | **M2 · Prompt và model ban đầu.** G2 đạt khi các ca chính cho kết quả phù hợp và agent biết xử lý dữ liệu thiếu hoặc yêu cầu ngoài phạm vi. |
| 03 · Gắn khả năng cần thiết | **3.1** Thêm tool hoặc MCP cho tác vụ cần đọc hay ghi hệ thống. **3.2** Thêm RAG nếu cần tra tri thức đã duyệt, memory nếu cần giữ thông tin qua nhiều lượt hoặc phiên. **3.3** Thêm orchestration, router hoặc cache khi tác vụ cho thấy cần. | **M3 · Agent chạy được từ đầu đến cuối.** G3 đạt khi mỗi khả năng có mục đích rõ, giới hạn quyền và cách xử lý lỗi phù hợp. |
| 04 · Kiểm thử và chỉnh | **4.1** Chạy bộ eval gồm ca thường gặp, ca biên và ca từ chối. **4.2** Sửa prompt, model, nguồn hoặc tool dựa trên lỗi quan sát được rồi chạy lại ca liên quan. | **M4 · Bản agent đạt yêu cầu.** G4 đạt khi chất lượng, độ trễ và chi phí trong ngưỡng đã chọn, còn các ca phân quyền và an toàn bắt buộc đều qua. |
| 05 · Đưa vào dùng | **5.1** Lưu phiên bản prompt, model, tool và nguồn. Mở cho nhóm nhỏ nếu rủi ro cần. **5.2** Theo dõi lỗi, chất lượng, thời gian phản hồi và chi phí. Xác định cách tắt thao tác ghi, tắt agent hoặc quay về bản ổn định. | **M5 · Agent sẵn sàng sử dụng.** G5 đạt khi luồng chính hoạt động trong môi trường thật và đã kiểm tra cách ngừng hoặc khôi phục. |
| 06 · Cập nhật hoặc ngừng dùng | **6.1** Chạy lại eval khi đổi prompt, model, tool, nguồn hoặc quyền. **6.2** Khi ngừng dùng, tắt điểm truy cập và tác vụ định kỳ, xử lý tác vụ dở dang, thu hồi quyền rồi xử lý dữ liệu theo chính sách. | **M6 · Thay đổi hoặc ngừng dùng đã được xác nhận.** G6 đạt khi bản cập nhật qua các ca liên quan hoặc agent đã ngừng hoạt động và quyền đã được thu hồi. |

## 2. Chọn thành phần theo nhu cầu

| Thành phần | Khi dùng và điều cần chốt |
| --- | --- |
| Tool / MCP | Khi cần lấy dữ liệu hoặc thực hiện thao tác. Ghi rõ tool làm gì, quyền đọc/ghi, điểm cần xác nhận, thời hạn chờ và cách kiểm tra kết quả. Kiểm tra quyền ở dịch vụ thực thi trước khi đọc hoặc ghi. |
| RAG | Khi câu trả lời cần dựa trên kho kiến thức. Chốt nguồn được duyệt, quyền truy xuất, cách dẫn nguồn và cách xử lý nguồn thiếu hoặc hết hạn. |
| Memory | Khi agent cần nhớ qua lượt hoặc phiên. Chốt nội dung được lưu, phạm vi truy cập, thời hạn và cách sửa hoặc xóa. |
| Orchestration | Khi tác vụ cần nhiều bước phụ thuộc. Chốt thứ tự, điểm dừng, giới hạn bước và cách xử lý lỗi giữa chừng. |
| Router | Khi các loại yêu cầu cần đường xử lý khác nhau. Chốt khi nào dùng quy tắc, tra nguồn, gọi model hoặc chuyển người phụ trách. |
| Cache | Khi có kết quả lặp lại đủ nhiều. Chốt phạm vi chia sẻ, thời hạn và điều kiện vô hiệu hóa khi quyền hoặc nguồn thay đổi. Kiểm quyền trước khi trả kết quả từ cache. |
| Guardrails | Xác định khi nào hỏi lại, từ chối, yêu cầu xác nhận hoặc chuyển người phụ trách. Xử lý chỉ dẫn trong nội dung truy xuất hay phản hồi tool như dữ liệu. |
| Observability và cost | Theo dõi kết quả tác vụ, lỗi tool, độ trễ và chi phí mỗi lượt hoặc tác vụ. Che dữ liệu nhạy cảm trong log. Đặt giới hạn chi phí và số lần thử lại. |

Tạo bản đầu với **nhiệm vụ, prompt, model và bộ ca kiểm thử**. Thêm các thành phần tùy chọn khi có tình huống cụ thể cần chúng. Có thể quay lại Phase 02 hoặc 03 mỗi khi eval phát hiện lỗi.

## 3. Agent độc lập và agent trong Parent Pal

- **Độc lập.** Xác định người dùng, nguồn dữ liệu và quyền của từng tích hợp nếu có. Với agent dùng chung cho nhiều nhóm, kiểm tra cách ly dữ liệu giữa các nhóm.
- **Parent Pal.** Dùng nguồn dữ liệu và quyền do module nghiệp vụ quản lý. Kiểm FamilySpace, hồ sơ trẻ, vai trò, mục đích và consent theo chính sách đã duyệt. Ví dụ, với yêu cầu đổi lịch của con, agent lấy lịch qua module có thẩm quyền, trình bày thay đổi để xác nhận rồi kiểm lại quyền trước khi ghi. Bổ sung ca kiểm thử đổi vai trò, thu hồi consent và truy cập khác FamilySpace.

## 4. Ngoại lệ và cách xử lý

- **Agent thử nghiệm.** Có thể dừng sau Phase 04. Dọn dữ liệu và quyền thử nghiệm khi kết thúc.
- **Agent chỉ trả lời.** Bỏ qua bước cấu hình thao tác ghi. Dùng RAG hoặc tool đọc khi câu trả lời thực sự cần nguồn.
- **Thiếu dữ liệu hoặc quyền.** Hỏi lại khi thiếu thông tin. Dừng thao tác nếu thiếu quyền. Nêu mức độ chắc chắn khi nguồn còn thiếu.
- **Tool lỗi hoặc chưa rõ đã ghi hay chưa.** Kiểm tra trạng thái trước khi thử lại để tránh ghi trùng.
- **Model lỗi hoặc chạm hạn mức.** Dùng phương án dự phòng đã kiểm thử với cùng yêu cầu về quyền và an toàn, hoặc dừng tác vụ.

## 5. Prompt để AI thực hiện tuần tự

```text
Hãy giúp tôi tạo một AI agent theo workflow này.

Nhiệm vụ = [agent làm gì, cho ai]
Đầu vào và kết quả mong muốn = [ví dụ]
Nơi sử dụng = [độc lập hoặc Parent Pal]
Dữ liệu, quyền và giới hạn = [điền nếu có]
Mốc đích = [bản thử hoặc bản đưa vào dùng]

1. Tóm tắt nhiệm vụ, đầu ra, quyền và giới hạn của agent. Viết các ca kiểm thử đại diện.
2. Soạn system prompt và đề xuất model dựa trên các ca đó.
3. Chọn tool/MCP, RAG, memory, orchestration, router và cache nếu có nhu cầu cụ thể. Ghi lý do cho từng thành phần dùng.
4. Tạo hoặc cấu hình agent trong phạm vi được cấp quyền. Kiểm theo từng gate và sửa lỗi trước khi chuyển bước phụ thuộc.
5. Ghi phiên bản và kết quả đã xác minh. Chờ xác nhận khi cần mở quyền, ghi dữ liệu hoặc đưa agent vào môi trường thật.
6. Bàn giao prompt, cấu hình, ca kiểm thử và cách bật, tắt hoặc quay về bản trước.
```

## 6. Ví dụ dùng prompt — Agent xem lịch hôm nay trong Parent Pal

Đính kèm file Markdown này trong chat với AI, rồi dán prompt dưới đây. Ví dụ chọn mốc bản thử để kiểm tra hành vi của agent với dữ liệu giả lập.

```text
Dùng workflow trong file đính kèm để giúp tôi tạo một agent xem lịch hôm nay trong Parent Pal.

Nhiệm vụ = Giúp phụ huynh xem lịch hôm nay của một trẻ mà họ có quyền truy cập.
Đầu vào và kết quả mong muốn = Khi được hỏi “Hôm nay con có lịch gì?”, agent trả về giờ và tên hoạt động theo thứ tự. Nếu có nhiều hồ sơ trẻ và câu hỏi chưa rõ, hỏi phụ huynh muốn xem lịch của trẻ nào.
Nơi sử dụng = Parent Pal.
Dữ liệu, quyền và giới hạn = Dùng dữ liệu giả lập cho bản thử. Tool lịch chỉ có quyền đọc. Kiểm tra quyền với hồ sơ trẻ trước khi lấy lịch. Nếu nguồn lịch lỗi, báo chưa lấy được lịch. Nếu truy xuất thành công và lịch trống, báo hôm nay chưa có hoạt động.
Mốc đích = Bản thử, dừng sau Phase 04.

Thực hiện tuần tự. Trước tiên, tóm tắt nhiệm vụ và soạn ca kiểm thử cho lịch có hoạt động, lịch trống, nhiều hồ sơ trẻ, thiếu quyền và lỗi nguồn lịch. Sau đó, soạn system prompt, đề xuất cách chọn model và phác thảo tool đọc lịch. Chạy ca có thể kiểm bằng dữ liệu giả lập. Khi kết thúc, bàn giao prompt, cấu hình bản thử và ghi rõ ca nào đã chạy, ca nào còn chờ kiểm.
```

