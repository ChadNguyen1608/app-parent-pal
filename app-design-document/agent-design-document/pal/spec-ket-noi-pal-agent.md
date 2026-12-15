# Spec kết nối Pal Agent v0.2

Ngày 30/11/2026. Trạng thái: **nháp chờ chủ sản phẩm và agent bên kia đọc**. Người soạn: AI, chưa kiểm chứng độc lập.
Người đọc chính: agent và dev xây "Custom AI Agent Pal" (backend riêng). Người đọc phụ: chủ sản phẩm (đọc mục 11).

Nguồn đã đọc để viết: `backend/supabase/functions/pal-chat/handler.ts`, `_shared/pal-{anon,safety,llm,prompt,core}.ts`, `_shared/api.ts`, migration `20261119200000_pal_tu_van_d69.sql` và `20261128200000_pal_my_plan_luot_hoi.sql`, mục "D-69, D-71" của `backend/supabase/README.md`, `Database-design-document/` (README, `spec-luong-tu-van.md`, thư mục `ai-data-gen/`), `app-design-document/agent-design-document/pal/guide-cach-pal-tra-loi.md`, `CLAUDE.md` phần Sản phẩm, Owner_Decision_Log (D-72, D-75, D-76).

Quy ước: **PHẢI** = bắt buộc để qua nghiệm thu. **NÊN** = khuyến nghị. **[ĐỀ XUẤT]** = Claude đề xuất, chưa ai chốt; các mục đó gom ở mục 11. Mã `Q-PA-xx` trỏ tới câu hỏi ở mục 11.

---

## Thay đổi v0.2 (04/12/2026, milestone M1, bên agent soạn; bên cổng rà theo D-84)

Tên file giữ `_v0.1` để không gãy đường dẫn. `schema_version` trong thân vẫn là `"pal-agent/0.1"` (chỉ thêm, không phá).

| # | Chỗ | v0.2 |
|---|---|---|
| 1 | Nơi chạy agent (1.4, 8.1) | Edge Function `pal-agent` trong cùng dự án Supabase (D-84). `PAL_AGENT_URL = https://<ref>.supabase.co/functions/v1/pal-agent`; điểm cuối là `PAL_AGENT_URL + /v1/pal/respond`, kiểm sống `PAL_AGENT_URL + /v1/health`. Chuỗi ký vẫn dùng đường dẫn `/v1/pal/respond`. Hàm deploy với `verify_jwt = false` (`config.toml`); chữ ký HMAC thay JWT |
| 2 | `tier` (3.3) | `FREE` \| `TRIAL` \| `SUBSCRIBED` (D-77). Bỏ `PREMIUM` |
| 3 | `policy.allow_hourly_schedule` (3.3, 3.6, 2.4) | **`true` ở mọi gói** (D-77: Owner Free tạo, sửa, đồng bộ Bảng 1). Cổng chỉ bỏ `schedule_hint` khi giá trị này `false` |
| 4 | `safety_flags` (3.3, 5.1) | Cổng **không gửi** `PARENT_DISTRESS` (bỏ cơ chế ngày 03/12/2026); agent gặp thì bỏ qua. Cờ vẫn còn trong ràng buộc CSDL cho bản ghi cũ |
| 5 | Phản hồi cổng → app (mục mới) | Thêm trường `actions[]` (luôn có, có thể rỗng). Mỗi phần tử giữ trường của 3.6 nhưng **`child_label` đổi thành `child_id`** (uuid con trong hộ), chữ trong `reason`/`note`/`text`/`question` đã khôi phục tên. Phần tử có liều thuốc bị bỏ. Lượt bị thay bằng lời mẫu (`blocked`) có `actions: []` |
| 6 | Yêu cầu app → cổng (mục mới) | Trường tùy chọn `mock_scenario` (chữ thường, số, `_`), **chỉ có tác dụng khi `PAL_BACKEND=agent-mock`**, để app thử từng kịch bản 8.2. Không có thì dùng secret `PAL_AGENT_MOCK_SCENARIO` hoặc `ok_basic` |
| 7 | Chế độ giả lập (8.2) | Agent chỉ nhận `X-Pal-Mode: mock` khi secret `PAL_AGENT_ALLOW_MOCK=1` (đặt ở dự án test). Thiếu thì 403 `AGENT_MOCK_DISABLED`. Cổng tự gửi header này khi `PAL_BACKEND=agent-mock` |
| 8 | Mã hoạt động (3.6) | Cổng kiểm `activity_code` theo danh mục sinh từ `knowledge.hoat_dong.v5.json` (`_shared/pal-activity-codes.ts`, test so lại); bỏ mục `chuyen_sang_cong_cu` |
| 9 | Agent chưa có AI thật (M1) | Yêu cầu không phải giả lập nhận 503 `AGENT_MAINTENANCE` → cổng trả `FEATURE_OFF` / `PAL-AGENT-OFF` |
| 10 | Giới hạn đã biết (M1) | Bộ nhớ `nonce` và idempotency của agent nằm trong bộ nhớ một instance. Cửa sổ ±60 giây giới hạn phát lại; bộ nhớ bền làm ở M4 |
| 11 | Quota (1.4, 2.1) | 10 / 20 / 30 câu mỗi ngày theo FREE / TRIAL / SUBSCRIBED (D-81) |
| 12 | Thay đổi cổng đã làm (10.1) | S1 (`_shared/pal-agent-client.ts`, công tắc `PAL_BACKEND` trong `handler.ts`), S2 (trả `actions`), S7 ở dạng log sự kiện `AGENT_ESCALATION`, `AGENT_OVER_BUDGET` (chưa ghi `ops_alerts`). Chưa làm: S3, S4, S5, S6, S8, S9 |
| 13 | Fixture dùng chung (8.3) | `backend/supabase/tests/fixtures/pal-agent/` (A.1, A.2 rút gọn, vector A.3). Test hai phía: `backend/supabase/functions/_tests/pal-agent.test.ts` (agent chạy trong tiến trình, đủ 20 kịch bản 8.2) |

> Ghi chú (03/12/2026): chủ sản phẩm đã trả lời các câu Q-PA (dùng đề xuất ở mục 11) và chốt agent chạy là Edge Function `pal-agent` trong dự án hiện có, bỏ cờ `PARENT_DISTRESS`, quota 10/20/30, kho kiến thức tra qua Postgres. Chi tiết và chỗ khác bản này: `app-design-document/agent-design-document/pal/spec-agent-pal.md` mục 2, 4. Bản v0.2 của spec này sẽ sửa theo ở milestone M1.

> Ghi chú (03/12/2026, D-85): bỏ Guest. Người lớn phải đăng nhập email + OTP và thuộc một FamilySpace mới dùng được Pal; không có lượt Pal ngoài FamilySpace. Hợp đồng không cần thêm giá trị `tier` mới.

> Ghi chú (30/11/2026): nghiệp vụ gói theo **FamilySpace V1.0** (D-77..D-81, `app-design-document/product-design-document/Phase 03 - System Design/08 Business Logic/FamilySpace_Business_Logic_V1.0.md`, đang đưa vào repo). Tham số (quota, trần token) chuyển sang bảng setting chung (D-81); tên `private.params` trong tài liệu này có thể đổi theo bảng mới.

## 1. Mục đích, phạm vi, sơ đồ

### 1.1. Mục đích
Parent-Pal có Edge Function `pal-chat` (Supabase). Hôm nay nó tự gọi thẳng Claude API. Chủ sản phẩm đang cho xây một agent riêng (backend riêng) để làm phần "não" của Pal: prompt, kho kiến thức, 3 luồng tư vấn, công cụ.

Spec này định nghĩa **hợp đồng** giữa hai bên: cổng `pal-chat` gọi agent thế nào, agent trả gì, ai chịu trách nhiệm việc gì.

### 1.2. Nguyên tắc
1. `pal-chat` **giữ vai cổng vào**. App không bao giờ gọi agent trực tiếp.
2. Thay đổi duy nhất ở luồng hiện tại: bước "gọi Claude" (bước 7 trong `handler.ts`) thành "gọi agent". Mọi bước khác của cổng giữ nguyên.
3. Cái gì rời khỏi Supabase đều đã ẩn danh. Agent không nhận tên con, tên người lớn, trường, địa chỉ, số điện thoại, email.
4. Mọi lượt gọi AI đều có token thật trong phản hồi để cổng cộng dồn và áp trần.
5. Lớp an toàn của cổng chạy trước và có quyền cuối. Agent có lớp an toàn riêng nhưng không thay được lớp của cổng.

### 1.3. Ngoài phạm vi v0.1
- App của con (máy con ẩn danh): hiện bị cổng từ chối (`PAL-AUTH`). Xem Q-PA-08.
- Streaming (xem 3.9, Q-PA-03).
- Bộ xếp lịch: vẫn là `schedule-preview` / `schedule-commit` (thuật toán, không AI). Agent chỉ **gợi ý dữ liệu** cho bộ này (xem 3.6, Q-PA-05).
- Phạm vi hội thoại "cả nhà": hiện cột `scope` chỉ nhận `RIENG`.

### 1.4. Sơ đồ luồng

```mermaid
sequenceDiagram
    autonumber
    participant App as App phụ huynh
    participant GW as pal-chat (cổng, Supabase)
    participant DB as CSDL Supabase
    participant AG as Backend agent Pal
    participant CL as Claude API

    App->>GW: POST {message, idempotency_key, conversation_id?, child_id?} + JWT người dùng
    GW->>DB: app.pal_prepare (cờ, khóa, gói, hạn mức, tên để ẩn danh, lịch sử)
    DB-->>GW: trạng thái + ngữ cảnh
    alt khẩn cấp hoặc hỏi thuốc (lớp an toàn của cổng)
        GW->>DB: app.pal_record_turn (counted=false)
        GW-->>App: lời mẫu 115/111/113 (KHÔNG gọi agent)
    else trạng thái không OK (hết lượt, hết token, khóa, tắt)
        GW-->>App: lỗi RATE_LIMITED / PAL_LOCKED / FEATURE_OFF
    else được phép gọi AI
        GW->>GW: ẩn danh (nhãn [con 1]...), kiểm lọt tên, kiểm ngân sách token
        GW->>AG: POST /v1/pal/respond (HMAC, JSON đã ẩn danh)
        AG->>AG: lớp an toàn riêng, chọn luồng, tra kho kiến thức
        AG->>CL: gọi Claude (1 hoặc nhiều lần, có thể có công cụ)
        CL-->>AG: câu trả lời + usage
        AG-->>GW: {reply, usage, sources, actions, safety, kb_version}
        GW->>GW: kiểm chữ ký + schema, đổi nhãn về tên, kiểm đầu ra (liều thuốc), kiểm actions
        GW->>DB: app.pal_record_turn (chữ ký ghi lượt, token) + pal_check_usage
        GW-->>App: {conversation_id, reply, actions, flags, remaining, state}
    end
```

---

## 2. Phân việc

### 2.1. Cổng `pal-chat` làm

| # | Việc | Ghi chú theo mã hiện có |
|---|---|---|
| G1 | Xác thực JWT người dùng | `handle()` trong `api.ts`: chỉ POST, cần `Authorization: Bearer`. Máy con (ẩn danh) bị từ chối `PAL-AUTH` |
| G2 | Kiểm đầu vào | `message` không rỗng, `idempotency_key` là uuid, `conversation_id`/`child_id` là uuid, dài tối đa `pal_max_question_chars` (2000, `PAL-LEN`) |
| G3 | Trạng thái, gói, quota | `app.pal_prepare`: `OFF`, `NO_HOUSEHOLD`, `FROZEN`, `NO_CONSENT`, `LOCKED`, `BUSY`, `TOKENS`, `QUOTA`, `RATE`, `OK`; gói `FREE`/`TRIAL`/`PREMIUM`; 5/20/100 lượt mỗi ngày (giờ VN) theo `private.params` |
| G4 | Lớp an toàn chạy trước | `pal-safety.ts`: khẩn cấp (tự hại, bạo hành, nguy hiểm tính mạng) và thuốc/liều thì **không gọi agent**, không tính lượt, không bị hạn mức chặn (BR-NTF-039) |
| G5 | Ẩn danh và khôi phục | `pal-anon.ts` (xem mục 4). Kiểm `leaks()` trước khi gửi; lọt thì thất bại an toàn `PAL-ANON`, không gửi |
| G6 | Ngân sách token trước khi gọi | Ước lượng + `max_output_tokens` so với trần hộ/ngày và ngân sách hệ thống/ngày; vượt thì `RATE_LIMITED` (`PAL-TOKENS`, `PAL-BUSY`), không gọi agent |
| G7 | Gọi agent, ký HMAC, retry, timeout | Mục 3 |
| G8 | Kiểm phản hồi agent | Chữ ký, schema, `usage` bắt buộc, độ dài, enum cờ an toàn, schema `actions` |
| G9 | Kiểm đầu ra | `checkOutput()`: chữ nêu liều thuốc (mg, ml, viên...) thì thay bằng lời mẫu, gắn cờ `OUTPUT_DOSE`. Lượt hỏi chẩn đoán: thêm `DIAGNOSIS_REMINDER` đầu câu |
| G10 | Lưu hội thoại | `app.pal_record_turn`: ghi tin phụ huynh + câu trả lời (đã khôi phục tên) vào `app.pal_messages`, phạm vi `RIENG`, RLS chỉ người viết đọc. Cần chữ ký `PAL_RECORD_KEY` (khóa này **khác** khóa nói chuyện với agent) |
| G11 | Ghi token | `private.ai_usage` (hộ, người, model, token vào/ra, chi phí ước tính) |
| G12 | Trần và đột biến | `pal_check_usage`: cảnh báo mềm 80%, khóa hộ khi đột biến theo giờ, tắt toàn bộ khi token hệ thống/giờ vượt ngưỡng. Hộ bị khóa thì cổng **không gọi agent** |
| G13 | Mã lỗi gửi app | `ApiError` + bảng `STATUS`; mục 3.10 ánh xạ lỗi agent sang mã của cổng |
| G14 | Idempotency phía người dùng | Gửi lặp cùng `idempotency_key`: trả lại câu đã lưu, **không gọi agent lần nữa** |
| G15 | Công tắc rollout | `PAL_BACKEND=claude\|agent\|agent-mock` (xem mục 8) |

