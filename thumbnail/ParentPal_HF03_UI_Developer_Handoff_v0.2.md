# ParentPal — HF-03 AI Trợ lý | Developer Handoff v0.2

Ngày 05/12/2026 (Asia/Bangkok). Phạm vi Parent App, PA-005. Trạng thái: Review candidate, chưa có xác nhận duyệt Final; HF-01 là visual baseline đã duyệt, HF-02 đã bàn giao nhưng chưa xác nhận duyệt riêng. Tài liệu bổ sung HF-01/02 v1.1, không thay thế Business Logic/Technical Spec hoặc tự thay đổi billing. Dữ liệu minh họa dùng cho UI prototype.

## 1. Figma inventory và màn hình

File Figma: https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK

| ID | Screen | Node | Expected |
|---|---|---|---|
| HF-03 board | Review v0.2 | [33:588](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=33-588) | 5 frames + notes + asset libraries |
| PA-005-A | Hỏi nhanh | [33:591](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=33-591) | Mode quick selected |
| PA-005-B | Kế hoạch ngắn hạn | [33:642](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=33-642) | Mode short plan selected |
| PA-005-C | Lộ trình dài hạn | [33:693](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=33-693) | Mode long roadmap selected |
| PA-005-D | Hội thoại | [35:633](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=35-633) | User message + AI response + composer |
| PA-005-E | AI bị khóa | [35:678](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=35-678) | Locked card, CTA, disabled modes/send |
| WF | PA-005 baseline | [11:404](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=11-404) | Entry screen only; D/E bổ sung theo yêu cầu mới |
| Notes | Entry / D/E | [33:744](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=33-744), [35:726](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=35-726) | Element breakdown và logic/copy |
| Assets | AI hero / locked | [33:766](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=33-766), [35:734](https://www.figma.com/design/0wv9KPxGNuX0RTlcBGOecK?node-id=35-734) | Raster nguồn riêng |

Cả 5 màn hình đã được kiểm tra ảnh render trong các lượt tạo; chưa chạy app thật, chưa link Figma prototype, chưa test keyboard/scroll/responsive. HF-01/02 không sửa trong đợt này.

## 2. Design system & layout

Dùng Soft Lavender / Warm Neutral, Inter, tokens từ ParentPal_UI_Design_System_v0.1.md và HF01/02 handoff. Các màu hiện dùng: bg #F0EDF5, surface #F8F5F9, secondary #E7E0F0, primary #7656C9, soft #D8CAEF, text #30283F, muted #625B70, border #DCD5E5, disabled #D9D7E1, radius/card 18. Không thêm palette mới. Reference 390×844, horizontal padding 20, content 350; layout native responsive. Safe area và status bar hệ điều hành, không hardcode 9:41. Nav 350×64, AI selected, icon Information biểu đồ cột (không dùng sparkle). Touch target >=44×44; composer send visual 70×40 cần mở rộng target 44 khi code, không overlap. Phần text phải scale/scroll. Contrast và disabled/readability cần kiểm tra thiết bị thực. Dùng vector icon thay glyph giả lập.

### Entry (A/B/C)
- Header: AI hero 350×116 (trong header tổng cao 146 gồm status bar), artwork AST-008 và text riêng.
- Child selector 350×48, mode switch 3×110×80, gap 10. Một state machine, không tạo ba hệ thống chat độc lập.
- Question field multiline 350×106, send 350×48, khoảng flexible trước nav. Không hardcode chiều cao màn hình hay pixel với font scaling.
- Input trống/chỉ whitespace: disable send; prototype đang hiển thị active để minh họa visual. Khi gửi phải kiểm tra entitlement/context phía server.

### Conversation (D)
- Header: back, ParentPal AI, child context + mode label, AI thumbnail 68×48. Header y48, h49 trong reference.
- User bubble width max 286; AI bubble width max 324, body 14; can wrap. Tin user bên phải, AI bên trái. Nội dung ví dụ là fixture, không phải hardcoded output.
- Scrollable message list, composer 350×56 y692, nav y760. Giữ composer nhìn thấy khi keyboard mở; nội dung cuộn độc lập, long message/streaming/scroll anchoring test. Composer có input và nút Gửi; send phải validate nonempty + entitlement. Không tự thêm history, attachment, voice, auto-action.
- Header mode/context là state session; thay context cần tách session/cache theo policy và không rò dữ liệu trẻ. Back quay về entry hoặc theo router thực tế, không reset session trái policy. Câu AI advisory chỉ gợi ý, không tự cập nhật kế hoạch hoặc hồ sơ.

### Locked (E)
- Header ParentPal AI; card 350×341 trong reference, illustration AST-009 (322×184 display), title + copy; CTA 350×48; disabled mode row 3×110×60 và disabled send 350×48; không có ô nhập/child selector trong locked visual.
- Chỉ state lock thực sự mới hiển thị. User không có entitlement hợp lệ và không còn Trial được phép: không gửi, không truy cập model/API AI. UI disabled không thay server check; direct API cũng phải reject.
- CTA Xem gói đăng ký mở route thông tin gói đã có theo quyền. Owner có quyền purchase/assign theo FamilySpace spec; guardian không mặc định được mua hoặc gán, liên hệ Owner. Không tạo flow mua hàng mới, không tự mua, tự assign hoặc tự nâng cấp.
- Khi entitlement thay đổi refresh state từ server; không nhầm thiếu mạng/loading với locked. Không làm lộ lịch sử chat/trẻ khi bị khóa; retention/access phải đối chiếu policy riêng, không mặc định xóa.

## 3. Reusable component mapping

| Figma component | ID | Code proposal / props |
|---|---|---|
| AI Mode selected / default | 33:578 / 33:581 | AiModeTile: mode, title, subtitle, selected, disabled, onPress |
| Question field | 33:584 | AiQuestionInput: value, onChange, placeholder, disabled, validation |
| Send question | 33:586 | AiSendButton: label, loading, disabled, onPress |
| Child Action Row reused | 26:520 | ChildContextSelector: childId, displayName, allowedChildren, onSelect |
| User Bubble | 35:619 | ChatMessage: speaker, message, alignment, status |
| Assistant Bubble | 35:622 | ChatMessage: speaker, message, alignment, status, streaming (future spec) |
| Composer | 35:625 | AiComposer: draft, onChange, onSend, disabled, pending |
| Send disabled | 35:629 | AiSendButton variant disabled |
| Subscription CTA | 35:631 | SubscriptionInfoCTA: label, role/capability, onPress |
| BottomNavigation | reuse HF-01 / 33:621 reference | shared nav, active AI, icon chart vs sparkle |

Main components outside screen frames. Locked mode tiles are repeated editable frames, not yet linked variants; agent should reuse AiModeTile disabled variant. Header / locked card composite; implement reusable when appropriate. Figma nav is cloned frame, not code component; do not copy repeated UI implementation.

## 4. Business logic — authority and guardrails

Use approved FamilySpace / Authentication / AI Trial documents in repo as authoritative (not inspected live in this update). Relevant prior decisions: trial quota fixed one time per account; no long-term trial history; leaving FamilySpace does not allow trial; email verification/rate limit/device risk signals; trial general advice only, no Child Profile or memory of child records. Trial eligibility must be checked from policy and server; do not expose child selector in trial route. No assumed fallback from paid mode to trial. If plan or role combinations unclear, report and mock rather than implement entitlement logic by guesswork.

| Authorization state | UI behavior |
|---|---|
| Paid entitlement + mode/context permission | A/B/C and D permitted according to policy |
| No paid entitlement but valid trial | Separate general-advice Trial route per approved spec; not paid child-specific D |
| No eligible paid entitlement or valid trial | E locked, reject new requests server-side |
| Pending / unknown entitlement | Do not show confirmed lock until resolved; pending state design not approved |
| Owner purchase / assignment | Follow actual owner capability and existing FamilySpace route; no new billing logic |
| Unauthorized Guardian / other member | Informational view / contact owner; no mutation |

AI policy: AI supports decision-making, does not decide for parents. No auto change important goals/plans, no raw private Child Journal in parent chat, no cross-child data leakage, no sensitive inference beyond access rights. For short plan/long roadmap output, D is common chat presentation only; structured plan/roadmap artifact and approval/application flow require separate approved UI + API. No independent mode-specific subagents implied. Actual API usage, permissions, quotas, chat retention, streaming, error copy and policy changes need verified specs before connecting real AI. Avoid hardcoding prices/quota/entitlement types.

## 5. Flow and acceptance

- Open PA-005 → load entitlement + permitted context → entitled choose mode + type → submit once → D displays user message + response → continue same context/mode. E only when server denies eligibility; CTA navigates to appropriate info route. The three entry frames are visual selected states, not three different routes unless code architecture requires. Back/navigation behaviors must match repo; no automatic AI actions.
- Test: three mode states with unchanged context, switching child clears/isolates old data, nonempty input and duplicate sends, pending/failed request preserves draft, actual API rejects unauthorized access, valid trial general only, expired/no subscription locked, owner vs non-owner CTA, entitlement refresh, keyboard / scroll / long response / Vietnamese text / font scaling, navigation active AI and distinct chart vs sparkle. Mock fixture can be run without backend; do not mark live complete until integration tests pass.
- For chat after request, implement deterministic mock response matching UI copy file; don't use paid AI for fixture. Real response and timestamps derive from backend, not UI static strings.
- QA report: actual app screenshots all 5 states, device sizes + accessibility checks, test results, files changed, unresolved API/logic gaps. No repository change or commit performed by design agent.

## 6. UI Copy and assets

Use `ParentPal_HF03_UI_Copy_v0.2.txt` (literal content, no need to read Figma). UI copy new D/E review candidate. `ParentPal_HF01_HF02_UI_Copy.txt` kept unchanged. See `ParentPal_UI_Asset_Manifest_HF01_HF03.md` for asset paths, Drive and Figma source. Preserve source PNG separately; optimize local app asset as appropriate. No full screen screenshots as runtime assets.

## 7. Audit / open items

| Priority | Issue | Handling |
|---|---|---|
| P0 live | Entitlement/mode/trial/server gates and permission/retention spec not code-audited | Verify actual backend and tests; mock-only before |
| P0 live | Child context + journal privacy | No cross-child leakage; server authorization |
| P1 | New chat/locked screen not approved Final | Review v0.2; user requested design additions; no new billing |
| P1 | Loading, empty, streaming, error/retry, offline, trial and purchase modal not designed | Separate states after scope review |
| P1 | Chat composer touch size, long content, keyboard, contrast and responsive | Validate device; expand touch target and adjust only with visual review |
| P1 | Disabled mode frames not variant instances, navigation cloned, AI icon placeholder glyph | Reusable code; vector assets and variants follow design system |
| P1 | AST-008/009 PNG not yet uploaded (confirmed DNS error in local environment) | Original image fills already in Figma; Work export/upload required |
| P2 | Prototype links, Code Connect, master change log, GitHub sync | Not performed; no commit |

## 8. Change record

HF-03 v0.1: A/B/C selection screens, AST-008, initial notes. v0.2: D conversation, E locked, AST-009, 5 additional components, literal copy and additional notes. New content examples and CTA copy are design proposals; entitlement conditional interpretation must be confirmed against authoritative Business Logic. Screenshot review D/E successful. No change to HF-01/02, no repo writes.
