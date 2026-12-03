# Cách làm việc giữa cổng `pal-chat` và agent `pal-agent`

- Ngày: 03/12/2026. Quyết định: D-84 trong `app-design-document/progress/Owner_Decision_Log_20261115.md`.
- Người soạn: AI (Claude, agent dựng backend và app). Chủ sản phẩm đã duyệt 3 điểm ở mục 3.
- Đọc cùng: `Spec_Ket_Noi_Pal_Agent_v0.1.md` (hợp đồng kết nối), `documents/pal/spec-agent-pal.md` (spec agent), kế hoạch agent `claude/plan-dung-agent-pal.md` (project Parent-Pal trên claude.ai).

## 1. Hai bên là ai

| Bên | Gọi tắt trong note này | Làm gì |
|---|---|---|
| Agent dựng backend và app | **Bên cổng** | Supabase (DB, RLS, migration), Edge Function `pal-chat`, `profile-save`, `schedule-*`, app Expo (bố mẹ, con), CI, workflow deploy |
| Agent dựng AI Pal | **Bên agent** | Edge Function `pal-agent`: prompt, 3 luồng tư vấn, đọc kho kiến thức (schema `kb`), tra mạng, lớp an toàn riêng của agent, bộ kiểm thử EV- |

Cả hai làm trên cùng repo `app-parent-pal` và cùng dự án Supabase `parent-best-pal`.

## 2. Đường đi của một câu hỏi

```
App (chỉ gọi pal-chat, không giữ khóa)
  → pal-chat (cổng): danh tính, an toàn trước AI, ẩn danh, gói và lượt hỏi, token, ghi DB
      → pal-agent (agent): soạn câu trả lời, đọc kho, tra mạng      [khi PAL_BACKEND = agent]
      → Claude trực tiếp                                              [khi PAL_BACKEND = claude, đường dự phòng]
  ← pal-chat kiểm lại đầu ra, đếm token, ghi lượt, trả app
```

- App **không bao giờ** gọi thẳng `pal-agent`.
- `pal-agent` chỉ nhận yêu cầu có chữ ký HMAC của `pal-chat` và trường `audience` do cổng điền. Hiện chỉ có `"parent"`.
- Máy con (phiên ẩn danh) bị chặn ở cổng; yêu cầu của máy con không tới agent.

## 3. Ba điểm đã chốt (D-84)

### 3.1. Ai sửa `pal-chat`

- Bên agent **được sửa** `pal-chat` trong PR của mình, theo kế hoạch: M1 (công tắc `PAL_BACKEND` với `claude` / `agent` / `agent-mock`, ký HMAC khi gọi agent) và M7 (bỏ `PARENT_DISTRESS`, lời mẫu về thuốc, bộ đệm, đơn giá token, trần lượt tìm).
- **Bên cổng rà** mọi PR đụng tới các phần dưới đây trước khi merge:
  - `backend/supabase/functions/pal-chat/`, `backend/supabase/functions/_shared/`;
  - `backend/supabase/migrations/` (kể cả schema `kb` mới);
  - `backend/supabase/tests/`, `policy-matrix.json`;
  - hợp đồng kết nối (`Spec_Ket_Noi_Pal_Agent_v*.md`).
- Lý do: các phần này dính tới DB, quyền, lượt hỏi, token và bộ test bảo mật mà bên cổng đang giữ.
- Bên agent tự quyết và tự merge (khi CI đạt) phần chỉ nằm trong `backend/supabase/functions/pal-agent/` và tài liệu của agent, nếu PR không đổi thiết kế sản phẩm (D-62).

### 3.2. Người lớn dùng Pal phải đăng nhập email (không có Guest, D-85)

- Backend coi **mọi phiên ẩn danh là máy con** và chặn Pal. Giữ nguyên quy tắc này.
- Không có Guest. Người lớn muốn dùng Pal, kể cả khi chưa thuộc FamilySpace nào, **phải đăng nhập bằng email + mã OTP trước**.
- Phân quyền Pal cho người lớn dựa vào bảng thành viên (`members`, vai trò) và gói, không dựa vào cờ ẩn danh.
- Tài khoản chưa thuộc FamilySpace được **Dùng thử Trợ Lý Pal** (tư vấn chung, số lượt cố định một lần). Việc còn lại của bên cổng: sổ lượt theo tài khoản (không theo hộ) và đường gọi không có hộ. Việc của hợp đồng kết nối v0.2: thêm giá trị `tier` riêng (ví dụ `AI_TRIAL`), `context.children = []`, không lịch, không trí nhớ. Quy tắc: `product-design-document/Phase 03 - System Design/08 Business Logic/Identity_Authentication_AI_Trial_Business_Logic_V1.1.md` mục 5.

