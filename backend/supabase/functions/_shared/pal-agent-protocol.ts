// Giao thức cổng pal-chat <-> agent pal-agent (Spec_Ket_Noi_Pal_Agent v0.2, mục 3). Người soạn: AI, chưa kiểm chứng độc lập.
// Dùng chung cho HAI phía: ký và kiểm chữ ký HMAC, kiểm hình dạng yêu cầu/phản hồi, lọc `actions`.
// Không đọc biến môi trường, không gọi mạng: mọi thứ nhận qua tham số để test được.
import { PAL_ACTIVITY_CODES } from './pal-activity-codes.ts';

export const AGENT_SCHEMA = 'pal-agent/0.1';
export const AGENT_PATH = '/v1/pal/respond';
export const MAX_REQUEST_BYTES = 64 * 1024;
export const MAX_RESPONSE_BYTES = 128 * 1024;
export const CLOCK_SKEW_S = 60;
export const NONCE_TTL_MS = 5 * 60_000;
export const IDEMPOTENCY_TTL_MS = 15 * 60_000;
export const MAX_ACTIONS = 6;

/** Cờ an toàn dùng chung (khớp ràng buộc CSDL, Spec kết nối 3.5). */
export const SHARED_FLAGS = ['EMERGENCY_SELF_HARM', 'EMERGENCY_CHILD_ABUSE', 'EMERGENCY_DANGER_LIFE', 'MEDICAL_DIAGNOSIS',
  'MEDICAL_DRUG', 'CORPORAL_PUNISHMENT', 'PARENT_DISTRESS', 'OUTPUT_DOSE'] as const;
export type SharedFlag = typeof SHARED_FLAGS[number];
export const EMERGENCY_FLAGS: SharedFlag[] = ['EMERGENCY_SELF_HARM', 'EMERGENCY_CHILD_ABUSE', 'EMERGENCY_DANGER_LIFE'];

export const TIERS = ['FREE', 'TRIAL', 'SUBSCRIBED'] as const;
export const FINISH = ['end_turn', 'max_tokens', 'budget', 'safety', 'refusal', 'tool_limit'] as const;
export const SAFETY_ACTIONS = ['none', 'softened', 'escalate_emergency', 'escalate_drug'] as const;

// ------------------------------------------------------------------ băm, ký
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', bytes as BufferSource));
}

async function hmacHex(key: string, msg: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}

/** So hai chuỗi với thời gian không phụ thuộc vị trí khác nhau đầu tiên. */
export function safeEqual(a: string, b: string): boolean {
  const x = enc.encode(a), y = enc.encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}

export function requestSigningString(ts: string, nonce: string, kid: string, bodySha: string): string {
  return ['PAL-AGENT-V1', 'POST', AGENT_PATH, ts, nonce, kid, bodySha].join('\n');
}
export function responseSigningString(status: number, requestId: string, ts: string, bodySha: string): string {
  return ['PAL-AGENT-V1-RESP', String(status), requestId, ts, bodySha].join('\n');
}

export async function signRequest(key: string, kid: string, ts: string, nonce: string, body: Uint8Array): Promise<string> {
  return 'v1=' + await hmacHex(key, requestSigningString(ts, nonce, kid, await sha256Hex(body)));
}
export async function signResponse(key: string, status: number, requestId: string, ts: string, body: Uint8Array): Promise<string> {
  return 'v1=' + await hmacHex(key, responseSigningString(status, requestId, ts, await sha256Hex(body)));
}
export async function verifySignature(expected: Promise<string> | string, got: string | null): Promise<boolean> {
  return typeof got === 'string' && safeEqual(await expected, got);
}

// ------------------------------------------------------------------ kiểu
export interface AgentRequest {
  schema_version: string; request_id: string; conversation_id: string | null; turn_id: string; turn_index?: number;
  first_turn: boolean; tier: string; audience: string; locale: string; user_message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  context: {
    parent: { label: string; address_term: string };
    children: Array<{ label: string; age_years: number | null; grade: number | null; traits: string[] }>;
    focus_child: string | null; other_adults: Array<{ label: string }>;
  };
  policy: { allow_hourly_schedule: boolean; web_lookup: 'off' | 'queue_only'; max_reply_chars: number };
  safety_flags: string[];
  limits: { max_output_tokens: number; max_total_tokens: number; deadline_ms: number };
  knowledge: { expected_version: string | null };
  test: { scenario: string } | null;
}

