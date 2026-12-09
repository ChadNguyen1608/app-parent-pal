# Hand-off từ phiên chính (backend) sang phiên UI: BE-01 đến BE-06

- **Ngày lập:** 06/12/2026. Người soạn: AI (phiên chính).
- **Trả lời cho:** `build-document/UI_Backend_Handoff.md`, mục 2 (BE-01 đến BE-06). BE-07 chưa làm.
- **Quyết định:** D-88 trong `Owner_Decision_Log_20261115.md`.
- **PR:**

  | PR | Nội dung | Trạng thái |
  |---|---|---|
  | #88 | BE-01/02 | đã merge |
  | #89 | BE-03 | đã merge |
  | #91 | BE-04/05 | đã merge |
  | #92 | BE-06 | chờ merge cùng file này |

  Migration được đẩy lên Supabase sau khi merge.
- **Cách dùng:**
  - Mọi hàm đã có trong `Api` (`src/data/types.ts`), bản thật (`src/data/api.ts`) và bản giả lập (`src/data/mock.ts`).
  - Phiên UI chỉ gọi qua `Api`, không gọi RPC trực tiếp.
  - Lỗi trả về `ApiError` với `code` như các hàm khác: FORBIDDEN, NOT_FOUND, VALIDATION, FROZEN, PLAN_REQUIRED, RATE_LIMITED.
  - Câu chữ hiển thị vẫn đặt trong `src/content/cau-chu.ts`. Không hiện chữ `message` của máy chủ thay cho câu chữ đã duyệt, trừ khi màn đó đang làm vậy.

## 1. Việc phiên UI cần làm

1. **Thay dữ liệu mẫu `src/data/mock-ui.ts`** (`previewDay`, `previewProposals`, `previewDecide`) bằng các hàm thật ở mục 2 và 3. Bản giả lập đã có dữ liệu mẫu riêng trong `mock.ts`, nên xóa được `mock-ui.ts`.
2. **Sửa UI-Q5:** Guardian **duyệt được** đề xuất khi gia đình có gói (D-88, khớp D-86 mục 5). Hiện nút Duyệt/Từ chối theo `proposal.canDecide`, không tự suy từ vai.
3. **Nút (−) trên ô con** gọi `childRemove`. Ô "Thêm" có thêm danh sách `childrenRemoved` để thêm lại.
4. **Chuyển Owner** đặt ở ô Guardian hoặc tab Gia đình. Người nhận thấy lời mời qua `ownerTransferPending` (direction `IN`).
5. **Thông báo đẩy mới:** `de_xuat_moi`, `de_xuat_ket_qua`, `owner_chuyen`. Payload chỉ có `{type, id}`. Bấm vào thì mở màn tương ứng rồi gọi hàm đọc để lấy nội dung.

## 2. BE-01, BE-02: lịch đã chốt, Xong/Hoàn tác, tiến độ

| Hàm `Api` | Ai gọi | Vào | Ra |
|---|---|---|---|
| `childSchedule(childId, from?, to?)` | Owner, Guardian (có quyền xem lịch), máy con (con của chính máy) | Ngày `YYYY-MM-DD` giờ Việt Nam. Bỏ trống = hôm nay. Tối đa 42 ngày | `ChildSchedule` |
| `childTodayProgress(childId)` | như trên | | `TodayProgress {done, total, date, hasSchedule}` |
| `taskCheck(childId, key, done)` | máy con: khối `markBy = 'CHILD'`; Owner: khối `markBy = 'PARENT'` | `key` của khối, `done` true = Xong, false = Hoàn tác | tiến độ mới (`TodayProgress`) |

**`ChildSchedule`:**

- `hasSchedule = false`: con chưa có lịch chốt, `days` rỗng. Màn hiện "chưa có lịch", không phải lỗi.
- `today`: ngày hôm nay theo giờ Việt Nam. Dùng giá trị này để biết khối nào là "Bây giờ", không dùng đồng hồ máy.
- `days[]`: `{date, weekday (T2..CN), exception, done, total, items[]}`. `exception = true` khi ngày đó dùng lịch ngoại lệ, ví dụ ngày nghỉ.
- `items[]`:
  - `key`: dạng `"HH:MM|tên khối"`, dùng cho `taskCheck`.
  - `start`, `end`, `title`, `tasks[]`.
  - `group`: nhóm hoạt động, ví dụ `truong`, `hoc_them`, `hoc_nha`, `choi_nghi`, `sinh_hoat`, `ngu`.
  - `kind`, `confirm`: chữ gốc của bộ xếp lịch, **không hiện ra màn hình**.
  - `markBy`: `CHILD`, `PARENT` hoặc `null`.
  - `counts`: khối có tính vào "x/y" không.
  - `done`, `doneAt`.

