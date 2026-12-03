# Định danh, đăng nhập và Dùng thử Trợ Lý Pal — Business Logic V1.1

- Phiên bản: 1.1 (soạn lại 03/12/2026, thay bản trong commit `92006fb` đã hoàn tác)
- Phase 03 – System Design · Step 08 – Business Logic
- Người soạn: AI. Trạng thái: **chủ sản phẩm đã duyệt 6 điểm ở mục 9 (03/12/2026)**; các mục còn ghi [ĐỀ XUẤT] chưa chốt.
- Quyết định nền: **bỏ đăng nhập khách (Guest)** ở app người lớn; AUTH-Q1 đến AUTH-Q6 chủ sản phẩm duyệt ngày 03/12/2026 (ghi ở D-85).
- Quy ước: **[ĐỀ XUẤT]** là đề xuất của AI, chưa chốt. **[ĐÃ CHỐT AUTH-Dx]** là điểm chủ sản phẩm đã chọn ngày 03/12/2026, xem mục 9.

## 1. Phạm vi

Tài liệu này thay phần đăng nhập và làm quen lần đầu của FamilySpace V1.0, 4.1 v0.7 và 4.2 v0.3 ở mọi chỗ mâu thuẫn. Tài liệu không đổi Seat, license, sức chứa gia đình, dùng thử FamilySpace và giới hạn máy (D-77 đến D-83).

Hai chữ "dùng thử" dễ lẫn, nên tài liệu dùng hai tên riêng:

| Tên | Là gì | Nguồn |
| --- | --- | --- |
| **Dùng thử FamilySpace** | 1 Owner License và 1 Child License khóa, 10 ngày, một lần mỗi FamilySpace, bật từ ngày thứ 3 | D-78, D-82 |
| **Dùng thử Trợ Lý Pal** (AI Trial) | Một số lượt hỏi Pal tư vấn chung cho tài khoản **chưa thuộc** FamilySpace nào | AUTH-Q1–Q6, mục 5 |

## 2. Ba loại định danh

| Loại | Cách đăng nhập | Máy chủ nhận ra bằng gì | Có quyền gì |
| --- | --- | --- | --- |
| Người lớn (Owner, Guardian, người chưa có gia đình) | Email và mã OTP 6 số, không mật khẩu (D-49) | Phiên Supabase không ẩn danh, rồi bảng thành viên và gói | Theo vai trò, gói và mục 4–5 |
| Máy con | Không nhập gì. App tự có một định danh kỹ thuật, rồi ghép với hồ sơ trẻ | Phiên ẩn danh kèm bản ghi ghép máy còn hiệu lực | Chỉ dữ liệu của đúng trẻ đã ghép, theo gói của trẻ |
| Danh tính app (app người lớn hay app con) | Không phải đăng nhập | Không dùng để cấp quyền | Không có. Chỉ để chọn giao diện |

**ID-00.** Máy chủ quyết quyền theo phiên, thành viên, Seat và quyền, không theo tên app hay mã gói cài đặt. Một máy có thể cài cả hai app.

## 3. App người lớn: đăng nhập

| Mã | Quy tắc |
| --- | --- |
| ID-P01 | Trước khi đăng nhập, app chỉ hiện nội dung có sẵn trong app: giới thiệu Pal, lịch mẫu tĩnh, giá tham khảo. **Không gọi API của Parent-Pal, không gửi số liệu đo, không lưu dữ liệu người dùng.** Giá thật kiểm lại lúc mua. |
| ID-P02 | Thao tác đầu tiên cần máy chủ (hỏi Pal, tạo gia đình, nhận lời mời, xem gói để mua) mở màn nhập email và mã OTP 6 số. |
| ID-P03 | **Không có Guest**: không đăng nhập ẩn danh cho người lớn, không mua trước khi đăng nhập, không chuyển dữ liệu từ tài khoản khách, không mật khẩu. |
| ID-P04 | Email đã có tài khoản thì đăng nhập vào đúng tài khoản đó, không tạo tài khoản thứ hai. |
| ID-P05 | Nhà cung cấp (Supabase Auth) tạo bản ghi đăng nhập ngay khi gửi mã. Quy tắc nghiệp vụ: **chưa nhập đúng OTP thì không có phiên, không có quyền gì và không có dòng dữ liệu nào của app**. Bản ghi chưa xác thực quá 24 giờ được dọn [ĐỀ XUẤT]. |
| ID-P06 | OTP 6 số, dùng một lần. Hạn dùng **10 phút** [ĐÃ CHỐT AUTH-D5; mặc định của Supabase là 1 giờ, phải đổi trong cấu hình]. Gửi lại sau ít nhất 60 giây; giới hạn số lần nhập sai và số mã gửi mỗi giờ cho mỗi email. |
| ID-P07 | Phiên được giữ khi đóng app và khởi động lại máy, tự gia hạn khi còn hợp lệ (AUTH-Q4). Chỉ phải đăng nhập lại khi người dùng đăng xuất, phiên bị thu hồi hoặc không khôi phục được. |
| ID-P08 | Ngay sau đăng nhập lần đầu là màn thỏa thuận (D-76). Chưa đồng ý bản hiện hành thì không làm thao tác ghi dữ liệu nào, **kể cả Dùng thử Trợ Lý Pal**. |
| ID-P09 | Đăng nhập Google, Apple để sau MVP, cần quyết định riêng. |

