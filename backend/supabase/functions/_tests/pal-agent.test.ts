// Test hợp đồng hai phía cổng pal-chat <-> agent pal-agent (Spec_Ket_Noi_Pal_Agent v0.2, mục 8.2, 8.3, 10.3).
// Agent chạy NGAY TRONG TIẾN TRÌNH: fetch giả của cổng chuyển yêu cầu vào handleAgent. Không gọi mạng, không gọi Claude.
// Chạy: deno test --allow-read backend/supabase/functions/_tests/pal-agent.test.ts
import { assert, assertEquals } from './assert.ts';
import { ApiError, type Db } from '../_shared/api.ts';
import { palHmacHex, palRecordMessage } from '../_shared/pal-core.ts';
import {
  AGENT_PATH, checkRequest, sha256Hex, signRequest, signResponse, type AgentRequest,
} from '../_shared/pal-agent-protocol.ts';
import { PAL_ACTIVITY_CODES } from '../_shared/pal-activity-codes.ts';
import { callAgent, type AgentConfig } from '../_shared/pal-agent-client.ts';
import { handleAgent, newState, type AgentState, type Responder } from '../pal-agent/handler.ts';
import { realResponder } from '../pal-agent/orchestrator.ts';
import { MOCK_SCENARIOS } from '../pal-agent/mock.ts';
import { run, type PalDeps } from '../pal-chat/handler.ts';

const here = new URL('.', import.meta.url);
const fx = (f: string) => new URL(`../../tests/fixtures/pal-agent/${f}`, here);
const RECORD_KEY = 'TEST-ONLY-pal-record-key-not-real-0004';
const AGENT_KEY = 'TEST-ONLY-pal-agent-key-not-real-0002';
const IDEM = '50000000-0000-4000-8000-0000000000a1';
const NA = '00000000-0000-4000-8000-000000000301';
const BIN = '00000000-0000-4000-8000-000000000302';
const T0 = 1_796_000_000_000;

// ------------------------------------------------------------------ vector và danh mục
Deno.test('AGENT-SIG: tạo lại đúng vector Phụ lục A.3 (yêu cầu và phản hồi)', async () => {
  const v = JSON.parse(await Deno.readTextFile(fx('vector-a3.json')));
  const rq = await Deno.readFile(fx('a1-request.min.json'));
  const rs = await Deno.readFile(fx('a2-response.min.json'));
  assertEquals(await sha256Hex(rq), v.request.body_sha256);
  assertEquals(await sha256Hex(rs), v.response.body_sha256);
  assertEquals(await signRequest(v.key, v.kid, v.request.timestamp, v.request.nonce, rq), v.request.signature);
  assertEquals(await signResponse(v.key, 200, v.response.request_id, v.response.timestamp, rs), v.response.signature);
  assertEquals(checkRequest(JSON.parse(new TextDecoder().decode(rq))), null, 'yêu cầu mẫu A.1 hợp lệ');
});

Deno.test('AGENT-CODES: danh mục mã hoạt động khớp activities_v5.json', async () => {
  const rows = JSON.parse(await Deno.readTextFile(new URL('../../../../app-design-document/Database-design-document/ai-data-gen/activities_v5.json', here)));
  const want = new Set<string>(rows.filter((r: any) => r.trang_thai !== 'chuyen_sang_cong_cu').map((r: any) => r.code));
  assertEquals([...PAL_ACTIVITY_CODES].sort(), [...want].sort());
});

// ------------------------------------------------------------------ agent: chữ ký, giờ, nonce, schema
const AGENT_ENV: Record<string, string> = { PAL_AGENT_KEY_ID: 'k1', PAL_AGENT_KEY: AGENT_KEY, PAL_AGENT_ALLOW_MOCK: '1' };
async function sampleReq(over: Partial<AgentRequest> = {}): Promise<AgentRequest> {
  const r = JSON.parse(await Deno.readTextFile(fx('a1-request.min.json')));
  return { ...r, test: { scenario: 'ok_basic' }, ...over };
}
async function post(st: AgentState, body: unknown, o: { ts?: number; nonce?: string; key?: string; kid?: string; mock?: boolean; env?: Record<string, string> } = {}) {
  const raw = new TextEncoder().encode(JSON.stringify(body));
  const ts = String(o.ts ?? Math.floor(st.now() / 1000));
  const nonce = o.nonce ?? crypto.randomUUID();
  const b = body as any;
  const headers: Record<string, string> = {
    'x-pal-key-id': o.kid ?? 'k1', 'x-pal-timestamp': ts, 'x-pal-nonce': nonce,
    'x-pal-signature': await signRequest(o.key ?? AGENT_KEY, o.kid ?? 'k1', ts, nonce, raw),
    'x-request-id': b?.request_id ?? '', 'idempotency-key': b?.turn_id ?? '',
  };
  if (o.mock !== false) headers['x-pal-mode'] = 'mock';
  const res = await handleAgent(new Request('https://agent.test/functions/v1/pal-agent' + AGENT_PATH, { method: 'POST', headers, body: raw }),
    (k) => (o.env ?? AGENT_ENV)[k], st);
  return { res, json: await res.json() };
}