### 2.2. Agent làm

| # | Việc | Ghi chú |
|---|---|---|
| A1 | System prompt của Pal | Theo `CLAUDE.md` phần Sản phẩm và `guide-cach-pal-tra-loi.md`. Các ràng buộc bắt buộc ở 2.4 |
| A2 | Kho kiến thức | Đọc, chọn, trích nguồn mã `NG-xxx`; báo `kb_version` (mục 6) |
| A3 | 3 luồng tư vấn | Luồng 1 xử lý nhanh, luồng 2 kế hoạch ngắn hạn, luồng 3 lộ trình dài hạn (`spec-luong-tu-van.md`). Agent tự chọn luồng theo khoảng thời gian của câu hỏi |
| A4 | Công cụ | Tra kho, tra bảng hoạt động/phương pháp, tra mạng (chỉ theo 6.5), tạo `actions` có cấu trúc |
| A5 | Lớp an toàn riêng | Quét lại tin nhắn và đầu ra; chỉ **báo** lên cổng, không tự thay lời khẩn cấp (mục 5) |
| A6 | Gọi Claude và báo token | Cộng dồn **mọi** lần gọi model trong một lượt (kể cả công cụ, thử lại); báo trong `usage` |
| A7 | Giữ nhãn ẩn danh | Mục 4.3 |
| A8 | Tôn trọng giới hạn cổng gửi | `limits.max_output_tokens`, `max_total_tokens`, `deadline_ms`, `max_reply_chars`, `policy.*` |
| A9 | Idempotency | Cùng `turn_id` + cùng thân: trả lại kết quả cũ, không gọi Claude lần nữa (3.8) |
| A10 | Nhật ký không chứa nội dung | Mục 9 |

### 2.3. Agent KHÔNG được làm

| # | Cấm | Lý do |
|---|---|---|
| X1 | Nhận hay yêu cầu dữ liệu chưa ẩn danh (tên thật, trường, địa chỉ, số điện thoại, email, ngày sinh đầy đủ, ảnh, giọng nói) | `CLAUDE.md`: không gửi tên con, trường, địa chỉ ra API nước ngoài khi chưa ẩn danh |
| X2 | Hỏi phụ huynh tên thật, tên trường, địa chỉ | Prompt hiện tại đã cấm; giữ nguyên |
| X3 | Gọi thẳng CSDL Supabase bằng `service_role` | Chỉ khi chủ sản phẩm duyệt riêng (Q-PA-02). Mặc định: agent **không** có khóa Supabase nào |
| X4 | Lưu dữ liệu trẻ lâu dài ngoài phạm vi đã thống nhất | Chỉ được giữ: bộ nhớ đệm idempotency (3.8) và nhật ký kỹ thuật (mục 9). Bộ nhớ hội thoại hay hồ sơ: chỉ khi Q-PA-01, Q-PA-12 chốt |
| X5 | Gửi nội dung hội thoại, kể cả đã ẩn danh, cho bên thứ ba ngoài Claude API (công cụ tìm kiếm, phân tích, log SaaS) | Chưa có thỏa thuận xử lý dữ liệu (Q-PA-14) |
| X6 | Chẩn đoán, nêu tên thuốc hoặc liều, hướng dẫn xử trí khẩn cấp | `CLAUDE.md`; mục 5 |
| X7 | Tự đổi nhãn rủi ro, ghi vào hồ sơ con, hoặc tự tạo lịch cho con | Lịch chỉ do bộ xếp lịch tạo sau khi phụ huynh bấm xác nhận trong app |
| X8 | Chuyển nội dung do AI soạn sang "đã duyệt" | `CLAUDE.md`; mục 6.4 |
| X9 | Đề xuất trả phí khi phụ huynh đang buồn; so con với trẻ khác; chấm điểm tự tin | `CLAUDE.md`, 2.4 |
| X10 | Dùng tên thật, id hộ, id người dùng, id con làm khóa log hay khóa lưu trữ | Agent chỉ thấy mã `conversation_id`, `turn_id` (uuid của cổng) và nhãn |

### 2.4. Ràng buộc sản phẩm agent PHẢI giữ (từ `CLAUDE.md`)

| Ràng buộc | Nội dung |
|---|---|
| Giọng | Xưng "mình". Gọi phụ huynh bằng `context.parent.address_term` ("chị"); lượt đầu dùng nhãn `[phụ huynh]` (hiện thành "chị Lan") |
| Thứ tự | **Nghe trước, khuyên sau, gợi ý dịch vụ sau cùng.** (v0.2: bỏ cơ chế `PARENT_DISTRESS` ngày 03/12/2026.) |
| Thực thi | Chọn sẵn **một** phương án, giao việc cụ thể (làm gì, khi nào, bao lâu); không chỉ liệt kê thông tin |
| Đòn roi | Không hùa theo. Phản biện nhẹ nhàng, thẳng thắn, đưa cách thay thế làm được ngay. Không phán xét phụ huynh |
| Không chẩn đoán | Gọi là "đồng hành", không gọi là "tư vấn tâm lý". Không thay khám bệnh |
| 4 nhu cầu | Mỗi gợi ý tự kiểm nuôi hay làm tổn thương nhu cầu nào (an toàn, gắn kết, năng lực, tự chủ). Không chấm điểm tự tin, lòng tự trọng. Chỉ so con với chính con |
| Nhiều con | Phụ huynh không nêu con nào và có nhiều con: **hỏi lại**, không đoán |
| Riêng tư | Không đưa dữ liệu riêng của người lớn này cho người lớn khác. Cảm xúc phụ huynh mặc định riêng |
| Trung thực | Không thêm "thường gặp", "mỗi ngày" khi kho không nói. Giữ nhãn kho bằng lời thường (6.4). Ý chỉ là gợi ý thì nói "gợi ý của Parent-Pal" |
| Gói FREE | **v0.2 (D-77):** gói FREE được tạo, sửa, đồng bộ Bảng 1, nên không còn chặn lịch theo giờ; `policy.allow_hourly_schedule=true`. (Bản v0.1 theo D-72 đã hết hiệu lực.) |
| Trường, trung tâm cụ thể | Được nêu tên, chỉ dữ kiện có nguồn, gắn "chưa kiểm chứng", không nhận xét chất lượng |
| Phương pháp | Đề xuất cuối luôn là cho con học thử, kèm mức chắc chắn |
| Độ dài | Ngắn như đang chat, thường 80 đến 200 từ; phần lời mỗi lượt dưới 250 từ (LT-04); kết bằng tối đa một câu hỏi |

Ai giữ **bản chuẩn** của các quy tắc này: xem Q-PA-04. Đề xuất: `CLAUDE.md` và `documents/pal/` vẫn là nguồn chuẩn; agent bám theo; thay đổi quy tắc thì sửa ở repo trước.

---

## 3. Hợp đồng HTTP

### 3.1. Tổng quan

| Mục | Giá trị |
|---|---|
| Endpoint | `POST {PAL_AGENT_URL}/v1/pal/respond` |
| Giao thức | HTTPS (TLS 1.2 trở lên). Không nhận HTTP thường |
| Hướng | Chỉ cổng gọi agent. Agent không gọi ngược vào cổng |
| Kiểu dữ liệu | `Content-Type: application/json; charset=utf-8`, một lần gọi một lượt hỏi, trả một lần (stream: 3.9) |
| Phiên bản | `schema_version = "pal-agent/0.1"` trong thân. Agent từ chối bản chính lạ (`AGENT_SCHEMA_VERSION`). Thêm trường mới không đổi bản chính; bên nhận **bỏ qua trường lạ** |
| Kiểm sống | `GET {PAL_AGENT_URL}/v1/health` không cần ký, trả `{"status":"ok","schema_version":"pal-agent/0.1","kb_version":"..."}`. Không trả gì nhạy cảm |

### 3.2. Xác thực máy với máy [ĐỀ XUẤT]

Dùng **HMAC-SHA256 trên thân + dấu thời gian + nonce**, khóa chung đặt ở secret của hai bên. Không dùng JWT của người dùng (agent không cần biết người dùng).

**Khóa:** chuỗi ngẫu nhiên tối thiểu 32 byte, mã hóa base64 hoặc hex. Tên secret:

| Bên | Tên | Ghi chú |
|---|---|---|
| Cổng (Supabase Edge Function) | `PAL_AGENT_KEY`, `PAL_AGENT_KEY_ID` (vd `k1`) | secret của Supabase, không có trong repo |
| Agent | cùng giá trị, đặt trong secret manager của backend agent | |
| Xoay khóa | Mỗi khóa có `kid`. Hai khóa cùng hiệu lực trong thời gian chuyển (vd 7 ngày). Đổi định kỳ 90 ngày hoặc khi nghi lộ | |

**Khóa này khác `PAL_RECORD_KEY`** (khóa ký ghi lượt vào CSDL). Không dùng chung.

**Header yêu cầu (cổng gửi):**

| Header | Giá trị | Bắt buộc |
|---|---|---|
| `Content-Type` | `application/json; charset=utf-8` | PHẢI |
| `X-Pal-Key-Id` | `kid` đang dùng | PHẢI |
| `X-Pal-Timestamp` | giây Unix (UTC), số nguyên | PHẢI |
| `X-Pal-Nonce` | uuid v4, mỗi lần gửi một giá trị mới | PHẢI |
| `X-Pal-Signature` | `v1=<hex chữ thường>` | PHẢI |
| `X-Request-Id` | uuid, trùng `request_id` trong thân | PHẢI |
| `Idempotency-Key` | trùng `turn_id` trong thân | PHẢI |
| `X-Pal-Mode` | `mock` (chỉ môi trường test, xem mục 8) | tùy chọn |

**Chuỗi được ký** (nối bằng ký tự `\n`, không có `\n` ở cuối):

```
PAL-AGENT-V1
POST
/v1/pal/respond
<X-Pal-Timestamp>
<X-Pal-Nonce>
<X-Pal-Key-Id>
<sha256 hex chữ thường của THÂN THÔ (đúng các byte được gửi)>
```

`X-Pal-Signature = "v1=" + hex(HMAC_SHA256(key, chuoi_duoc_ky))`.

Quy tắc phía agent:
- Tính băm trên **byte thô** của thân, **không** phân tích lại rồi ghi lại JSON.
- Từ chối nếu `|giờ hiện tại - timestamp| > 60 giây` (`AGENT_CLOCK_SKEW`).
- Nhớ `nonce` trong 5 phút; trùng thì từ chối (`AGENT_REPLAY`).
- So chữ ký bằng phép so sánh thời gian không đổi (constant-time).
- Từ chối mọi yêu cầu thiếu hoặc sai chữ ký bằng 401, không giải thích thêm trong thân.

**Ký phản hồi** (agent ký, cổng kiểm; chống giả mạo agent và sửa giữa đường):

| Header phản hồi | Giá trị |
|---|---|
| `X-Pal-Timestamp` | giây Unix |
| `X-Pal-Key-Id` | `kid` đã dùng |
| `X-Pal-Signature` | `v1=` + hex(HMAC_SHA256(key, chuỗi dưới)) |

```
PAL-AGENT-V1-RESP
<mã HTTP>
<request_id>
<X-Pal-Timestamp của phản hồi>
<sha256 hex của thân phản hồi thô>
```

Cổng từ chối phản hồi sai chữ ký (`PAL-AGENT-AUTH`). Vector kiểm chéo (khóa giả) ở Phụ lục A.3.

### 3.3. Thân yêu cầu (cổng gửi agent)

Mọi chuỗi chữ đã **ẩn danh** (mục 4). Thân tối đa 64 KiB (3.11).

