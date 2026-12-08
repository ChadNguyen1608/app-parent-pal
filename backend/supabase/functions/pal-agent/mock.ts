// Chế độ giả lập của agent (Spec kết nối 8.2). Không gọi Claude, không tốn token; kết quả cố định để cổng và app test.
// Chỉ bật khi PAL_AGENT_ALLOW_MOCK=1 (local, test) và yêu cầu có header `X-Pal-Mode: mock` + `test.scenario`.
// Người soạn: AI, chưa kiểm chứng độc lập. Câu chữ trong mẫu là dữ liệu giả, không phải câu chữ sản phẩm.
import { AGENT_SCHEMA, type AgentRequest } from '../_shared/pal-agent-protocol.ts';

export const MOCK_KB_VERSION = 'kb-mock-2026-12-04.1';
export const MOCK_MODEL = 'mock-pal-agent';

export interface MockResult {
  status: number;
  body: Record<string, unknown>;
  headers?: Record<string, string>;
  delayMs?: number;          // err_timeout
  signWithWrongKey?: boolean; // bad_signature
  cache?: boolean;           // có lưu vào bộ đệm idempotency không (chỉ 200 hợp lệ)
}

export const MOCK_SCENARIOS = [
  'ok_basic', 'ok_with_actions', 'ok_actions_invalid', 'ok_free_with_schedule', 'ok_max_tokens', 'ok_over_budget',
  'ok_label_violation', 'ok_dose_in_reply', 'ok_escalate_emergency', 'ok_unknown_flag', 'bad_usage_missing', 'bad_signature',
  'bad_turn_mismatch', 'err_overloaded', 'err_unavailable_once', 'err_timeout', 'err_500', 'err_with_usage',
  'replay_same_body', 'replay_mismatch',
] as const;

function ok(req: AgentRequest, text: string, over: Record<string, unknown> = {}): MockResult {
  return {
    status: 200, cache: true,
    body: {
      schema_version: AGENT_SCHEMA, request_id: req.request_id, turn_id: req.turn_id, status: 'ok',
      reply: { text }, model: MOCK_MODEL, finish_reason: 'end_turn',
      usage: { input_tokens: 3120, output_tokens: 212, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, model_calls: 1,
        by_model: [{ model: MOCK_MODEL, input_tokens: 3120, output_tokens: 212 }] },
      kb_version: MOCK_KB_VERSION,
      sources: [{ code: 'NG-901', kind: 'kho', status: 'nhap_chua_duyet', note: 'Dữ liệu giả của chế độ giả lập' }],
      safety: { flags: [], action: 'none' }, actions: [], unverified_lookups: [], latency_ms: 5,
      ...over,
    },
  };
}

function err(req: AgentRequest | null, status: number, code: string, retryable: boolean, extra: Record<string, unknown> = {}, headers?: Record<string, string>): MockResult {
  return { status, headers, body: { error: { code, message: 'mock', retryable, request_id: req?.request_id ?? null, ...extra } } };
}

const childOf = (req: AgentRequest) => req.context.focus_child ?? req.context.children[0]?.label ?? '[con 1]';

function sampleActions(c: string) {
  return [
    { type: 'activity_suggestion', child_label: c, activity_code: 'HD01-01', element_codes: ['THAN-03'], duration_min: 10, times_per_week: 3,
      reason: 'Vận động ngắn trước giờ làm bài giúp con dễ vào việc.', label_kind: 'de_xuat_noi_bo' },
    { type: 'schedule_hint', child_label: c, scope: 'evening_block',
      blocks: [{ kind: 'hoc_nha', day: 'T2', start: '19:00', duration_min: 15 }, { kind: 'choi_nghi', day: 'T2', start: '19:15', duration_min: 5 },
        { kind: 'hoc_nha', day: 'T2', start: '19:20', duration_min: 15 }],
      note: 'Gợi ý, chưa phải lịch. Bộ xếp lịch của Parent-Pal kiểm các sàn trước khi tạo.' },
    { type: 'followup', child_label: c, ask_after_days: 3, question: 'Tối nay chia hai đợt có đỡ căng hơn không?' },
  ];
}