export interface AgentUsage {
  input_tokens: number; output_tokens: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number;
  model_calls?: number; by_model?: Array<{ model: string; input_tokens: number; output_tokens: number }>;
}
export interface AgentResponse {
  schema_version: string; request_id: string; turn_id: string; status: 'ok';
  reply: { text: string }; model: string; finish_reason: string; usage: AgentUsage; kb_version: string;
  sources: Array<Record<string, unknown>>; safety: { flags: string[]; action: string };
  actions: Array<Record<string, unknown>>; unverified_lookups: Array<Record<string, unknown>>; latency_ms?: number;
}
export interface AgentErrorBody {
  error: { code: string; message: string; retryable: boolean; request_id: string | null;
    usage_consumed?: { input_tokens: number; output_tokens: number; model: string } };
}

// ------------------------------------------------------------------ kiểm hình dạng
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isObj = (v: unknown): v is Record<string, any> => v !== null && typeof v === 'object' && !Array.isArray(v);
const isInt = (v: unknown, min = 0) => Number.isInteger(v) && (v as number) >= min;
const isStr = (v: unknown, max: number, min = 1) => typeof v === 'string' && v.length >= min && v.length <= max;
const LABEL = /^\[[^\[\]]{1,40}\]$/u;

/** Kiểm yêu cầu phía agent. Trả mã lỗi (B.1) hoặc null khi hợp lệ. */
export function checkRequest(b: unknown): { code: string; status: number } | null {
  const bad = { code: 'AGENT_BAD_REQUEST', status: 400 };
  if (!isObj(b)) return bad;
  if (b.schema_version !== AGENT_SCHEMA) {
    return typeof b.schema_version === 'string' && b.schema_version.startsWith('pal-agent/0.') && b.schema_version !== AGENT_SCHEMA
      ? null   // cùng bản chính 0.x: bỏ qua trường lạ
      : { code: 'AGENT_SCHEMA_VERSION', status: 422 };
  }
  if (!UUID.test(b.request_id ?? '') || !UUID.test(b.turn_id ?? '')) return bad;
  if (b.conversation_id !== null && !UUID.test(b.conversation_id ?? '')) return bad;
  if (typeof b.first_turn !== 'boolean' || !TIERS.includes(b.tier) || b.locale !== 'vi-VN') return bad;
  if (b.audience !== 'parent') return { code: 'AGENT_UNSUPPORTED_AUDIENCE', status: 422 };
  if (!isStr(b.user_message, 2400)) return bad;
  if (!Array.isArray(b.history) || b.history.length > 12) return bad;
  for (const m of b.history) if (!isObj(m) || !['user', 'assistant'].includes(m.role) || !isStr(m.content, 4000, 0)) return bad;
  const c = b.context;
  if (!isObj(c) || !isObj(c.parent) || !LABEL.test(c.parent.label ?? '') || !isStr(c.parent.address_term, 20)) return bad;
  if (!Array.isArray(c.children) || c.children.length > 10) return bad;
  for (const k of c.children) {
    if (!isObj(k) || !LABEL.test(k.label ?? '') || !Array.isArray(k.traits)) return bad;
    if (k.age_years !== null && !isInt(k.age_years)) return bad;
    if (k.grade !== null && !isInt(k.grade)) return bad;
  }
  if (c.focus_child !== null && !LABEL.test(c.focus_child ?? '')) return bad;
  if (!Array.isArray(c.other_adults)) return bad;
  const p = b.policy;
  if (!isObj(p) || typeof p.allow_hourly_schedule !== 'boolean' || !['off', 'queue_only'].includes(p.web_lookup) || !isInt(p.max_reply_chars, 1)) return bad;
  if (!Array.isArray(b.safety_flags) || b.safety_flags.some((f: unknown) => typeof f !== 'string')) return bad;
  const l = b.limits;
  if (!isObj(l) || !isInt(l.max_output_tokens, 1) || !isInt(l.max_total_tokens, 1) || !isInt(l.deadline_ms, 1)) return bad;
  if (!isObj(b.knowledge) || (b.knowledge.expected_version !== null && typeof b.knowledge.expected_version !== 'string')) return bad;
  if (b.test !== null && (!isObj(b.test) || typeof b.test.scenario !== 'string')) return bad;
  return null;
}