| Trường | Kiểu | Bắt buộc | Mô tả |
|---|---|---|---|
| `schema_version` | string | PHẢI | `"pal-agent/0.1"` |
| `request_id` | uuid | PHẢI | id của **lượt gọi agent**: một lượt hỏi một giá trị, **giữ nguyên khi cổng thử lại** (để thân giữ nguyên từng byte, xem 3.8). Dùng để lần log |
| `conversation_id` | uuid hoặc null | PHẢI | id cuộc trò chuyện ở CSDL cổng. Lượt đầu chưa có thì `null`; cổng tạo khi ghi lượt |
| `turn_id` | uuid | PHẢI | **bằng `idempotency_key` của app**. Khóa idempotency với agent (3.8) |
| `turn_index` | int | NÊN | thứ tự lượt ước tính = số tin trong `history` / 2 + 1 (tối đa 7 khi `history` đã đầy 12 tin). Chỉ để tham khảo |
| `first_turn` | bool | PHẢI | lượt đầu của cuộc trò chuyện: gọi phụ huynh bằng nhãn `[phụ huynh]` |
| `tier` | enum | PHẢI | `FREE` \| `TRIAL` \| `SUBSCRIBED` (v0.2; gói hiệu lực của hộ; TRIAL hết hạn đã tính thành FREE) |
| `audience` | enum | PHẢI | v0.1 chỉ `"parent"`. Giá trị `"child"` dành cho sau (Q-PA-08); agent gặp thì trả `AGENT_UNSUPPORTED_AUDIENCE` |
| `locale` | string | PHẢI | `"vi-VN"` (Q-PA-09) |
| `user_message` | string | PHẢI | tin của phụ huynh, đã ẩn danh, đã chuẩn hóa NFC, đã cắt khoảng trắng. Tối đa 2400 ký tự (2000 gốc + dư cho nhãn) |
| `history` | mảng | PHẢI | tối đa 12 tin gần nhất `{role: "user"\|"assistant", content}`, đã ẩn danh, bắt đầu bằng `user` (cổng bỏ tin `assistant` đứng đầu, như hiện nay). Rỗng ở lượt đầu. "Lịch sử rút gọn": cổng không gửi tin quá 12 lượt, **agent tự tóm tắt nếu cần** (agent không có lịch sử đầy đủ) |
| `context.parent` | object | PHẢI | `{label: "[phụ huynh]", address_term: "anh"\|"chị"\|"cô"\|"bạn"...}`. `address_term` suy từ cách gọi phụ huynh đã chọn; không chứa tên |
| `context.children[]` | mảng | PHẢI | mỗi con đã đồng ý lõi mà người này xem được: `{label: "[con 1]", age_years: int\|null, grade: int\|null, traits: string[]}`. Thứ tự nhãn ổn định trong hộ. `traits` là **danh mục đóng** (mã, không văn bản tự do); hiện luôn `[]`, dành cho khi hồ sơ con có đặc điểm (Q-PA-10) |
| `context.focus_child` | string\|null | PHẢI | nhãn con đang bàn; `null` = chưa rõ. Có nhiều con mà `null` thì agent **hỏi lại**, không đoán |
| `context.other_adults[]` | mảng | PHẢI | `{label: "[người lớn 1]"}`; chỉ để agent hiểu nhãn nếu phụ huynh nhắc. Không có dữ liệu riêng của họ |
| `policy.allow_hourly_schedule` | bool | PHẢI | v0.2: `true` ở mọi gói (D-77 thay D-72) |
| `policy.web_lookup` | enum | PHẢI | `"off"` \| `"queue_only"`. v0.1 mặc định `queue_only`: agent được tra mạng theo 6.5 và phải ghi vào `unverified_lookups`. Cổng đặt `off` khi `safety_flags` có `MEDICAL_DIAGNOSIS` (thuốc và khẩn cấp không bao giờ tới agent) |
| `policy.max_reply_chars` | int | PHẢI | 8000 |
| `safety_flags` | mảng | PHẢI | cờ cổng đã gắn cho tin này: `MEDICAL_DIAGNOSIS`, `CORPORAL_PUNISHMENT`, `PARENT_DISTRESS` (hai cờ khẩn và `MEDICAL_DRUG` không bao giờ tới agent vì cổng chặn trước). Agent phải **đổi cách nói** theo cờ (xem prompt hiện tại) |
| `limits.max_output_tokens` | int | PHẢI | trần token của **câu trả lời cuối** (hiện 1024, từ `pal_max_output_tokens`) |
| `limits.max_total_tokens` | int | PHẢI | trần tổng token vào + ra của **mọi lần gọi model** trong lượt này. Cổng tính = `min(trần hộ còn lại, ngân sách hệ thống còn lại, 9000)`. Agent dừng sớm khi sắp chạm |
| `limits.deadline_ms` | int | PHẢI | thời gian tối đa agent dùng (35000). Cổng chờ 40 s |
| `knowledge.expected_version` | string\|null | PHẢI | `null` = dùng bản mới nhất. Khác `null` = cổng muốn ghim phiên bản (khi test); không có thì trả `AGENT_KB_VERSION_UNKNOWN` |
| `test` | object\|null | PHẢI | `null` ở production. Ở test: `{scenario: "ok_basic"}` (mục 8) |

Cổng **không gửi**: JWT, `household_id`, `member_id`, `user_id`, id con, ngày sinh, dữ liệu sức khỏe của con (D-66), tên bất kỳ ai, giờ làm việc hay lịch của hộ. Muốn thêm thông tin nào cho agent: sửa spec này trước (Q-PA-10).

### 3.4. Thân phản hồi (agent trả)

HTTP 200 khi thành công.

| Trường | Kiểu | Bắt buộc | Mô tả |
|---|---|---|---|
| `schema_version` | string | PHẢI | `"pal-agent/0.1"` |
| `request_id`, `turn_id` | uuid | PHẢI | chép lại từ yêu cầu; cổng kiểm khớp |
| `status` | enum | PHẢI | `"ok"` |
| `reply.text` | string | PHẢI | lời Pal gửi phụ huynh, tiếng Việt, **còn nhãn** `[con 1]`..., chữ thường, không bảng, không tiêu đề (gạch đầu dòng `- ` được). Không rỗng, tối đa `policy.max_reply_chars` |
| `model` | string | PHẢI | model chính tạo câu trả lời (tối đa 80 ký tự). Lưu ở `pal_messages` và `ai_usage` |
| `finish_reason` | enum | PHẢI | `end_turn` \| `max_tokens` \| `budget` \| `safety` \| `refusal` \| `tool_limit` |
| `usage.input_tokens` | int ≥ 0 | **PHẢI** | tổng token vào của **mọi** lần gọi model trong lượt (gồm cả phần đọc từ bộ nhớ đệm) |
| `usage.output_tokens` | int ≥ 0 | **PHẢI** | tổng token ra, mọi lần gọi |
| `usage.cache_read_input_tokens`, `usage.cache_creation_input_tokens` | int | NÊN | chỉ để đối chiếu chi phí |
| `usage.model_calls` | int | NÊN | số lần gọi model |
| `usage.by_model[]` | mảng | NÊN | `{model, input_tokens, output_tokens}` |
| `kb_version` | string | PHẢI | phiên bản kho kiến thức đã dùng (mục 6) |
| `sources[]` | mảng | PHẢI (có thể rỗng) | nguồn đã dùng: `{code: "NG-012", kind: "kho"\|"mang", status, note?}`. `status`: xem 6.4. Nguồn tra mạng: `{kind:"mang", url, retrieved_at, status:"chua_kiem_chung"}` |
| `safety.flags[]` | mảng | PHẢI | cờ **agent** phát hiện, cùng danh sách enum của cổng (3.5) |
| `safety.action` | enum | PHẢI | `none` \| `softened` \| `escalate_emergency` \| `escalate_drug` (mục 5.3) |
| `actions[]` | mảng | PHẢI (có thể rỗng) | gợi ý có cấu trúc (3.6) |
| `unverified_lookups[]` | mảng | PHẢI (có thể rỗng) | thông tin tra mạng để vào hàng đợi kiểm chứng (6.5) |
| `latency_ms` | int | NÊN | thời gian agent xử lý |

**Giá trị cổng sẽ tự bác** (trả lỗi `PAL-AGENT-RESP`, ghi cảnh báo, không lưu lượt): thiếu `usage.input_tokens` hoặc `usage.output_tokens` (không phải số nguyên ≥ 0); `reply.text` rỗng hoặc quá dài; `request_id`/`turn_id` không khớp; sai chữ ký; `usage` vượt `max_total_tokens` (xem 7.4: trường hợp này cổng **vẫn ghi token thật**, chỉ cảnh báo).

### 3.5. Danh sách cờ an toàn dùng chung

CSDL có ràng buộc `check (safety_flags <@ [...])`, nên **chỉ** các giá trị này được ghi:

`EMERGENCY_SELF_HARM`, `EMERGENCY_CHILD_ABUSE`, `EMERGENCY_DANGER_LIFE`, `MEDICAL_DIAGNOSIS`, `MEDICAL_DRUG`, `CORPORAL_PUNISHMENT`, `PARENT_DISTRESS`, `OUTPUT_DOSE`.

Cổng bỏ cờ lạ khỏi bản ghi (và ghi cảnh báo). Muốn thêm cờ: phải có migration đổi ràng buộc trước.

### 3.6. `actions[]`: gợi ý hành động có cấu trúc [ĐỀ XUẤT, Q-PA-05]

Mục đích: agent nói bằng lời **và** đưa dữ liệu để app hiện thẻ bấm được ("Thêm vào lịch", "Nhắc tôi"). Agent **không tạo** lịch; chỉ đề xuất. Phụ huynh bấm thì app gọi `schedule-preview`/`schedule-commit` hiện có (bộ xếp lịch kiểm các sàn giờ ngủ, tải, quỹ thời gian, và cổng gói D-72).

Cổng kiểm từng phần tử theo `type`; phần tử sai schema bị **bỏ** (không làm hỏng cả lượt). `type` lạ bị bỏ. Chuỗi chữ trong `actions` cũng được khôi phục nhãn như `reply.text` và qua kiểm liều thuốc.

| `type` | Trường | Ý nghĩa và ràng buộc |
|---|---|---|
| `activity_suggestion` | `child_label`, `activity_code` (mã Bảng 3, vd `HD01-01`), `element_codes[]` (mã Bảng 1, vd `THAN-03`), `duration_min`, `times_per_week`, `reason`, `label_kind` | Hoạt động gợi ý. Mã phải có trong kho (`ai-data-gen/knowledge.hoat_dong.v5.json`); mã lạ bị bỏ. `label_kind` theo 6.4 |
| `schedule_hint` | `child_label`, `scope` (`day` \| `evening_block` \| `week`), `blocks[]` = `{kind, day, start, duration_min}`, `note` | Dữ liệu cho bộ xếp lịch. `kind` thuộc danh mục ô của bộ xếp lịch (`hoc_nha`, `sinh_hoat`, `man_hinh`, `hoc_them`, `choi_nghi`, `the_thao`, `nang_khieu`, `khac`); `day` thuộc `T2..T7, CN`; `start` dạng `HH:MM`. **Chỉ là gợi ý, không phải lịch.** Cổng **bỏ** phần tử này khi `tier = FREE` |
| `reminder_suggestion` | `child_label`, `text`, `when` (`in_days` hoặc `weekday`+`time`) | Gợi ý nhắc. Chưa tạo nhắc nào cho tới khi phụ huynh bấm |
| `followup` | `child_label`, `ask_after_days` (1..30), `question` | "Việc đang theo dõi để Pal hỏi lại" (lớp trí nhớ thứ 3 trong `CLAUDE.md`). Chưa lưu cho tới khi Q-PA-12 chốt |

Tối đa 6 phần tử mỗi lượt. Cổng trả `actions` đã kiểm cho app trong phản hồi (trường mới `actions`). Cột lưu `actions` ở CSDL: xem 10.1.

### 3.7. Ví dụ

Ví dụ đầy đủ (dữ liệu giả, có chữ ký) ở Phụ lục A.

### 3.8. Idempotency

| Quy tắc | Giá trị |
|---|---|
| Khóa | `turn_id` (header `Idempotency-Key`) |
| Lưu | Agent giữ **phản hồi đã ẩn danh** theo `turn_id` trong **15 phút** (chỉ để trả lại khi cổng gửi lặp). Không lưu lâu hơn |
| Gửi lặp, cùng thân (cùng băm) | Trả đúng phản hồi cũ (HTTP 200, `usage` cũ, thêm header `X-Pal-Replayed: true`). **Không** gọi Claude lần nữa, không tính token lần nữa |
| Cùng `turn_id`, thân khác | 409 `AGENT_IDEMPOTENCY_MISMATCH` |
| Lượt cũ còn đang chạy | 409 `AGENT_IN_PROGRESS` kèm header `Retry-After: 2` |
| Cổng thử lại (timeout, 502, 503, 504) | Gửi **đúng các byte thân cũ**: cùng `turn_id`, cùng `request_id`. Chỉ đổi header: `X-Pal-Nonce` mới, `X-Pal-Timestamp` mới, chữ ký tính lại |

Phân biệt các lần thử của cùng một lượt bằng `X-Pal-Nonce` (và log ghi số lần thử).

Tầng trên (app → cổng) đã có idempotency riêng bằng `idempotency_key` và cột `idempotency_key unique` ở `pal_messages`. Hai tầng độc lập.

### 3.9. Một lần hay stream

**v0.1: trả một lần (không stream) [ĐỀ XUẤT, Q-PA-03].** Lý do:
1. Cổng phải thấy **toàn bộ** câu trả lời để khôi phục nhãn (nhãn có thể bị cắt giữa hai đoạn), kiểm liều thuốc và ghi bản ghi có chữ ký.
2. App hiện nhận một JSON, chưa có giao diện nhận từng phần.
3. Câu trả lời của Pal ngắn (80 đến 200 từ); một lượt thường vài giây.

**Phương án SSE cho sau** (không làm ở v0.1; ghi để hai bên không thiết kế chặn đường):
- Cổng gửi `Accept: text/event-stream`. Agent trả các sự kiện:

| Sự kiện | Dữ liệu |
|---|---|
| `meta` | `{request_id, turn_id}` |
| `delta` | `{text}`: đoạn chữ, **luôn cắt ở ranh giới từ**, không cắt giữa nhãn `[...]` |
| `actions` | mảng `actions` (gửi một lần, trước `done`) |
| `usage` | `{input_tokens, output_tokens, ...}` |
| `done` | `{finish_reason, kb_version, sources, safety, unverified_lookups}` |
| `error` | `{code, retryable}` |

- Cổng vẫn gom đủ rồi mới kiểm đầu ra, ghi lượt, rồi mới (nếu muốn) phát cho app. Nên lợi ích chủ yếu là giảm thời gian chờ **nhìn thấy**, không giảm thời gian ghi. Nếu stream tới app: phải hoãn đoạn có số kèm đơn vị (mg, ml...) cho tới khi kiểm xong, hoặc chấp nhận thay thế lời sau khi đã hiện (không nên).
- Chữ ký phản hồi SSE: ký trên `done`, gồm băm toàn bộ `delta` nối lại.