**Quy tắc:**

- Tiến độ chỉ hiện "Đã xong x/y" (UI-Q6). Khối `markBy = null` (học ở trường, đi lại, khối không cần xác nhận) không tính.
- Nút Xong trên máy con hiện khi `markBy = 'CHILD'` **và** `myFamilyState().canMarkDone` là true (D-79: con gói Free chỉ xem). Gọi thiếu quyền thì máy chủ trả FORBIDDEN, rule D-79.
- Khối `markBy = 'PARENT'` ("Bố mẹ xác nhận"): chỉ Owner bấm. Guardian chỉ xem dấu Xong.
- Chỉ đánh dấu được việc của **hôm nay**. Gọi lặp an toàn.
- Gia đình tạm dừng: đọc được; bấm Xong bị FROZEN.

## 3. BE-03: đề xuất của con

**Luồng:**

1. Con gửi đề xuất bằng `proposalCreate`. Đề xuất ở trạng thái `CHO_DUYET`. Người duyệt nhận thông báo `de_xuat_moi`.
2. Người duyệt bấm Duyệt hoặc Từ chối bằng `proposalDecide`, kèm lời nhắn tùy chọn. Kết quả là `DA_DUYET` hoặc `TU_CHOI`. Máy con nhận thông báo `de_xuat_ket_qua`.
3. Khi `DA_DUYET` (`next = 'LAP_LICH'`), Owner mở Lên lịch có điền sẵn nội dung đề xuất:
   1. Gọi `schedule-preview` để Pal/bộ xếp lịch vẽ lịch mới (lịch ngày cho phạm vi `NGAY`, lịch tháng cho `THANG`).
   2. Owner xem và lưu bằng `schedule-commit`.
   3. Gọi `proposalMarkApplied(id, versionId)` với phiên bản vừa lưu. Đề xuất chuyển sang `DA_AP_DUNG`.
4. Con rút đề xuất đang chờ bằng `proposalCancel`. Đề xuất chuyển sang `DA_HUY`.

| Hàm `Api` | Ai gọi | Ghi chú |
|---|---|---|
| `proposalCreate(input)` | máy con, khi `myFamilyState().canPropose` là true | Xem chi tiết đầu vào bên dưới bảng. Lỗi RATE_LIMITED khi có quá 5 đề xuất chờ hoặc quá 10 đề xuất một ngày |
| `proposalCancel(id)` | máy con | chỉ đề xuất đang chờ |
| `proposalList(childId?, state?)` | máy con: đề xuất của mình; người lớn: một con, hoặc mọi con khi bỏ `childId` (hàng chờ chung ở Kế hoạch) | Trả `{items, pending}`. `pending` dùng làm số đếm trên ô |
| `proposalDecide(id, approve, comment?)` | Owner; Guardian khi gia đình có gói | Trả `{proposal, next}`. Đề xuất đã xử lý thì VALIDATION. Gọi lặp cùng quyết định thì trả bản cũ |
| `proposalMarkApplied(id, versionId)` | Owner | Phiên bản phải là của con đó và được lưu sau lúc duyệt |

**Đầu vào của `proposalCreate`:**

- `kind`: `XIN_NGHI`, `DOI_MON`, `BOT_LICH` hoặc `KHAC`.
- `scope`: `NGAY` (dài tối đa 14 ngày) hoặc `THANG` (không có `dateTo`).
- `dateFrom`: từ hôm nay đến 90 ngày tới.
- Tùy chọn:
  - `activityId`: thẻ hoạt động liên quan, cho `DOI_MON` và `BOT_LICH`.
  - `blockKey`: khối lịch liên quan.
  - `note`: tối đa 300 ký tự; **bắt buộc** khi `kind = 'KHAC'`.
  - `idempotencyKey`: chống gửi hai lần.

**Mỗi `Proposal`:**

- Nội dung đề xuất: `kind`, `scope`, `dateFrom`, `dateTo`, `activityName`, `note`.
- Trạng thái: `state`.
- Người duyệt: `decidedByCallName`, `decidedByRole`, `comment`.
- `canDecide`: dùng để hiện nút. Đã tính sẵn vai và gói.

**Câu chữ phiên UI cần đặt** (chưa có trong `cau-chu.ts`): tên 4 loại đề xuất, 5 trạng thái, tiêu đề và thân thông báo hiển thị trong app. Câu chữ thông báo đẩy hiện đặt tạm ở `functions/_shared/fcm.ts`, chờ chủ sản phẩm duyệt.

