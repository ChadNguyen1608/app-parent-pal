// Vòng gọi Claude của agent (M5): rà an toàn → phân loại → prompt (3 phần, cache) → tối đa 3 vòng công cụ → final_answer → kiểm đầu ra.
// Người soạn: AI, chưa kiểm chứng độc lập. Khóa ANTHROPIC_API_KEY nằm ở secret Supabase. `fetchImpl` tiêm vào để test.
// Giới hạn mỗi lượt: số lần gọi model ≤ 4, tổng token ≤ limits.max_total_tokens, thời gian ≤ limits.deadline_ms.
import { AGENT_SCHEMA, sanitizeActions, type AgentRequest } from '../_shared/pal-agent-protocol.ts';
import { classify } from './classify.ts';
import { KB_VERSION, kbGet, kbSearch } from './kb.ts';
import { PROMPT_VERSION, STATIC_PROMPT, contextFor, procedureFor } from './prompt.ts';
import { postCheck, preCheck } from './safety.ts';
import type { MockResult } from './mock.ts';

export const DEFAULT_AGENT_MODEL = 'claude-haiku-5-5';
const URL_MESSAGES = 'https://api.anthropic.com/v1/messages';
const MAX_CALLS = 4;
const KINDS = ['kien_thuc_tuoi', 'kien_thuc_nen', 'phuong_phap', 'thu_tuc', 'theo_mua', 'ky_nang_mem', 'hoat_dong', 'yeu_to', 'phuong_phap_bang', 'cong_cu', 'bai_luyen', 'uu_tien'];

const ACTION_SCHEMA = {
  type: 'object',
  properties: {
    type: { type: 'string', enum: ['activity_suggestion', 'schedule_hint', 'reminder_suggestion', 'followup'] },
    child_label: { type: 'string', description: 'Nhãn con, ví dụ [con 1]' },
    activity_code: { type: 'string', description: 'Mã hoạt động HDxx-yy lấy từ kb_search (activity_suggestion)' },
    element_codes: { type: 'array', items: { type: 'string' } },
    duration_min: { type: 'integer' }, times_per_week: { type: 'integer' },
    reason: { type: 'string' },
    label_kind: { type: 'string', enum: ['co_nguon', 'suy_tu_ly_thuyet', 'de_xuat_noi_bo', 'ap_tuoi_lien_ke', 'chua_kiem_chung'] },
    scope: { type: 'string', enum: ['day', 'evening_block', 'week'] },
    blocks: { type: 'array', items: { type: 'object', properties: {
      kind: { type: 'string', enum: ['hoc_nha', 'sinh_hoat', 'man_hinh', 'hoc_them', 'choi_nghi', 'the_thao', 'nang_khieu', 'khac'] },
      day: { type: 'string', enum: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] }, start: { type: 'string', description: 'HH:MM' }, duration_min: { type: 'integer' } },
      required: ['kind', 'day', 'start', 'duration_min'] } },
    note: { type: 'string' }, text: { type: 'string' },
    when: { type: 'object', properties: { in_days: { type: 'integer' }, weekday: { type: 'string' }, time: { type: 'string' } } },
    ask_after_days: { type: 'integer' }, question: { type: 'string' },
  },
  required: ['type', 'child_label'],
};

export const TOOLS = [
  { name: 'kb_search', description: 'Tìm trong kho kiến thức nháp của Parent-Pal (đã lọc theo tuổi các con). Trả các đoạn có mã, tiêu đề, nội dung, mức căn cứ.',
    input_schema: { type: 'object', properties: { query: { type: 'string' }, kinds: { type: 'array', items: { type: 'string', enum: KINDS } }, limit: { type: 'integer', minimum: 1, maximum: 6 } }, required: ['query'] } },
  { name: 'kb_get', description: 'Lấy đầy đủ một đoạn kho theo mã (ví dụ HD01-01, KT-2101, UT-A01).',
    input_schema: { type: 'object', properties: { code: { type: 'string' } }, required: ['code'] } },
  { name: 'final_answer', description: 'Gửi câu trả lời cuối cho phụ huynh. Luôn gọi đúng một lần để kết thúc lượt.',
    input_schema: { type: 'object', properties: {
      reply: { type: 'string' },
      actions: { type: 'array', maxItems: 6, items: ACTION_SCHEMA },
      sources: { type: 'array', items: { type: 'string' }, description: 'Mã đoạn kho đã dùng' },
      safety: { type: 'object', properties: { flags: { type: 'array', items: { type: 'string' } },
        action: { type: 'string', enum: ['none', 'softened', 'escalate_emergency', 'escalate_drug'] } }, required: ['action'] },
    }, required: ['reply', 'safety'] } },
];

interface Usage { input_tokens: number; output_tokens: number; cache_read_input_tokens: number; cache_creation_input_tokens: number }
type Fetch = typeof fetch;
export interface RunCtx { env: (k: string) => string | undefined; now: () => number; fetch: Fetch }