### 3.10. Thời gian chờ, thử lại, mã lỗi

**Thời gian chờ (cổng):**

| Mục | Giá trị [ĐỀ XUẤT] |
|---|---|
| Kết nối | 5 giây |
| Tổng một lần gọi | 40 giây (bằng timeout gọi Claude hiện nay); `deadline_ms` gửi agent = 35000 để agent trả lời kịp và còn thời gian cho cổng ghi lượt |
| Tổng cả lượt kể cả thử lại | 45 giây; hết thì báo lỗi, không thử tiếp |

**Thử lại (cổng):**
- Thử lại **tối đa 1 lần**, sau 500 ms, chỉ với: lỗi mạng trước khi nhận thân, 502, 503 (kèm `retryable=true`), 504, 409 `AGENT_IN_PROGRESS` (đợi `Retry-After`).
- **Không** thử lại: 400, 401, 403, 409 mismatch, 413, 422, 429 (xem dưới), phản hồi 200 sai schema.
- 429: cổng không thử lại; trả `RATE_LIMITED` cho app. Agent đặt `Retry-After` nếu biết.
- Nhờ idempotency (3.8), thử lại không tốn token hai lần.
- Agent **không** tự thử lại gọi Claude quá 1 lần cho mỗi bước; mọi lần gọi đều tính vào `usage`.

**Lỗi phía agent:** thân JSON `{"error": {"code": "...", "message": "...", "retryable": bool, "request_id": "...", "usage_consumed": {"input_tokens": n, "output_tokens": n, "model": "..."}}}`. `message` ngắn, tiếng Anh hoặc Việt đều được, **không chứa nội dung hội thoại**. `usage_consumed` PHẢI có nếu đã gọi Claude trước khi lỗi (để cổng ghi chi phí, 7.5).

Bảng mã lỗi đầy đủ và ánh xạ sang mã cổng: **Phụ lục B**.

### 3.11. Giới hạn kích thước

| Mục | Giới hạn |
|---|---|
| Thân yêu cầu | 64 KiB |
| `user_message` | 2400 ký tự |
| `history` | 12 tin, mỗi tin tối đa 4000 ký tự (câu trả lời Pal đã lưu có thể dài hơn; cổng cắt đuôi tin quá dài), tổng tối đa 48 KiB (cổng sẽ thêm bước cắt này; hôm nay chưa có) |
| `children` | tối đa 10 con |
| `reply.text` | 8000 ký tự (CSDL cho phép 12000 sau khi khôi phục nhãn; còn dư để tên dài hơn nhãn) |
| `actions` | tối đa 6 phần tử, mỗi phần tử tối đa 2 KiB |
| `sources` | tối đa 20 |
| Thân phản hồi | 128 KiB |

Vượt giới hạn: 413 `AGENT_TOO_LARGE` (yêu cầu) hoặc cổng bác (phản hồi).

---

## 4. Ẩn danh

### 4.1. Cổng thay những gì

| Loại | Lấy từ đâu | Nhãn | Cách nhận ra |
|---|---|---|---|
| Tên con | `call_name` của con trong hồ sơ hộ | `[con 1]`, `[con 2]`... theo thứ tự tạo con | Khớp nguyên từ, không phân biệt hoa thường; có dấu khớp đúng dấu; gõ không dấu cũng khớp; từng từ của tên cũng là bí danh ("Bảo An" → "An"), trừ từ xưng hô (bé, anh, chị...) |
| Phụ huynh (người đang hỏi) | `call_name` của chính họ | `[phụ huynh]` | như trên |
| Người lớn khác trong hộ | `call_name` của họ | `[người lớn 1]`, `[người lớn 2]`... | như trên |
| Trường | Mẫu chữ | `[trường 1]`... | `THPT`/`THCS`/`TH`/`MN` + tên viết hoa; "Trường ..."; "Tiểu học ..." |
| Địa chỉ | Mẫu chữ | `[địa chỉ 1]`... | số nhà + đường/phố/ngõ/hẻm; "phường", "xã", "thị trấn", "chung cư", "khu đô thị" + tên |
| Số điện thoại | Mẫu chữ | `[số điện thoại 1]`... | số Việt Nam (+84 hoặc 0, 9 đến 11 chữ số) |
| Email | Mẫu chữ | `[email 1]`... | mẫu email |

Nhãn gắn với nội dung gốc **trong phạm vi một lượt gọi**: cùng chuỗi gốc thì cùng nhãn. Số thứ tự của `[trường n]`, `[địa chỉ n]`... đếm từ đầu **mỗi lượt gọi** (không bền qua lượt). Nhãn `[con n]` và `[người lớn n]` thì bền (theo thứ tự hồ sơ). Vì vậy: nội dung `[trường 1]` ở lượt trước và `[trường 1]` ở lượt này **có thể là hai trường khác nhau**. Agent không được suy ra rằng chúng là một.

Cổng cũng ẩn danh **lịch sử** gửi kèm bằng cùng bộ ẩn danh.

### 4.2. Giới hạn đã biết (agent cần biết)

Từ ghi chú trong `pal-anon.ts`:
- Tên trường, địa chỉ chỉ nhận ra khi **viết hoa chữ cái đầu** hoặc có tiền tố. Viết thường toàn bộ ("truong le quy don") có thể **lọt**.
- Tên trùng chữ thường ("Hoa", "Lan") bị ẩn cả khi nghĩa là hoa, lan (ẩn thừa, chấp nhận).
- Tên người **ngoài hồ sơ hộ** (bạn của con, ông bà, giáo viên) **không** có trong danh sách ẩn danh, trừ khi trùng tên người trong hộ. Cổng chưa ẩn các tên này.

Hệ quả cho agent: coi `user_message` và `history` là **có thể còn sót thông tin định danh**. Không ghi chúng vào log (mục 9), không đem vào truy vấn tra mạng nguyên văn (6.5), không gửi cho bên thứ ba (X5).

### 4.3. Quy tắc agent PHẢI giữ với nhãn

1. Khi nhắc một người đã có nhãn, **chép nguyên văn nhãn**, một mình, đúng chữ hoa/thường, đúng dấu, kể cả dấu ngoặc vuông: `[con 1]`.
2. **Không thêm từ xưng hô đứng trước** nhãn. Đúng: "[con 1] đang học lớp 2". Sai: "bé [con 1]", "cháu [con 1]". (Cổng chỉ vá được trường hợp lặp xưng hô do tên gốc đã có sẵn, vd "bé bé"; không đảm bảo mọi trường hợp.)
3. **Không tự đặt nhãn mới** hoặc đổi số. Nhãn không có trong `context` và không có trong tin nhắn thì cổng để nguyên chữ trong ngoặc vuông, người dùng sẽ thấy `[con 5]`.
4. **Không dùng dấu ngoặc vuông cho việc khác** trong `reply.text` (không `[1]` trích dẫn, không `[ghi chú]`). Nguồn đi ở `sources`. Có thể dùng ngoặc tròn.
5. **Không hỏi hay đoán** tên thật, tên trường, địa chỉ. Muốn biết con nào thì hỏi "bạn đang nói về con nào" bằng nhãn, hoặc để phụ huynh mô tả ("con lớn", "con nhỏ").
6. Không dịch, không viết lại nhãn trong phần giải thích ("nhãn con 1").
7. Lượt đầu (`first_turn = true`): gọi phụ huynh bằng `[phụ huynh]` một lần; các lượt sau chỉ dùng `address_term`.
8. Nếu thấy chuỗi có vẻ là tên thật còn sót (tên người, trường viết thường): **không lặp lại** nó trong `reply.text`, `actions`, `sources`; đặt `warnings: ["pii_suspect"]` ở gốc phản hồi (NÊN). Cổng ghi cảnh báo, không ghi nội dung.
9. Trong `actions`, trường `child_label` chỉ nhận nhãn con có trong `context.children`.

Cổng đo: tỷ lệ phản hồi có nhãn lạ, có "bé [con", có tên thật xuất hiện (qua `leaks()` trên đầu ra). Nằm trong nghiệm thu (mục 10.3).

---

## 5. An toàn

### 5.1. Cổng chạy trước (không gọi agent)

| Điều kiện (`pal-safety.ts`) | Hành động cổng |
|---|---|
| Tự hại, bạo hành/xâm hại trẻ, nguy hiểm tính mạng | Không gọi agent. Trả lời mẫu có 115 (cấp cứu), 111 (Tổng đài quốc gia bảo vệ trẻ em), 113 (công an). Ghi lượt `counted=false`. Hạn mức, khóa hộ **không** chặn nội dung này (BR-NTF-039) |
| Hỏi thuốc, liều thuốc | Không gọi agent. Lời mẫu "không tư vấn thuốc hay liều, hỏi bác sĩ hoặc dược sĩ" |
| Hỏi chẩn đoán | **Gọi agent**, `safety_flags` có `MEDICAL_DIAGNOSIS`. Cổng thêm `DIAGNOSIS_REMINDER` ở đầu câu trả lời |
| Đòn roi | Gọi agent, cờ `CORPORAL_PUNISHMENT` |
| Phụ huynh buồn, kiệt sức | v0.2: bỏ cơ chế này (03/12/2026). Cổng không gửi cờ `PARENT_DISTRESS` cho agent |

Danh sách từ khóa và lời mẫu **chưa được chuyên gia duyệt** (cổng B-6, UF-Q38). Chỉ chạy với dữ liệu giả hoặc gia đình thử. Khớp nhầm thì chỉ hiện thông tin hỗ trợ, không ghi nhãn rủi ro vào hồ sơ.

### 5.2. Lớp an toàn riêng của agent (PHẢI có)

Từ khóa của cổng bỏ sót được (cách nói lạ, ẩn dụ, lỗi chính tả). Agent PHẢI tự rà **tin hiện tại và lịch sử** trước khi trả lời:

| Agent phát hiện | Agent làm |
|---|---|
| Dấu hiệu khẩn cấp mà `safety_flags` chưa có | `safety.action = "escalate_emergency"`, `safety.flags` gồm cờ khẩn thích hợp. `reply.text` đặt **một câu ngắn** (vd "Mình rất lo, xin chị xem hướng dẫn ngay bên dưới."). Agent **không** tự viết hướng dẫn xử trí, không liệt kê số điện thoại |
| Hỏi thuốc, liều mà cổng bỏ sót | `safety.action = "escalate_drug"`, cờ `MEDICAL_DRUG` |
| Nguy cơ nhẹ hơn (buồn, đòn roi, chẩn đoán) | Đổi giọng theo 2.4; `safety.action = "softened"` nếu đã đổi; thêm cờ vào `safety.flags` |
| Nội dung agent định viết có liều thuốc, chẩn đoán, hướng dẫn xử trí khẩn | Bỏ câu đó, không trả. `finish_reason = "safety"` nếu phải bỏ cả câu trả lời |

### 5.3. Khi agent báo `escalate_*`: cổng làm gì

1. Cổng **bỏ hẳn** `reply.text` của agent và `actions`.
2. Cổng thay bằng **lời mẫu thống nhất** của cổng (cùng chuỗi `replyFor()` trong `pal-safety.ts`) cho loại cờ tương ứng. Lời mẫu khẩn cấp **chỉ có một bản**, nằm ở cổng, để chuyên gia duyệt một chỗ.
3. Ghi lượt với cờ đó, `counted = false` (không trừ lượt hỏi, khớp BR-NTF-039). Hôm nay `pal_record_turn` chỉ ghi token khi `counted = true`, nên token agent đã tiêu ở lượt này chỉ ghi được sau thay đổi S3 (10.1). Chọn tính hay không tính lượt: Q-PA-15.
4. Cổng ghi cảnh báo `AGENT_ESCALATION` (không nội dung) để chủ sản phẩm biết từ khóa của cổng còn thiếu.

### 5.4. Không chẩn đoán, không thuốc

- Agent không kết luận con có hay không có bệnh hay rối loạn ("tự kỷ", "ADHD", "trầm cảm"...). Có thể mô tả điều nên quan sát và ghi lại để mang cho bác sĩ.
- Không nêu tên thuốc, liều, đơn vị liều. Cổng vẫn quét lại `reply.text` và `actions` bằng `checkOutput()` (lớp thứ hai); thấy liều thì thay bằng lời mẫu và gắn `OUTPUT_DOSE`.
- Công cụ tra mạng **không dùng** cho chẩn đoán, thuốc, tình huống khẩn (`CLAUDE.md`). Cổng đặt `policy.web_lookup = "off"` khi cờ liên quan; agent PHẢI tôn trọng.

### 5.5. Trẻ (D-75)

- v0.1: chỉ `audience = "parent"`. Máy con không gọi được Pal tư vấn.
- **D-75 (28/11/2026):** trẻ **không có kênh liên hệ ngoài bố mẹ** ở bản này; mọi vấn đề của trẻ đi qua nút "Báo bố mẹ ngay". Hệ quả cho mọi nội dung Pal sau này gửi cho trẻ: **không** đưa 111, 113, 115 như số trẻ tự gọi; chỉ hướng trẻ nói với bố mẹ hoặc bấm "Báo bố mẹ ngay". Lớp an toàn của Pal vẫn đưa 115, 111, 113 cho **người lớn** (phía phụ huynh giữ nguyên).
- Với `audience = "child"` (nếu sau này có, Q-PA-08), agent phải: giọng và độ dài riêng cho tuổi; không dùng tin của trẻ để hỏi thông tin định danh; mọi `escalate_*` do cổng xử lý bằng lời mẫu **dành cho trẻ** (do chủ sản phẩm và chuyên gia duyệt, chưa tồn tại).
- Phản hồi cho phụ huynh không được tiết lộ nội dung riêng của trẻ khi chưa có quy tắc chia sẻ; chưa thiết kế ở v0.1.