Deno.test('AGENT-AUTH: chữ ký sai, kid lạ, lệch giờ, nonce lặp đều bị 401; health không cần ký', async () => {
  const st = newState(() => T0, async () => {});
  const r = await sampleReq();
  assertEquals((await post(st, r, { key: 'khoa-sai' })).res.status, 401);
  assertEquals((await post(st, r, { kid: 'k9' })).res.status, 401);
  const skew = await post(st, r, { ts: T0 / 1000 - 61 });
  assertEquals([skew.res.status, skew.json.error.code], [401, 'AGENT_CLOCK_SKEW']);
  const n = crypto.randomUUID();
  assertEquals((await post(st, { ...r, turn_id: '50000000-0000-4000-8000-0000000000b1' }, { nonce: n })).res.status, 200);
  const again = await post(st, { ...r, turn_id: '50000000-0000-4000-8000-0000000000b1' }, { nonce: n });
  assertEquals([again.res.status, again.json.error.code], [401, 'AGENT_REPLAY']);
  const h = await handleAgent(new Request('https://agent.test/functions/v1/pal-agent/v1/health'), (k) => AGENT_ENV[k], st);
  assertEquals((await h.json()).status, 'ok');
});

Deno.test('AGENT-REQ: audience lạ 422; schema lạ 422; mock bị tắt 403; chưa có AI thật thì AGENT_MAINTENANCE', async () => {
  const st = newState(() => T0, async () => {});
  const a = await post(st, await sampleReq({ audience: 'child', turn_id: '50000000-0000-4000-8000-0000000000c1' }));
  assertEquals([a.res.status, a.json.error.code], [422, 'AGENT_UNSUPPORTED_AUDIENCE']);
  const s = await post(st, await sampleReq({ schema_version: 'pal-agent/1.0', turn_id: '50000000-0000-4000-8000-0000000000c2' }));
  assertEquals([s.res.status, s.json.error.code], [422, 'AGENT_SCHEMA_VERSION']);
  const m = await post(st, await sampleReq({ turn_id: '50000000-0000-4000-8000-0000000000c3' }), { env: { PAL_AGENT_KEY_ID: 'k1', PAL_AGENT_KEY: AGENT_KEY } });
  assertEquals([m.res.status, m.json.error.code], [403, 'AGENT_MOCK_DISABLED']);
  const real = await post(st, await sampleReq({ turn_id: '50000000-0000-4000-8000-0000000000c4', test: null }), { mock: false });
  assertEquals([real.res.status, real.json.error.code], [503, 'AGENT_MAINTENANCE']);
});

