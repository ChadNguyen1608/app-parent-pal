# Hand-off từ phiên UI sang phiên chính (backend)

- **Ngày lập:** 05/12/2026. Người soạn: AI (phiên UI). Cập nhật mỗi khi phiên UI cần thêm dữ liệu hay hàm.
- **Nguồn thiết kế:** hand-off HF-01 (Trang chủ, đã duyệt) và HF-02 (trang của con, bản review), Figma `0wv9KPxGNuX0RTlcBGOecK`; bản câu chữ HF-01/HF-02; phụ lục asset.
- **Cách dùng:** mỗi mục là một việc cho phiên chính. Phiên UI không sửa `backend/`, migration, Edge Function, `src/data/api.ts`, `policy-matrix.json`. Trong lúc chờ, giao diện dùng dữ liệu mẫu **chỉ ở bản giả lập** (`EXPO_PUBLIC_API_MOCK=1`); bản thật hiện "chưa có dữ liệu".

## 1. Quyết định của chủ sản phẩm trong phiên UI (05/12/2026)

Chưa có số D-xx. Phiên chính ghi vào `Owner_Decision_Log_20261115.md` nếu đồng ý.

| # | Nội dung |
|---|---|
| UI-Q1 | Thanh điều hướng app bố mẹ đổi sang **5 tab**: Trang chủ, Thông tin, AI Trợ lý, Gia đình, Cá nhân. **Guardian không thấy tab AI Trợ lý** (D-86). |
| UI-Q2 | Nội dung tab cũ: Lịch tuần (PA-11) vào tab **Lịch** trong trang của con; Lên kế hoạch (PA-05) vào ô **Kế hoạch**; Tuần qua (PA-21) vào ô **Báo cáo**; quyền riêng tư, dữ liệu, thỏa thuận, đăng xuất vào tab **Cá nhân**; tab **Thông tin** hiện màn "chưa có". |
| UI-Q3 | Trang chủ có **6 ô thành viên**: Owner, Guardian, Con 1, Con 2, Con 3, Guardian 2 (ở cuối). Gói Free: Con 2, Con 3, Guardian 2 là ô khóa (đúng sức chứa D-77). Không đủ chiều ngang thì hàng ô cuộn ngang. |
| UI-Q4 | **Ngôi sao gói** chỉ ở ô Owner (gói của gia đình) và ô con (Child License). Ô Guardian không có sao. |
| UI-Q5 | Đề xuất của con hiện **ở cả hai nơi**: tab Đề xuất trong trang từng con, và hàng chờ chung ở màn Kế hoạch. Chỉ Owner duyệt; Guardian chỉ xem. |
| UI-Q6 | Tiến độ hôm nay hiện **"x/y việc"**, không hiện phần trăm, không điểm. |
| UI-Q7 | Câu chữ dùng **"con"** thay "trẻ"; lời chào dùng cách gọi phụ huynh đã chọn ("Chào chị Lan!"). |
| UI-Q8 | Nút (−) trên ô con = **gỡ con khỏi FamilySpace** (Remove Child, FamilySpace V1.0). |
| UI-Q9 | **Chuyển Owner:** Owner mới có đúng quyền như Owner cũ. Chi tiết do backend đề xuất. D-82 ghi "chưa có quyết định cho: chuyển Owner", cần ghi quyết định. |

## 2. Việc cho phiên chính

> **06/12/2026:** BE-01 đến BE-06 đã làm xong. Hàm, cách nối và thay đổi so với bảng dưới (UI-Q5, "Disconnected" ở BE-04): xem `build-document/Backend_UI_Handoff_BE01-06.md`. BE-07 chưa làm.