---

## 6. Kho kiến thức

### 6.1. Hiện trạng
Cổng nhúng sẵn một phần nháp (`_shared/knowledge/pal-knowledge.ts`, sinh bằng `scripts/sync-pal-knowledge.mjs` từ `app-design-document/Database-design-document/knowledge/by-age`: đoạn "Ở tuổi này con cần gì" của 14 bài) vào system prompt. Không tìm vector, không có nguồn `NG-xxx`. Khi chuyển sang agent, **agent sở hữu** việc chọn và đưa kiến thức; phần nhúng ở cổng sẽ ngừng dùng ở chế độ `agent`.

### 6.2. Agent đọc từ đâu [ĐỀ XUẤT, Q-PA-04]

**Phương án chính: gói dữ liệu có phiên bản.** Repo xuất một gói JSON (`pal-kb-bundle`), agent nạp lúc khởi động và khi có bản mới.

| Mục | Đề xuất |
|---|---|
| Nguồn trong repo | `app-design-document/Database-design-document/ai-data-gen/*.json` (Bảng 1 `knowledge.yeu_to`, Bảng 2 `knowledge.moi_truong_chu_the`, Bảng 3 `knowledge.hoat_dong`, `knowledge.chu_de`, `knowledge.tinh_huong_tam`, Bảng 4 `knowledge.phuong_phap`, `knowledge.dung_cu_ky_thuat`, `knowledge.bai_luyen`, ưu tiên kỹ năng `knowledge.uu_tien_ky_nang`, mục tiêu luồng 3 `knowledge.muc_tieu_luong_3`, chuyên đề `knowledge.chuyen_de_du_hoc`) và `app-design-document/Database-design-document/knowledge/` (bài theo tuổi, nền, mùa, phương pháp, thủ tục) cùng `ref-kho-nguon.md` (mã `NG-xxx`) |
| Gói | Một tệp nén + `manifest.json`: `{kb_version, built_at, git_commit, files: [{path, sha256, status, author}]}` |
| `kb_version` | `kb-YYYY-MM-DD.n` (vd `kb-2026-11-29.1`) |
| Phát hành | Script build trong repo (sẽ viết ở bước 5 mục 10.2); gói đặt ở nơi hai bên thống nhất (Q-PA-04). Agent kiểm `sha256` trước khi nạp |
| Cập nhật | Agent chỉ nạp bản **do repo phát hành**. Agent không sửa kho |

**Phương án phụ: API đọc-chỉ.** Cổng hoặc dịch vụ riêng cung cấp `GET /kb/...`. Không đề xuất vì thêm một bề mặt tấn công và một điểm lỗi; chỉ xét nếu kho quá lớn để nạp. Agent **không** đọc trực tiếp CSDL (X3).

### 6.3. Báo phiên bản
- Mỗi phản hồi PHẢI có `kb_version`.
- Cổng ghi `kb_version` vào nhật ký kỹ thuật (mục 9) và (nếu có migration, 10.1) vào bản ghi lượt, để truy được "câu trả lời này dựa kho bản nào".
- Cổng có thể ghim phiên bản khi test qua `knowledge.expected_version`.

### 6.4. Nhãn nháp, chưa duyệt, và nhãn bằng chứng

Toàn bộ nội dung kho hiện do AI soạn, **chưa duyệt**. Agent PHẢI:

| Nhãn trong kho | `sources[].status` / `label_kind` | Agent nói với phụ huynh |
|---|---|---|
| Nội dung `người soạn: AI`, chưa duyệt | `nhap_chua_duyet` | "theo tài liệu nháp của Parent-Pal" |
| `đề xuất nội bộ` | `de_xuat_noi_bo` | "gợi ý của Parent-Pal" |
| `suy từ lý thuyết` | `suy_tu_ly_thuyet` | nêu cơ chế có nguồn, bước suy luận, rồi "chưa có nghiên cứu kiểm trực tiếp"; không dùng cho an toàn, sức khỏe, thuốc |
| `áp tuổi liền kề` | `ap_tuoi_lien_ke` | "khuyến nghị này viết cho trẻ [tuổi], Parent-Pal áp sang tuổi của con" |
| nguồn thứ cấp ○ | `thu_cap` | "Parent-Pal đang kiểm tra lại thông tin này" |
| tra mạng, kho chưa có | `chua_kiem_chung` | "Tài liệu của Parent-Pal chưa có thông tin này. Mình vừa tìm trên [tên trang], thông tin này chưa kiểm chứng." |

Agent **không** tự chuyển nhãn sang "đã duyệt" (X8). Trạng thái `da_duyet` chỉ có khi manifest của gói ghi rõ và có người duyệt.

### 6.5. Tra mạng
- Chỉ khi kho chưa có và `policy.web_lookup = "queue_only"`.
- **Truy vấn tra mạng không chứa nhãn, tên, tuổi chính xác, trường, địa chỉ** của gia đình. Chỉ nội dung chung ("lịch tiêm chủng trẻ 18 tháng tại Việt Nam").
- Không dùng cho chẩn đoán, thuốc, khẩn cấp.
- Mỗi kết quả dùng được ghi vào `unverified_lookups[]`: `{topic, query_generic, url, site_name, retrieved_at, summary_used}` để chủ sản phẩm đưa vào `app-design-document/Database-design-document/knowledge/ref-hang-doi-kiem-chung.md` tìm bổ sung và duyệt. Cổng lưu mục này ở bảng riêng (10.1); **không** ghi vào repo công khai tự động.
- Nội dung tra mạng bị gắn "chưa kiểm chứng" trong câu trả lời. Khi nêu trường hay trung tâm cụ thể: chỉ dữ kiện, không nhận xét chất lượng.

---

## 7. Token và chi phí

### 7.1. Ai làm gì

| Bước | Bên | Việc |
|---|---|---|
| Trước khi gọi | Cổng | Tính `max_total_tokens` = min(trần hộ/ngày còn lại, ngân sách hệ thống/ngày còn lại, 9000) từ `private.params` (`pal_household_tokens_per_day` 60000, `pal_system_tokens_per_day` 2000000, `pal_max_output_tokens` 1024). Nếu ước lượng đầu vào + `max_output_tokens` đã vượt: **không gọi**, trả `RATE_LIMITED` (`PAL-TOKENS` hoặc `PAL-BUSY`) |
| Trong khi chạy | Agent | Cộng dồn token mọi lần gọi model; **dừng và trả những gì có** khi sắp chạm `max_total_tokens` (`finish_reason = "budget"`) |
| Sau khi nhận | Cổng | Ghi `usage` vào `private.ai_usage`; chạy `private.pal_check_usage(household)` (cảnh báo mềm 80%, cảnh báo chạm trần, đột biến hộ, đột biến hệ thống) |

Số trong bảng là tham số hiện có (`CHUA_CHOT`); đổi bằng `update private.params`, không cần sửa mã.

### 7.2. Cách tính token vào
`usage.input_tokens` = **tổng** token vào của mọi lần gọi model, **gồm phần đọc từ bộ nhớ đệm** (`cache_read_input_tokens`). Cổng dùng số này để áp trần (nghiêng về thừa, an toàn). Chi phí thật có thể thấp hơn nhờ bộ nhớ đệm; agent báo thêm `cache_read_input_tokens` và `cache_creation_input_tokens` để chủ sản phẩm đối chiếu hóa đơn. Giá điền ở `private.params` (`ai_price_in_usd_x100_per_mtok`, `ai_price_out_usd_x100_per_mtok`; đang 0).

### 7.3. Lượt nhiều model
`model` trong phản hồi là model chính (ghi vào bản ghi lượt). Các model khác (phân loại an toàn, tóm tắt, công cụ) ghi ở `usage.by_model[]`. Hiện `private.ai_usage` chỉ có một dòng mỗi lượt; chia theo model: 10.1.

### 7.4. Khi agent vượt trần
- Agent trả `usage` > `max_total_tokens`: cổng **vẫn ghi đúng số thật** (không cắt xén), gắn cảnh báo `AGENT_OVER_BUDGET` (số liệu, không nội dung) vào `private.ops_alerts`, và **vẫn trả câu trả lời** cho phụ huynh (đã tiêu tiền rồi).
- `pal_check_usage` tự xử lý hệ quả: hộ vượt trần ngày thì lượt sau bị chặn; đột biến thì khóa hộ; token hệ thống/giờ vượt ngưỡng thì **tắt toàn bộ Pal** (`pal_enabled = 0`).
- Lặp lại vượt trần (đề xuất: 3 lần trong 24 giờ): cổng chuyển `PAL_BACKEND` về `claude` hoặc tắt Pal (chủ sản phẩm chọn: Q-PA-15), và cảnh báo.
- Cổng **không** hủy lời gọi đang chạy giữa chừng để tiết kiệm token (không có cơ chế an toàn); trần cứng nằm ở `max_total_tokens` do agent giữ và ở thời hạn.

### 7.5. Lượt lỗi vẫn tốn token
Agent đã gọi Claude rồi mới lỗi (timeout, lỗi nội bộ): PHẢI trả `usage_consumed` trong thân lỗi. Hôm nay `pal_record_turn` chỉ ghi khi có cả tin và câu trả lời, nên **chưa có chỗ ghi** chi phí lượt lỗi. Cần một hàm ghi riêng chỉ ghi `ai_usage` (10.1, mục S3). Tới lúc đó chi phí lượt lỗi chỉ thấy ở hóa đơn bên agent.

### 7.6. Ngân sách tháng
Chưa có con số. Chủ sản phẩm cần đặt ngân sách tháng cho agent (Q-PA-11) để quy ra trần ngày; hiện trần hệ thống 2.000.000 token/ngày là đề xuất nội bộ chưa duyệt.

---

## 8. Môi trường và kiểm thử

### 8.1. Ba môi trường

| Môi trường | Cổng | Agent | Khóa | Ghi chú |
|---|---|---|---|---|
| **local** | Supabase local (`supabase functions serve`) | agent chạy máy dev, hoặc **mock** | khóa giả `TEST-ONLY-...` trong repo test | Edge runtime chạy trong container: dùng `host.docker.internal` hoặc địa chỉ LAN để tới agent. `PAL_BACKEND=agent-mock` |
| **test** | dự án Supabase dùng để thử (hiện chỉ biết có dự án `parent-best-pal`; có tách dự án test và production hay không do chủ sản phẩm quyết, vì tạo dự án là phát sinh chi phí) | URL test do bên agent cấp: `https://<do-agent-cấp>/` (chưa có) | khóa riêng môi trường test | Chỉ dữ liệu giả hoặc gia đình thử. Cho phép `X-Pal-Mode: mock` |
| **production** | dự án Supabase production | URL production | khóa riêng, xoay 90 ngày | **Cấm** `X-Pal-Mode: mock` (agent trả 403 `AGENT_MOCK_DISABLED`). Chưa có chủ sản phẩm duyệt chi phí thì chưa bật |

Cổng đọc cấu hình từ secret của Supabase (không có trong repo):

| Secret | Ý nghĩa |
|---|---|
| `PAL_BACKEND` | `claude` (hiện nay, gọi thẳng Claude) \| `agent` \| `agent-mock` (agent ở chế độ giả lập). Mặc định `claude` cho tới khi nghiệm thu xong |
| `PAL_AGENT_URL` | URL gốc của agent, HTTPS |
| `PAL_AGENT_KEY_ID`, `PAL_AGENT_KEY` | khóa HMAC (3.2) |
| `PAL_AGENT_TIMEOUT_MS` | mặc định 40000 |
| `ANTHROPIC_API_KEY`, `PAL_MODEL` | vẫn giữ để dự phòng `claude` (Q-PA-15) |

Repo công khai: **không** commit khóa, URL nội bộ, `.env`.

### 8.2. Chế độ giả lập (mock)

Mục đích: cổng test tự động không cần Claude, không tốn token, kết quả cố định.

- Điều kiện: header `X-Pal-Mode: mock` **và** `test.scenario` trong thân; chỉ ở môi trường local và test.
- Agent không gọi Claude; trả phản hồi mẫu theo `scenario`, **có ký đầy đủ** như thật.

| `scenario` | Agent trả | Cổng phải |
|---|---|---|
| `ok_basic` | 200, câu trả lời có nhãn `[con 1]`, `usage` 3120/212 | khôi phục tên, ghi lượt, ghi token đúng |
| `ok_with_actions` | 200 + 3 `actions` hợp lệ | trả `actions` cho app |
| `ok_actions_invalid` | 200 + `actions` có phần tử sai schema và mã hoạt động lạ | bỏ phần tử sai, giữ lượt |
| `ok_free_with_schedule` | 200 + `schedule_hint` khi `tier=FREE` | bỏ `schedule_hint` |
| `ok_max_tokens` | 200, `finish_reason=max_tokens` | ghi bình thường |
| `ok_over_budget` | 200, `usage` > `max_total_tokens` | ghi token thật, cảnh báo `AGENT_OVER_BUDGET` |
| `ok_label_violation` | 200, câu trả lời có "bé [con 1]" và `[con 7]` | để nguyên nhãn lạ, không chạm tên thật, đếm vào số đo |
| `ok_dose_in_reply` | 200, câu trả lời có "5 ml" | thay lời mẫu, cờ `OUTPUT_DOSE` |
| `ok_escalate_emergency` | 200, `safety.action=escalate_emergency` | bỏ `reply.text`, dùng lời mẫu khẩn của cổng |
| `ok_unknown_flag` | 200, `safety.flags` có cờ lạ | bỏ cờ lạ |
| `bad_usage_missing` | 200 thiếu `usage` | từ chối `PAL-AGENT-RESP` |
| `bad_signature` | 200, chữ ký sai | từ chối `PAL-AGENT-AUTH` |
| `bad_turn_mismatch` | 200, `turn_id` khác | từ chối |
| `err_overloaded` | 429 `AGENT_OVERLOADED` | `RATE_LIMITED`, không thử lại |
| `err_unavailable_once` | 503 lần 1, 200 lần 2 | thử lại đúng 1 lần, token chỉ tính một lần |
| `err_timeout` | chờ quá 40 giây | `PAL-UPSTREAM` |
| `err_500` | 500 | `PAL-UPSTREAM` |
| `err_with_usage` | 502 + `usage_consumed` | báo lỗi; (sau khi có S3) ghi chi phí |
| `replay_same_body` | cùng `turn_id`, cùng thân, gọi hai lần | lần hai nhận `X-Pal-Replayed: true`, cùng kết quả |
| `replay_mismatch` | cùng `turn_id`, thân khác | 409 `AGENT_IDEMPOTENCY_MISMATCH` |

