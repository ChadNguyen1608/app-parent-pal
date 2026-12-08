// Agent Pal (pal-agent): điểm cuối máy-với-máy, CHỈ cổng pal-chat gọi (Spec_Ket_Noi_Pal_Agent v0.2, mục 3; D-84).
// Người soạn: AI, chưa kiểm chứng độc lập.
//   GET  .../v1/health        kiểm sống, không ký, không trả gì nhạy cảm
//   POST .../v1/pal/respond   yêu cầu có chữ ký HMAC; agent kiểm chữ ký, giờ, nonce, schema, audience, idempotency
// Secret (Supabase): PAL_AGENT_KEY_ID, PAL_AGENT_KEY (bắt buộc); PAL_AGENT_KEY_ID_PREV, PAL_AGENT_KEY_PREV (khi xoay khóa);
//   PAL_AGENT_ALLOW_MOCK=1 cho phép chế độ giả lập (chỉ dự án test; production không đặt);
//   ANTHROPIC_API_KEY (thiếu thì trả AGENT_MAINTENANCE), PAL_AGENT_MODEL (mặc định claude-haiku-5-5, Q-PA-07).
// Hàm phải deploy với verify_jwt = false (config.toml): lời gọi đến từ cổng, chữ ký HMAC thay JWT.
// Log: chỉ request_id, mã sự kiện, mã lỗi. KHÔNG ghi thân yêu cầu hay phản hồi.
// Giới hạn đã biết (M1): bộ nhớ nonce và idempotency nằm trong bộ nhớ của một instance. Cửa sổ ±60 giây giới hạn việc phát lại;
// bộ nhớ bền (bảng) làm ở M4 cùng quyền đọc CSDL riêng của agent.
import {
  AGENT_PATH, AGENT_SCHEMA, CLOCK_SKEW_S, IDEMPOTENCY_TTL_MS, MAX_REQUEST_BYTES, NONCE_TTL_MS,
  checkRequest, sha256Hex, signRequest, signResponse, verifySignature, type AgentRequest,
} from '../_shared/pal-agent-protocol.ts';
import { mockRespond, type MockResult } from './mock.ts';
import { KB_VERSION } from './kb.ts';

export type Env = (k: string) => string | undefined;
export type Responder = (req: AgentRequest, ctx: { env: Env; now: () => number }) => Promise<MockResult>;

interface TurnEntry { hash: string; pending: boolean; status?: number; body?: Uint8Array; expires: number }
export interface AgentState {
  nonces: Map<string, number>;
  turns: Map<string, TurnEntry>;
  attempts: Map<string, number>;
  now: () => number;                         // ms
  sleep: (ms: number) => Promise<void>;
}
export const newState = (now = () => Date.now(), sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))): AgentState =>
  ({ nonces: new Map(), turns: new Map(), attempts: new Map(), now, sleep });

const enc = new TextEncoder();
const log = (rid: string, event: string, code?: string) => console.log(JSON.stringify({ request_id: rid, event, code }));

/** Chưa có vòng gọi AI thật (M5): trả "đang bảo trì" để cổng báo FEATURE_OFF thay vì lỗi lạ. */
export const notReady: Responder = async (req) => ({
  status: 503, body: { error: { code: 'AGENT_MAINTENANCE', message: 'Agent not ready', retryable: false, request_id: req.request_id } },
});

function keys(env: Env): Map<string, string> {
  const m = new Map<string, string>();
  const kid = env('PAL_AGENT_KEY_ID'), key = env('PAL_AGENT_KEY');
  if (kid && key) m.set(kid, key);
  const pk = env('PAL_AGENT_KEY_ID_PREV'), pv = env('PAL_AGENT_KEY_PREV');
  if (pk && pv) m.set(pk, pv);
  return m;
}

async function signed(status: number, requestId: string, payload: Record<string, unknown> | Uint8Array, key: string | null, kid: string | null,
                      nowS: number, extra: Record<string, string> = {}): Promise<Response> {
  const body = payload instanceof Uint8Array ? payload : enc.encode(JSON.stringify(payload));
  const headers: Record<string, string> = { 'content-type': 'application/json; charset=utf-8', ...extra };
  if (key && kid) {
    const ts = String(nowS);
    headers['x-pal-timestamp'] = ts;
    headers['x-pal-key-id'] = kid;
    headers['x-pal-signature'] = await signResponse(key, status, requestId, ts, body);
  }
  return new Response(body as BodyInit, { status, headers });
}

const errBody = (code: string, retryable: boolean, requestId: string | null) =>
  ({ error: { code, message: code, retryable, request_id: requestId } });

