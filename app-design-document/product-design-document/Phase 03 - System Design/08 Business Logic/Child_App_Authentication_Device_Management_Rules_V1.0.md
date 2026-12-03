# Child App – Authentication & Device Management Rules

- Version: 1.0
- Project: Parent Pal
- Phase: 03 – System Design
- Step: 08 – Business Logic
- Status: Confirmed decisions + proposed supplementary rules
- Bổ sung 03/12/2026: giới hạn máy theo D-83, DEC-10 đến DEC-15 đã chốt (D-83), làm rõ định danh ẩn danh và chiều ghép máy (D-85). Xem mục 13.

## 1. Nguyên tắc chung

App Con sử dụng Anonymous Authentication, không yêu cầu email, số điện thoại, username hay mật khẩu. Mỗi Child Account cho phép tối đa **01 thiết bị ở gói Free, 02 thiết bị khi có Child License** (trả phí hoặc dùng thử), dùng đồng thời (D-83). Khi hết slot, Owner phải chủ động remove một thiết bị cũ. Cài đặt lại App luôn yêu cầu ghép nối lại bằng QR hoặc mã 6 số. Phiên đăng nhập được duy trì qua việc đóng App và khởi động lại máy. Quản lý thiết bị độc lập với Child Profile, Seat và License.

## 2. Định danh và quan hệ dữ liệu

| ID | Chức năng |
|---|---|
| family_space_id | FamilySpace |
| seat_id | Child Seat |
| child_id | Hồ sơ trẻ dài hạn |
| user_id | Principal xác thực ẩn danh |
| device_id | Bản ghi liên kết thiết bị |
| installation_id | Bản cài đặt App |
| session_id | Phiên xác thực |

```mermaid
flowchart TD
 F[FamilySpace] --> S[Child Seat / License]
 S --> C[Child Account / Child Profile]
 C --> D1[Device Slot 01]
 C --> D2[Device Slot 02]
 D1 --> A1[Anonymous User A / Installation A / Session A]
 D2 --> A2[Anonymous User B / Installation B / Session B]
```

Hai bản cài đặt có thể có user_id khác nhau nhưng truy cập cùng child_id. Giới hạn thiết bị áp dụng theo Child Account, không theo từng anonymous user_id. Dữ liệu phát triển không phụ thuộc vào vòng đời tài khoản xác thực.

## 3. Business Rules

### 3.1. Authentication

| Rule ID | Quy tắc |
|---|---|
| AUTH-01 | App Con sử dụng Anonymous Authentication. Định danh ẩn danh là định danh kỹ thuật của bản cài, **không phải tài khoản khách (Guest)**: trước khi ghép không đọc được dữ liệu nào, không gọi được Pal, chỉ gọi được các hàm ghép máy. |
| AUTH-02 | Trẻ không cần thông tin đăng nhập cá nhân. |
| AUTH-03 | Mỗi bản cài đặt mới được cấp định danh xác thực ẩn danh riêng. |
| AUTH-04 | Tài khoản chưa ghép nối không được truy cập Child Profile. |
| AUTH-05 | Chỉ cấp quyền sau khi ghép nối thành công. |
| AUTH-06 | Backend là nguồn xác nhận chính thức về xác thực và quyền truy cập. |
| AUTH-07 | Không dùng user_id đơn thuần làm bằng chứng xác thực. |
| AUTH-08 | Không tạo tài khoản mới do lỗi mạng/server tạm thời. |

### 3.2. Session Persistence

| Rule ID | Quy tắc |
|---|---|
| SES-01 | Duy trì phiên trong bộ nhớ an toàn của App. |
| SES-02 | Đóng App không làm mất phiên. |
| SES-03 | Khởi động lại thiết bị không làm mất phiên. |
| SES-04 | Cập nhật App giữ phiên trong điều kiện bình thường. |
| SES-05 | Tự động gia hạn access token nếu refresh token hợp lệ. |
| SES-06 | Không yêu cầu đăng nhập lại định kỳ nếu phiên còn khôi phục được và liên kết hợp lệ. |
| SES-07 | Không thể khôi phục phiên thì yêu cầu ghép nối lại. |
| SES-08 | Credential lưu trong Secure Storage. |
| SES-09 | Không tự động chuyển credential sang máy khác qua backup/restore. |