const err = (req: AgentRequest, status: number, code: string, retryable: boolean, usage?: Usage, model?: string): MockResult => ({
  status, body: { error: { code, message: code, retryable, request_id: req.request_id,
    ...(usage ? { usage_consumed: { input_tokens: usage.input_tokens + usage.cache_read_input_tokens + usage.cache_creation_input_tokens, output_tokens: usage.output_tokens, model } } : {}) } },
});

function okBody(req: AgentRequest, o: { text: string; model: string; finish: string; usage: Usage; calls: number; sources: string[]; flags: string[]; action: string; actions: unknown[]; started: number; now: number }): MockResult {
  const total = o.usage.input_tokens + o.usage.cache_read_input_tokens + o.usage.cache_creation_input_tokens;
  return {
    status: 200, cache: true,
    body: {
      schema_version: AGENT_SCHEMA, request_id: req.request_id, turn_id: req.turn_id, status: 'ok', reply: { text: o.text }, model: o.model,
      finish_reason: o.finish,
      usage: { input_tokens: total, output_tokens: o.usage.output_tokens, cache_read_input_tokens: o.usage.cache_read_input_tokens,
        cache_creation_input_tokens: o.usage.cache_creation_input_tokens, model_calls: o.calls,
        by_model: o.calls ? [{ model: o.model, input_tokens: total, output_tokens: o.usage.output_tokens }] : [] },
      kb_version: KB_VERSION,
      sources: o.sources.slice(0, 20).map((code) => { const c = kbGet(code); return { code, kind: 'kho', status: c?.status === 'da_duyet' ? 'da_duyet' : 'nhap_chua_duyet', note: c?.source_codes?.join(', ') || undefined }; }),
      safety: { flags: o.flags, action: o.action }, actions: o.actions, unverified_lookups: [], latency_ms: o.now - o.started,
      prompt_version: PROMPT_VERSION,
    },
  };
}

/** Responder thật cho handleAgent. */
export function realResponder(fetchImpl: Fetch = fetch) {
  return async (req: AgentRequest, ctx: { env: (k: string) => string | undefined; now: () => number }) => runTurn(req, { ...ctx, fetch: fetchImpl });
}