| Mã | Việc | Màn dùng | Yêu cầu chính | Căn cứ |
|---|---|---|---|---|
| BE-01 | Đọc lịch của một con theo ngày và theo tuần | Trang của con, tab Lịch; ô Kế hoạch | Vào: `childId`, khoảng ngày (giờ VN). Ra: danh sách khối (giờ bắt đầu, giờ kết thúc, tên hoạt động, nhóm hoạt động, ai làm). Owner và Guardian đọc được (D-86); máy con đọc lịch của chính mình. Đã có `schedule_inputs`, `schedule_commit_apply`, `plan_set` phía máy chủ nhưng app chưa có hàm đọc lịch đã chốt. | MVP module F04-G01-M01, F04-G04-M01 |
| BE-02 | Tiến độ hôm nay | Trang của con, Tổng quan | Ra: số việc xong và tổng số việc trong ngày của một con, theo nhật ký Xong/Hoàn tác. Ngày ốm, nghỉ không tính "chưa xong". Là tự báo, không phải năng lực; không điểm. | F06-G02-M01, F06-G02-M02; UI-Q6 |
| BE-03 | Đề xuất của con: danh sách, Duyệt, Từ chối | Tab Đề xuất; hàng chờ ở Kế hoạch | Danh sách theo con và danh sách chung của gia đình; mỗi mục: tiêu đề, nội dung (ví dụ "chuyển sang 20:30"), người đề xuất, thời điểm, trạng thái (chờ duyệt, đã duyệt, đã từ chối). Duyệt và Từ chối: chỉ Owner; kiểm đề xuất còn chờ duyệt và đúng con; chống bấm hai lần (khóa idempotency); trả trạng thái mới. Duyệt có đổi lịch hay không theo quy trình lập lịch. Lý do từ chối: chưa chốt. | Spec tab của con §4 ("Con muốn đề xuất"); F04-G03-M02, F04-G06-M01; UI-Q5 |
| BE-04 | Gỡ con khỏi FamilySpace | Trang chủ, nút (−) trên ô con | Chỉ Owner. Seat trống, về Free; Child License về Pool (giữ cooldown, LIC-03); máy con chuyển Disconnected; giữ Identity và hồ sơ. Khác với "xóa hồ sơ con" (`deletionRequest` HO_SO_CON) đang có. | FamilySpace V1.0 mục 1 (Remove Child), mục vòng đời; UI-Q8 |
| BE-05 | Thêm lại con đã gỡ (Reactivate) | Trang chủ, ô "Thêm" | Danh sách con đã gỡ còn hồ sơ; thêm lại vào Seat trống nếu đủ sức chứa. Làm sau BE-04. | FamilySpace V1.0 (Reactivate) |
| BE-06 | Chuyển Owner | Trang chủ, ô Guardian; Gia đình | Owner mới nhận đúng quyền Owner cũ (gói, license, quản lý thành viên). Cần quyết định trước khi làm. | UI-Q9 |
| BE-07 | Thông báo chung trên Trang chủ | Trang chủ, thẻ "Thông báo chung" | Hiện thẻ mở màn Thông báo (PA-15) và đếm tin chưa xem bằng `listChildAlerts`. Nếu "cập nhật từ gia đình" cần loại tin khác (lịch đổi, đề xuất mới), cần một nguồn tin chung theo quyền xem. | HF-01 |

## 3. Tính năng có trên thiết kế nhưng chưa có trong nấc 1

Phiên UI dựng lối vào, bấm vào mở màn "chưa có". Chưa cần backend cho tới khi chủ sản phẩm đưa vào kế hoạch.

| Tính năng | Vị trí trên thiết kế | Ghi chú |
|---|---|---|
| Mục tiêu (PA-006) | Ô trong trang của con | Không có trong danh sách module nấc 1 |
| Báo cáo (PA-007) | Ô trong trang của con | Gắn với Tuần qua (PA-21), báo cáo tuần F06-G05 |
| Kỹ năng (PA-009), Học tập (PA-010) | Ô trong trang của con | Chưa có module |
| Thông tin được chia sẻ | Trang của con, Tổng quan | Dựa trên Nhật ký của con: D-82 ghi chưa có quyết định cho Journal |
| Tab Thông tin | Thanh điều hướng | Chưa có nội dung |
| Trang mua gói (PA-002-C) | Ngôi sao gói khi hết license trong Pool | App chưa có mua trong app; chỉ mở màn "chưa có" |
| Ảnh đại diện thành viên | Ô thành viên | Dùng chữ cái đầu; chưa có bộ avatar |

## 4. Bảng quy đổi mã màn (thiết kế ↔ repo)

| Thiết kế HF | Repo | Ghi chú |
|---|---|---|
| PA-001 Trang chủ | tab `trang-chu` (mới) | Khác PA-01 (đăng nhập) trong repo |
| PA-003 trang của con | màn `con/[childId]` (mới) | Khác PA-03 (Gia đình) trong repo |
| PA-008 Sức khỏe | PA-06 `suc-khoe` | Đã có |
| Lịch của con | thay PA-11 Lịch tuần | |
| Kế hoạch | PA-05 Lên kế hoạch | |
| Báo cáo | PA-21 Tuần qua | |

## 5. Dữ liệu giao diện đang chờ (bản giả lập)

Trang của con (`apps/mobile/src/app/(parent)/(tabs)/trang-chu/con-cai/[childId].tsx`) đọc qua `apps/mobile/src/data/mock-ui.ts`. Khi có hàm thật, phiên chính thay ba hàm dưới đây bằng lời gọi `Api` (giữ hình dạng dữ liệu hoặc báo phiên UI đổi màn), rồi xóa dữ liệu mẫu.

| Hàm tạm | Thay bằng | Hình dạng giao diện cần |
|---|---|---|
| `previewDay(childId)` | BE-01 + BE-02 | `{ done, total, items: [{ id, time "HH:MM", title }] }` cho hôm nay (giờ VN) |
| `previewProposals(childId, name)` | BE-03 (danh sách) | `[{ id, childId, title, detail, status: CHO_DUYET \| DA_DUYET \| TU_CHOI }]` |
| `previewDecide(id, approve)` | BE-03 (Duyệt/Từ chối) | trả trạng thái mới; lỗi khi đề xuất đã xử lý hoặc không còn quyền |

Bản thật (không bật giả lập) các hàm trên trả `null`: màn hiện "Chưa có lịch hôm nay", "Chưa có đề xuất nào", không có dữ liệu giả.