**Giới hạn gửi email.** Mỗi lần đăng nhập mới tốn một email. Gói miễn phí của dịch vụ gửi email có trần số email mỗi ngày, nên trần này cũng là trần số người đăng nhập mới mỗi ngày. Nâng gói là phát sinh chi phí: **quyết trước khi mở cho người dùng ngoài nhóm test** [ĐÃ CHỐT AUTH-D6]; trong giai đoạn test giữ gói hiện có.

## 4. Tài khoản chưa có FamilySpace

| Mã | Quy tắc |
| --- | --- |
| ID-F01 | Tài khoản đã xác thực mà chưa thuộc FamilySpace nào thì không có Seat, không có license. |
| ID-F02 | Tạo FamilySpace hoặc nhận lời mời là thao tác người dùng bấm chủ động. |
| ID-F03 | Tạo hồ sơ trẻ, lập lịch, ghép máy, mua gói và xem dữ liệu gia đình cần thành viên Active và đủ quyền. Mua gói chỉ Owner. |

**Seat trong tài liệu và trong máy chủ.** Tài liệu nghiệp vụ gọi "Seat" là một chỗ trong sức chứa gia đình. Máy chủ hiện không có bảng Seat riêng: sức chứa tính bằng số trẻ và Guardian đang Active, license gắn thẳng với trẻ. Khi tài liệu nói "gán Seat", máy chủ hiểu là tạo hoặc kích hoạt hồ sơ trẻ trong giới hạn sức chứa.

## 5. Dùng thử Trợ Lý Pal

| Mã | Quy tắc |
| --- | --- |
| HT-01 | Một số lượt cố định cho mỗi tài khoản, dùng một lần, **không đặt lại theo ngày hay tháng** (AUTH-Q1). Số lượt: **5** [ĐÃ CHỐT AUTH-D3], đặt trong bảng setting chung (D-81) để đổi không cần sửa mã. |
| HT-02 | Chỉ tư vấn chung: không tạo hồ sơ trẻ, không ghi nhớ gì về trẻ, không lập lịch (AUTH-Q6). |
| HT-03 | Khi tài khoản **đã từng** là thành viên hợp lệ của một FamilySpace, Dùng thử Trợ Lý Pal mất vĩnh viễn, kể cả lượt còn lại và kể cả sau khi rời gia đình (AUTH-Q3). |
| HT-04 | Không lưu lịch sử để người dùng xem lại (AUTH-Q2). Vẫn ghi **số lượt, số token và cờ an toàn (không có nội dung)** để tính chi phí và chống lạm dụng. Nội dung hội thoại trong giai đoạn test (D-71) **giữ 30 ngày**, chỉ để kiểm tra an toàn và chất lượng, rồi tự xóa; người dùng không xem lại được [ĐÃ CHỐT AUTH-D4]. |
| HT-05 | Sổ Dùng thử Trợ Lý Pal gắn với **tài khoản**, không gắn với hộ. Dấu "đã từng là thành viên" ghi ở tài khoản, không mất khi gia đình bị xóa. |
| HT-06 | Chống dùng lại (AUTH-Q5): ghi email đã chuẩn hóa dạng băm (như `trial_claims`, D-72, D-78), nên xóa tài khoản rồi đăng ký lại cùng email không có lượt mới. Kèm mã máy dạng băm [ĐỀ XUẤT]. Email khác hẳn thì không chặn được hoàn toàn, nên có trần chi phí riêng cho Dùng thử Trợ Lý Pal toàn hệ thống, **nằm trong ngân sách agent** (Q-PA-11) [ĐÃ CHỐT AUTH-D3]. Trần token toàn hệ thống (D-81) vẫn là lớp chặn cuối. |
| HT-07 | Trừ lượt nguyên tử: nhiều phiên cùng lúc không vượt số lượt. |
| HT-08 | Không phải license, không chuyển được, không tính vào Seat. |
| HT-09 | Lớp an toàn chạy trước AI và ẩn danh trước khi gửi ra API nước ngoài vẫn áp dụng như Pal của phụ huynh. |