### 3.3. Device Management

| Rule ID | Quy tắc |
|---|---|
| DEV-01 | Tối đa 01 Device Slot mỗi Child Account gói Free, 02 khi có Child License (D-83). |
| DEV-02 | Mỗi bản cài đặt đã ghép nối chiếm 01 slot. |
| DEV-03 | Hai thiết bị được sử dụng đồng thời. |
| DEV-04 | Không phân biệt thiết bị chính/phụ. |
| DEV-05 | Hết slot thì từ chối ghép nối thêm. |
| DEV-06 | Owner phải chủ động remove thiết bị cũ để giải phóng slot. |
| DEV-07 | Không tự động thay thế thiết bị cũ khi thêm thiết bị mới. |
| DEV-08 | Không tự động remove thiết bị lâu không hoạt động. |
| DEV-09 | Thiết bị offline hoặc tắt nguồn vẫn chiếm slot. |
| DEV-10 | Backend thực thi giới hạn. |
| DEV-11 | Ghép nối đồng thời không được vượt giới hạn thiết bị. |
| DEV-12 | Device Slot độc lập với Child Seat và License. |

### 3.4. Installation & Reinstallation

| Rule ID | Quy tắc |
|---|---|
| INS-01 | Mỗi bản cài đặt mới có installation_id mới. |
| INS-02 | Gỡ và cài lại được coi là bản cài đặt mới. |
| INS-03 | Xóa dữ liệu App được coi là bản cài đặt mới. |
| INS-04 | Đổi máy phải ghép nối mới. |
| INS-05 | Khôi phục cài đặt gốc phải ghép nối mới. |
| INS-06 | Không tự khôi phục liên kết sau khi cài lại, kể cả cùng máy. |
| INS-07 | Credential còn sót trong iOS Keychain không được dùng để khôi phục liên kết cũ. |
| INS-08 | Gỡ App không tự giải phóng slot trên Backend. |
| INS-09 | Nếu hết slot, Owner phải remove thiết bị cũ trước khi ghép nối bản cài mới. |

### 3.5. Pairing

| Rule ID | Quy tắc |
|---|---|
| PAIR-01 | Ghép nối bằng QR hoặc mã 6 số. |
| PAIR-02 | Owner có quyền tạo yêu cầu ghép nối. |
| PAIR-03 | Yêu cầu phải xác định Child Account đích. |
| PAIR-04 | Mã chỉ được sử dụng thành công một lần. |
| PAIR-05 | Mã có thời hạn hiệu lực. |
| PAIR-06 | Giới hạn số lần nhập sai. |
| PAIR-07 | Ghép nối cần Internet. |
| PAIR-08 | Backend kiểm tra slot trước khi xác nhận. |
| PAIR-09 | Ghép nối không tạo Child Profile mới. |
| PAIR-10 | Không thay đổi Seat, License hay quyền riêng tư. |
| PAIR-11 | QR/mã 6 số không chứa credential dài hạn. |

### 3.6. Device Removal & Unpairing

| Rule ID | Quy tắc |
|---|---|
| RMV-01 | Owner remove thiết bị từ Parent App. |
| RMV-02 | Remove Device cần xác nhận. |
| RMV-03 | Backend thu hồi quyền truy cập thiết bị tương ứng. |
| RMV-04 | Giải phóng slot sau khi Backend xác nhận thành công. |
| RMV-05 | Thiết bị bị remove không tự khôi phục quyền truy cập. |
| RMV-06 | Muốn dùng lại phải ghép nối mới. |
| RMV-07 | Hủy kết nối từ App Con cần PIN hợp lệ. |
| RMV-08 | Không ảnh hưởng thiết bị còn lại. |
| RMV-09 | Remove Device không đồng nghĩa Remove Child khỏi Seat. |
| RMV-10 | Không downgrade License. |
| RMV-11 | Không xóa dữ liệu phát triển trên server. |
| RMV-12 | Ghi lịch sử ghép nối và thu hồi. |
| RMV-13 | Hủy kết nối từ App Con chỉ hoàn tất khi Backend xác nhận. |
| RMV-14 | Thiết bị bị thu hồi khóa dữ liệu cục bộ khi nhận trạng thái thu hồi. |