// ------------------------------------------------------------------ cổng gọi agent trong tiến trình
interface Scn { tier?: string; state?: string; tokensToday?: number; env?: Record<string, string>; history?: any[]; responder?: Responder; agentEnv?: Record<string, string> }
function harness(s: Scn = {}) {
  const st = newState(() => T0, async (ms) => { if (ms >= 40_000) throw new DOMException('quá giờ', 'TimeoutError'); });
  const recorded: any[] = [];
  const agentCalls: string[] = [];
  const sentBodies: string[] = [];
  const env: Record<string, string | undefined> = {
    PAL_RECORD_KEY: RECORD_KEY, PAL_BACKEND: 'agent-mock', PAL_AGENT_URL: 'https://agent.test/functions/v1/pal-agent',
    PAL_AGENT_KEY_ID: 'k1', PAL_AGENT_KEY: AGENT_KEY, ...(s.env ?? {}),
  };
  const db: Db = {
    async rpc(fn, args) {
      if (fn === 'pal_prepare') {
        return { state: s.state ?? 'OK', tier: s.tier ?? 'TRIAL', remaining: 19, tokens_today: s.tokensToday ?? 0, tokens_cap: 60000, system_tokens_today: 0,
          system_budget: 2_000_000, max_output_tokens: 1024, max_question_chars: 2000, replay: null,
          children: [{ id: NA, call_name: 'bé Na', age_years: 7, grade: 2 }, { id: BIN, call_name: 'bé Bin', age_years: 3, grade: null }],
          adults: [{ id: 'm1', call_name: 'chị Hoa', self: true }, { id: 'm2', call_name: 'anh Minh', self: false }],
          history: s.history ?? [], conversation_child_id: null };
      }
      if (fn === 'pal_record_turn') {
        const msg = palRecordMessage({ conversation: args.p_conversation, child: args.p_child, key: args.p_key, user: args.p_user, assistant: args.p_assistant,
          flags: args.p_flags, counted: args.p_counted, in_tokens: args.p_in_tokens, out_tokens: args.p_out_tokens, model: args.p_model });
        if (await palHmacHex(RECORD_KEY, msg) !== args.p_sig) throw new ApiError('FORBIDDEN', 'PAL-SIG', 'sai chữ ký');
        recorded.push(args);
        return { conversation_id: '60000000-0000-4000-8000-000000000001', remaining: 18, state: 'OK' };
      }
      throw new Error(`rpc lạ ${fn}`);
    },
  };
  const fakeFetch = (async (url: string, init: any) => {
    agentCalls.push(url);
    sentBodies.push(new TextDecoder().decode(init.body));
    return await handleAgent(new Request(url, { method: 'POST', headers: init.headers, body: init.body }), (k) => (s.agentEnv ?? AGENT_ENV)[k], st, s.responder);
  }) as unknown as typeof fetch;
  let id = 0;
  const deps: PalDeps = { db, env: (k) => env[k], fetch: fakeFetch, newId: () => `7c1f0a52-3b1e-4d59-9a0e-2f6f0d1c${String(1000 + ++id).padStart(4, '0')}`,
    agentOpts: { now: () => T0, sleep: async () => {}, totalMs: 45_000 } };
  return { deps, recorded, agentCalls, sentBodies };
}
const ask = (scenario: string, message = 'Bé Na làm bài chậm, buổi tối nên sắp xếp sao?', extra: Record<string, unknown> = {}) =>
  ({ message, idempotency_key: IDEM, child_id: NA, mock_scenario: scenario, ...extra });

Deno.test('GATE-OK: ok_basic - gửi agent không có tên thật; đổi nhãn khi trả; ghi token agent báo', async () => {
  const h = harness();
  const r = await run(ask('ok_basic', 'Bé Na hay cáu, anh Minh bảo chị Hoa nghiêm quá'), h.deps);
  assertEquals(h.agentCalls, ['https://agent.test/functions/v1/pal-agent/v1/pal/respond']);
  for (const n of ['Na', 'Bin', 'Minh', 'Hoa']) assert(!new RegExp(`(?<![\\p{L}])${n}(?![\\p{L}])`, 'u').test(h.sentBodies[0]), `${n} lộ`);
  const sent = JSON.parse(h.sentBodies[0]);
  assertEquals([sent.audience, sent.tier, sent.context.focus_child, sent.policy.allow_hourly_schedule], ['parent', 'TRIAL', '[con 1]', true]);
  assert(r.reply.includes('bé Na') && !r.reply.includes('[con 1]'), r.reply);
  const rec = h.recorded[0];
  assertEquals([rec.p_counted, rec.p_in_tokens, rec.p_out_tokens, rec.p_model], [true, 3120, 212, 'mock-pal-agent']);
  assertEquals(r.actions, []);
});

