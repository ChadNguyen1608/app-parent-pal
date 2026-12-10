# Định danh và đăng nhập — Business Logic V1.1

- Phiên bản: 1.1 (soạn lại 03/12/2026, thay bản trong commit `92006fb` đã hoàn tác)
- Phase 03 – System Design · Step 08 – Business Logic
- Người soạn: AI. Trạng thái: **chủ sản phẩm đã duyệt** các quyết định ở mục 8 (03/12/2026). Mục còn ghi [ĐỀ XUẤT] chưa chốt.
- Quyết định: D-85 trong `app-design-document/product-design-document/Owner_Decision_Log_20261115.md`.

## 1. Phạm vi

Tài liệu này thay phần đăng nhập và làm quen lần đầu của FamilySpace V1.0, 4.1 v0.7 và 4.2 v0.3 ở mọi chỗ mâu thuẫn. Không đổi mô hình FamilySpace, Seat, license và giới hạn máy (D-77 đến D-83).

**FamilySpace không phải gói trả phí.** Ai đăng nhập cũng tạo được FamilySpace Free. Subscribe chỉ mở khóa tính năng nâng cao trên một FamilySpace đã có.

| Tên | Là gì | Nguồn |
| --- | --- | --- |
| FamilySpace Free | Mặc định khi tạo. Sức chứa 1 trẻ, 1 Guardian. Gán Seat, xếp lịch thủ công, hỏi Pal có giới hạn | D-77, D-81 |
| Subscribe | Gói trả phí của Owner, kèm Child License, mở tính năng nâng cao | D-77 |
| **Dùng thử Subscribe** | 1 Owner License và 1 Child License, 10 ngày, một lần mỗi FamilySpace, Owner bật từ ngày thứ 3 kể từ ngày tạo | D-78, D-82 |

Không có lượt dùng Pal cho tài khoản chưa thuộc FamilySpace nào ("Dùng thử Trợ Lý Pal" đã bỏ, D-85).

## 2. Ba loại định danh

| Loại | Cách đăng nhập | Máy chủ nhận ra bằng gì | Có quyền gì |
| --- | --- | --- | --- |
| Người lớn (Owner, Guardian) | Email và mã OTP 6 số, không mật khẩu (D-49) | Phiên Supabase có email, rồi bảng thành viên và gói | Theo vai trò và gói |
| Máy con | Không nhập gì. App tự có một định danh kỹ thuật, rồi ghép với hồ sơ trẻ | Phiên ẩn danh kèm bản ghi ghép máy còn hiệu lực | Chỉ dữ liệu của đúng trẻ đã ghép, theo gói của trẻ |
| Danh tính app (app người lớn hay app con) | Không phải đăng nhập | Không dùng để cấp quyền | Không có. Chỉ để chọn giao diện |

**ID-00.** Máy chủ quyết quyền theo phiên, thành viên, Seat và gói, không theo tên app hay mã gói cài đặt. Phiên ẩn danh luôn được coi là máy con. Một máy có thể cài cả hai app.

## 3. Luồng app người lớn

```mermaid
flowchart TD
    A["Mở app"] --> B["Đăng ký hoặc đăng nhập: email và mã OTP 6 số"]
    B --> C["Thỏa thuận người dùng (D-76), lần đầu và khi điều khoản đổi"]
    C --> D{"Đã thuộc FamilySpace?"}
    D -->|Có| H["Trang chủ FamilySpace"]
    D -->|Chưa| E["Màn chính: hai lựa chọn"]
    E -->|Tham gia FamilySpace đã có| F["Quét QR trên máy Owner (hoặc nhập mã 6 số) → vào ngay với vai Guardian"]
    E -->|Tạo FamilySpace mới| G["Tạo FamilySpace Free → người tạo là Owner"]
    F --> H
    G --> H
```