## 4. Device Slot

| Trạng thái | Chiếm slot? |
|---|---|
| Đã ghép nối, đang dùng | Có |
| Đã ghép nối, tắt App/offline | Có |
| Lâu không hoạt động | Có |
| Đã gỡ App, Owner chưa remove | Có |
| Access token hết hạn | Có |
| Đang chờ ghép nối | Không |
| Đã bị Owner remove | Không |
| Đã hủy kết nối thành công bằng PIN | Không (đề xuất) |
| Chưa ghép nối | Không |

Slot được tính theo liên kết còn hiệu lực, không theo số thiết bị online.

## 5. Workflows

### 5.1. Ghép nối

```mermaid
flowchart TD
 A[Cài Child App] --> B[Tạo Anonymous Account]
 B --> C[Quét QR / nhập mã 6 số]
 C --> D{Backend xác nhận mã và còn slot?}
 D -->|Có| E[Liên kết Child Account]
 E --> F[Sử dụng App]
 D -->|Hết slot| G[Owner remove thiết bị cũ]
 G --> C
 D -->|Mã không hợp lệ| H[Yêu cầu mã hợp lệ]
 H --> C
```

### 5.2. Owner remove thiết bị

Parent App → Chọn Child Account → Device Management → Chọn thiết bị → Xác nhận → Backend thu hồi quyền truy cập → Giải phóng 01 slot.

### 5.3. Khởi động Child App

```mermaid
flowchart TD
 A[Khởi động App] --> B{Installation ID tồn tại?}
 B -->|Không| E[Loại credential cũ và ghép nối mới]
 B -->|Có| C{Khôi phục session được?}
 C -->|Không thể khôi phục| E
 C -->|Có| D{Liên kết hợp lệ?}
 D -->|Có| F[Vào Child App]
 D -->|Đã thu hồi| E
 C -->|Lỗi mạng tạm thời| G[Áp dụng chính sách offline / thử lại]
 D -->|Chưa kiểm tra được do lỗi mạng| G
```

## 6. Device Management trên Parent App

Owner xem số slot đã sử dụng (ví dụ 0/1, 1/1 ở gói Free; 0/2, 1/2, 2/2 khi có Child License), Device Name, Device Type, OS, Device Status (Connected/Removed), Paired At, Last Active At, App Version và thao tác Remove Device. Khi đủ slot, hiển thị yêu cầu remove thiết bị trước khi ghép nối mới. Đây là yêu cầu chức năng, không phải UI Design chính thức.

## 7. Data Ownership & Privacy

| Rule ID | Quy tắc |
|---|---|
| DATA-01 | Dữ liệu phát triển gắn child_id. |
| DATA-02 | Tài khoản ẩn danh là phương tiện xác thực, không phải chủ sở hữu dữ liệu. |
| DATA-03 | Hai thiết bị truy cập cùng Child Profile. |
| DATA-04 | Đồng bộ qua Backend. |
| DATA-05 | Remove Device không xóa dữ liệu Backend. |
| DATA-06 | Không thay đổi quyền Owner đối với Child Journal. |
| DATA-07 | Ghép nối lại không cần migrate dữ liệu giữa anonymous accounts. |
| DATA-08 | Backend kiểm tra quyền từng thiết bị độc lập. |
| DATA-09 | Xử lý xung đột chỉnh sửa đồng thời. |
| DATA-10 | Dữ liệu chưa đồng bộ không mặc nhiên được khôi phục trên máy mới. |

## 8. Edge Cases