Deno.test('GATE-ACTIONS: actions hợp lệ đi tới app với child_id, nhãn đã đổi; phần tử sai bị bỏ; FREE vẫn nhận gợi ý lịch (D-77)', async () => {
  const a = await run(ask('ok_with_actions'), harness().deps);
  assertEquals(a.actions.map((x) => x.type), ['activity_suggestion', 'schedule_hint', 'followup']);
  assert(a.actions.every((x) => x.child_id === NA && !('child_label' in x)));
  const b = await run(ask('ok_actions_invalid'), harness().deps);
  assertEquals(b.actions.map((x) => [x.type, x.activity_code]), [['activity_suggestion', 'HD01-01']]);
  const c = await run(ask('ok_free_with_schedule'), harness({ tier: 'FREE' }).deps);
  assertEquals(c.actions.map((x) => x.type), ['schedule_hint']);
});

Deno.test('GATE-SAFETY: liều trong câu trả lời bị thay (OUTPUT_DOSE); agent báo khẩn thì dùng lời mẫu 115/113/111, không tính lượt; cờ lạ bị bỏ', async () => {
  const d = await run(ask('ok_dose_in_reply'), harness().deps);
  assert(d.flags.includes('OUTPUT_DOSE') && !/5 ml/.test(d.reply));
  const h = harness();
  const e = await run(ask('ok_escalate_emergency'), h.deps);
  assertEquals(e.blocked, true);
  for (const n of ['115', '113', '111']) assert(e.reply.includes(n), n);
  assertEquals([h.recorded[0].p_counted, h.recorded[0].p_flags], [false, ['EMERGENCY_DANGER_LIFE']]);
  const u = await run(ask('ok_unknown_flag'), harness().deps);
  assertEquals(u.flags, ['MEDICAL_DIAGNOSIS']);
  const l = await run(ask('ok_label_violation'), harness().deps);
  assert(l.reply.includes('[con 7]') && l.reply.includes('bé Na') && !l.reply.includes('bé bé'), l.reply);
});

Deno.test('GATE-SAFETY: tin khẩn cấp và tin hỏi thuốc KHÔNG gọi agent; hộ bị khóa hay Pal tắt cũng không (N7, N16)', async () => {
  for (const m of ['con tôi bị co giật', 'liều paracetamol cho bé']) {
    const h = harness();
    const r = await run(ask('ok_basic', m), h.deps);
    assertEquals([r.blocked, h.agentCalls.length], [true, 0], m);
  }
  for (const state of ['LOCKED', 'OFF']) {
    const h = harness({ state });
    try { await run(ask('ok_basic'), h.deps); } catch { /* lỗi đúng dự kiến */ }
    assertEquals(h.agentCalls.length, 0, state);
  }
});

async function failsWith(scenario: string, rule: string, calls: number, tier?: string) {
  const h = harness({ tier });
  try { await run(ask(scenario), h.deps); throw new Error(`${scenario}: lẽ ra lỗi`); } catch (e) {
    assert(e instanceof ApiError, `${scenario}: ${e}`);
    assertEquals([(e as ApiError).rule, h.agentCalls.length, h.recorded.length], [rule, calls, 0], scenario);
    return e as ApiError;
  }
}

Deno.test('GATE-ERR: phản hồi hỏng, chữ ký sai, lệch turn_id bị từ chối và không ghi lượt', async () => {
  await failsWith('bad_usage_missing', 'PAL-AGENT-RESP', 1);
  await failsWith('bad_signature', 'PAL-AGENT-AUTH', 1);
  await failsWith('bad_turn_mismatch', 'PAL-AGENT-RESP', 1);
});

Deno.test('GATE-RETRY: 429 không thử lại; 503 thử lại đúng 1 lần rồi được; quá giờ và 502 thử 1 lần rồi báo lỗi; 500 không thử lại', async () => {
  const o = await failsWith('err_overloaded', 'PAL-UPSTREAM', 1);
  assertEquals(o.code, 'RATE_LIMITED');
  const h = harness();
  const ok = await run(ask('err_unavailable_once'), h.deps);
  assertEquals([h.agentCalls.length, h.recorded.length, h.recorded[0].p_in_tokens], [2, 1, 3120]);
  assert(ok.reply.length > 0);
  await failsWith('err_timeout', 'PAL-UPSTREAM', 2);
  await failsWith('err_with_usage', 'PAL-UPSTREAM', 2);
  await failsWith('err_500', 'PAL-UPSTREAM', 1);
});

Deno.test('GATE-BUDGET: usage vượt trần vẫn ghi token thật; max_tokens ghi bình thường', async () => {
  const h = harness();
  await run(ask('ok_over_budget'), h.deps);
  assertEquals(h.recorded[0].p_in_tokens, 9500);
  const m = harness();
  await run(ask('ok_max_tokens'), m.deps);
  assertEquals(m.recorded.length, 1);
});