**Kết nối với agent Pal.** Hợp đồng kết nối v0.1 chưa có đường cho Dùng thử Trợ Lý Pal: trường `tier` chỉ có `FREE`, `TRIAL`, `PREMIUM` và dữ liệu gửi đi luôn gắn với hộ. Bản v0.2 cần thêm một giá trị riêng (ví dụ `tier = "AI_TRIAL"`) với `context.children = []`, `policy.allow_hourly_schedule = false` và không gửi mã hộ. Agent gặp giá trị này thì không đề xuất lịch, không ghi nhớ.

## 6. App con

Giữ nguyên D-83 (Child App Authentication & Device Management Rules), có thêm các điểm sau.

| Mã | Quy tắc |
| --- | --- |
| ID-C01 | Khi mở app con lần đầu, nhà cung cấp cấp một **định danh kỹ thuật ẩn danh** cho bản cài đặt. Đây không phải tài khoản khách: không có hồ sơ, không gọi được Pal, không đọc được dữ liệu nào, chỉ gọi được các hàm ghép máy. |
| ID-C02 | Chỉ khi ghép thành công (bản ghi ghép máy còn hiệu lực) máy con mới đọc được dữ liệu của đúng trẻ đó. |
| ID-C03 | **Chiều ghép máy.** QR: Owner tạo và hiện QR trên app người lớn, máy con quét (mã 128 bit, dùng một lần, D-80). Mã 6 số (dự phòng): **máy con hiện mã, Owner đã đăng nhập nhập mã** trên app người lớn. Không bao giờ để máy chưa ghép gửi mã 6 số do Owner tạo lên máy chủ: chỉ có 1 triệu mã và không giới hạn được theo tài khoản, nên đoán được. Đây là cách mã nguồn đang chạy [ĐÃ CHỐT AUTH-D1]. |
| ID-C04 | Giới hạn máy theo D-83: trẻ gói Free 1 máy, trẻ có Child License (trả phí hoặc dùng thử) 2 máy. |
| ID-C05 | Định danh kỹ thuật của bản cài chưa từng ghép được dọn sau 7 ngày [ĐỀ XUẤT] (AUTH-TR-10). |

**Remove Device, Remove Child và Disconnected.** Hiện hành (RMV-14, D-83, mã đang chạy): Remove Device thu hồi một máy; Remove Child thu hồi mọi máy của trẻ. Máy nhận trạng thái thu hồi thì đăng xuất và xóa dữ liệu trên máy. FamilySpace V1.0 (MEM-01, PRV-01) có thêm chế độ **Disconnected**: trẻ bị gỡ khỏi gia đình vẫn xem được dữ liệu cá nhân. Chế độ này **không làm ở MVP** [ĐÃ CHỐT AUTH-D2]. Khi làm (sau MVP), trẻ xác thực bằng PIN riêng; còn phải thiết kế: tách hẳn Remove Device với Remove Child trên máy, dữ liệu giữ trên máy bao lâu, quên PIN thì sao.

## 7. Khác với bản đã hoàn tác (`92006fb`)

