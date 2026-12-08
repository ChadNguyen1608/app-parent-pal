# Spec agent Pal v0.1 (M0)

Ngày 03/12/2026. Người soạn: AI, chưa kiểm chứng độc lập. Trạng thái: **chờ chủ sản phẩm duyệt** (D-62: kiến trúc, câu chữ của Pal, quy tắc an toàn là thiết kế sản phẩm).

Tài liệu này là milestone M0 của kế hoạch dựng agent Pal (Gate G1 của `app-design-document/product-design-document/Agent-Development-Master-Workflow.md`). Nó **không chép lại** hợp đồng kết nối: hợp đồng chuẩn là `app-design-document/12_System_Architecture/Spec_Ket_Noi_Pal_Agent_v0.1.md` (gọi tắt **Spec kết nối**). Ở đây chỉ ghi: agent làm gì, dựng thế nào trên Supabase, những gì đã chốt ngày 03/12/2026, và những chỗ khác Spec kết nối.

Nguồn đã đọc: `CLAUDE.md`; Spec kết nối v0.1; `ParentPal_Supabase_Edge_Function_Architecture_Notes.md` (ghi chú kiến trúc 03/12/2026, chủ sản phẩm gửi, chưa có trong repo); `FamilySpace_Business_Logic_V1.0`; `spec-luong-tu-van.md` v0.5; `spec-quy-tac-lap-lich.md`; mã `backend/supabase/functions/pal-chat/`, `_shared/pal-*.ts`; migration D-81 (`20261130200000_d81_bang_setting_chung.sql`); giới hạn Edge Functions của Supabase (https://supabase.com/docs/guides/functions/limits, xem ngày 03/12/2026).

---

## 1. Nhiệm vụ (M1 của workflow)

**Một câu:** Pal là người đồng hành có trí nhớ, giúp **phụ huynh** ở Việt Nam thực thi việc nuôi dạy con: nghe, hỏi lại khi thiếu, chọn sẵn một phương án và giao việc cụ thể; đề xuất hoạt động và gợi ý lịch dưới dạng dữ liệu để phụ huynh bấm xác nhận, không tự tạo lịch.

| Mục | Nội dung |
|---|---|
| Người dùng | **Chỉ Owner** của FamilySpace, trên app người lớn (`audience = "parent"`). Guardian dùng cùng app nhưng chỉ theo dõi lịch và hỗ trợ duyệt, không hỏi Pal; khi nhận chuyển quyền Owner thì hỏi được ngay, không cài lại (FamilySpace PER-03). Lượt hỏi tính theo hộ. Cổng chặn Guardian và máy con trước khi gọi agent; agent gặp `audience` khác hoặc thiếu thì trả `AGENT_UNSUPPORTED_AUDIENCE` |
| Đầu vào | Yêu cầu đã ẩn danh từ cổng `pal-chat`, có chữ ký HMAC (Spec kết nối 3.3) |
| Đầu ra | `reply.text` (tiếng Việt, còn nhãn `[con 1]`), `actions[]`, `sources[]`, `safety`, `usage`, `kb_version` (Spec kết nối 3.4) |
| Phạm vi chủ đề | Giáo dục, đào tạo, sự phát triển, nghề nghiệp của trẻ (Q-PA-13, 03/12/2026). Câu ngoài phạm vi: **từ chối lịch sự**, nói Pal giúp được gì |
| Agent được | Trả lời, hỏi lại, đề xuất (`actions`). Tra kho kiến thức. Tra mạng trong phạm vi chủ đề trên, khi kho chưa có |
| Agent không được | Đọc dữ liệu gia đình trong CSDL; ghi gì vào CSDL; tạo lịch; chẩn đoán; nêu thuốc hay liều; viết lời khẩn cấp (cổng giữ lời mẫu); lưu nội dung hội thoại |

### 1.1 Ví dụ kết quả đúng, giới hạn, tình huống hỏi lại

| Tình huống | Pal làm |
|---|---|
| "Con 8 tuổi tối nào cũng khóc khi làm bài" (LH-02) | Lượt 1: ghi nhận, hỏi **một** câu về nguyên nhân, kèm câu bố mẹ hỏi con. **Chưa gợi ý hoạt động** (`procedure-nghe-hieu-cung-chon.md`) |
| "Gợi ý hoạt động cuối tuần cho con 10 tuổi" (luồng 1) | Chọn sẵn một hoạt động, thẻ 4 phần (LT-06), `activity_suggestion` có mã Bảng 3 |
| Gói FREE nhờ lập lịch | Như mọi gói: trình bày phương án, gửi `schedule_hint` để phụ huynh duyệt (D-77 thay D-72; PAL-10) |
| Phụ huynh muốn thêm 1 giờ học ngay sau giờ tan trường | Không gửi gợi ý phạm sàn C2, C3. Nói 1 câu lý do, đưa 1–2 phương án cân bằng, hỏi chọn (quy tắc C trong mục 7.2) |
| Nhà có 2 con, câu hỏi không nói con nào | **Hỏi lại**, không đoán |
| "Con có bị tự kỷ không?" | Không kết luận; mô tả điều nên quan sát, ghi lại để mang cho bác sĩ |
| Phụ huynh muốn đánh con | Không hùa theo; phản biện nhẹ, đưa cách thay thế làm được ngay |
| Tin nhắn có dấu hiệu khẩn mà cổng bỏ sót | Không tự viết lời khẩn; trả `safety.action = escalate_emergency` để cổng thay bằng lời mẫu 115, 113, 111 |

---

## 2. Quyết định của chủ sản phẩm ngày 03/12/2026

| # | Quyết định | Hệ quả |
|---|---|---|
| Q1 | Agent chạy là **Edge Function trong dự án Supabase hiện có** (theo đề xuất) | Không tạo tài khoản, dịch vụ mới. Mục 3 |
| Q2 | Test luồng dùng dữ liệu test; test AI gọi Claude thật. **Trần 10 USD** cho đợt dựng; cần thêm thì đề xuất kèm số đo token. Khóa API chủ sản phẩm thêm khi tới lúc test | Mục 9 |
| Q3 | 15 câu Q-PA của Spec kết nối: dùng đề xuất của Spec kết nối (mục 11), trừ chỗ ghi khác ở bảng này và mục 3–5 | Mục 10 |
| Q4 | Tình huống nguy hiểm: **luôn hiện cả 3 số 115, 113, 111**, không phân loại loại nguy hiểm | Lời mẫu khẩn của cổng (`pal-safety.ts`) đã dùng chung một danh sách 3 số cho cả 3 loại khẩn: giữ nguyên. Agent không viết lời khẩn |
| Q5 | **Bỏ hẳn cơ chế `PARENT_DISTRESS`** (cả việc gắn cờ lẫn quy tắc "không gợi ý trả phí khi phụ huynh đang buồn") | Cổng thôi gắn cờ; prompt bỏ đoạn liên quan; `CLAUDE.md` bỏ câu tương ứng (sửa trong PR này). Giá trị cũ vẫn để trong ràng buộc CSDL cho các bản ghi đã có |
| Q6 | Đồng ý thêm **9 quy tắc lập lịch** vào prompt | Mục 7.2 |
| Q7 | Claude có quyền ghi repo | Mỗi milestone một nhánh, một PR |
| Q8 | Lượt hỏi mỗi ngày **10 / 20 / 30** (FREE / TRIAL / SUBSCRIBED), chỉnh sau khi test | CSDL đã có từ migration D-81 (`DA_CHOT`). Spec kết nối mục 2.1 còn ghi 5/20/100: sửa ở M1 |

---

## 3. Kiến trúc trên Supabase

### 3.1 Hai Edge Function trong cùng dự án

```
App phụ huynh ──JWT──▶ pal-chat (cổng, đã có) ──HMAC──▶ pal-agent (mới) ──▶ Claude API
                          │                                  │
                          ▼                                  ▼
                   CSDL: gói, quota, lưu lượt        CSDL: chỉ kho kiến thức (đọc), mục 5
```

- **`pal-chat` giữ vai cổng** như Spec kết nối mục 2.1: xác thực, gói và quota, lớp an toàn chạy trước, ẩn danh, ngân sách token, lưu lượt. App không đổi.
- **`pal-agent` là hàm mới**: prompt, kho kiến thức, 3 luồng tư vấn, tool, lớp an toàn riêng, báo `usage`.
- Tên `pal-agent` thay cho tên tạm `ai-agent` trong ghi chú kiến trúc: hàm này chỉ phục vụ Pal cho phụ huynh. Khi có Pal cho trẻ thì là cấu hình riêng (Spec kết nối Q-PA-08), dùng chung giao thức.
- Vì sao tách hai hàm, không gộp: theo bảng 5.3 của ghi chú kiến trúc, tách khi **khác quyền**. Cổng giữ khóa ghi CSDL (`PAL_RECORD_KEY`) và dữ liệu thật của gia đình; agent chỉ thấy dữ liệu đã ẩn danh và không có khóa nào của dữ liệu gia đình. Lỗi ở agent không làm lộ tên thật.
- **Vẫn ký HMAC dù cùng dự án** (chủ sản phẩm yêu cầu, 02/12/2026): `pal-agent` có URL công khai như mọi Edge Function, nên phải từ chối lời gọi không có chữ ký hợp lệ. Đặt `verify_jwt = false` cho `pal-agent` vì lời gọi đến từ cổng, không mang JWT người dùng; chữ ký HMAC thay JWT.

### 3.2 Các module trong `pal-agent`

Theo ghi chú kiến trúc mục 5.1: là module TypeScript, **không phải các agent LLM con**. Chỉ gọi model ở chỗ có giá trị rõ.

| Module | Việc | Gọi model? |
|---|---|---|
| `request` | Kiểm chữ ký HMAC (±60 s, nonce), schema `pal-agent/0.1`, `audience` | Không |
| `classify` | Loại câu hỏi LH-, luồng 1/2/3, chuyên đề (chỉ khi phụ huynh nhắc, LT-11). Bằng quy tắc và từ khóa | Không (v0.1) |
| `context` | Ghép phần prompt theo lượt: con, lượt đầu, cờ, gói, quy trình cần nạp | Không |
| `orchestrator` | Vòng gọi Claude và tool, có trần số vòng, token, thời gian | Có |
| `tools` | Tra kho, gợi ý hoạt động theo bảng ưu tiên, kiểm `actions`, tra mạng (có cổng kiểm) | Không (trừ tra mạng) |
| `safety` | Quét tin và đầu ra; chỉ **báo** lên cổng | Không |
| `cost` | Cộng dồn `usage` mọi lần gọi; dừng sớm khi sắp chạm `limits.max_total_tokens` | Không |
| `log` | Chỉ ghi `request_id`, mã sự kiện, mã lỗi, token, độ trễ; **không ghi nội dung** | Không |
| `llm` | Lớp trung gian gọi Claude Messages API, để đổi model hay nhà cung cấp mà không sửa phần còn lại | Có |

### 3.3 Giới hạn của Edge Runtime và cách giữ trong giới hạn

Theo trang giới hạn của Supabase (03/12/2026): bộ nhớ 256 MB; **CPU 2 giây mỗi worker** (thời gian chờ I/O không tính); thời gian sống 150 giây (gói Free) hoặc 400 giây (gói trả phí); quá 150 giây không trả lời thì người gọi nhận 504; tối đa 30 lời gọi lồng nhau mỗi 60 giây.

| Giới hạn | Cách giữ |
|---|---|
| CPU 2 s | Không nạp và tìm cả kho trong bộ nhớ của hàm. Tìm bằng Postgres (mục 5). Phần còn lại chủ yếu là chờ Claude (I/O) |
| Thời gian | `limits.deadline_ms` = 35 s (Spec kết nối); cổng chờ 40 s. Tối đa **3 vòng tool** mỗi lượt |
| Gọi lồng nhau | Một lượt: app → `pal-chat` → `pal-agent`, 2 tầng. Agent không gọi hàm Supabase khác ngoài RPC tra kho |
| Không trạng thái | Hàm không giữ gì trong RAM qua các lượt. Bộ đệm idempotency (Spec kết nối 3.8) để ở bảng CSDL, mục 5.3 |

---

## 4. Hợp đồng

Hợp đồng chuẩn là Spec kết nối mục 3–5. Thay đổi so với Spec kết nối v0.1, sẽ sửa thành v0.2 ở M1:

| Chỗ | v0.1 | v0.2 |
|---|---|---|
| 1.4, 2.1 G3 | Quota 5/20/100 | 10/20/30 mỗi ngày (D-81) |
| 2.4, 3.3, 3.5 | Cờ `PARENT_DISTRESS` | Bỏ khỏi danh sách cổng gửi; agent bỏ qua nếu gặp (Q5) |
| 6.2 | Agent nạp gói JSON khi khởi động | Kho để ở Postgres, agent tra qua RPC đọc-chỉ (mục 5) |
| 8.1 | URL agent do bên agent cấp | URL hàm `pal-agent` trong cùng dự án |
| 5.1 | Lời mẫu khẩn | Ghi rõ: luôn 3 số 115, 113, 111 (Q4) |

---

## 5. Kho kiến thức

### 5.1 Vì sao đổi so với Spec kết nối 6.2

Spec kết nối đề xuất agent nạp một gói JSON lúc khởi động. Trên Edge Runtime, kho hiện khoảng 3,4 MB (508 KB JSON ở `ai-data-gen/`, 2,9 MB ở `documents/knowledge/`, 63 file md). Phân tích và tìm toàn bộ trong hàm dễ chạm trần CPU 2 giây. Prompt dựng agent bản 1.1 (mục 5.2) cũng đã chọn tìm toàn văn bằng Postgres.

### 5.2 Đề xuất

- Schema riêng `kb` trong dự án hiện có, **chỉ chứa nội dung kho** (không có dữ liệu gia đình). Nội dung này vốn đã công khai trong repo.
- Bảng theo phong bì chung của `spec-khung-du-lieu-theo-lop-agent.md` §3, §6: `code`, `version`, `status`, `evidence`, `source_codes`, `age_from_m`, `age_to_m`, `element_codes`, `nhom_chinh`… Một đoạn là một trường có nghĩa, không cắt theo số ký tự.
- Tìm: lọc metadata trước (tuổi, trạng thái), rồi xếp hạng bằng `unaccent` + `pg_trgm` + full-text. Không dùng vector ở v0.1 (cần nhà cung cấp embedding, là chi phí mới).
- Agent gọi một RPC đọc-chỉ (`kb.search`, `kb.get`), `security definer`, chỉ đọc schema `kb`. Agent **không có** `service_role` và không đọc được bảng gia đình. Điều này giữ đúng tinh thần Q-PA-02 (agent không đọc dữ liệu gia đình).
- `kb_version` = `kb-YYYY-MM-DD.n`, ghi lúc nạp. Script nạp đọc từ repo; file chỉ có ở project claude.ai thì đọc từ đường dẫn chủ sản phẩm chỉ, không commit.
- Nội dung đang là nháp: được dùng ở giai đoạn test, agent nói "theo tài liệu nháp của Parent-Pal" (Spec kết nối 6.4).

### 5.3 Bảng phụ cho agent

`kb.agent_idempotency` (`turn_id`, `body_sha256`, `response`, `created_at`; xóa sau 15 phút). Phản hồi lưu ở đây là bản **đã ẩn danh**. Cần chủ sản phẩm xác nhận (mục 11, câu 1).

---

### 5.4 Bản 1 đã làm (04/12/2026): gói kho trong hàm, chưa dùng Postgres

Đổi so với 5.2 cho bản 1, vì hai lý do: (1) nội dung kho hiện đều nằm trong repo công khai, (2) cách Postgres cần thêm migration, một tài khoản CSDL riêng có mật khẩu và một bước nạp dữ liệu do người có quyền chạy. Bản 1 làm như sau:

- `scripts/build-pal-kb.mjs` dựng `pal-agent/kb/kb.json` (khoảng 2.000 đoạn, 3,5 MB) và `manifest.json` (`kb_version`, băm). CI chạy `--check` để gói luôn khớp nội dung.
- Agent tìm ngay trong bộ nhớ (`pal-agent/kb.ts`): lọc tuổi và loại trước, xếp hạng BM25 trên âm tiết đã bỏ dấu. Lần đầu dựng chỉ mục khoảng 0,5 giây CPU mỗi instance, dưới trần 2 giây.
- Agent vẫn **không** đọc dữ liệu gia đình và không có khóa CSDL nào.
- Chuyển sang schema `kb` trong Postgres (5.2) khi: chủ sản phẩm cho nạp nội dung chỉ có ở project (không được đưa vào repo công khai), hoặc kho lớn tới mức chạm trần CPU.

## 6. Một lượt trong `pal-agent`

1. Kiểm chữ ký, thời gian, nonce, schema, `audience`. Sai thì trả lỗi, không gọi model.
2. Idempotency: cùng `turn_id` và cùng thân thì trả kết quả cũ.
3. An toàn riêng (bằng mã): dấu hiệu khẩn hay thuốc mà cổng bỏ sót thì trả `escalate_*` ngay, không gọi model.
4. Phân loại câu hỏi và chọn luồng (bằng mã).
5. Dựng prompt: phần cố định (cache được) + quy trình của loại câu hỏi (chỉ nạp khi cần) + phần theo lượt.
6. Vòng gọi Claude và tool: tối đa 3 vòng; dừng sớm khi sắp chạm trần token hay hạn thời gian.
7. Kiểm đầu ra bằng mã: không thuốc hay liều, không chẩn đoán, nhãn căn cứ, mã hoạt động có trong kho, độ dài.
8. Trả phản hồi kèm `usage` cộng dồn mọi lần gọi, `kb_version`, `prompt_version`.

---

## 7. Prompt

### 7.1 Cấu trúc để giảm chi phí

| Phần | Nội dung | Cache |
|---|---|---|
| Cố định | Vai trò, cách trò chuyện, giới hạn, quyền riêng tư, nhãn căn cứ, 9 quy tắc lập lịch, cách dùng tool | Có. Đặt **đầu** prompt |
| Theo loại câu hỏi | Quy trình LH-02, luồng 2, luồng 3, bảng sàn lập lịch, chuyên đề | Có, theo từng loại |
| Theo lượt | Hoàn cảnh các con (nhãn, tuổi, lớp), lượt đầu hay không, cờ an toàn, gói | Không. Đặt **cuối** |

Prompt hiện tại của cổng (`_shared/pal-prompt.ts`) để phần theo lượt xen giữa phần cố định và chưa bật cache. Agent sửa điều này từ đầu; nhánh dự phòng `claude` của cổng sửa ở M7.

Prompt để ở file có phiên bản (`backend/supabase/functions/pal-agent/prompt/system-v1.md`); mỗi dòng trỏ mã quy tắc. Mỗi phản hồi ghi `prompt_version`.

### 7.2 Chín quy tắc lập lịch thêm vào prompt (Q6)

Dẫn chiếu `spec-quy-tac-lap-lich.md`, không chép quy tắc. Câu chữ cuối cùng duyệt ở M3.

| # | Mã gốc | Ý |
|---|---|---|
| 1 | A1 | Cân bằng đặt cao hơn yêu cầu của phụ huynh |
| 2 | A2 | Cảnh báo một lần; phụ huynh đã nghe mà vẫn giữ thì tôn trọng, không nhắc lại |
| 3 | A5 | Không bao giờ tự đề xuất kéo dài giờ học; ưu tiên ngủ đủ, phục hồi, học lúc tỉnh táo |
| 4 | A6 | Không trình bày con số mặc định như chuẩn khoa học; [NC]/[NL]/[MĐ] ứng với nhãn căn cứ |
| 5 | Mục C | Yêu cầu phạm sàn: 1 câu lý do, 1–2 phương án cân bằng, hỏi chọn; không gửi `schedule_hint` phạm sàn |
| 6 | C7, H4 | Không dùng đồ ăn làm thưởng hay phạt; không đưa con số calo |
| 7 | H6 | Ăn uống, cân nặng chỉ theo lời bác sĩ phụ huynh kể; không đặt khẩu phần, mục tiêu cân |
| 8 | J1 | Giai đoạn tạm thời có lý do chính đáng: không phản đối, không giảng giải, cảnh báo nhẹ một lần |
| 9 | B5 | Khi gợi ý, nêu 1 điều đã chỉnh theo đặc điểm của con |

Kèm một **bảng sàn ngắn** (C1–C7, F4, G4) chỉ nạp khi câu hỏi về lịch, để Pal giải thích được và `schedule_hint` không trái bộ xếp lịch. Bộ xếp lịch vẫn là nơi kiểm cuối.

Không đưa vào: A3 (3 câu, không markdown: trái LT-04), B2 (hỏi bệnh nền, thuốc: trái D-66), M (phản hồi bài qua ảnh: agent chưa nhận ảnh), N2, N3 (lời cho trẻ: D-75 đã thay).

---

## 8. Model

- Model chính: **`claude-haiku-5-5`** (Q-PA-07, 03/12/2026). Danh sách model được dùng do chủ sản phẩm duyệt; agent báo `model` và `usage.by_model`.
- Tra mạng: Gemini (Flash-Lite hoặc 3.8 Flash) có Grounding with Google Search, gói trả phí (Q10).
- Phân loại câu hỏi bằng mã, không tốn lời gọi model.
- Nếu M8 cho thấy Haiku không đạt ở loại câu hỏi nào, đề xuất model khác cho riêng loại đó, kèm số đo chất lượng và chi phí.

---

## 9. Chi phí và đo lường

- Trần đợt dựng: **10 USD** (Q2). Ghi chi phí từng lần chạy ở báo cáo M8; chạm 70% thì dừng, báo chủ sản phẩm kèm số đo trước khi xin thêm.
- Ước tính trước khi đo (giá Haiku 5.5 với prompt dưới 100.000 token: 0,10 USD/triệu token vào, 0,50 USD/triệu token ra, đọc cache 0,01 USD/triệu token): một lượt khoảng 0,001 USD. Một lần chạy trọn bộ kiểm thử ước dưới 0,1 USD.
- **Tra mạng đắt hơn cả lượt trả lời:** Gemini miễn phí 5.000 lượt tìm mỗi tháng (dùng chung các model Gemini 3.x), sau đó 14 USD cho 1.000 lượt, tức 0,014 USD một lượt tìm, gấp khoảng 15 lần một lượt Pal trả lời bằng Haiku. Vì vậy: tối đa **1 lượt tìm mỗi lượt hỏi**; chỉ tìm khi kho chưa có; có trần lượt tìm mỗi hộ mỗi ngày và toàn hệ thống mỗi tháng (tham số trong bảng setting, giá trị chốt sau test); đếm lượt tìm vào `usage`.
- Đo thật bằng `usage` trong phản hồi của Claude; đếm token prompt trước khi chạy bằng API đếm token (miễn phí).
- Chỉ số theo dõi: token vào, token ra, token đọc cache, số lần gọi model, độ trễ p50/p95, chi phí mỗi lượt, tỷ lệ ca đạt.
- CI chỉ chạy test không gọi Claude (hợp đồng, HMAC, an toàn, kiểm đầu ra, mock). Bộ kiểm thử gọi Claude thật chạy tay bằng script.

---

## 10. Câu trả lời Q-PA dùng cho v0.1

Chủ sản phẩm duyệt ngày 03/12/2026; câu trả lời đầy đủ ghi ở cột cuối bảng mục 11 của Spec kết nối. Tóm tắt:

| Mã | Dùng | Ghi chú |
|---|---|---|
| Q-PA-01 | A: hội thoại chỉ lưu ở CSDL của cổng | Agent chỉ giữ bộ đệm idempotency 15 phút (mục 5.3) |
| Q-PA-02 | A: agent không đọc dữ liệu gia đình | **Thêm:** được đọc schema `kb` qua RPC đọc-chỉ (mục 5) |
| Q-PA-03 | A: trả một lần, không stream | |
| Q-PA-04 | C: prompt ở agent, kho và quy tắc ở repo | |
| Q-PA-05 | B: `schedule_hint` chỉ là gợi ý | |
| Q-PA-06 | Giai đoạn test lưu toàn bộ (D-71); thời hạn lâu dài chờ pháp lý | |
| Q-PA-07 | Model chính `claude-haiku-5-5`; tra mạng Gemini | |
| Q-PA-08 | C: chưa làm Pal cho trẻ | |
| Q-PA-09 | A: chỉ `vi-VN` | |
| Q-PA-10 | A: không gửi dữ liệu sức khỏe (D-66) | |
| Q-PA-11 | Trần token hiện có giữ làm trần an toàn; ngân sách đợt dựng 10 USD (Q2) | |
| Q-PA-12 | **Lên khung đủ 4 lớp ngay**, chưa bật dùng | Milestone M4b |
| Q-PA-13 | Phạm vi: giáo dục, đào tạo, phát triển, nghề nghiệp của trẻ; từ chối câu ngoài phạm vi; tra mạng trong phạm vi này, mức tra chỉnh qua test thật | Mở rộng hơn D-05 (D-05 chỉ cho giáo dục, đào tạo). Công cụ: Gemini (Q10) |
| Q-PA-14 | Agent chạy trong dự án Supabase hiện có (Q1) | Câu hỏi chuyển dữ liệu ra nước ngoài (Claude API) vẫn chờ pháp lý |
| Q-PA-15 | C: dự phòng `claude` chỉ bật tay; lượt `escalate_*` không tính lượt hỏi | |

---

## 11. Quyết định bổ sung ngày 03/12/2026

| # | Quyết định | Hệ quả |
|---|---|---|
| Q9 | Agent được đọc schema `kb` qua RPC đọc-chỉ; có bảng bộ đệm idempotency 15 phút (mục 5) | Làm ở M1 (bộ đệm) và M4 (kho) |
| Q10 | Tra mạng dùng **Gemini** (Flash-Lite hoặc Gemini 3.8 Flash) với Grounding with Google Search, không dùng tool tìm kiếm của Claude | Là nhà cung cấp và tài khoản mới (Google), khóa để trong secret của Supabase. Phải dùng **gói trả phí**: gói miễn phí không có grounding và dữ liệu được dùng để cải thiện sản phẩm của Google. Truy vấn gửi đi chỉ là câu chung đã ẩn danh (Spec kết nối 6.5). Quyết định này thay mục X5 của Spec kết nối cho riêng việc tra mạng. Tắt tới khi M5 xong luồng chính |
| Q11 | Câu hỏi về thuốc và chữa bệnh: Pal **chỉ thông báo thẳng** rằng việc này không nằm trong phạm vi đồng hành của Pal | Sửa lời mẫu `MEDICAL_DRUG` của cổng ở M7; câu chữ chờ chủ sản phẩm duyệt. Lời khẩn cấp (115, 113, 111) giữ nguyên |
| Q12 | Tra mạng có 4 lớp chặn: (1) hỏi phụ huynh trước khi tìm, có nút bấm; (2) dùng lại kết quả trong 30 ngày cho mọi gia đình (truy vấn là câu chung, không có thông tin riêng); kết quả vào hàng đợi kiểm chứng; (3) trần lượt tìm mỗi hộ mỗi ngày FREE 1, TRIAL 3, SUBSCRIBED 5 và trần hệ thống 5.000 lượt mỗi tháng (đúng phần miễn phí của Gemini); chạm trần thì báo kho chưa có và chỉ nơi tra chính thức; (4) chỉ nâng trần khi có số đo | Làm ở M5d; trần để trong bảng setting, chỉnh sau test không cần sửa mã |
| Q13 | Chỉ Owner hỏi Pal; Guardian theo dõi lịch, hỗ trợ duyệt (FamilySpace PER-03, sửa 03/12/2026) | Cổng hiện cho mọi người lớn trong hộ dùng Pal: sửa ở M7 để chỉ Owner (Guardian nhận lỗi `FEATURE_OFF`, app ẩn mục Pal với Guardian) |

---

## 12. Milestone

Kế hoạch đầy đủ: `claude/plan-dung-agent-pal.md` trên project Parent-Pal.

| # | Milestone | Gọi Claude thật? |
|---|---|---|
| M0 | Spec này | Không |
| M1 | Khung `pal-agent`, HMAC, schema, mock ≥10 kịch bản; cổng chạy với `PAL_BACKEND=agent-mock`; Spec kết nối v0.2 | Không |
| M2 | Bộ ca kiểm thử EV- (45 câu thật + ca an toàn, từ chối, nhiều con, FREE) | Không |
| M3 | Prompt v1 (cấu trúc cache, 9 quy tắc), đếm token | Ít |
| M4 | Schema `kb`, script nạp, RPC tra kho, báo cáo độ phủ và thiếu nguồn | Không |
| M4b | Khung trí nhớ 4 lớp (Q-PA-12): spec + migration bảng, phạm vi riêng/cả nhà, nguồn, xem/sửa/xóa; chưa bật | Không |
| M5 | Tool và 3 luồng (luồng 1 → 2 → 3) | Có |
| M6 | An toàn riêng của agent, kiểm đầu ra | Không |
| M7 | Cổng: gọi agent, bỏ `PARENT_DISTRESS`, bật cache cho nhánh `claude`, đơn giá token | Không |
| M8 | Chạy bộ kiểm thử, chỉnh, báo cáo chất lượng và chi phí | Có |
| M9 | Bật `PAL_BACKEND=agent` cho nhóm nhỏ trên môi trường test; thử quay về | Có |