export async function handleAgent(req: Request, env: Env, st: AgentState, responder: Responder = notReady): Promise<Response> {
  const url = new URL(req.url);
  const nowS = Math.floor(st.now() / 1000);
  if (req.method === 'GET' && url.pathname.endsWith('/v1/health')) {
    return new Response(JSON.stringify({ status: 'ok', schema_version: AGENT_SCHEMA, kb_version: KB_VERSION }),
      { status: 200, headers: { 'content-type': 'application/json; charset=utf-8' } });
  }
  if (req.method !== 'POST' || !url.pathname.endsWith(AGENT_PATH)) {
    return new Response(JSON.stringify(errBody('AGENT_BAD_REQUEST', false, null)), { status: 404, headers: { 'content-type': 'application/json' } });
  }

  const ks = keys(env);
  const kid = req.headers.get('x-pal-key-id') ?? '';
  const key = ks.get(kid) ?? null;
  const unsigned = (code: string, status = 401) => new Response(JSON.stringify(errBody(code, false, null)), { status, headers: { 'content-type': 'application/json' } });

  const raw = new Uint8Array(await req.arrayBuffer());
  if (raw.length > MAX_REQUEST_BYTES) return unsigned('AGENT_TOO_LARGE', 413);
  if (!key) { log('-', 'auth_failed', 'kid'); return unsigned('AGENT_AUTH_FAILED'); }
  const ts = req.headers.get('x-pal-timestamp') ?? '';
  const nonce = req.headers.get('x-pal-nonce') ?? '';
  if (!/^\d{9,12}$/.test(ts) || !/^[0-9a-f-]{36}$/i.test(nonce)) return unsigned('AGENT_AUTH_FAILED');
  if (!(await verifySignature(signRequest(key, kid, ts, nonce, raw), req.headers.get('x-pal-signature')))) {
    log('-', 'auth_failed', 'signature');
    return unsigned('AGENT_AUTH_FAILED');
  }
  if (Math.abs(nowS - Number(ts)) > CLOCK_SKEW_S) return unsigned('AGENT_CLOCK_SKEW');
  for (const [n, exp] of st.nonces) if (exp < st.now()) st.nonces.delete(n);
  if (st.nonces.has(nonce)) return unsigned('AGENT_REPLAY');
  st.nonces.set(nonce, st.now() + NONCE_TTL_MS);

  // Từ đây phản hồi đều được ký.
  let body: any;
  try { body = JSON.parse(new TextDecoder().decode(raw)); } catch { return signed(400, '-', errBody('AGENT_BAD_REQUEST', false, null), key, kid, nowS); }
  const rid: string = typeof body?.request_id === 'string' ? body.request_id : '-';
  const bad = checkRequest(body);
  if (bad) { log(rid, 'bad_request', bad.code); return signed(bad.status, rid, errBody(bad.code, false, rid), key, kid, nowS); }
  const r = body as AgentRequest;
  if (req.headers.get('idempotency-key') !== r.turn_id || req.headers.get('x-request-id') !== r.request_id) {
    return signed(400, rid, errBody('AGENT_BAD_REQUEST', false, rid), key, kid, nowS);
  }
  const mock = req.headers.get('x-pal-mode') === 'mock';
  if (mock && env('PAL_AGENT_ALLOW_MOCK') !== '1') return signed(403, rid, errBody('AGENT_MOCK_DISABLED', false, rid), key, kid, nowS);
  if (mock && !r.test?.scenario) return signed(400, rid, errBody('AGENT_BAD_REQUEST', false, rid), key, kid, nowS);

  // Idempotency theo turn_id (3.8): cùng thân trả lại kết quả cũ; thân khác báo 409.
  for (const [t, e] of st.turns) if (e.expires < st.now()) st.turns.delete(t);
  const hash = await sha256Hex(raw);
  const prev = st.turns.get(r.turn_id);
  if (prev) {
    if (prev.hash !== hash) return signed(409, rid, errBody('AGENT_IDEMPOTENCY_MISMATCH', false, rid), key, kid, nowS);
    if (prev.pending) return signed(409, rid, errBody('AGENT_IN_PROGRESS', true, rid), key, kid, nowS, { 'retry-after': '2' });
    log(rid, 'replayed');
    return signed(prev.status!, rid, prev.body!, key, kid, nowS, { 'x-pal-replayed': 'true' });
  }
  const attempt = (st.attempts.get(r.turn_id) ?? 0) + 1;
  st.attempts.set(r.turn_id, attempt);
  st.turns.set(r.turn_id, { hash, pending: true, expires: st.now() + IDEMPOTENCY_TTL_MS });

  let out: MockResult;
  try {
    if (mock) {
      const m = mockRespond(r, attempt);
      out = m ?? { status: 400, body: errBody('AGENT_BAD_REQUEST', false, rid) };
    } else {
      out = await responder(r, { env, now: st.now });
    }
  } catch {
    st.turns.delete(r.turn_id);
    log(rid, 'internal_error');
    return signed(500, rid, errBody('AGENT_INTERNAL', false, rid), key, kid, nowS);
  }
  if (out.delayMs) await st.sleep(out.delayMs);
  const bytes = enc.encode(JSON.stringify(out.body));
  if (out.status === 200 && out.cache !== false) st.turns.set(r.turn_id, { hash, pending: false, status: 200, body: bytes, expires: st.now() + IDEMPOTENCY_TTL_MS });
  else st.turns.delete(r.turn_id);
  log(rid, out.status === 200 ? 'ok' : 'error', out.status === 200 ? undefined : String((out.body as any)?.error?.code ?? out.status));
  const signKey = out.signWithWrongKey ? `${key}-sai` : key;
  return signed(out.status, rid, bytes, signKey, kid, Math.floor(st.now() / 1000), out.headers ?? {});
}