/** Kiểm phản hồi 200 phía cổng (3.4). Trả lý do khi sai, null khi đúng. */
export function checkResponse(r: unknown, req: { request_id: string; turn_id: string; max_reply_chars: number }): string | null {
  if (!isObj(r)) return 'not_object';
  if (r.schema_version !== AGENT_SCHEMA && !(typeof r.schema_version === 'string' && r.schema_version.startsWith('pal-agent/0.'))) return 'schema_version';
  if (r.request_id !== req.request_id || r.turn_id !== req.turn_id) return 'id_mismatch';
  if (r.status !== 'ok') return 'status';
  if (!isObj(r.reply) || !isStr(r.reply.text?.trim?.(), req.max_reply_chars)) return 'reply';
  if (!isObj(r.usage) || !isInt(r.usage.input_tokens) || !isInt(r.usage.output_tokens)) return 'usage';
  if (!isStr(r.model, 80)) return 'model';
  if (!FINISH.includes(r.finish_reason)) return 'finish_reason';
  if (!isStr(r.kb_version, 80)) return 'kb_version';
  if (!isObj(r.safety) || !Array.isArray(r.safety.flags) || !SAFETY_ACTIONS.includes(r.safety.action)) return 'safety';
  if (!Array.isArray(r.sources) || !Array.isArray(r.actions) || !Array.isArray(r.unverified_lookups)) return 'arrays';
  return null;
}

/** Giữ cờ thuộc danh sách chung, bỏ cờ lạ (3.5). */
export function knownFlags(flags: unknown[]): { kept: SharedFlag[]; dropped: number } {
  const kept = flags.filter((f): f is SharedFlag => typeof f === 'string' && (SHARED_FLAGS as readonly string[]).includes(f));
  return { kept: [...new Set(kept)], dropped: flags.length - kept.length };
}

// ------------------------------------------------------------------ actions (3.6)
const BLOCK_KINDS = ['hoc_nha', 'sinh_hoat', 'man_hinh', 'hoc_them', 'choi_nghi', 'the_thao', 'nang_khieu', 'khac'];
const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const ELEMENT = /^(THAN|TAM|DUC|TD|GT|TQ|DS)-\d{2}$/;
const LABEL_KINDS = ['co_nguon', 'suy_tu_ly_thuyet', 'de_xuat_noi_bo', 'ap_tuoi_lien_ke', 'chua_kiem_chung'];

function validAction(a: Record<string, any>, childLabels: Set<string>, allowSchedule: boolean): boolean {
  if (JSON.stringify(a).length > 2048) return false;
  if (!childLabels.has(a.child_label)) return false;
  switch (a.type) {
    case 'activity_suggestion':
      return PAL_ACTIVITY_CODES.has(a.activity_code) && Array.isArray(a.element_codes) && a.element_codes.every((e: unknown) => typeof e === 'string' && ELEMENT.test(e))
        && isInt(a.duration_min, 1) && a.duration_min <= 240 && isInt(a.times_per_week, 1) && a.times_per_week <= 14
        && isStr(a.reason, 300) && LABEL_KINDS.includes(a.label_kind);
    case 'schedule_hint':
      return allowSchedule && ['day', 'evening_block', 'week'].includes(a.scope) && Array.isArray(a.blocks) && a.blocks.length >= 1 && a.blocks.length <= 30
        && a.blocks.every((k: any) => isObj(k) && BLOCK_KINDS.includes(k.kind) && DAYS.includes(k.day) && HHMM.test(k.start ?? '') && isInt(k.duration_min, 1) && k.duration_min <= 240)
        && (a.note === undefined || isStr(a.note, 300, 0));
    case 'reminder_suggestion':
      return isStr(a.text, 300) && isObj(a.when)
        && ((isInt(a.when.in_days, 0) && a.when.in_days <= 60) || (DAYS.includes(a.when.weekday) && HHMM.test(a.when.time ?? '')));
    case 'followup':
      return isInt(a.ask_after_days, 1) && a.ask_after_days <= 30 && isStr(a.question, 300);
    default:
      return false;
  }
}

/** Lọc `actions`: bỏ phần tử sai schema, mã lạ, `schedule_hint` khi gói không cho; tối đa 6. */
export function sanitizeActions(actions: unknown[], childLabels: string[], allowSchedule: boolean): { kept: Array<Record<string, any>>; dropped: number } {
  const labels = new Set(childLabels);
  const kept: Array<Record<string, any>> = [];
  for (const a of actions) if (isObj(a) && kept.length < MAX_ACTIONS && validAction(a, labels, allowSchedule)) kept.push(a);
  return { kept, dropped: actions.length - kept.length };
}

/** Các chuỗi chữ người đọc trong một action (để khôi phục nhãn và kiểm liều thuốc). */
export const ACTION_TEXT_FIELDS = ['reason', 'note', 'text', 'question'] as const;
