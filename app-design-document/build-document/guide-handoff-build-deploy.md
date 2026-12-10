# Handoff: build và deploy Parent-Pal (nấc 1)

- Ngày viết: 05/12/2026, theo `main` ở commit `aedc3e3`. Người soạn: AI (Claude).
- Dành cho: agent khác nhận việc build APK, deploy backend.
- Trạng thái đám mây và máy build ghi ở đây có thể đã cũ. Kiểm lại trước khi làm.

Đọc trước: `CLAUDE.md`, `apps/mobile/README.md`, `backend/supabase/README.md`, `app-design-document/agent-design-document/pal/ref-cach-lam-viec-cong-pal-va-agent.md`. Quyết định sản phẩm: `app-design-document/product-design-document/Owner_Decision_Log_20261115.md` (mã `D-xx`).

## 1. Quy tắc bắt buộc

| Việc | Quy tắc |
|---|---|
| Git | Mỗi bước một nhánh, một PR. Không đẩy thẳng lên `main` |
| Merge | Claude tự merge PR kỹ thuật khi CI đạt và đã tự kiểm. PR đụng thiết kế sản phẩm (luồng, câu chữ, quy tắc nghiệp vụ, dữ liệu, quyền riêng tư) thì hỏi chủ sản phẩm trước (D-62). PR đụng `pal-chat`, `_shared`, migration, test DB: bên cổng rà (D-84) |
| Bí mật | Repo **công khai**. Không commit `.env`, `google-services.json`, khóa ký, APK, khóa API. Không đọc to, in ra hay yêu cầu chủ sản phẩm dán khóa vào chat. Thư mục `key/` không vào git |
| Chi phí, tài khoản | Tạo tài khoản, dự án dịch vụ, phát sinh chi phí: hỏi trước |
| Phát APK | Chỉ nội bộ, link riêng tư. Không đặt APK trong repo hay GitHub Release (D-48) |
| Dữ liệu | Giai đoạn test: dữ liệu trên Supabase đều là dữ liệu test (D-71). Không dùng dữ liệu thật của trẻ |
| Nói với chủ sản phẩm | Tiếng Việt, giải thích đơn giản, ít thuật ngữ. Việc Claude tự làm được (git, build) thì tự làm |

## 2. Cấu trúc liên quan

| Đường dẫn | Nội dung |
|---|---|
| `apps/mobile/` | App Expo SDK 58, một dự án, hai biến thể `APP_VARIANT=parent\|child` |
| `packages/domain`, `packages/scheduler` | Mã TS thuần, bộ xếp lịch |
| `backend/supabase/` | Migration, Edge Function, test DB |
| `scripts/build-local.ps1` | Build APK trên máy Windows |
| `.github/workflows/` | `ci.yml`, `db-push.yml`, `functions-deploy.yml`, `update-snapshots.yml` |
| `mobile/`, `supabase/` | **Plan A cũ, đã dừng (D-31).** Không dựng tiếp |

| Biến thể | Tên app | Tên gói |
|---|---|---|
| parent | Parent-Pal Phụ huynh | `vn.parentbestpal.parent` |
| child | Parent-Pal Con | `vn.parentbestpal.child` |

## 3. Máy build (máy Windows của chủ sản phẩm)

| Thành phần | Có sẵn |
|---|---|
| Thư mục repo | `F:\03.Project\app-parent-pal` |
| Node | 24 (repo yêu cầu từ 22.6; CI dùng 22) |
| JDK | Temurin 17 trong `C:\Program Files\Eclipse Adoptium` |
| Android SDK | `%LOCALAPPDATA%\Android\Sdk`, NDK 27.1, CMake 3.22.1 |
| Giả lập | AVD `pp-test` |
| Không có | `gh`, Supabase CLI |

Không có `gh`: đẩy nhánh rồi đưa chủ sản phẩm link `https://github.com/ChadNguyen1608/app-parent-pal/pull/new/<tên-nhánh>`.

## 4. Build APK trên máy

### 4.1 Chuẩn bị

1. Lấy `main` mới nhất. Bản trên máy hay chậm nhiều commit:

```powershell
git -C F:\03.Project\app-parent-pal fetch origin
```

**Đã gỡ (10/12):** từ 06/12, `main` không lấy về được trên Windows vì thư mục `trang-chu/con/` (`con` là tên dành riêng của Windows; Git báo `error: invalid path`). Thư mục đã đổi thành `trang-chu/con-cai/`, route `router.push` trong `trang-chu/index.tsx` sửa theo. Bản clone hỏng từ trước: xóa rồi clone lại, hoặc chạy `git fetch origin` rồi `git reset --hard origin/main`. Không đặt tên file, thư mục là `con`, `aux`, `nul`, `prn`, `com1`..`com9`, `lpt1`..`lpt9`; CI có bước `scripts/check-windows-paths.mjs` chặn các tên này.

2. `apps/mobile/.env` (đã bị `.gitignore`), mẫu ở `.env.example`:

| Biến | Giá trị |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `https://roadpnpkjwjgfgottiwx.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Khóa **publishable** của dự án (lấy ở Supabase Dashboard; trên máy này đã điền sẵn). Không dùng `service_role` |
| `EXPO_PUBLIC_API_MOCK` | Để trống. Đặt `1` thì app dùng dữ liệu giả |

3. `key\google-services.json` (tùy chọn, cho đẩy FCM). Ngày 05/12 file trên máy đã có cả hai tên gói mới. Script chỉ dùng file khi có đúng tên gói của biến thể.

4. Nếu `package.json` hoặc `package-lock.json` đổi: chạy `npm ci` trong `apps/mobile`. Script chỉ tự cài khi chưa có `node_modules`.

5. Xóa `C:\p` trước khi build. Script dùng `robocopy /E` nên file đã xóa trong repo vẫn nằm lại ở `C:\p` (ngày 05/12 còn `app.json`, `app.config.js` cũ ở đó).

```powershell
if (Test-Path C:\p) { Remove-Item C:\p -Recurse -Force }
```

### 4.2 Chạy

```powershell
powershell -File F:\03.Project\app-parent-pal\scripts\build-local.ps1
```

| Tùy chọn | Ý nghĩa |
|---|---|
| (không có) | Build parent rồi child |
| `-Variant parent` hoặc `-Variant child` | Chỉ một biến thể |
| `-Archs` | Mặc định `arm64-v8a,x86_64` (máy thật và giả lập) |

- Kết quả: `C:\p-out\parentbestpal-parent.apk`, `C:\p-out\parentbestpal-child.apk`, khoảng 58 MB mỗi file (số đo lần build trước).
- Thời gian: khoảng 7 đến 10 phút mỗi biến thể. Chạy nền.
- Script làm gì: chép `apps/mobile` sang `C:\p` (Windows giới hạn đường dẫn), `expo prebuild --clean`, đặt thư mục build C++ ở `C:\c`, `gradlew assembleRelease`.
- Ký bằng khóa debug. Cài đè được bản local trước, không đè được bản EAS.

### 4.3 Bẫy đã gặp

| Triệu chứng | Nguyên nhân, cách xử lý |
|---|---|
| PowerShell báo lỗi cú pháp ở chuỗi tiếng Việt | PowerShell 5.1 cần UTF-8 **có BOM**. Giữ BOM khi sửa script |
| `No matching client found for package name` | `google-services.json` của app khác. Script đã tự bỏ qua; đừng bỏ đoạn kiểm tên gói |
| Gradle JVM sập (`EXCEPTION_ACCESS_VIOLATION`) | Ngẫu nhiên. Script tự thử lại một lần; vẫn lỗi thì chạy lại |
| Log có `BUILD FAILED` | Có thể là lượt đầu, lượt thử lại vẫn đang chạy. Đợi **tiến trình kết thúc**, xem mã thoát |
| Hai build cùng lúc | Không được: dùng chung `C:\p`. Kiểm tiến trình cũ trước khi chạy lại |

### 4.4 Cài và thử

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd pp-test
```

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r C:\p-out\parentbestpal-parent.apk
```

- Lệnh giả lập chiếm cửa sổ cho tới khi tắt: chạy nền hoặc tab riêng.
- Có cả máy thật và giả lập thì thêm `-s <serial>` (xem `adb devices`).
- Gỡ app hoặc `-wipe-data` làm mất dữ liệu: hỏi chủ sản phẩm trước.
- Cáp USB của máy test hay lỏng; `adb` có thể treo.
- Ghi kết quả test máy thật vào `app-design-document/product-design-document/Phase 06 - Testing and QA/20 Device and Compatibility Testing/ref-nhat-ky-test.md`.
- `scripts/test-loop.ps1` và `mobile/.maestro/` viết cho **Plan A cũ** (`vn.parentpal.app`), chưa dùng được cho `apps/mobile`.

### 4.5 EAS (đám mây)

`apps/mobile/eas.json` có hồ sơ `preview` (parent) và `preview-child`. Cần tài khoản Expo và tốn lượt build: hỏi chủ sản phẩm trước. Chưa có hồ sơ `production` và chưa có khóa ký phát hành.

## 5. Kiểm trước khi mở PR

CI (`ci.yml`) chạy khi có PR và khi push `main`:

| Job | Lệnh |
|---|---|
| `check` | `node scripts/scan-secrets.mjs`; `node scripts/sync-shared.mjs --check`; `npm test` |
| `edge-functions` | Trong `backend/supabase/functions`: `deno check`, `deno test` |
| `mobile-e2e` | Trong `apps/mobile`: `npm ci`, `npx tsc --noEmit`, `npm run test:component`, `npm run build:web`, `npm run test:e2e` |

**Bẫy trên Windows (đo ngày 05/12):** repo trên máy dùng `core.autocrlf=true` (file CRLF).

| Nơi chạy | `npm test` | `sync-shared --check` |
|---|---|---|
| Thư mục repo (CRLF) | 208/209, trượt test bảng CSV câu chữ | Báo lệch |
| Bản clone LF | 209/209 | Khớp (13 file) |

Muốn kết quả giống CI thì chạy trên bản clone LF (commit trước, clone lấy nội dung đã commit). Cần `core.longpaths`, thiếu thì checkout lỗi `Filename too long`:

```powershell
git clone -c core.autocrlf=false -c core.longpaths=true F:\03.Project\app-parent-pal C:\pp-lf
```

- Sửa `packages/` thì phải chạy `node scripts/sync-shared.mjs` và commit cả `functions/_shared`. Chạy lệnh này trên bản **LF**; chạy trên CRLF dễ sinh mã băm khác CI.
- Không sửa tay `_shared/scheduler`, `_shared/domain`.
- Ảnh chuẩn E2E chỉ sinh trên CI: gắn nhãn PR `cap-nhat-anh-chuan`, xem diff ảnh, đẩy thêm một commit để CI chạy lại.
- Câu chữ tiếng Việt của app chỉ nằm ở `apps/mobile/src/content/cau-chu.ts`.
- Test DB và RLS (`scripts/db-test.sh`) chưa nằm trong CI, cần Postgres 16 hoặc Supabase CLI với Docker.

## 6. Deploy backend

### 6.1 Dự án Supabase

| Mục | Giá trị |
|---|---|
| Tên, ref | `parent-best-pal`, `roadpnpkjwjgfgottiwx` |
| Vùng | Tokyo `ap-northeast-1` (D-56) |
| Gói | Miễn phí khi phát triển; phải lên Pro trước khi thử với gia đình thật |
| Dự án khác cùng tài khoản | `Marketing`: không liên quan, không đụng |

Ảnh chụp ngày 05/12: 36 migration trên đám mây khớp 36 file trong repo. Hàm đang `ACTIVE`: `pal-chat`, `profile-save`, `schedule-preview`, `schedule-commit` (v3), `notify-dispatch` (v1). Chưa đối chiếu mã đã deploy với `main`.

### 6.2 Quy trình

Deploy bằng GitHub Actions, **chạy tay** (D-84). Máy này không có `gh`: nhờ chủ sản phẩm bấm ở tab Actions, hoặc bên cổng chạy.

1. PR đạt CI và đã merge vào `main`.
2. Có migration mới: workflow **"Đẩy migration lên Supabase"**, chạy `che_do = thu` để xem danh sách, đúng rồi mới chạy `that`.
3. Có đổi Edge Function: workflow **"Deploy Edge Function lên Supabase"**, chọn tên hàm hoặc `tat-ca`.
4. Kiểm lại: danh sách migration, phiên bản hàm, log.
5. Đổi phần app: build lại APK (mục 4).

Quy tắc:
- Không sửa file migration cũ. Thêm file mới có mốc thời gian lớn hơn file mới nhất trên `main`; rebase trước khi mở PR.
- Nếu agent có công cụ Supabase (MCP): chỉ dùng để **đọc** (migration, hàm, log). Không áp migration bằng công cụ đó: nó đặt version theo giờ áp, làm lệch với file trong repo.
- Thêm Edge Function mới: thêm tên vào cả `options` và vòng `for` trong `functions-deploy.yml`.
- Thêm hàm `app.*` mới: khai trong `tests/rls/policy-matrix.json` và có test quyền.

### 6.3 Bí mật và cấu hình (chủ sản phẩm nhập, không gửi qua chat)

Chưa kiểm được các mục này đã đặt đủ hay chưa.

| Nơi | Tên | Dùng cho |
|---|---|---|
| GitHub → Secrets → Actions | `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` | Hai workflow deploy |
| Supabase → Edge Functions → Secrets | `ANTHROPIC_API_KEY`, `PAL_RECORD_KEY`, `SCHEDULE_COMMIT_KEY`, `FCM_SERVICE_ACCOUNT`, `PAL_MODEL` (tùy chọn) | Các hàm |
| Supabase → Vault | `pairing_secret`, `pin_pepper` | Ghép máy, PIN |
| Supabase → Vault | `pal_record_key` (cùng giá trị `PAL_RECORD_KEY`), `schedule_commit_key` (cùng giá trị `SCHEDULE_COMMIT_KEY`) | Chữ ký giữa hàm và DB |

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` do Supabase cấp sẵn cho hàm.