| Trường hợp | Hành vi |
|---|---|
| Điện thoại và tablet đồng thời | Cho phép |
| Thêm thiết bị thứ ba | Từ chối; Owner giải phóng slot |
| Thiết bị mất/hỏng | Owner remove từ xa |
| Gỡ và cài lại cùng máy | Ghép nối lại |
| Cập nhật App | Giữ liên kết |
| Xóa dữ liệu App | Ghép nối lại |
| Chuyển dữ liệu sang máy mới | Ghép nối lại |
| Đủ slot, một máy cài lại | Owner remove một thiết bị trước |
| Remove máy online | Thu hồi quyền server; chuyển về pairing khi nhận trạng thái |
| Remove máy offline | Thu hồi quyền server; nhận trạng thái khi kết nối lại |
| Remove cả hai máy | Child Profile, Seat, License vẫn tồn tại |
| Hai yêu cầu pairing tranh một slot | Chỉ một thành công |
| Server gặp sự cố | Không tự hủy liên kết hoặc tạo tài khoản mới |
| Hai thiết bị hoàn thành cùng Task | Không ghi nhận hai lượt cho cùng một lần thực hiện |

## 9. Quan hệ FamilySpace / Seat / License

| Thao tác | Thu hồi thiết bị | Giải phóng Device Slot | Giải phóng Child Seat | License | Child Profile |
|---|---|---|---|---|---|
| Remove Device | Có | Có | Không | Không đổi | Giữ nguyên |
| Unpair Device | Có | Có (đề xuất) | Không | Không đổi | Giữ nguyên |
| Remove Child | Toàn bộ | Toàn bộ | Có | Về Free | Theo chính sách riêng |
| Downgrade License | Không | Không | Không | Downgrade | Giữ nguyên |

Ví dụ FamilySpace có 3 Child Seats, 1 paid license, 5/6 device slots đang sử dụng. Số thiết bị không làm phát sinh Child Seat hay License mới.

## 10. Acceptance Criteria

- [ ] Không yêu cầu username, password, email, số điện thoại.
- [ ] Đóng mở App giữ phiên.
- [ ] Khởi động lại máy giữ phiên.
- [ ] Cập nhật App giữ liên kết.
- [ ] Hai thiết bị dùng cùng Child Account đồng thời.
- [ ] Thiết bị thứ ba bị từ chối khi đủ slot.
- [ ] Owner remove được bất kỳ thiết bị nào.
- [ ] Remove một máy không ảnh hưởng máy còn lại.
- [ ] Slot được giải phóng sau khi remove thành công.
- [ ] Cài lại App luôn yêu cầu pairing trên iOS/Android.
- [ ] Credential cũ không tự khôi phục sau khi cài lại.
- [ ] Thiết bị bị remove không truy cập server bằng credential cũ.
- [ ] Pairing lại giữ nguyên dữ liệu phát triển.
- [ ] Remove Device không thay đổi Seat/License.
- [ ] Quyền riêng tư Child Journal không thay đổi.
- [ ] Pairing đồng thời không vượt giới hạn.
- [ ] Lỗi mạng không tạo tài khoản mới ngoài ý muốn.
- [ ] Đồng bộ và xử lý xung đột giữa hai thiết bị.

## 11. Decision Log

### 11.1. Confirmed

| ID | Quyết định |
|---|---|
| DEC-01 | App Con dùng tài khoản ẩn danh |
| DEC-02 | Duy trì phiên trên thiết bị |
| DEC-03 | Tối đa 02 thiết bị mỗi Child Account (D-83: Free 01, có Child License 02) |
| DEC-04 | Hai thiết bị sử dụng đồng thời |
| DEC-05 | Không tự thay thế thiết bị cũ |
| DEC-06 | Owner phải remove thiết bị cũ khi hết slot |
| DEC-07 | Cài lại luôn phải ghép nối |
| DEC-08 | Pairing bằng QR hoặc mã 6 số |
| DEC-09 | Hủy kết nối từ App Con cần PIN |

### 11.2. Proposed – đã chốt ngày 02/12/2026 (D-83)

| ID | Đề xuất |
|---|---|
| DEC-10 | ~~Cùng giới hạn 02 thiết bị cho Free và Subscription~~ → **Free 01, Subscription và dùng thử 02** (D-83) |
| DEC-11 | Hai thiết bị có quyền tương đương, không phân biệt chính/phụ |
| DEC-12 | Không tự giải phóng slot do lâu không hoạt động |
| DEC-13 | Cài lại không tự thay thế bản ghi thiết bị cũ |
| DEC-14 | Hủy kết nối bằng PIN cũng giải phóng slot |
| DEC-15 | Mỗi installation có principal ẩn danh riêng, cùng liên kết Child Profile |

