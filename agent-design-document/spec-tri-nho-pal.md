# Khung trí nhớ 4 lớp của Pal (M4b)

Bản v0.1 · 04/12/2026 · Người soạn: AI · Trạng thái: **khung thiết kế, chưa bật, chờ chủ sản phẩm duyệt**. Chưa có migration: tạo bảng khi chủ sản phẩm quyết định bật (Q-PA-12: "lên khung, có thể chưa dùng ngay, nhưng tránh thiếu sót").

Nguồn: `CLAUDE.md` (Quyết định sản phẩm: trí nhớ 4 lớp, hai phạm vi, minh bạch), Spec kết nối 3.6 (`followup`), `spec-khung-du-lieu-theo-lop-agent.md` §7 (dữ liệu `rat_nhay_cam`), D-66 (sức khỏe), D-71 (giai đoạn test), D-86 (Guardian), PAL-10 (phụ huynh duyệt trước khi lưu thay đổi).

## 1. Bốn lớp

| Lớp | Mã | Pal nhớ gì | Ví dụ | Không nhớ |
|---|---|---|---|---|
| Hồ sơ | `HO_SO` | Điều phụ huynh kể về con, khá ổn định: sở thích, điều con không thích, cách con phản ứng, môn mạnh/khó, hoạt động đang theo | "[con 1] thích vẽ, ngại phát biểu trước lớp" | Chẩn đoán, nhãn tính cách, dữ liệu sức khỏe (D-66) |
| Dòng thời gian | `DONG_THOI_GIAN` | Sự việc có ngày: điều đã thử, kết quả, thay đổi lớn | "02/12: thử chia bài hai đợt, [con 1] đỡ khóc" | Lời nguyên văn dài; chỉ tóm tắt một câu |
| Việc đang theo dõi | `THEO_DOI` | Việc Pal hẹn hỏi lại, có ngày hỏi | "Hỏi lại sau 3 ngày: chia hai đợt có đỡ căng không" | Việc phụ huynh chưa đồng ý theo dõi |
| Về chính phụ huynh | `PHU_HUYNH` | Điều phụ huynh kể về mình liên quan tới việc nuôi con: thời gian rảnh, điều họ thấy khó, cách họ muốn được gọi | "Chị về nhà khoảng 18h; muốn câu trả lời ngắn" | Cảm xúc chi tiết, chuyện riêng không liên quan việc nuôi con |

## 2. Phạm vi

| Phạm vi | Ai thấy | Mặc định |
|---|---|---|
| `RIENG` | Chỉ người lớn đã kể (tác giả) | **Mặc định cho mọi mục.** Lớp `PHU_HUYNH` luôn `RIENG`, không đổi được |
| `CA_NHA` | Mọi người lớn trong FamilySpace xem được (Guardian chỉ xem, D-86) | Tác giả chủ động đổi từng mục |

- Không đưa dữ liệu `RIENG` của người này cho người lớn khác, kể cả qua lời của Pal (CLAUDE.md).
- Chuyển quyền Owner: mục `RIENG` vẫn thuộc tác giả cũ; người nhận quyền không thấy.

## 3. Nguyên tắc

| Mã | Quy tắc |
|---|---|
| TN-01 | **Phụ huynh duyệt trước khi lưu.** Pal không tự ghi trí nhớ. Pal đề xuất ("Pal muốn nhớ: …"), phụ huynh bấm Lưu, Sửa hoặc Bỏ (giống PAL-10) |
| TN-02 | **Minh bạch:** mọi mục hiện ở màn "Pal nhớ gì", sửa, xóa, đổi phạm vi được. Xóa là xóa thật (không chỉ ẩn), trừ bản ghi kiểm toán không chứa nội dung |
| TN-03 | Mỗi mục có nguồn: lượt hội thoại nào, ai kể, ngày nào |
| TN-04 | Không lưu dữ liệu sức khỏe (D-66), chẩn đoán, tên thuốc, nhãn tính cách. Gateway kiểm lại trước khi ghi |
| TN-05 | Mục `rat_nhay_cam` (sức khỏe tâm thần, xâm hại, giới tính): **không đề xuất lưu**; nếu phụ huynh tự thêm thì luôn `RIENG`, không gửi cho agent, không vào báo cáo tuần, không vào truy vấn tra mạng |
| TN-06 | Gửi cho agent: chỉ mục `ACTIVE`, đúng con đang bàn, đã ẩn danh, tối đa 12 mục và 2.000 ký tự mỗi lượt; ưu tiên `THEO_DOI` đến hạn, rồi `HO_SO`, rồi `DONG_THOI_GIAN` gần nhất |
| TN-07 | Mỗi mục tối đa 300 ký tự, một ý, viết bằng lời thường. Không chép nguyên văn tin nhắn |
| TN-08 | Giai đoạn test lưu hết (D-71). Trước phát hành: chốt thời hạn giữ và cách xóa khi rời FamilySpace |