| Mã | Quy tắc |
| --- | --- |
| ID-P01 | Mở app là vào màn đăng ký hoặc đăng nhập. **Phải xác minh email mới dùng app.** Trước đó app không gọi API nào của Parent-Pal ngoài gửi và kiểm mã OTP, không gửi số liệu đo. |
| ID-P02 | Không có Guest: không đăng nhập ẩn danh cho người lớn, không mua trước khi đăng nhập, không mật khẩu. |
| ID-P03 | Email đã có tài khoản thì đăng nhập vào đúng tài khoản đó, không tạo tài khoản thứ hai. |
| ID-P04 | Nhà cung cấp (Supabase Auth) tạo bản ghi đăng nhập ngay khi gửi mã. Quy tắc nghiệp vụ: **chưa nhập đúng OTP thì không có phiên, không có quyền gì và không có dòng dữ liệu nào của app**. Bản ghi chưa xác thực quá **24 giờ** được job hằng ngày xóa (D-86, setting `auth_unverified_purge_hours`). |
| ID-P05 | OTP 6 số, dùng một lần, hạn **10 phút** (mặc định của Supabase là 1 giờ, phải đổi trong cấu hình). Gửi lại sau ít nhất 60 giây; giới hạn số lần nhập sai và số mã gửi mỗi giờ cho mỗi email. |
| ID-P06 | Phiên được giữ khi đóng app và khởi động lại máy, tự gia hạn khi còn hợp lệ. Chỉ đăng nhập lại khi người dùng đăng xuất, phiên bị thu hồi hoặc không khôi phục được. |
| ID-P07 | Sau đăng nhập lần đầu là màn thỏa thuận (D-76). Chưa đồng ý bản hiện hành thì không tạo hay tham gia FamilySpace được. |
| ID-P08 | Tài khoản đã xác thực nhưng chưa thuộc FamilySpace nào chỉ thấy màn chính với hai lựa chọn: tham gia FamilySpace đã có hoặc tạo FamilySpace mới. Không có Seat, license hay Pal. |
| ID-P09 | Đăng nhập Google, Apple để sau MVP, cần quyết định riêng. |

**Giới hạn gửi email.** Mỗi lần đăng nhập mới tốn một email. Gói miễn phí của dịch vụ gửi email có trần số email mỗi ngày, nên cũng là trần số người đăng nhập mới mỗi ngày. Nâng gói (phát sinh chi phí) quyết trước khi mở cho người dùng ngoài nhóm test.

## 4. Quyền theo gói

| Việc | Owner Free | Owner Subscribe (mua hoặc dùng thử) | Guardian |
| --- | --- | --- | --- |
| Tạo FamilySpace, gán Seat, mời Guardian | Có, theo sức chứa Free (1 trẻ, 1 Guardian) | Có, theo sức chứa Subscribe (3 trẻ, 2 Guardian) | Không |
| Xếp lịch thủ công, đồng bộ sang máy con | Có | Có | Không |
| Xem lịch | Có | Có | **Có** |
| Hỏi Pal | Có giới hạn (D-81) | Theo gói (D-81) | **Không** (D-86, thay phần Pal của PER-03) |
| Tính năng nâng cao (lịch bằng AI, nhắc tự động, báo cáo…) | Khóa | Có | Theo vai trò |
| Theo dõi trẻ: lịch, việc con đã làm, tin "Báo bố mẹ ngay" | Có | Có | **Có**, với mọi trẻ trong FamilySpace (D-86) |
| Hỗ trợ duyệt (duyệt yêu cầu của trẻ thay Owner, ví dụ xin nghỉ ốm) | — | — | **Không** ở gói Free; **có** ở gói Subscribe (D-86). Tính năng yêu cầu của trẻ làm ở đợt sau |
| Sức khỏe của trẻ, báo cáo tuần | Có | Có | **Không** (D-86) |
| Mua gói, cấp và chuyển license | Chỉ Owner | Chỉ Owner | Không |

**Seat trong tài liệu và trong máy chủ.** Tài liệu nghiệp vụ gọi "Seat" là một chỗ trong sức chứa gia đình. Máy chủ hiện không có bảng Seat riêng: sức chứa tính bằng số trẻ và Guardian đang Active, license gắn thẳng với trẻ. Khi tài liệu nói "gán Seat", máy chủ hiểu là tạo hoặc kích hoạt hồ sơ trẻ trong giới hạn sức chứa.

## 5. App con

Giữ nguyên D-83 (Child App Authentication & Device Management Rules), có thêm các điểm sau.