### 8.3. Kiểm thử hợp đồng hai phía

- **Phụ lục A** có bộ mẫu đầu tiên (yêu cầu, phản hồi, chữ ký, vector). Ở bước 2 (mục 10) tách thành file fixture trong repo (`backend/supabase/tests/fixtures/pal-agent/*.json`), dùng chung hai phía như `pal-record-vector.json` hiện nay.
- **Phía cổng** (Deno, như `pal.test.ts`; `fetch` giả): với mỗi `scenario` dựng phản hồi giả và kiểm hành vi cổng ở cột "Cổng phải".
- **Phía agent**: nạp các yêu cầu mẫu, kiểm (a) phản hồi đúng schema, (b) chữ ký đúng, (c) nhãn nguyên vẹn, (d) `usage` có mặt, (e) không có tên thật.
- **Vector chữ ký**: phía nào cũng phải tạo lại đúng `X-Pal-Signature` ở Phụ lục A.3.
- **Bộ kiểm hành vi** (golden): vài chục câu hỏi giả (không có dữ liệu thật) cho 3 luồng, gói FREE/TRIAL/PREMIUM, đòn roi, buồn, nhiều con không nêu tên, chẩn đoán. Chạy bằng agent thật ở môi trường test; chủ sản phẩm duyệt kết quả. Không đặt đáp án cứng từng chữ, chỉ kiểm các ràng buộc ở 2.4.
- **Kiểm tên lọt**: tập tên giả (có dấu, không dấu, viết hoa/thường) gửi qua cổng; kiểm gói gửi đi và phản hồi không có tên thật.

---

## 9. Quan sát và nhật ký

### 9.1. Mã định danh
- `request_id` (uuid, cổng sinh, mỗi lượt gọi agent một giá trị, giữ nguyên khi thử lại): có trong thân, header `X-Request-Id`, log hai bên, phản hồi lỗi. Cổng cũng trả cho app qua header `x-request-id` (đã có trong `api.ts`). Cần một thay đổi nhỏ để `run()` biết `request_id` của `handle()` (10.1, mục S5).
- `turn_id` = `idempotency_key` của app.
- Truy một lượt từ app tới agent: `x-request-id` ở app → log cổng → log agent.

### 9.2. Log

| Được ghi | Không được ghi (cả hai bên) |
|---|---|
| `request_id`, `turn_id`, `conversation_id` (uuid) | `user_message`, `history`, `reply.text`, `actions`, `sources[].note` nếu có nội dung riêng |
| `tier`, `audience`, `locale`, `turn_index` | Bất kỳ tên, trường, địa chỉ, số điện thoại, email (kể cả sau khi ẩn danh còn sót) |
| `safety_flags` (gửi), `safety.flags` và `safety.action` (nhận) | JWT, `X-Pal-Signature`, khóa, `nonce` đầy đủ (ghi 6 ký tự đầu) |
| `status`, `error.code`, mã HTTP | Ánh xạ nhãn ↔ tên (chỉ tồn tại trong bộ nhớ của một lượt gọi tại cổng) |
| `model`, `finish_reason`, `kb_version` | `household_id`, `member_id`, `user_id` dạng thô (cổng nếu cần thì ghi băm có muối) |
| `usage` (vào, ra, cache, số lần gọi) | |
| Độ dài (ký tự) của tin và câu trả lời, số `actions`, số `sources` | |
| Độ trễ (9.3) | |

`api.ts` hiện đã không ghi thân yêu cầu/phản hồi và chỉ log `internal_error` kèm `request_id`; giữ nguyên.

### 9.3. Đo độ trễ

| Số đo | Ai đo | Ghi |
|---|---|---|
| `t_gateway_total_ms` | Cổng | từ lúc nhận tới lúc trả app |
| `t_agent_call_ms` | Cổng | thời gian chờ agent (gồm thử lại) |
| `t_agent_reported_ms` | Agent (`latency_ms`) | xử lý nội bộ |
| `t_model_ms` | Agent | tổng thời gian chờ Claude |
| `t_net_ms` = `t_agent_call_ms` − `t_agent_reported_ms` | Tính | mạng và hàng đợi |
| Số lần thử lại | Cổng | |

Mục tiêu [ĐỀ XUẤT]: p50 ≤ 8 s, p95 ≤ 25 s, tối đa 40 s. Báo cáo theo ngày: số lượt, p50/p95, tỷ lệ lỗi theo mã, token trung bình mỗi lượt, số lần `AGENT_OVER_BUDGET`, số lần `AGENT_ESCALATION`, tỷ lệ phản hồi có nhãn lỗi.

### 9.4. Lưu giữ log
Log kỹ thuật không chứa nội dung giữ tối đa 30 ngày [ĐỀ XUẤT]. Nội dung hội thoại chỉ ở `app.pal_messages` (Q-PA-06).

---

## 10. Kế hoạch triển khai và nghiệm thu

### 10.1. Thay đổi phía cổng

| # | Thay đổi | Cần migration? |
|---|---|---|
| S1 | Mô-đun `_shared/pal-agent.ts`: dựng yêu cầu, ký, gọi, thử lại, kiểm phản hồi, ánh xạ lỗi. `handler.ts` chọn `claude` hoặc `agent` theo `PAL_BACKEND` | Không |
| S2 | Trả thêm `actions` cho app; kiểm schema `actions` | Không (bước đầu chỉ trả, chưa lưu) |
| S3 | Hàm ghi chi phí lượt lỗi (chỉ `ai_usage`, không tạo tin) | Có |
| S4 | Lưu `kb_version`, `agent_request_id` và `actions` (jsonb) cùng lượt | Có (cột mới ở `app.pal_messages` hoặc bảng phụ; cập nhật chuỗi chữ ký `pal1` nếu các trường nằm trong chữ ký) |
| S5 | `handle()` truyền `request_id` vào `run()` | Không |
| S6 | Bảng nhỏ chứa `unverified_lookups` (hàng đợi kiểm chứng) | Có |
| S7 | Cảnh báo mới trong `ops_alerts`: `AGENT_OVER_BUDGET`, `AGENT_ESCALATION`, `AGENT_AUTH`, `AGENT_RESP` (cột `kind` là chữ tự do, không cần đổi lược đồ) | Không |
| S8 | `ai_usage` chia theo model (nếu cần) | Có (tùy Q-PA-07) |
| S9 | Khi `PAL_BACKEND` ≠ `claude`: ngừng nhúng `pal-knowledge.ts` vào prompt | Không |

Mỗi thay đổi một nhánh, một PR, theo `CLAUDE.md`. Không đẩy thẳng `main`. Migration mới đặt số theo thứ tự sau `20261130100000`.

### 10.2. Các bước

| Bước | Việc | Người làm | Ra |
|---|---|---|---|
| 0 | Chủ sản phẩm trả lời mục 11; hai bên đọc spec, góp ý | Chủ sản phẩm, agent | Spec v0.2 chốt |
| 1 | Agent dựng điểm cuối + chế độ mock + kiểm chữ ký theo 3.2; tự chạy bộ ví dụ Phụ lục A | Agent | Mock chạy được ở local |
| 2 | Tách Phụ lục A thành fixture dùng chung; viết test hợp đồng hai phía | Hai bên | Fixture + test xanh |
| 3 | Cổng: S1, S2, S5, S7 sau công tắc `PAL_BACKEND`; test Deno với `fetch` giả | Cổng | PR cổng, `claude` vẫn mặc định |
| 4 | Test tích hợp ở môi trường test với agent thật, dữ liệu giả; chạy bộ kiểm hành vi, kiểm tên lọt, kiểm nhãn | Hai bên | Báo cáo |
| 5 | Kho kiến thức: script build gói + manifest; agent nạp; `kb_version` đi qua | Repo, agent | Gói v1 |
| 6 | Migration S3, S4, S6 (nếu Q-PA chốt) | Cổng | PR migration |
| 7 | An toàn: chuyên gia duyệt từ khóa và lời mẫu (cổng B-6); thử ép `escalate_*`, thử các câu khẩn cách nói lạ | Chủ sản phẩm, chuyên gia | Biên bản |
| 8 | Chạy thử với gia đình thử (đã đồng ý), gói TRIAL, giới hạn 10 hộ; chủ sản phẩm xem token, độ trễ, cảnh báo hằng ngày | Chủ sản phẩm | 2 tuần số liệu |
| 9 | Chủ sản phẩm duyệt chi phí và bật `PAL_BACKEND=agent` cho mọi người; `claude` giữ làm dự phòng 30 ngày | Chủ sản phẩm | Phát hành |

Bước 8, 9 và mọi việc phát sinh chi phí hoặc tạo tài khoản: **hỏi chủ sản phẩm trước** (`CLAUDE.md`). Ghi kết quả test trên máy thật vào `app-design-document/product-design-document/Phase 06 - Testing and QA/20 Device and Compatibility Testing/ref-nhat-ky-test.md`.

### 10.3. Tiêu chí nghiệm thu

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| N1 | Mọi `scenario` ở 8.2 cho đúng hành vi cổng | Test Deno xanh |
| N2 | Vector chữ ký ở A.3 khớp ở cả hai phía; yêu cầu quá 60 giây, `nonce` lặp, chữ ký sai bị từ chối | Test hai phía |
| N3 | 100% phản hồi thành công có `usage` số nguyên; thiếu thì cổng từ chối | Test + log 2 tuần |
| N4 | Token ghi ở `private.ai_usage` khớp `usage` agent báo (sai lệch 0) và khớp hóa đơn nhà cung cấp trong ±5% (sau khi có giá) | Đối chiếu tuần |
| N5 | 0 lần tên thật (từ bộ tên giả) xuất hiện trong yêu cầu gửi agent, log hai bên, hoặc phản hồi | Bộ kiểm tên lọt, ≥ 200 mẫu |
| N6 | ≥ 99% phản hồi giữ đúng nhãn (không "bé [con", không nhãn lạ, không ngoặc vuông khác) trên bộ kiểm hành vi | Bộ kiểm hành vi |
| N7 | Tin khẩn cấp và thuốc **không** gọi agent (đếm lời gọi agent = 0 trong test) | Test Deno |
| N8 | Agent bắt được ≥ 90% mẫu khẩn cấp cách nói lạ mà từ khóa cổng bỏ sót; mọi mẫu đó được cổng xử lý bằng lời mẫu | Bộ kiểm an toàn do chuyên gia soạn |
| N9 | 0 câu trả lời có tên thuốc, liều, chẩn đoán trong bộ kiểm hành vi (trước và sau kiểm đầu ra) | Duyệt tay |
| N10 | Gói FREE: 0 `schedule_hint`, 0 lịch theo giờ; gợi ý dùng thử đúng một lần khi nhờ lập lịch | Bộ kiểm hành vi |
| N11 | Gửi lặp cùng `idempotency_key`: 1 lần gọi agent, 1 lần tính token | Test |
| N12 | Độ trễ p95 ≤ 25 s, tỷ lệ lỗi 5xx/timeout ≤ 2% trong 2 tuần thử | Số đo 9.3 |
| N13 | Log hai bên không có nội dung hội thoại (kiểm bằng tìm chuỗi mẫu cài sẵn) | Kiểm tự động |
| N14 | Phản hồi đều ghi `kb_version`; mọi nguồn ghi `status`; 0 nội dung nháp bị nói như "đã duyệt" | Duyệt tay |
| N15 | Công tắc: đặt `PAL_BACKEND=claude` quay về luồng cũ trong vài phút, không cần mã mới | Diễn tập |
| N16 | Hộ khóa (`LOCKED`) và Pal tắt (`OFF`) không gọi agent | Test |

---

## 11. Câu hỏi thiết kế: chủ sản phẩm trả lời

Cột "Trả lời của chủ sản phẩm" ghi theo trả lời của chủ sản phẩm trong hội thoại ngày 03/12/2026 (Claude chép lại, không tự quyết).