| Điểm | Bản `92006fb` | Bản này |
| --- | --- | --- |
| Ghép máy bằng mã 6 số | "Chỉ cấp phiên cho máy con sau khi ghép" và "Owner tạo mã 6 số": máy con phải gửi mã khi chưa đăng nhập, đoán được | Giữ chiều đang chạy: máy con hiện mã, Owner nhập (ID-C03) |
| Disconnected | Giữ ngoại lệ MEM-01/PRV-01, trái với RMV-14 | Ghi rõ hiện hành là thu hồi và xóa trên máy; Disconnected không làm ở MVP (AUTH-D2) |
| Giới hạn máy con | 2 máy cho mọi gói | Free 1, có license 2 (D-83) |
| Dùng thử Trợ Lý Pal | Không có sổ theo tài khoản; dấu "đã từng là thành viên" mất khi xóa gia đình | Sổ theo tài khoản, dấu ở tài khoản, chống đăng ký lại cùng email |
| Lịch sử Dùng thử Trợ Lý Pal | "Không lưu lịch sử", trái với D-71 và sổ dùng AI | Không lưu để xem lại; vẫn ghi lượt, token, cờ an toàn; nội dung giữ 30 ngày trong giai đoạn test (AUTH-D4) |
| OTP | "Chỉ tạo tài khoản sau khi xác thực", khác cách Supabase chạy | Bản ghi tạo sớm nhưng không có quyền hay dữ liệu trước khi xác thực |
| Thỏa thuận (D-76) | Không nhắc | Bắt buộc trước mọi thao tác ghi, kể cả Dùng thử Trợ Lý Pal |
| Tên gọi | "Trial" dùng cho hai thứ | "Dùng thử FamilySpace" và "Dùng thử Trợ Lý Pal" |
| Ngôn ngữ | Tiếng Anh | Tiếng Việt theo quy ước repo |

## 8. Tiêu chí nghiệm thu

- [ ] Test tự động: app người lớn không gọi API của Parent-Pal trước khi đăng nhập.
- [ ] OTP sai, hết hạn, dùng lại đều bị từ chối; giới hạn gửi và nhập sai chạy đúng.
- [ ] Chưa xác thực OTP thì không có dòng dữ liệu nào trong các bảng của app.
- [ ] Email đã có tài khoản đăng nhập vào đúng tài khoản cũ.
- [ ] Chưa đồng ý thỏa thuận thì Dùng thử Trợ Lý Pal và tạo gia đình đều bị từ chối.
- [ ] Dùng thử Trợ Lý Pal: trừ lượt đúng khi gửi song song; hết lượt thì từ chối.
- [ ] Vào gia đình rồi rời đi, hoặc gia đình bị xóa: không có lại Dùng thử Trợ Lý Pal.
- [ ] Xóa tài khoản rồi đăng ký lại cùng email: không có lượt mới.
- [ ] Dùng thử Trợ Lý Pal không tạo hồ sơ trẻ, không lưu trí nhớ, không trả lịch.
- [ ] Máy chủ từ chối quyền theo phiên và thành viên, kể cả khi gọi từ app có tên khác.
- [ ] Máy con chưa ghép không đọc được dữ liệu nào, không gọi được Pal.
- [ ] Máy chưa ghép không xác nhận được mã 6 số; chỉ Owner đã đăng nhập xác nhận được.
- [ ] Hai yêu cầu ghép cùng lúc không vượt giới hạn máy.
- [ ] Máy bị thu hồi đăng xuất và xóa dữ liệu trên máy khi nhận trạng thái.

## 9. Quyết định của chủ sản phẩm (03/12/2026)

Chủ sản phẩm đồng ý cả 6 đề xuất.

| Mã | Câu hỏi | Quyết định |
| --- | --- | --- |
| AUTH-D1 | Chiều ghép máy bằng mã 6 số | Giữ như mã đang chạy: máy con hiện mã, Owner nhập (ID-C03) |
| AUTH-D2 | Chế độ Disconnected | Không làm ở MVP; khi làm dùng PIN riêng của trẻ |
| AUTH-D3 | Số lượt Dùng thử Trợ Lý Pal và trần chi phí | 5 lượt; trần chi phí nằm trong ngân sách agent (Q-PA-11) |
| AUTH-D4 | Giữ nội dung Dùng thử Trợ Lý Pal trong giai đoạn test | Giữ 30 ngày, chỉ để kiểm tra an toàn và chất lượng, rồi xóa |
| AUTH-D5 | Hạn dùng OTP | 10 phút |
| AUTH-D6 | Nâng gói dịch vụ gửi email | Quyết trước khi mở cho người dùng ngoài nhóm test |

## Lịch sử

- 03/12/2026: soạn lại sau khi hoàn tác `92006fb`; bỏ Guest; xử lý các điểm C1, H1–H6, M và L của bài rà kỹ thuật `claude/review-identity-auth-ai-trial-92006fb.md` (project Parent-Pal). Không đổi mã.
- 03/12/2026: chủ sản phẩm duyệt AUTH-D1 đến AUTH-D6; đổi tên "Hỏi thử Pal" thành "Dùng thử Trợ Lý Pal".