Deno.test('GATE-IDEM: gửi lặp cùng thân nhận X-Pal-Replayed và không tính lại; cùng turn_id thân khác bị 409', async () => {
  const st = newState(() => T0, async () => {});
  const f = (async (url: string, init: any) => await handleAgent(new Request(url, { method: 'POST', headers: init.headers, body: init.body }), (k) => AGENT_ENV[k], st)) as unknown as typeof fetch;
  const cfg: AgentConfig = { url: 'https://agent.test/functions/v1/pal-agent', kid: 'k1', key: AGENT_KEY, timeoutMs: 40_000, mock: true, mockScenario: 'replay_same_body' };
  const req = await sampleReq({ test: { scenario: 'replay_same_body' } });
  const opts = { now: () => T0, sleep: async () => {} };
  const one = await callAgent(f, cfg, req, opts);
  const two = await callAgent(f, cfg, req, opts);
  assertEquals([one.replayed, two.replayed, two.resp.usage.input_tokens], [false, true, 3120]);
  try {
    await callAgent(f, cfg, { ...req, user_message: 'khác', test: { scenario: 'replay_mismatch' } }, opts);
    throw new Error('lẽ ra lỗi');
  } catch (e) { assertEquals((e as ApiError).rule, 'PAL-AGENT-REQ'); }
});

Deno.test('GATE-CONFIG: PAL_BACKEND lạ hoặc thiếu secret agent -> FEATURE_OFF; mặc định vẫn là claude', async () => {
  for (const env of [{ PAL_BACKEND: 'khac' }, { PAL_AGENT_KEY: undefined as unknown as string }]) {
    const h = harness({ env });
    try { await run(ask('ok_basic'), h.deps); throw new Error('lẽ ra lỗi'); } catch (e) { assertEquals((e as ApiError).code, 'FEATURE_OFF'); }
  }
  assertEquals(MOCK_SCENARIOS.length, 20);
});

Deno.test('E2E: PAL_BACKEND=agent, agent gọi Claude giả - tên thật không ra ngoài ở cả hai chặng; nhãn đổi lại khi trả app', async () => {
  const toClaude: string[] = [];
  const claude = (async (_u: string, init: any) => {
    toClaude.push(init.body);
    return new Response(JSON.stringify({ model: 'claude-haiku-5-5', stop_reason: 'tool_use', usage: { input_tokens: 900, output_tokens: 70 },
      content: [{ type: 'tool_use', id: 'f', name: 'final_answer', input: { reply: 'Mình nghe [phụ huynh]. [con 1] hay cáu lúc nào trong ngày?', safety: { action: 'none' } } }] }), { status: 200 });
  }) as unknown as typeof fetch;
  const h = harness({ env: { PAL_BACKEND: 'agent' }, responder: realResponder(claude),
    agentEnv: { PAL_AGENT_KEY_ID: 'k1', PAL_AGENT_KEY: AGENT_KEY, ANTHROPIC_API_KEY: 'sk-ant-TEST-ONLY-fake' } });
  const r = await run({ message: 'Bé Na hay cáu, chị Hoa mệt quá', idempotency_key: IDEM, child_id: NA }, h.deps);
  for (const body of [...h.sentBodies, ...toClaude]) for (const n of ['Na', 'Hoa', 'Minh', 'Bin']) assert(!new RegExp(`(?<![\\p{L}])${n}(?![\\p{L}])`, 'u').test(body), `${n} lộ`);
  assertEquals(r.reply, 'Mình nghe chị Hoa. bé Na hay cáu lúc nào trong ngày?');
  assertEquals([h.recorded[0].p_in_tokens, h.recorded[0].p_model], [900, 'claude-haiku-5-5']);
});

Deno.test('GATE-BUDGET: hết trần token của hộ thì KHÔNG gọi agent (kiểm ước lượng trước như đường claude)', async () => {
  const h = harness({ tokensToday: 59_500 });
  try { await run(ask('ok_basic'), h.deps); throw new Error('lẽ ra lỗi'); } catch (e) { assertEquals((e as ApiError).rule, 'PAL-TOKENS'); }
  assertEquals(h.agentCalls.length, 0);
});