## 4. BE-04, BE-05: gỡ con, thêm lại

| Hàm `Api` | Ai gọi | Kết quả |
|---|---|---|
| `childRemove(childId, true)` | Owner, sau bước xác nhận lần hai trên màn | Con ẩn khỏi gia đình, Seat trống. Child License về Pool, hạn không đổi, giữ mốc cooldown (LIC-03). Mọi máy của con bị thu hồi (máy con thấy liên kết bị hủy thì tự xóa dữ liệu trên máy, như luồng hủy ghép hiện có). Đề xuất đang chờ bị hủy. Trả `{bindingsRevoked, licenseId, replay}` |
| `childrenRemoved()` | Owner | `{items: RemovedChild[], capacity}`: tên gọi, lớp/tuổi, ngày gỡ, đã có lịch chưa; kèm sức chứa để biết còn Seat không |
| `childRestore(childId)` | Owner | Thêm lại **không nhập lại hồ sơ** (giữ hồ sơ, cài đặt, lịch). Hết Seat thì PLAN_REQUIRED. Con về Free cho tới khi Owner cấp license (`licenseAssign`). Máy con phải ghép lại |

**Khác nhau giữa gỡ và xóa:**

- Gỡ là `childRemove`.
- Xóa hồ sơ là `deletionRequest('HO_SO_CON', ...)`: xóa thật sau thời hạn, không thêm lại được.
- Màn xác nhận gỡ nên nói rõ khác biệt này.
- Không có trạng thái "Disconnected" (D-88, AUTH-D2). Sửa câu "máy con chuyển Disconnected" của BE-04 thành "máy con bị thu hồi".

## 5. BE-06: chuyển Owner

| Hàm `Api` | Ai gọi | Ghi chú |
|---|---|---|
| `ownerTransferRequest(toMemberId)` | Owner | Chỉ cho Guardian đang tham gia (lấy `memberId` từ `listAdults`). Mỗi gia đình một yêu cầu chờ; gửi cho người khác thì yêu cầu cũ bị thay. Hết hạn sau 72 giờ. Gia đình tạm dừng: FROZEN |
| `ownerTransferCancel()` | Owner | Hủy yêu cầu đang chờ |
| `ownerTransferPending()` | Owner, Guardian | `null` hoặc `{transfer, direction}`. `OUT`: Owner đã gửi. `IN`: mình được mời nhận |
| `ownerTransferRespond(id, accept)` | Guardian được mời | Đồng ý thì đổi vai ngay và trả `role = 'PRIMARY'`; từ chối thì không đổi gì |

**Sau khi đổi vai:**

- **Gói và license:** gói, Owner License, Child License và Pool giữ nguyên (theo FamilySpace).
- **Owner cũ:** thành Guardian thấy mọi con.
  - Mất tab AI Trợ lý (Guardian không hỏi Pal, D-86).
  - Lịch sử Pal riêng của họ không chuyển sang Owner mới.
- **Owner mới:**
  - Chưa có Parent PIN. Lần ghép máy đầu sẽ được yêu cầu đặt PIN, như `pairConfirm` và `pairQrCreate` hiện nay.
  - Lời mời Guardian còn hạn của Owner cũ bị hủy.
- **App:** sau khi đổi vai, gọi lại `getHome()` và `mySpace()` để cập nhật vai và quyền trên mọi màn.
- **Bản giả lập:** `mockAcceptOwnerTransfer()` mô phỏng việc Guardian đồng ý (người dùng giả lập thành Guardian).

## 6. Mặc định backend tự chọn, chờ chủ sản phẩm xem

Các số dưới đây nằm trong `private.settings` (CHUA_CHOT). Chủ sản phẩm đổi được bằng `app.setting_set`, không cần sửa mã.

| Setting / quy tắc | Giá trị |
|---|---|
| `proposal_pending_max` | 5 đề xuất chờ mỗi con |
| `proposal_per_day` | 10 đề xuất mỗi con mỗi ngày |
| `proposal_day_span_max` | đề xuất theo ngày dài tối đa 14 ngày |
| `owner_transfer_ttl_hours` | 72 giờ |
| `schedule_read_max_days` | 42 ngày mỗi lần đọc lịch |
| Con gói Free gửi đề xuất | Không (theo D-79, `canPropose`) |
| Lưu lịch mới sau khi duyệt | Chỉ Owner. Guardian duyệt thì Owner nhận thông báo `de_xuat_ket_qua` |
| Guardian duyệt khi đang dùng thử | Có (dùng thử tính là có gói) |