| Mã | Quy tắc |
| --- | --- |
| ID-C01 | Khi mở app con lần đầu, nhà cung cấp cấp một **định danh kỹ thuật ẩn danh** cho bản cài đặt. Đây không phải tài khoản khách: không có hồ sơ, không gọi được Pal, không đọc được dữ liệu nào, chỉ gọi được các hàm ghép máy. |
| ID-C02 | Chỉ khi ghép thành công (bản ghi ghép máy còn hiệu lực) máy con mới đọc được dữ liệu của đúng trẻ đó. |
| ID-C03 | **Chiều ghép máy.** QR: Owner tạo và hiện QR trên app người lớn, máy con quét (mã 128 bit, dùng một lần, D-80). Mã 6 số (dự phòng): **máy con hiện mã, Owner đã đăng nhập nhập mã** trên app người lớn. Không bao giờ để máy chưa ghép gửi mã 6 số do Owner tạo lên máy chủ: chỉ có 1 triệu mã và không giới hạn được theo tài khoản, nên đoán được. Đây là cách mã nguồn đang chạy. |
| ID-C04 | Giới hạn máy theo D-83: trẻ gói Free 1 máy, trẻ có Child License (trả phí hoặc dùng thử) 2 máy. |
| ID-C05 | Định danh kỹ thuật của bản cài chưa từng ghép được job hằng ngày xóa sau **7 ngày** (D-86, AUTH-TR-10, setting `anon_unpaired_purge_days`). |

**Remove Device, Remove Child và Disconnected.** Remove Device thu hồi một máy; Remove Child thu hồi mọi máy của trẻ. Máy nhận trạng thái thu hồi thì đăng xuất và xóa dữ liệu trên máy (RMV-14). Chế độ **Disconnected** của FamilySpace V1.0 (MEM-01, PRV-01: trẻ bị gỡ vẫn xem dữ liệu cá nhân) **không làm ở MVP**. Khi làm (sau MVP), trẻ xác thực bằng PIN riêng; còn phải thiết kế: tách hẳn Remove Device với Remove Child trên máy, dữ liệu giữ trên máy bao lâu, quên PIN thì sao.

## 6. Khác với bản đã hoàn tác (`92006fb`)

| Điểm | Bản `92006fb` | Bản này |
| --- | --- | --- |
| Trước đăng nhập | Có giới thiệu, lịch mẫu, giá tham khảo dùng được trước khi đăng nhập | Phải đăng nhập và xác minh mới dùng app |
| AI Trial ngoài FamilySpace | Có (AUTH-Q1–Q6) | Bỏ; FamilySpace Free đã có Pal giới hạn |
| Ghép máy bằng mã 6 số | Máy con phải gửi mã khi chưa đăng nhập, đoán được | Máy con hiện mã, Owner nhập (ID-C03) |
| Disconnected | Giữ ngoại lệ MEM-01/PRV-01, trái với RMV-14 | Thu hồi và xóa trên máy; Disconnected không làm ở MVP |
| Giới hạn máy con | 2 máy cho mọi gói | Free 1, có license 2 (D-83) |
| OTP | "Chỉ tạo tài khoản sau khi xác thực", khác cách Supabase chạy | Bản ghi tạo sớm nhưng không có quyền hay dữ liệu trước khi xác thực |
| Thỏa thuận (D-76) | Không nhắc | Bắt buộc trước khi tạo hay tham gia FamilySpace |
| Tên gọi | "Trial" dùng cho hai thứ | Chỉ còn "Dùng thử Subscribe" |
| Ngôn ngữ | Tiếng Anh | Tiếng Việt theo quy ước repo |

## 7. Tiêu chí nghiệm thu

- [ ] Test tự động: trước khi xác minh email, app người lớn chỉ gọi API gửi và kiểm OTP.
- [ ] OTP sai, hết hạn (quá 10 phút), dùng lại đều bị từ chối; giới hạn gửi và nhập sai chạy đúng.
- [ ] Chưa xác thực OTP thì không có dòng dữ liệu nào trong các bảng của app.
- [ ] Email đã có tài khoản đăng nhập vào đúng tài khoản cũ.
- [ ] Chưa đồng ý thỏa thuận thì tạo và tham gia FamilySpace đều bị từ chối.
- [ ] Tài khoản chưa thuộc FamilySpace không gọi được Pal.
- [ ] Owner Free: gán Seat, xếp lịch thủ công, hỏi Pal trong hạn mức được; tính năng nâng cao bị khóa.
- [ ] Guardian gói Free xem được lịch, không duyệt được gì.
- [ ] Máy chủ từ chối quyền theo phiên và thành viên, kể cả khi gọi từ app có tên khác.
- [ ] Máy con chưa ghép không đọc được dữ liệu nào, không gọi được Pal.
- [ ] Máy chưa ghép không xác nhận được mã 6 số; chỉ Owner đã đăng nhập xác nhận được.
- [ ] Hai yêu cầu ghép cùng lúc không vượt giới hạn máy.
- [ ] Máy bị thu hồi đăng xuất và xóa dữ liệu trên máy khi nhận trạng thái.