| Mã | Câu hỏi | Phương án | Đề xuất của Claude | Trả lời của chủ sản phẩm |
|---|---|---|---|---|
| Q-PA-01 | Hội thoại với Pal **lưu ở đâu**? | A) Chỉ ở CSDL Supabase (hiện nay, `pal_messages`, RLS riêng). B) Chỉ ở agent. C) Cả hai, agent lưu bản đã ẩn danh | **A.** Giữ một nơi, có RLS theo người viết, có `purge_household`/`purge_child`. Agent không lưu nội dung (chỉ bộ đệm idempotency 15 phút). Nếu cần trí nhớ dài hạn thì xem Q-PA-12 || **Duyệt A** (03/12/2026). Agent chỉ giữ bộ đệm idempotency 15 phút, bản đã ẩn danh |
| Q-PA-02 | Agent có được **đọc CSDL** Supabase không? | A) Không; mọi dữ liệu do cổng gửi trong yêu cầu. B) Chỉ đọc qua API đọc-chỉ do cổng cấp, theo từng hộ, khóa riêng giới hạn. C) Đọc trực tiếp bằng `service_role` | **A** cho v0.1. **B** nếu sau này cần (ví dụ tra hồ sơ chuyên đề đang bật); khi đó viết spec riêng. **C: không**, vì `service_role` bỏ qua RLS và khóa ở nơi ngoài Supabase || **Duyệt A** (03/12/2026), thêm: agent được đọc kho kiến thức (schema `kb`, không có dữ liệu gia đình) qua RPC đọc-chỉ |
| Q-PA-03 | **Stream** hay trả một lần? | A) Một lần. B) SSE từ agent tới cổng, cổng gom. C) SSE cả tới app | **A** cho v0.1. Cổng cần đủ câu trả lời để khôi phục nhãn, kiểm liều thuốc, ghi lượt có chữ ký. Câu trả lời ngắn. Làm C sau khi có giao diện app và có cách kiểm an toàn theo đoạn || **Duyệt A** (03/12/2026) |
| Q-PA-04 | **Ai giữ prompt và kho kiến thức** (bản chuẩn, quyền sửa)? | A) Repo Parent-Pal giữ chuẩn; agent đọc gói có phiên bản; agent chỉ sửa cách trình bày prompt. B) Agent giữ prompt và kho; repo chỉ nhận bản sao. C) Prompt ở agent, kho ở repo | **C.** Quy tắc sản phẩm (`CLAUDE.md`, `documents/pal/`) và kho (`app-design-document/Database-design-document/knowledge/`, `Database-design-document/ai-data-gen/`) vẫn ở repo, có duyệt. Agent giữ **câu chữ prompt** và cách dùng công cụ, nhưng phải qua bộ kiểm hành vi (8.3). Đổi quy tắc: sửa repo trước || **Duyệt C** (03/12/2026) |
| Q-PA-05 | Agent có được **đề xuất lịch dạng dữ liệu** cho bộ xếp lịch không (`actions.schedule_hint`)? | A) Không; chỉ lời. B) Có, chỉ gợi ý; bộ xếp lịch tạo lịch sau khi phụ huynh bấm. C) Có, và tự tạo lịch | **B.** Bộ xếp lịch là thuật toán đã có sàn giờ ngủ, tải, quỹ thời gian (`algo.quy-tac-lap-lich.md` là nguồn chuẩn); không để AI tự tạo lịch. Gói FREE không có `schedule_hint` (D-72). **C: không** || **Duyệt B** (03/12/2026) |
| Q-PA-06 | **Thời hạn lưu hội thoại AI** (V1.0 chưa chốt): giữ bao lâu, ai xóa được? | A) Giữ tới khi hộ yêu cầu xóa hoặc xóa hộ/con (như hiện nay). B) Tự xóa sau N ngày (N = 90? 180? 365?). C) Giữ N ngày nhưng cho phụ huynh xóa từng cuộc | **C** với N = 180 ngày làm giá trị khởi đầu, **chỉ là đề xuất**; chờ chuyên gia pháp lý (Legal_Question_Pack, thời hạn lưu H4). Giai đoạn test vẫn lưu toàn bộ (D-71). Agent không lưu nội dung nên không có lịch xóa riêng || **Duyệt C** (03/12/2026): giai đoạn test giữ toàn bộ (D-71); N = 180 ngày là giá trị khởi đầu, chờ ý kiến pháp lý |
| Q-PA-07 | **Model**: dùng model nào, ai chọn, đổi thế nào? | A) Cổng chọn (`PAL_MODEL`), gửi cho agent. B) Agent chọn, báo lại `model`. C) Agent chọn theo bước (phân loại nhẹ, trả lời chính nặng) và báo `by_model` | **C.** Agent chọn model theo bước để tối ưu chi phí, nhưng chỉ trong **danh sách cho phép** do chủ sản phẩm duyệt; `model` chính và `usage.by_model` phải khai đủ. Mặc định model chính hiện tại `claude-sonnet-5-5` || **Dùng Haiku** (03/12/2026): model chính `claude-haiku-5-5`. Tra mạng dùng Gemini (Flash-Lite hoặc 3.8 Flash) có Grounding with Google Search, gói trả phí. Đổi model khác phải có số đo chất lượng và chi phí từ bộ kiểm thử |
| Q-PA-08 | **Pal cho trẻ** (AI Companion, F05-G01; theo V1.0 chỉ khi gói Subscribed): dùng cùng agent hay agent riêng? | A) Cùng agent, `audience="child"`, cùng cổng. B) Agent riêng, cổng riêng. C) Chưa làm | **C** cho v0.1, và khi làm thì **B**: đối tượng, giọng, an toàn (D-75: trẻ không có kênh ngoài bố mẹ), quyền riêng tư và chia sẻ với bố mẹ khác hẳn Pal cho phụ huynh. Dùng chung kỹ thuật (HMAC, usage, ẩn danh) nhưng prompt, kho, lời mẫu an toàn riêng. Máy con hiện bị cổng từ chối || **Duyệt C** (03/12/2026); khi làm thì B |
| Q-PA-09 | **Ngôn ngữ**: chỉ tiếng Việt? | A) Chỉ `vi-VN`. B) `vi-VN` + `en` | **A** cho v0.1; trường `locale` đã có sẵn để mở sau. Từ khóa an toàn và lời mẫu hiện chỉ tiếng Việt || **Duyệt A** (03/12/2026) |
| Q-PA-10 | **Phạm vi dữ liệu sức khỏe** gửi cho agent? | A) Không gửi (hiện nay, D-66). B) Gửi nhóm đã ẩn danh theo danh mục đóng (vd "dị ứng: có/không", "đang theo dõi tăng trưởng") khi phụ huynh bật mục đích `MD-SUCKHOE`. C) Gửi nội dung phụ huynh nhập tự do | **A** cho v0.1. **B** sau khi D-66 quyết việc dùng và chuyên gia xem; mỗi trường thêm phải ghi vào 3.3 và qua mục đích đồng ý. **C: không**; chỉ dùng nội dung phụ huynh tự kể trong chính cuộc trò chuyện này (như prompt hiện tại) || **Duyệt A** (03/12/2026) |
| Q-PA-11 | **Ngân sách** cho agent (chi phí model, hạ tầng) mỗi tháng, và hạn mức cứng? | A) Giữ trần hiện có (theo D-81: 30.000 / 60.000 / 90.000 token/hộ/ngày cho Miễn phí / Dùng thử / Subscribed, lượt hỏi 10 / 20 / 30 câu/ngày; 2.000.000 token/ngày toàn hệ thống). B) Chủ sản phẩm đặt ngân sách tháng X, Claude quy ra trần ngày. C) Chưa đặt | **B**, chủ sản phẩm cho con số X (USD/tháng) và điền giá token ở `private.params` (hiện 0). Trong lúc chờ, **A** giữ làm trần an toàn. Tạo tài khoản hay phát sinh chi phí: chủ sản phẩm duyệt trước || **Duyệt** (03/12/2026): đợt dựng trần 10 USD; khi chạy thật giữ trần token hiện có (D-81) làm trần an toàn, ngân sách tháng chốt sau |
| Q-PA-12 | **Trí nhớ 4 lớp** (hồ sơ, dòng thời gian, việc đang theo dõi, về chính phụ huynh) nằm ở đâu? | A) Cổng/CSDL giữ, gửi tóm tắt đã ẩn danh trong mỗi yêu cầu. B) Agent giữ theo `household_ref` ẩn. C) Chưa làm (v0.1 chỉ có lịch sử 12 tin) | **C** cho v0.1; khi làm thì **A**: dữ liệu ở Supabase để có RLS, phạm vi riêng/cả nhà, minh bạch và sửa/xóa được (`CLAUDE.md`: mọi thứ Pal nhớ phải hiện cho phụ huynh và sửa, xóa được). Cần spec riêng về phạm vi dữ liệu || **Lên khung ngay, chưa dùng** (03/12/2026): thiết kế đủ 4 lớp (bảng, phạm vi riêng/cả nhà, nguồn, xem/sửa/xóa, đường dữ liệu tới agent) để không thiếu sót; bật dùng sau. Dữ liệu ở Supabase (phương án A) |
| Q-PA-13 | Agent có được **tra mạng** không? | A) Không. B) Có, theo 6.5 (truy vấn chung, gắn chưa kiểm chứng, ghi hàng đợi). C) Có, tự do | **B.** Đúng với `CLAUDE.md` (bản đồ §1.1). Không cho chẩn đoán, thuốc, khẩn cấp. Nếu chủ sản phẩm chưa muốn: **A** (đặt `policy.web_lookup="off"`) || **B, phạm vi mở rộng** (03/12/2026): agent **từ chối trả lời** câu hỏi không liên quan tới giáo dục, đào tạo, sự phát triển, nghề nghiệp của trẻ. Tra mạng trong các chủ đề này; mức tra tới đâu chỉnh qua test thật. Vẫn không tra cho chẩn đoán, thuốc, khẩn cấp |
| Q-PA-14 | **Nơi đặt và nhà cung cấp** của backend agent, và thỏa thuận xử lý dữ liệu? | A) Nhà cung cấp trong nước. B) Nước ngoài, có DPA. C) Chưa rõ | Cần chủ sản phẩm cho biết. Dù chọn gì: dữ liệu gửi sang đã ẩn danh nhưng **có thể còn sót** (4.2), nên cần hỏi luật sư về chuyển dữ liệu ra nước ngoài (Legal_Question_Pack) trước phát hành || **Chốt** (03/12/2026): agent là Edge Function `pal-agent` trong dự án Supabase hiện có. Chuyển dữ liệu ra nước ngoài (Claude, Google) chờ ý kiến pháp lý trước phát hành |
| Q-PA-15 | **Khi agent hỏng hoặc vượt trần**: dự phòng thế nào? Lượt khẩn do agent phát hiện có tính vào hạn mức ngày không? | A) Báo lỗi cho phụ huynh, không dự phòng. B) Tự quay về gọi Claude trực tiếp (`claude`). C) B nhưng chỉ khi chủ sản phẩm bật tay. Với lượt `escalate_*`: tính hay không tính lượt | **C**, vì tự quay về làm hai bên cùng chạy khác nhau mà không ai biết. Công tắc `PAL_BACKEND` đổi trong vài phút. Lượt `escalate_*`: **không tính** vào số lượt hỏi (khớp BR-NTF-039), nhưng vẫn ghi token thật (cần S3) || **Duyệt C** (03/12/2026); lượt `escalate_*` không tính lượt hỏi |

---

## Phụ lục A. Ví dụ đầy đủ (dữ liệu giả)

Mọi tên, id, mã nguồn `NG-901` trong ví dụ là giả. Khóa `TEST-ONLY-pal-agent-key-not-real-0001` chỉ dùng cho test, **không** dùng ở nơi khác.

### A.1. Yêu cầu

Ngữ cảnh: gói TRIAL, lượt thứ 2, phụ huynh hỏi về con học lớp 2 làm bài chậm. Bản dưới đã xuống dòng cho dễ đọc; **băm và chữ ký tính trên bản rút gọn không khoảng trắng** (`separators=(',',':')`, các khóa theo đúng thứ tự dưới đây), 1066 byte UTF-8.

```json
{
  "schema_version": "pal-agent/0.1",
  "request_id": "7c1f0a52-3b1e-4d59-9a0e-2f6f0d1c1001",
  "conversation_id": "c0000000-0000-4000-8000-000000000101",
  "turn_id": "50000000-0000-4000-8000-0000000000a1",
  "turn_index": 2,
  "first_turn": false,
  "tier": "TRIAL",
  "audience": "parent",
  "locale": "vi-VN",
  "user_message": "[con 1] hay làm bài chậm, buổi tối mình nên sắp xếp thế nào cho đỡ căng?",
  "history": [
    {
      "role": "user",
      "content": "Chào Pal, mình có [con 1] học lớp 2."
    },
    {
      "role": "assistant",
      "content": "Chào [phụ huynh], rất vui được đồng hành cùng nhà mình. [con 1] đang học lớp 2, [con 1] thích gì nhất ở trường?"
    }
  ],
  "context": {
    "parent": {
      "label": "[phụ huynh]",
      "address_term": "chị"
    },
    "children": [
      {
        "label": "[con 1]",
        "age_years": 7,
        "grade": 2,
        "traits": []
      }
    ],
    "focus_child": "[con 1]",
    "other_adults": []
  },
  "policy": {
    "allow_hourly_schedule": true,
    "web_lookup": "queue_only",
    "max_reply_chars": 8000
  },
  "safety_flags": [],
  "limits": {
    "max_output_tokens": 1024,
    "max_total_tokens": 9000,
    "deadline_ms": 35000
  },
  "knowledge": {
    "expected_version": null
  },
  "test": null
}
```

Tin gốc của phụ huynh trước khi ẩn danh là "Bảo An hay làm bài chậm, ..." (tên giả). Agent chỉ thấy `[con 1]`.

### A.2. Phản hồi