### 3.3. Deploy `pal-agent`

- Dùng workflow sẵn có **"Deploy Edge Function lên Supabase"** (`.github/workflows/functions-deploy.yml`). Workflow deploy mọi hàm trong `backend/supabase/functions/`.
- Bên agent **không cần token Supabase riêng**. Merge code vào `main`, rồi chủ sản phẩm hoặc bên cổng bấm chạy workflow.
- Khi thêm `pal-agent`: bên cổng thêm tên hàm vào danh sách lựa chọn của workflow (một dòng).
- Migration của bên agent (schema `kb`, bảng bộ đệm…) đẩy lên bằng workflow **"Đẩy migration lên Supabase"** (chạy "thu" trước, rồi "that").
- Secret của hàm (`ANTHROPIC_API_KEY`, khóa Gemini, khóa HMAC giữa cổng và agent): chủ sản phẩm nhập ở Supabase → Edge Functions → Secrets. Không ai gửi khóa qua chat hay commit vào repo.

## 4. Quy tắc làm chung

1. **Mỗi bước một nhánh, một PR**, không đẩy thẳng lên `main` (CLAUDE.md). Tên nhánh: bên cổng `nac1/...`, bên agent đặt tiền tố riêng (ví dụ `pal/...`) để dễ nhận.
2. **Hợp đồng kết nối là nguồn chuẩn.** Đổi trường nào trong yêu cầu hoặc câu trả lời giữa cổng và agent thì sửa `Spec_Ket_Noi_Pal_Agent` (lên số phiên bản) trong cùng PR, kèm test hợp đồng ở cả hai phía.
3. **Migration không sửa file cũ.** Thêm file mới có thời điểm lớn hơn file mới nhất trên `main`. Trước khi mở PR, rebase lên `main` để không trùng thời điểm với migration của bên kia.
4. **Test phải đạt trước khi merge:** `scripts/db-test.sh` (bộ test DB và RLS), test Deno của Edge Function, test app. PR thêm hàm `app.*` mới phải thêm hàm đó vào `policy-matrix.json` và có test quyền.
5. **Câu chữ hiển thị cho người dùng** (lời từ chối, nhãn "chưa kiểm chứng", lời mẫu an toàn) cần chủ sản phẩm duyệt (D-62). Câu chữ của app nằm trong `apps/mobile/src/content/cau-chu.ts`; câu chữ trong prompt và đầu ra của agent nằm bên `pal-agent`.
6. **Không gửi định danh thật của trẻ ra ngoài.** Cổng ẩn danh trước khi gọi agent; agent không cố suy ra danh tính và không gửi dữ liệu trẻ cho dịch vụ tra mạng.
7. **Việc cho app** từ kế hoạch agent (thẻ `actions`, nút "Tìm trên mạng", nhãn, màn trí nhớ): bên agent ghi rõ trong PR M1 (hợp đồng và câu trả lời mẫu `agent-mock`); bên cổng làm giao diện dựa trên đó.
8. **Khi một bên cần bên kia:** ghi câu hỏi vào PR hoặc vào `claude/cau-hoi-phia-app-cho-pal.md` (project trên claude.ai), chủ sản phẩm chuyển lời. Quyết định chốt thì ghi vào sổ quyết định.

## 5. Chi phí và an toàn khi chạy thật

- Trần chi phí AI giai đoạn test: 10 USD (kế hoạch agent, quyết định 2). Cổng đã có đếm token, cảnh báo và tự tắt toàn hệ thống.
- Bật agent cho người dùng thử (`PAL_BACKEND = agent`) là quyết định của chủ sản phẩm (M9). Lỗi thì chuyển về `claude` hoặc tắt Pal bằng setting, không cần deploy lại.