## 8. Quyết định của chủ sản phẩm (03/12/2026)

| Mã | Câu hỏi | Quyết định |
| --- | --- | --- |
| AUTH-D1 | Chiều ghép máy bằng mã 6 số | Giữ như mã đang chạy: máy con hiện mã, Owner nhập |
| AUTH-D2 | Chế độ Disconnected | Không làm ở MVP; khi làm dùng PIN riêng của trẻ |
| AUTH-D3 | Lượt Pal cho tài khoản chưa có FamilySpace | **Bỏ** ("Dùng thử Trợ Lý Pal" và AUTH-Q1–Q6 không còn hiệu lực) |
| AUTH-D4 | Giữ nội dung lượt dùng thử ngoài FamilySpace | Không còn áp dụng (do AUTH-D3) |
| AUTH-D5 | Hạn dùng OTP | 10 phút |
| AUTH-D6 | Nâng gói dịch vụ gửi email | Quyết trước khi mở cho người dùng ngoài nhóm test |
| AUTH-D7 | Luồng sau đăng nhập | Màn chính hai lựa chọn: tham gia FamilySpace đã có hoặc tạo FamilySpace mới |
| AUTH-D8 | Tên gọi | "Dùng thử FamilySpace" đổi thành "Dùng thử Subscribe" |
| AUTH-D9 | Guardian gói Free | Xem lịch, không có tính năng hỗ trợ duyệt |

## 9. Guardian (D-86, 03/12/2026)

| Mã | Quy tắc |
| --- | --- |
| GD-01 | Owner mời Guardian ở mục **Người lớn trong gia đình**. QR là cách chính, mã 6 số dự phòng. Hạn **10 phút**: tạo xong người kia quét ngay (việc nội bộ gia đình). Mỗi gia đình một lời mời còn hạn. |
| GD-02 | Người lớn đã đăng nhập, đã đồng ý điều khoản, chưa thuộc gia đình nào quét QR hoặc nhập mã thì **vào ngay** với vai Guardian, Owner không duyệt thêm. Mã sai, hết hạn, đã dùng đều báo cùng một câu; sai 5 lần trong 15 phút thì khóa 15 phút. |
| GD-03 | Guardian thấy **mọi trẻ** trong FamilySpace, kể cả trẻ thêm sau: lịch, việc con đã làm, tin "Báo bố mẹ ngay". Không thấy sức khỏe, báo cáo tuần, Nhật ký của trẻ. |
| GD-04 | Guardian **không trò chuyện với Pal** (máy chủ trả `NOT_OWNER`), không sửa lịch, không quản lý gói, không ghép máy. |
| GD-05 | Gói Subscribe: Guardian duyệt yêu cầu của trẻ thay Owner (ví dụ xin nghỉ ốm). Làm cùng tính năng yêu cầu của trẻ ở đợt sau. |
| GD-06 | Owner gỡ Guardian (có bước xác nhận); Guardian tự rời ở mục Xóa tài khoản và dữ liệu. Người đã rời hoặc bị gỡ tham gia hoặc tạo gia đình khác được. |
| GD-07 | Mỗi người lớn thuộc **một** FamilySpace lúc này. Để sẵn setting `adult_max_families` = 1 cho người hỗ trợ nhiều gia đình sau này (khi mở cần bỏ chỉ mục một-gia-đình và làm màn chuyển gia đình). |
| GD-08 | Sức chứa Guardian theo gói: Free 1, Subscribe 2 (D-77). Đủ thì không tạo được lời mời và không quét vào được. |

## Lịch sử

- 03/12/2026: soạn lại sau khi hoàn tác `92006fb`; bỏ Guest; xử lý các điểm của bài rà kỹ thuật `claude/review-identity-auth-ai-trial-92006fb.md` (project Parent-Pal).
- 03/12/2026: chủ sản phẩm duyệt AUTH-D1, D2, D5, D6.
- 03/12/2026: thêm mục 9 Guardian (D-86); hai con số dọn tài khoản (24 giờ, 7 ngày) đã chốt.
- 03/12/2026: chủ sản phẩm mô tả lại luồng; bỏ Dùng thử Trợ Lý Pal (AUTH-D3, D4), thêm AUTH-D7 đến D9; đổi tên file từ `Identity_Authentication_AI_Trial_Business_Logic_V1.1.md`. Không đổi mã.