export async function runTurn(req: AgentRequest, ctx: RunCtx): Promise<MockResult> {
  const started = ctx.now();
  const apiKey = ctx.env('ANTHROPIC_API_KEY');
  const model = ctx.env('PAL_AGENT_MODEL') || DEFAULT_AGENT_MODEL;
  const usage: Usage = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  const base = { model, usage, calls: 0, sources: [] as string[], actions: [] as unknown[], started };

  // 1. An toàn trước model (5.2): cổng bỏ sót thì báo, không gọi model.
  const pre = preCheck(req.user_message, req.history);
  if (pre.action !== 'none') {
    return okBody(req, { ...base, text: `Mình rất lo, ${req.context.parent.address_term} xem hướng dẫn ngay bên dưới nhé.`, finish: 'safety',
      flags: pre.flags, action: pre.action, now: ctx.now() });
  }
  if (!apiKey) return err(req, 503, 'AGENT_MAINTENANCE', false);

  // 2. Phân loại, dựng prompt 3 phần.
  const { type, kinds } = classify(req.user_message, req.history);
  const system = [
    { type: 'text', text: STATIC_PROMPT, cache_control: { type: 'ephemeral' } },
    { type: 'text', text: procedureFor(type), cache_control: { type: 'ephemeral' } },
    { type: 'text', text: contextFor(req) },
  ];
  const ages = req.context.children.filter((c) => !req.context.focus_child || c.label === req.context.focus_child)
    .map((c) => (c.age_years === null ? NaN : c.age_years * 12 + 6)).filter((a) => !Number.isNaN(a));
  const messages: Array<{ role: 'user' | 'assistant'; content: unknown }> = [
    ...req.history.map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: req.user_message },
  ];
  while (messages.length && messages[0].role !== 'user') messages.shift();

  const labels = req.context.children.map((c) => c.label);
  const deadline = started + Math.max(5_000, req.limits.deadline_ms - 2_000);
  const usedTotal = () => usage.input_tokens + usage.cache_read_input_tokens + usage.cache_creation_input_tokens + usage.output_tokens;

  for (let call = 1; call <= MAX_CALLS; call++) {
    const forceFinal = call === MAX_CALLS || usedTotal() > req.limits.max_total_tokens * 0.7;
    const left = deadline - ctx.now();
    if (left <= 1_000) return err(req, 504, 'AGENT_TIMEOUT', true, usage, model);
    const body = {
      model, max_tokens: req.limits.max_output_tokens, system, tools: TOOLS, messages,
      tool_choice: forceFinal ? { type: 'tool', name: 'final_answer' } : { type: 'any' },
    };
    let res: Response;
    try {
      res = await ctx.fetch(URL_MESSAGES, {
        method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(left),
        headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      });
    } catch (e) {
      return (e as Error)?.name === 'TimeoutError' ? err(req, 504, 'AGENT_TIMEOUT', true, usage, model) : err(req, 502, 'AGENT_UPSTREAM_MODEL', true, usage, model);
    }
    if (res.status === 429 || res.status === 529) return err(req, 429, 'AGENT_OVERLOADED', true, usage, model);
    if (!res.ok) return err(req, 502, 'AGENT_UPSTREAM_MODEL', true, usage, model);
    let j: any;
    try { j = await res.json(); } catch { return err(req, 502, 'AGENT_UPSTREAM_MODEL', true, usage, model); }
    base.calls = call;
    const u = j?.usage ?? {};
    usage.input_tokens += u.input_tokens ?? 0;
    usage.output_tokens += u.output_tokens ?? 0;
    usage.cache_read_input_tokens += u.cache_read_input_tokens ?? 0;
    usage.cache_creation_input_tokens += u.cache_creation_input_tokens ?? 0;
    const blocks: any[] = Array.isArray(j?.content) ? j.content : [];
    const uses = blocks.filter((b) => b?.type === 'tool_use');

    const fin = uses.find((b) => b.name === 'final_answer');
    if (fin || !uses.length) {
      const inp = fin?.input ?? {};
      const raw = typeof inp.reply === 'string' ? inp.reply : blocks.filter((b) => b?.type === 'text').map((b) => b.text).join('').trim();
      const action = ['escalate_emergency', 'escalate_drug', 'softened', 'none'].includes(inp?.safety?.action) ? inp.safety.action : 'none';
      const flags = Array.isArray(inp?.safety?.flags) ? inp.safety.flags.filter((f: unknown) => typeof f === 'string') : [];
      if (action === 'escalate_emergency' || action === 'escalate_drug') {
        return okBody(req, { ...base, text: raw || 'Mình rất lo, xem hướng dẫn ngay bên dưới nhé.', finish: 'safety', flags, action, now: ctx.now() });
      }
      const chk = postCheck(raw);
      const text = chk.text.slice(0, req.policy.max_reply_chars);
      if (!text) return okBody(req, { ...base, text: 'Mình chưa trả lời được câu này. Mình là bạn đồng hành, không chẩn đoán và không tư vấn thuốc; bạn hỏi bác sĩ đang theo dõi con nhé.', finish: 'safety', flags, action: 'softened', now: ctx.now() });
      const acts = sanitizeActions(Array.isArray(inp.actions) ? inp.actions : [], labels, req.policy.allow_hourly_schedule).kept
        .filter((a) => ['reason', 'note', 'text', 'question'].every((f) => typeof a[f] !== 'string' || postCheck(a[f]).removed === 0));
      const srcs: string[] = Array.isArray(inp.sources) ? inp.sources.filter((s: unknown): s is string => typeof s === "string" && kbGet(s) !== null) : [];
      return okBody(req, { ...base, text, finish: j?.stop_reason === 'max_tokens' ? 'max_tokens' : 'end_turn',
        sources: srcs.length ? [...new Set(srcs)] : base.sources.slice(0, 5), flags, action: chk.removed ? 'softened' : action, actions: acts, now: ctx.now() });
    }

    // Chạy công cụ, gửi kết quả lại.
    messages.push({ role: 'assistant', content: blocks });
    const results = uses.map((b) => {
      let out: unknown;
      if (b.name === 'kb_search') {
        const ks = Array.isArray(b.input?.kinds) && b.input.kinds.length ? b.input.kinds : kinds;
        out = kbSearch(String(b.input?.query ?? ''), { ageMonths: ages, kinds: ks, limit: Math.min(Number(b.input?.limit) || 4, 6) });
        if ((out as unknown[]).length === 0 && ks.length) out = kbSearch(String(b.input?.query ?? ''), { ageMonths: ages, limit: 4 });
        for (const h of out as Array<{ code: string }>) base.sources.push(h.code);
      } else if (b.name === 'kb_get') {
        const c = kbGet(String(b.input?.code ?? ''));
        out = c ? { code: c.code, title: c.title, text: c.text.slice(0, 2500), evidence: c.evidence, status: c.status, source_codes: c.source_codes } : { error: 'không có mã này' };
      } else out = { error: 'công cụ không có' };
      return { type: 'tool_result', tool_use_id: b.id, content: JSON.stringify(out) };
    });
    messages.push({ role: 'user', content: results });
    base.sources = [...new Set(base.sources)].slice(0, 20);
  }
  return okBody(req, { ...base, text: 'Mình chưa soạn xong câu trả lời, bạn hỏi lại giúp mình nhé.', finish: 'tool_limit', flags: [], action: 'none', now: ctx.now() });
}