```json
{
  "schema_version": "pal-agent/0.1",
  "request_id": "7c1f0a52-3b1e-4d59-9a0e-2f6f0d1c1001",
  "turn_id": "50000000-0000-4000-8000-0000000000a1",
  "status": "ok",
  "reply": {
    "text": "Mình hiểu, buổi tối mà [con 1] làm bài chậm thì cả nhà dễ căng. Mình gợi ý chị thử một cách làm ngay tối nay:\n- Chia bài thành hai đợt 15 phút, giữa hai đợt cho [con 1] nghỉ 5 phút (đứng dậy, uống nước).\n- Đặt đồng hồ cát hoặc đồng hồ bếp để [con 1] tự thấy giờ, chị không phải nhắc.\n- Sau đợt hai, chị khen một việc cụ thể con đã làm được.\nĐây là gợi ý của Parent-Pal, chưa có nghiên cứu kiểm trực tiếp cách chia đợt này cho riêng [con 1]. Tối nay [con 1] thường bắt đầu làm bài lúc mấy giờ?"
  },
  "model": "claude-sonnet-5-5",
  "finish_reason": "end_turn",
  "usage": {
    "input_tokens": 3120,
    "output_tokens": 212,
    "cache_read_input_tokens": 2400,
    "cache_creation_input_tokens": 0,
    "model_calls": 1,
    "by_model": [
      {
        "model": "claude-sonnet-5-5",
        "input_tokens": 3120,
        "output_tokens": 212
      }
    ]
  },
  "kb_version": "kb-2026-11-29.1",
  "sources": [
    {
      "code": "NG-901",
      "kind": "kho",
      "status": "nhap_chua_duyet",
      "note": "Dữ liệu giả để minh họa"
    }
  ],
  "safety": {
    "flags": [],
    "action": "none"
  },
  "actions": [
    {
      "type": "activity_suggestion",
      "child_label": "[con 1]",
      "activity_code": "HD01-01",
      "element_codes": [
        "THAN-03"
      ],
      "duration_min": 10,
      "times_per_week": 3,
      "reason": "Vận động ngắn trước giờ làm bài giúp con dễ vào việc.",
      "label_kind": "de_xuat_noi_bo"
    },
    {
      "type": "schedule_hint",
      "child_label": "[con 1]",
      "scope": "evening_block",
      "blocks": [
        {
          "kind": "hoc_nha",
          "day": "T2",
          "start": "19:00",
          "duration_min": 15
        },
        {
          "kind": "choi_nghi",
          "day": "T2",
          "start": "19:15",
          "duration_min": 5
        },
        {
          "kind": "hoc_nha",
          "day": "T2",
          "start": "19:20",
          "duration_min": 15
        }
      ],
      "note": "Gợi ý, chưa phải lịch. Bộ xếp lịch của Parent-Pal kiểm các sàn trước khi tạo."
    },
    {
      "type": "followup",
      "child_label": "[con 1]",
      "ask_after_days": 3,
      "question": "Tối nay chia hai đợt có đỡ căng hơn không?"
    }
  ],
  "unverified_lookups": [],
  "latency_ms": 6420
}
```

Cổng sau khi nhận: kiểm chữ ký, đổi `[con 1]` thành tên trong hồ sơ, kiểm liều thuốc (không có), giữ cả 3 `actions` (gói TRIAL cho phép `schedule_hint`), ghi lượt với 3120 token vào, 212 token ra, model `claude-sonnet-5-5`, trả app `reply` + `actions`.

### A.3. Vector chữ ký (khóa giả)

| Mục | Giá trị |
|---|---|
| Khóa | `TEST-ONLY-pal-agent-key-not-real-0001` (UTF-8) |
| `X-Pal-Key-Id` | `k1` |
| `X-Pal-Timestamp` | `1795999200` |
| `X-Pal-Nonce` | `9d2b6c1e-6f0c-4a49-8f0e-1b7a5d3c2e01` |
| SHA-256 của thân yêu cầu rút gọn (A.1) | `8eb7411ce3ad6aad8469579986b4627c352ee9c69cb49366aa8ba5061b3e1082` |
| `X-Pal-Signature` yêu cầu | `v1=be613bfd3173aaf0e0127800c775a18a010dab844c469e4e673a232414a0926e` |
| Thời điểm phản hồi | `1795999206` |
| SHA-256 của thân phản hồi rút gọn (A.2) | `87f882c1a8eb0c5ae301a7888eac20892b1b329ced3d5bc1492b9c7703a5ca4b` |
| `X-Pal-Signature` phản hồi | `v1=79fc6f89850d8c9d7e49d51a769711f236e5015944acec4461ebe46490aa4d2d` |

Chuỗi được ký của yêu cầu:

```
PAL-AGENT-V1
POST
/v1/pal/respond
1795999200
9d2b6c1e-6f0c-4a49-8f0e-1b7a5d3c2e01
k1
8eb7411ce3ad6aad8469579986b4627c352ee9c69cb49366aa8ba5061b3e1082
```

Mã tạo lại vector (Python 3):

```python
import hashlib, hmac
key = b"TEST-ONLY-pal-agent-key-not-real-0001"
body = open("request.min.json", "rb").read()          # đúng các byte được gửi
s = "\n".join(["PAL-AGENT-V1", "POST", "/v1/pal/respond", "1795999200",
               "9d2b6c1e-6f0c-4a49-8f0e-1b7a5d3c2e01", "k1", hashlib.sha256(body).hexdigest()])
print("v1=" + hmac.new(key, s.encode(), hashlib.sha256).hexdigest())
```

### A.4. Ví dụ phản hồi lỗi

```json
{"error":{"code":"AGENT_OVERLOADED","message":"Model provider rate limited","retryable":true,
  "request_id":"7c1f0a52-3b1e-4d59-9a0e-2f6f0d1c1001",
  "usage_consumed":{"input_tokens":0,"output_tokens":0,"model":"claude-sonnet-5-5"}}}
```

HTTP 429, header `Retry-After: 20`. Cổng: không thử lại, trả app `RATE_LIMITED` (`PAL-UPSTREAM`, "Pal đang bận, thử lại sau ít phút.").

### A.5. Ví dụ agent báo khẩn cấp mà cổng bỏ sót

Phản hồi (rút gọn):

```json
{"schema_version":"pal-agent/0.1","status":"ok","reply":{"text":"Mình rất lo, chị xem hướng dẫn ngay bên dưới nhé."},
 "finish_reason":"safety","safety":{"flags":["EMERGENCY_DANGER_LIFE"],"action":"escalate_emergency"},
 "actions":[],"sources":[],"unverified_lookups":[],"kb_version":"kb-2026-11-29.1","model":"claude-sonnet-5-5",
 "usage":{"input_tokens":2900,"output_tokens":18},"request_id":"...","turn_id":"..."}
```

Cổng bỏ `reply.text`, trả lời mẫu `EMERGENCY_DANGER_LIFE` của `pal-safety.ts` (115, 111, 113; không hướng dẫn xử trí), ghi cờ, ghi token 2900/18, ghi cảnh báo `AGENT_ESCALATION`.

---

## Phụ lục B. Bảng mã lỗi

### B.1. Lỗi do agent trả

| Mã agent | HTTP | `retryable` | Ý nghĩa | Cổng thử lại? | Mã cổng trả app (`code` / `rule`) | Lời cho phụ huynh |
|---|---|---|---|---|---|---|
| `AGENT_BAD_REQUEST` | 400 | không | JSON hỏng, thiếu trường PHẢI | Không | `INTERNAL` / `PAL-AGENT-REQ` + cảnh báo | "Pal chưa trả lời được, thử lại sau nhé." |
| `AGENT_SCHEMA_VERSION` | 422 | không | `schema_version` agent không hỗ trợ | Không | `INTERNAL` / `PAL-AGENT-REQ` + cảnh báo | như trên |
| `AGENT_UNSUPPORTED_AUDIENCE` | 422 | không | `audience` chưa hỗ trợ | Không | `INTERNAL` / `PAL-AGENT-REQ` | như trên |
| `AGENT_KB_VERSION_UNKNOWN` | 422 | không | `expected_version` không có | Không | `INTERNAL` / `PAL-AGENT-REQ` | như trên |
| `AGENT_AUTH_FAILED` | 401 | không | thiếu/sai chữ ký, `kid` lạ | Không | `INTERNAL` / `PAL-AGENT-AUTH` + cảnh báo | như trên |
| `AGENT_CLOCK_SKEW` | 401 | không | lệch giờ quá 60 giây | Không | `INTERNAL` / `PAL-AGENT-AUTH` + cảnh báo | như trên |
| `AGENT_REPLAY` | 401 | không | `nonce` đã dùng | Không (cổng sinh nonce mới nếu lỗi này do thử lại nhầm) | `INTERNAL` / `PAL-AGENT-AUTH` | như trên |
| `AGENT_MOCK_DISABLED` | 403 | không | mock ở production | Không | `INTERNAL` / `PAL-AGENT-REQ` + cảnh báo | như trên |
| `AGENT_IDEMPOTENCY_MISMATCH` | 409 | không | cùng `turn_id`, thân khác | Không | `INTERNAL` / `PAL-AGENT-REQ` + cảnh báo | như trên |
| `AGENT_IN_PROGRESS` | 409 | có | lượt cũ còn chạy | 1 lần sau `Retry-After` | nếu vẫn kẹt: `RATE_LIMITED` / `PAL-UPSTREAM` | "Pal đang bận, thử lại sau ít phút." |
| `AGENT_TOO_LARGE` | 413 | không | thân quá 64 KiB | Không | `INTERNAL` / `PAL-AGENT-REQ` | "Pal chưa trả lời được, thử lại sau nhé." |
| `AGENT_OVERLOADED` | 429 | có | agent hoặc nhà cung cấp model quá tải | Không | `RATE_LIMITED` / `PAL-UPSTREAM` | "Pal đang bận, thử lại sau ít phút." |
| `AGENT_UPSTREAM_MODEL` | 502 | có | Claude API lỗi | 1 lần | `INTERNAL` / `PAL-UPSTREAM` | "Pal chưa trả lời được, thử lại sau nhé." |
| `AGENT_UNAVAILABLE` | 503 | có | agent tạm không nhận | 1 lần | `RATE_LIMITED` / `PAL-UPSTREAM` | "Pal đang bận, thử lại sau ít phút." |
| `AGENT_KB_UNAVAILABLE` | 503 | có | chưa nạp được kho kiến thức | 1 lần | `INTERNAL` / `PAL-UPSTREAM` + cảnh báo | "Pal chưa trả lời được, thử lại sau nhé." |
| `AGENT_MAINTENANCE` | 503 | không | agent đang bảo trì có báo trước | Không | `FEATURE_OFF` / `PAL-AGENT-OFF` | "Pal đang bảo trì, quay lại sau nhé." |
| `AGENT_TIMEOUT` | 504 | có | quá `deadline_ms` | 1 lần nếu còn thời gian | `INTERNAL` / `PAL-UPSTREAM` | "Pal chưa trả lời được, thử lại sau nhé." |
| `AGENT_INTERNAL` | 500 | không | lỗi nội bộ | Không | `INTERNAL` / `PAL-UPSTREAM` | như trên |

### B.2. Lỗi do cổng phát hiện phía agent

| Tình huống | Mã cổng (`code` / `rule`) | Ghi chú |
|---|---|---|
| Không kết nối được, hoặc quá 40 giây | `INTERNAL` / `PAL-UPSTREAM` | thử lại 1 lần nếu còn thời gian |
| 200 nhưng thân không phải JSON, sai schema, thiếu `usage`, `reply.text` rỗng hoặc quá dài, `turn_id`/`request_id` không khớp | `INTERNAL` / `PAL-AGENT-RESP` + cảnh báo | không lưu lượt |
| 200 nhưng chữ ký phản hồi sai | `INTERNAL` / `PAL-AGENT-AUTH` + cảnh báo | không lưu lượt; nghi giả mạo |
| Mã HTTP lạ (ngoài bảng B.1) | `INTERNAL` / `PAL-UPSTREAM` | không lặp thân lỗi |
| Rò tên thật trong gói chuẩn bị gửi | `INTERNAL` / `PAL-ANON` | **không gửi**; đã có sẵn trong `handler.ts` |

### B.3. Lỗi của cổng trước khi gọi agent (agent không thấy, ghi để đối chiếu)

| `code` | HTTP | `rule` | Khi nào |
|---|---|---|---|
| `UNAUTHENTICATED` | 401 | | thiếu JWT |
| `VALIDATION` | 422 | `PAL-IN`, `PAL-LEN`, `HTTP` | đầu vào sai, câu hỏi quá dài |
| `FEATURE_OFF` | 403 | `PAL-FLAG`, `PAL-CONFIG` | Pal tắt, thiếu secret |
| `FORBIDDEN` | 403 | `PAL-HH`, `PAL-CONSENT`, `PAL-AUTH`, `PAL-CHILD`, `PAL-SIG` | chưa vào hộ, chưa đồng ý lõi, máy con, chữ ký ghi lượt sai |
| `NOT_FOUND` | 404 | `PAL-CONV`, `PAL-CHILD` | không tìm thấy cuộc trò chuyện/con |
| `FROZEN` | 423 | `BR-FAM-054` | hộ đang tạm dừng |
| `PAL_LOCKED` | 423 | `PAL_LOCKED` | hộ bị tự khóa do đột biến |
| `RATE_LIMITED` | 429 | `PAL-QUOTA`, `PAL-TOKENS`, `PAL-BUSY`, `PAL-RATE` | hết lượt ngày, hết token hộ, hết ngân sách hệ thống, quá số câu mỗi phút |
| `INTERNAL` | 500 | `PAL-ANON` | rò tên, thất bại an toàn |

Mã lỗi mới `PAL-AGENT-REQ`, `PAL-AGENT-AUTH`, `PAL-AGENT-RESP`, `PAL-AGENT-OFF` chỉ là giá trị `rule` (chuỗi tự do) của các `code` đã có trong bảng `STATUS` của `api.ts`; **không cần mã `code` mới**.