Các quy tắc chi tiết triển khai chưa được xác nhận riêng là đề xuất, không mặc nhiên trở thành baseline đã duyệt.

### 11.3. Technical Specification backlog

| ID | Nội dung |
|---|---|
| AUTH-TR-01 | Authentication Provider |
| AUTH-TR-02 | Access/Refresh Token Lifecycle |
| AUTH-TR-03 | Secure Storage iOS/Android |
| AUTH-TR-04 | Nhận diện installation mới và backup/restore |
| AUTH-TR-05 | QR/mã 6 số: TTL, bảo mật, rate limiting |
| AUTH-TR-06 | Remote Session Revocation |
| AUTH-TR-07 | Offline Access và thời hạn quyền offline |
| AUTH-TR-08 | Đồng bộ và conflict resolution |
| AUTH-TR-09 | PIN Verification, Retry Limit, Recovery |
| AUTH-TR-10 | Dọn dẹp anonymous accounts không liên kết |
| AUTH-TR-11 | Transaction đồng thời và giới hạn slot |
| AUTH-TR-12 | Xóa/khóa cache của thiết bị bị remove |
| AUTH-TR-13 | Xác thực trẻ khi khôi phục quyền truy cập dữ liệu riêng tư trên máy mới |

**Lưu ý:** Backend có thể thu hồi quyền truy cập server ngay, nhưng không thể đảm bảo khóa ngay dữ liệu đã lưu trên máy đang offline. Cần chính sách riêng, đặc biệt đối với Child Journal. Không mặc nhiên cấp quyền đọc nhật ký cho người đang cầm thiết bị chỉ vì Owner đã ghép nối máy.

## 12. Vị trí trong Product Blueprint

- Phase 1 – Product Discovery: nhu cầu đăng nhập đơn giản, use case ghép nối.
- Phase 2 – Product Design: IA, UX flow, UI màn hình pairing và quản lý thiết bị.
- Phase 3 – System Design, Step 08 Business Logic: tài liệu này; quyền, giới hạn, vòng đời, trạng thái và edge cases.
- Phase 3 – Step 09 System Architecture: Auth service, Device Management, FamilySpace, storage, trust boundaries, đồng bộ.
- Phase 3 – Step 10 Technical Specification: schema, API contracts, provider, token lifecycle, transaction, QR/PIN, offline security.
- Phase 4 – Pre-Development: prototype, validation, kiểm thử thực tế iOS/Android và tiêu chí nghiệm thu.

Chưa lựa chọn provider, Database Schema, API Contract hoặc công nghệ cụ thể. Chưa kiểm chứng hành vi trên thiết bị thực tế. Tài liệu này không tự sửa các tài liệu baseline khác.

## 13. Bổ sung 03/12/2026 (D-85)

Liên quan: [Định danh, đăng nhập và Dùng thử Trợ Lý Pal V1.1](Identity_Authentication_AI_Trial_Business_Logic_V1.1.md).

| Mã | Quy tắc |
|---|---|
| AUTH-09 | Không có Guest ở cả hai app. Định danh ẩn danh của App Con chỉ là phương tiện để ghép máy (AUTH-01). |
| PAIR-12 | QR: Owner tạo và hiện, App Con quét. Mã 6 số (dự phòng, D-80): **App Con hiện mã, Owner đã đăng nhập nhập mã** trên Parent App. Không cho bản cài chưa ghép gửi mã 6 số do Owner tạo lên Backend, vì mã 6 số đoán được. |
| RMV-15 | Hiện hành: Remove Child thu hồi mọi thiết bị của trẻ; thiết bị nhận trạng thái thu hồi thì đăng xuất và xóa dữ liệu cục bộ (RMV-14). Chế độ Disconnected của FamilySpace V1.0 (MEM-01, PRV-01: trẻ bị gỡ vẫn xem dữ liệu cá nhân) không làm ở MVP (AUTH-D2); khi làm, trẻ xác thực bằng PIN riêng. |
| AUTH-TR-10 | Đề xuất dọn định danh ẩn danh của bản cài chưa từng ghép sau 7 ngày. |
