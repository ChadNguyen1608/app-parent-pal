// Phía cổng: gọi agent pal-agent (Spec_Ket_Noi_Pal_Agent v0.2: 3.2 ký, 3.8 idempotency, 3.10 thử lại, Phụ lục B ánh xạ lỗi).
// Người soạn: AI, chưa kiểm chứng độc lập. `fetchImpl`, giờ, nonce được tiêm vào để test không cần mạng.
import { ApiError } from './api.ts';
import {
  AGENT_PATH, MAX_RESPONSE_BYTES, checkResponse, signRequest, signResponse, verifySignature,
  type AgentRequest, type AgentResponse,
} from './pal-agent-protocol.ts';

export interface AgentConfig { url: string; kid: string; key: string; timeoutMs: number; mock: boolean; mockScenario: string }

/** Đọc cấu hình từ secret. Thiếu thì null (cổng trả FEATURE_OFF, không lộ chi tiết). */
export function agentConfig(env: (k: string) => string | undefined, backend: string): AgentConfig | null {
  const url = env('PAL_AGENT_URL'), kid = env('PAL_AGENT_KEY_ID'), key = env('PAL_AGENT_KEY');
  if (!url || !/^https?:\/\//.test(url) || !kid || !key) return null;
  const t = Number(env('PAL_AGENT_TIMEOUT_MS') ?? '');
  return { url: url.replace(/\/+$/, ''), kid, key, timeoutMs: Number.isFinite(t) && t >= 1000 ? Math.min(t, 40_000) : 40_000,
    mock: backend === 'agent-mock', mockScenario: env('PAL_AGENT_MOCK_SCENARIO') || 'ok_basic' };
}

export interface CallOpts { now?: () => number; sleep?: (ms: number) => Promise<void>; nonce?: () => string; totalMs?: number }
export interface AgentCall { resp: AgentResponse; replayed: boolean; attempts: number }

const BUSY = 'Pal đang bận, thử lại sau ít phút.';
const FAIL = 'Pal chưa trả lời được, thử lại sau nhé.';
const upstream = () => new ApiError('INTERNAL', 'PAL-UPSTREAM', FAIL);

/** Ánh xạ lỗi của agent sang lỗi cổng (Phụ lục B.1). */
export function mapAgentError(status: number, code: string): ApiError {
  switch (code) {
    case 'AGENT_OVERLOADED': case 'AGENT_UNAVAILABLE': case 'AGENT_IN_PROGRESS':
      return new ApiError('RATE_LIMITED', 'PAL-UPSTREAM', BUSY);
    case 'AGENT_MAINTENANCE':
      return new ApiError('FEATURE_OFF', 'PAL-AGENT-OFF', 'Pal đang bảo trì, quay lại sau nhé.');
    case 'AGENT_AUTH_FAILED': case 'AGENT_CLOCK_SKEW': case 'AGENT_REPLAY':
      return new ApiError('INTERNAL', 'PAL-AGENT-AUTH', FAIL);
    case 'AGENT_BAD_REQUEST': case 'AGENT_SCHEMA_VERSION': case 'AGENT_UNSUPPORTED_AUDIENCE': case 'AGENT_KB_VERSION_UNKNOWN':
    case 'AGENT_MOCK_DISABLED': case 'AGENT_IDEMPOTENCY_MISMATCH': case 'AGENT_TOO_LARGE':
      return new ApiError('INTERNAL', 'PAL-AGENT-REQ', FAIL);
    default:
      if (status === 429) return new ApiError('RATE_LIMITED', 'PAL-UPSTREAM', BUSY);
      return upstream();
  }
}

const RETRY_STATUS = new Set([502, 503, 504]);

async function readCapped(res: Response): Promise<Uint8Array | null> {
  const buf = new Uint8Array(await res.arrayBuffer());
  return buf.length > MAX_RESPONSE_BYTES ? null : buf;
}

/** Gọi agent một lượt. Thử lại tối đa 1 lần với đúng các byte thân cũ (nonce, giờ, chữ ký mới). */
export async function callAgent(fetchImpl: typeof fetch, cfg: AgentConfig, req: AgentRequest, opts: CallOpts = {}): Promise<AgentCall> {
  const now = opts.now ?? (() => Date.now());
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const nonce = opts.nonce ?? (() => crypto.randomUUID());
  const started = now();
  const totalMs = opts.totalMs ?? 45_000;
  const body = new TextEncoder().encode(JSON.stringify(req));
  let lastErr: ApiError = upstream();

  for (let attempt = 1; attempt <= 2; attempt++) {
    const left = totalMs - (now() - started);
    if (left <= 0) break;
    const ts = String(Math.floor(now() / 1000));
    const n = nonce();
    const headers: Record<string, string> = {
      'content-type': 'application/json; charset=utf-8', 'x-pal-key-id': cfg.kid, 'x-pal-timestamp': ts, 'x-pal-nonce': n,
      'x-pal-signature': await signRequest(cfg.key, cfg.kid, ts, n, body), 'x-request-id': req.request_id, 'idempotency-key': req.turn_id,
    };
    if (cfg.mock) headers['x-pal-mode'] = 'mock';

    let res: Response;
    try {
      res = await fetchImpl(cfg.url + AGENT_PATH, { method: 'POST', headers, body: body as BodyInit, signal: AbortSignal.timeout(Math.min(cfg.timeoutMs, left)) });
    } catch {
      lastErr = upstream();
      if (attempt === 1) { await sleep(500); continue; }
      break;
    }
    const raw = await readCapped(res);
    if (res.status === 200) {
      if (!raw) throw new ApiError('INTERNAL', 'PAL-AGENT-RESP', FAIL);
      const ok = await verifySignature(
        signResponse(cfg.key, 200, req.request_id, res.headers.get('x-pal-timestamp') ?? '', raw), res.headers.get('x-pal-signature'));
      if (!ok || res.headers.get('x-pal-key-id') !== cfg.kid) throw new ApiError('INTERNAL', 'PAL-AGENT-AUTH', FAIL);
      let j: unknown;
      try { j = JSON.parse(new TextDecoder().decode(raw)); } catch { throw new ApiError('INTERNAL', 'PAL-AGENT-RESP', FAIL); }
      if (checkResponse(j, { request_id: req.request_id, turn_id: req.turn_id, max_reply_chars: req.policy.max_reply_chars })) {
        throw new ApiError('INTERNAL', 'PAL-AGENT-RESP', FAIL);
      }
      return { resp: j as AgentResponse, replayed: res.headers.get('x-pal-replayed') === 'true', attempts: attempt };
    }
    let code = '';
    let retryable = false;
    try { const e = JSON.parse(new TextDecoder().decode(raw ?? new Uint8Array())); code = String(e?.error?.code ?? ''); retryable = e?.error?.retryable === true; } catch { /* thân lỗi lạ */ }
    lastErr = mapAgentError(res.status, code);
    const canRetry = attempt === 1 && (
      (code === 'AGENT_IN_PROGRESS') ||
      (RETRY_STATUS.has(res.status) && code !== 'AGENT_MAINTENANCE' && (retryable || res.status === 504 || code === '')));
    if (!canRetry) throw lastErr;
    const ra = Number(res.headers.get('retry-after') ?? '');
    await sleep(code === 'AGENT_IN_PROGRESS' && Number.isFinite(ra) ? Math.min(ra, 2) * 1000 : 500);
  }
  throw lastErr;
}