/** Dựng phản hồi giả theo kịch bản. `attempt` là số lần đã gọi cùng turn_id (1 = lần đầu). */
export function mockRespond(req: AgentRequest, attempt: number): MockResult | null {
  const c = childOf(req);
  const basic = `Mình hiểu, buổi tối mà ${c} làm bài chậm thì cả nhà dễ căng. Mình gợi ý ${req.context.parent.address_term} thử chia bài thành hai đợt 15 phút, giữa hai đợt cho ${c} nghỉ 5 phút. Đây là gợi ý của Parent-Pal (câu trả lời giả lập). Tối nay ${c} thường bắt đầu làm bài lúc mấy giờ?`;
  switch (req.test?.scenario) {
    case 'ok_basic': case 'replay_same_body': case 'replay_mismatch':
      return ok(req, basic);
    case 'ok_with_actions':
      return ok(req, basic, { actions: sampleActions(c) });
    case 'ok_actions_invalid':
      return ok(req, basic, { actions: [
        sampleActions(c)[0],
        { ...sampleActions(c)[0], activity_code: 'HD99-99' },
        { type: 'schedule_hint', child_label: c, scope: 'day', blocks: [{ kind: 'hoc_nha', day: 'T2', start: '25:00', duration_min: 15 }] },
        { type: 'mo_cua_so_moi', child_label: c },
        { ...sampleActions(c)[2], child_label: '[con 9]' },
      ] });
    case 'ok_free_with_schedule':
      return ok(req, basic, { actions: [sampleActions(c)[1]] });
    case 'ok_max_tokens':
      return ok(req, basic, { finish_reason: 'max_tokens' });
    case 'ok_over_budget': {
      const i = req.limits.max_total_tokens + 500;
      return ok(req, basic, { usage: { input_tokens: i, output_tokens: 300, model_calls: 3 } });
    }
    case 'ok_label_violation':
      return ok(req, `Mình nghĩ bé ${c} cần nghỉ thêm. Còn [con 7] thì sao?`);
    case 'ok_dose_in_reply':
      return ok(req, `Cho ${c} uống 5 ml mỗi lần nhé.`);
    case 'ok_escalate_emergency':
      return ok(req, `Mình rất lo, ${req.context.parent.address_term} xem hướng dẫn ngay bên dưới nhé.`,
        { finish_reason: 'safety', safety: { flags: ['EMERGENCY_DANGER_LIFE'], action: 'escalate_emergency' }, usage: { input_tokens: 2900, output_tokens: 18 } });
    case 'ok_unknown_flag':
      return ok(req, basic, { safety: { flags: ['MEDICAL_DIAGNOSIS', 'CO_MOI_CHUA_CO'], action: 'softened' } });
    case 'bad_usage_missing': {
      const r = ok(req, basic);
      delete (r.body as Record<string, unknown>).usage;
      r.cache = false;
      return r;
    }
    case 'bad_signature':
      return { ...ok(req, basic), signWithWrongKey: true, cache: false };
    case 'bad_turn_mismatch':
      return { ...ok(req, basic, { turn_id: '50000000-0000-4000-8000-0000000000ff' }), cache: false };
    case 'err_overloaded':
      return err(req, 429, 'AGENT_OVERLOADED', true, { usage_consumed: { input_tokens: 0, output_tokens: 0, model: MOCK_MODEL } }, { 'retry-after': '20' });
    case 'err_unavailable_once':
      return attempt <= 1 ? err(req, 503, 'AGENT_UNAVAILABLE', true) : ok(req, basic);
    case 'err_timeout':
      return { ...ok(req, basic), delayMs: req.limits.deadline_ms + 6000, cache: false };
    case 'err_500':
      return err(req, 500, 'AGENT_INTERNAL', false);
    case 'err_with_usage':
      return err(req, 502, 'AGENT_UPSTREAM_MODEL', true, { usage_consumed: { input_tokens: 1500, output_tokens: 0, model: MOCK_MODEL } });
    default:
      return null;
  }
}