## 4. Luồng

1. Agent thấy điều đáng nhớ → trả action mới `memory_suggestion` (mục 6). Không có gì được lưu.
2. Cổng kiểm (TN-04, TN-05, độ dài), đổi nhãn về tên, trả app.
3. App hiện thẻ "Pal muốn nhớ" kèm phạm vi mặc định `RIENG`. Phụ huynh bấm Lưu (có thể sửa chữ, đổi phạm vi) hoặc Bỏ.
4. Lưu → app gọi hàm `pal-memory` (`action: create`), cổng ghi bảng.
5. Lượt sau: cổng chọn mục theo TN-06, ẩn danh, gửi trong `context.memory[]`.
6. `THEO_DOI` đến hạn: cổng gửi trong `context.followups_due[]`; Pal hỏi lại ở đầu lượt kế tiếp, rồi đề xuất đóng việc theo dõi.
7. Màn "Pal nhớ gì": `pal-memory` `list`, `update`, `delete`, `set_scope`.

## 5. Bảng dữ liệu (phác thảo, chưa tạo)

```sql
create table app.pal_memory (
  id                uuid primary key default gen_random_uuid(),
  household_id      uuid not null references app.households (id),
  author_member_id  uuid not null references app.members (id),
  child_id          uuid references app.children (id),          -- null với lớp PHU_HUYNH
  layer             text not null check (layer in ('HO_SO', 'DONG_THOI_GIAN', 'THEO_DOI', 'PHU_HUYNH')),
  scope             text not null default 'RIENG' check (scope in ('RIENG', 'CA_NHA')),
  text              text not null check (char_length(text) between 1 and 300),
  event_date        date,                                       -- DONG_THOI_GIAN
  ask_after         date,                                       -- THEO_DOI
  followup_status   text check (followup_status in ('OPEN', 'DONE', 'DISMISSED')),
  sensitivity       text not null default 'thuong' check (sensitivity in ('thuong', 'rat_nhay_cam')),
  source_message_id uuid references app.pal_messages (id),
  created_at        timestamptz not null default clock_timestamp(),
  updated_at        timestamptz not null default clock_timestamp(),
  check (layer <> 'PHU_HUYNH' or (scope = 'RIENG' and child_id is null)),
  check (sensitivity <> 'rat_nhay_cam' or scope = 'RIENG'),
  check ((layer = 'THEO_DOI') = (ask_after is not null))
);
-- RLS: SELECT khi là tác giả, hoặc scope = 'CA_NHA' và cùng FamilySpace (và con còn hiển thị theo mục đích đã đồng ý).
-- Ghi chỉ qua hàm app.pal_memory_* (security definer, kiểm quyền), không cho INSERT/UPDATE/DELETE trực tiếp.
```

Hàm cần có (bên cổng làm khi bật): `app.pal_memory_list`, `app.pal_memory_create`, `app.pal_memory_update`, `app.pal_memory_delete`, `app.pal_memory_set_scope`, và hàm nội bộ chọn mục gửi agent. Mỗi hàm thêm vào `policy-matrix.json` và có test quyền.

## 6. Thêm vào hợp đồng (bản sau của Spec kết nối, chỉ thêm)

| Chỗ | Trường mới |
|---|---|
| Yêu cầu cổng → agent | `context.memory[]` = `{ref, layer, child_label, text, date}` (đã ẩn danh; `ref` là số thứ tự trong lượt, không phải id CSDL) · `context.followups_due[]` = `{ref, child_label, question, asked_at}` |
| Phản hồi agent → cổng | action `memory_suggestion` = `{child_label \| null, layer, text, event_date?, ask_after_days?}`; action `followup_close` = `{ref, outcome}` |
| Phản hồi cổng → app | Như trên, `child_label` đổi thành `child_id` |

## 7. Câu hỏi cho chủ sản phẩm (khi bật)

| # | Câu hỏi | Đề xuất |
|---|---|---|
| 1 | Phụ huynh duyệt từng mục trước khi lưu (TN-01), hay Pal tự lưu rồi phụ huynh xóa sau? | Duyệt trước: an toàn hơn cho dữ liệu trẻ, khớp PAL-10 |
| 2 | Mặc định phạm vi `RIENG` cho mọi mục? | Có |
| 3 | Guardian xem mục `CA_NHA` ở đâu? | Trong hồ sơ con, chỉ đọc |
| 4 | Thời hạn giữ sau phát hành | Giữ tới khi phụ huynh xóa hoặc rời FamilySpace; chờ ý kiến pháp lý |