Cấu hình Dashboard (`config.toml` chỉ áp cho máy dev):

| Mục | Giá trị |
|---|---|
| API → Exposed schemas | Có `app`. **Không** có `app_internal`, `private` |
| Auth → Anonymous sign-ins | Bật (máy con) |
| Auth → Email | OTP 6 số, hết hạn 600 giây |
| Auth → URL Configuration → Redirect URLs | `parentbestpal-parent://auth-callback` |

Thông báo đẩy: các bước ở `backend/supabase/README.md`, mục "T3.5: thông báo đẩy FCM".

## 7. Việc còn mở (05/12)

| Việc | Ghi chú |
|---|---|
| Đổi tên thư mục route `con` | Chặn việc lấy và build `main` trên Windows (mục 4.1). Làm trước khi build lại |
| Build lại APK | Hai APK đang có ở `C:\p-out` build từ `main` cũ (quanh `0fe76fb`), thiếu thay đổi sau đó (đăng nhập, Guardian, FCM) |
| Thử APK nấc 1 | Hai APK đó chưa được cài hay chạy thử trong phiên build; chưa xác nhận nối Supabase |
| Thử đẩy FCM | Cần `FCM_SERVICE_ACCOUNT` và APK build có `google-services.json` |
| Tài liệu cũ | Một số đoạn trong `apps/mobile/README.md` và `backend/supabase/README.md` còn ghi "chưa build APK", "chưa áp lên đám mây", mục đồng bộ lịch sử migration. Tin trạng thái kiểm được hơn các câu đó |
| Nhánh `perf/pal-token` | Sửa lỗi và Pal của Plan A, chưa merge, dựa trên `main` cũ. Dự án Supabase Seoul mà nó dùng không còn trong tài khoản |

## 8. Báo cáo sau mỗi lần build, deploy

- Build đạt hay không; đường dẫn, dung lượng, tên gói của từng APK; commit đã build.
- Lỗi gặp phải và cách sửa.
- Đã thử gì trên giả lập, máy thật; **chưa** thử gì.
- Deploy: workflow nào đã chạy, chế độ nào, kết quả.
- Việc chủ sản phẩm cần làm, kèm link.
