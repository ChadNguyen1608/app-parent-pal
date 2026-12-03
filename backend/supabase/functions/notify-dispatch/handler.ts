// notify-dispatch (T3.5, F04-G07-M01): "đẩy hàng đợi" thông báo của gia đình người gọi qua FCM. Người soạn: AI, chưa kiểm chứng độc lập.
// Ai gọi: app sau khi tạo tin (con bấm "Báo bố mẹ ngay", bố mẹ gửi lịch, đổi gói) và khi mở app (gửi lại hàng còn chờ).
// Cách làm: (1) JWT người gọi -> app.notify_scope() biết gia đình; (2) khóa service_role (Supabase cấp sẵn cho Edge Function, không phải secret
// mới) -> app.notify_claim lấy hàng chờ của ĐÚNG gia đình đó kèm token; (3) gửi FCM; (4) app.notify_report ghi kết quả.
// Người gọi không nhận lại token hay nội dung nào; chỉ số đếm. Chưa có FCM_SERVICE_ACCOUNT thì không lấy hàng (hàng giữ nguyên, gửi khi có khóa).
import type { Db, Deps } from '../_shared/api.ts';
import { accessToken, parseServiceAccount, sendFcm, type Fetch } from '../_shared/fcm.ts';

export type NotifyDeps = Deps & { svc: Db; fetch: Fetch; nowSec?: () => number };

type Claimed = { notification_id: string; type: string; payload: { type: string; id: string }; tokens: string[] };

export async function run(_body: any, deps0: Deps) {
  const deps = deps0 as NotifyDeps;
  const scope = await deps.db.rpc('notify_scope', {});
  const household = scope?.household_id ?? null;
  if (!household) return { ok: true, sent: 0, failed: 0, skipped: 'NO_HOUSEHOLD' };
  const sa = parseServiceAccount(deps.env('FCM_SERVICE_ACCOUNT'));
  if (!sa) return { ok: true, sent: 0, failed: 0, skipped: 'NO_FCM' };

  const items: Claimed[] = (await deps.svc.rpc('notify_claim', { p_household: household, p_limit: 50 })) ?? [];
  if (items.length === 0) return { ok: true, sent: 0, failed: 0 };

  const now = deps.nowSec ? deps.nowSec() : Math.floor(Date.now() / 1000);
  let access: string;
  try {
    access = await accessToken(sa, deps.fetch, now);
  } catch {
    // Không lấy được access token (khóa sai, mạng): báo lỗi cho mọi hàng để lần sau thử lại.
    await deps.svc.rpc('notify_report', { p_results: items.map((i) => ({ notification_id: i.notification_id, ok: false, error_code: 'OAUTH' })) });
    return { ok: true, sent: 0, failed: items.length };
  }

  const results = [];
  let sent = 0;
  for (const it of items) {
    let anyOk = false;
    let lastCode = 'NO_TOKEN';
    const bad: string[] = [];
    for (const tok of it.tokens) {
      try {
        const r = await sendFcm(sa, deps.fetch, access, tok, it.payload);
        if (r.ok) anyOk = true;
        else {
          lastCode = r.errorCode;
          if (r.badToken) bad.push(tok);
        }
      } catch {
        lastCode = 'NETWORK';
      }
    }
    if (anyOk) sent++;
    results.push({ notification_id: it.notification_id, ok: anyOk, ...(anyOk ? {} : { error_code: lastCode }), ...(bad.length ? { bad_tokens: bad } : {}) });
  }
  await deps.svc.rpc('notify_report', { p_results: results });
  return { ok: true, sent, failed: items.length - sent };
}
