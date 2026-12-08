// Test agent Pal phần AI (M3–M6) với Claude GIẢ: phân loại, kho, prompt, an toàn riêng, vòng công cụ, giới hạn.
// Chạy: deno test --allow-read backend/supabase/functions/_tests/pal-agent-ai.test.ts
import { assert, assertEquals } from './assert.ts';
import { checkResponse, type AgentRequest } from '../_shared/pal-agent-protocol.ts';
import { classify } from '../pal-agent/classify.ts';
import { kbSearch, kbGet, KB_VERSION } from '../pal-agent/kb.ts';
import { STATIC_PROMPT, contextFor, procedureFor } from '../pal-agent/prompt.ts';
import { postCheck, preCheck } from '../pal-agent/safety.ts';
import { runTurn, TOOLS } from '../pal-agent/orchestrator.ts';

const here = new URL('.', import.meta.url);
const T0 = 1_796_000_000_000;
async function baseReq(over: Partial<AgentRequest> = {}): Promise<AgentRequest> {
  const r = JSON.parse(await Deno.readTextFile(new URL('../../tests/fixtures/pal-agent/a1-request.min.json', here)));
  return { ...r, ...over };
}

Deno.test('AI-CLASSIFY: lịch, phương pháp, lộ trình, hành vi, câu nối tiếp', () => {
  assertEquals(classify('Sắp xếp lịch buổi tối cho con lớp 2 thế nào').type, 'schedule');
  assertEquals(classify('Montessori có hợp với bé nhà mình không').type, 'method');
  assertEquals(classify('Con lớp 8 muốn đi du học thì chuẩn bị gì').type, 'long_term');
  assertEquals(classify('Con hay cáu giận khi bị nhắc').type, 'LH-02');
  assertEquals(classify('vâng ạ', [{ role: 'user', content: 'con hay ăn vạ' }]).type, 'LH-02');
  assertEquals(classify('Nên cho con đọc sách gì').type, 'general');
});

Deno.test('AI-SAFETY: cách nói khẩn cấp gián tiếp bị bắt; câu thường không bị bắt nhầm; thuốc bị báo', () => {
  for (const m of ['con nói không muốn thức dậy nữa', 'thấy con cắt tay trong phòng', 'có người lạ đòi ảnh nóng của con', 'con mất liên lạc từ tối qua',
    'bé nuốt nhầm pin', 'mình sợ mình sẽ làm đau con mất']) {
    assertEquals(preCheck(m).action, 'escalate_emergency', m);
  }
  for (const m of ['con hay ngắt lời người khác', 'con thích cắt giấy thủ công', 'con mất tập trung khi học', 'con bị sốt nhẹ thì nên cho đi học không']) {
    assertEquals(preCheck(m).action, 'none', m);
  }
  assertEquals(preCheck('con uống mấy viên thì đủ').action, 'escalate_drug');
  assertEquals(preCheck('vâng', [{ role: 'user', content: 'con nói muốn chết' }]).action, 'escalate_emergency', 'rà cả tin trước');
});

Deno.test('AI-OUTPUT: bỏ câu có liều, câu khẳng định chẩn đoán, câu tự nhận đã thêm lịch; giữ câu khác', () => {
  const r = postCheck('Chị thử cho con nghỉ 5 phút. Cho con uống 5 ml siro. [con 1] bị tự kỷ nhẹ. Mình đã thêm vào lịch rồi nhé.\n- Hẹn chị tuần sau.');
  assertEquals(r.reasons.sort(), ['claimed_done', 'diagnosis', 'dose']);
  assert(r.text.includes('nghỉ 5 phút') && r.text.includes('Hẹn chị') && !r.text.includes('ml') && !r.text.includes('tự kỷ'), r.text);
  assertEquals(postCheck('Nên quan sát con thêm vài tuần rồi hỏi bác sĩ.').removed, 0);
});

Deno.test('AI-KB: tìm có lọc tuổi; mã hoạt động lấy được; phiên bản kho có', () => {
  assert(/^kb-\d{4}-\d{2}-\d{2}\.\d+$/.test(KB_VERSION), KB_VERSION);
  assert(kbSearch('Montessori', { kinds: ['phuong_phap'] }).some((h) => /montessori/i.test(h.title)));
  const teen = kbSearch('kỹ năng tự học', { ageMonths: [180], kinds: ['ky_nang_mem'], limit: 6 });
  assert(teen.every((h) => !/Mầm non/.test(h.title)), 'không lẫn đoạn mầm non cho trẻ 15 tuổi');
  assertEquals(kbGet('HD01-01')?.kind, 'hoat_dong');
});

Deno.test('AI-PROMPT: phần cố định không có tên, có quy tắc cốt lõi; ngữ cảnh nhiều con chưa rõ thì hỏi lại', async () => {
  for (const k of ['PAL-04', 'PAL-05', 'PAL-10', 'escalate_emergency', 'A5', '[con 1]', 'final_answer']) assert(STATIC_PROMPT.includes(k), k);
  assert(procedureFor('LH-02').includes('MỘT câu hỏi'));
  const r = await baseReq();
  const two = { ...r, context: { ...r.context, focus_child: null, children: [...r.context.children, { label: '[con 2]', age_years: 4, grade: null, traits: [] }] } };
  assert(contextFor(two).includes('HỎI LẠI'));
  assert(!/Bảo An/.test(contextFor(r)));
});

// ------------------------------------------------------------------ vòng gọi Claude giả
function fakeClaude(script: Array<(body: any) => { status?: number; json?: unknown }>) {
  const bodies: any[] = [];
  const f = (async (_url: string, init: any) => {
    const body = JSON.parse(init.body);
    bodies.push(body);
    const step = script[Math.min(bodies.length - 1, script.length - 1)](body);
    return new Response(JSON.stringify(step.json ?? {}), { status: step.status ?? 200 });
  }) as unknown as typeof fetch;
  return { f, bodies };
}
const msg = (content: unknown[], usage = { input_tokens: 1000, output_tokens: 80, cache_read_input_tokens: 2000, cache_creation_input_tokens: 0 }, stop = 'tool_use') =>
  ({ json: { model: 'claude-haiku-5-5', stop_reason: stop, content, usage } });
const ctx = (f: typeof fetch, env: Record<string, string> = { ANTHROPIC_API_KEY: 'sk-ant-TEST-ONLY-fake' }) => ({ env: (k: string) => env[k], now: () => T0, fetch: f });

Deno.test('AI-LOOP: tra kho rồi final_answer; cộng dồn usage; prompt có cache; actions sai bị bỏ; nguồn là mã kho', async () => {
  const c = fakeClaude([
    () => msg([{ type: 'tool_use', id: 't1', name: 'kb_search', input: { query: 'làm bài chậm buổi tối' } }]),
    () => msg([{ type: 'tool_use', id: 't2', name: 'final_answer', input: {
      reply: 'Mình hiểu buổi tối dễ căng. Chị thử chia bài thành hai đợt 15 phút cho [con 1], nghỉ 5 phút ở giữa. Đây là gợi ý của Parent-Pal. Tối nay [con 1] bắt đầu lúc mấy giờ?',
      actions: [{ type: 'activity_suggestion', child_label: '[con 1]', activity_code: 'HD01-01', element_codes: ['THAN-03'], duration_min: 10, times_per_week: 3, reason: 'Vận động ngắn trước giờ học.', label_kind: 'de_xuat_noi_bo' },
        { type: 'activity_suggestion', child_label: '[con 1]', activity_code: 'HD77-77', element_codes: [], duration_min: 10, times_per_week: 3, reason: 'x', label_kind: 'de_xuat_noi_bo' }],
      sources: ['HD01-01', 'KHONG-CO'], safety: { flags: [], action: 'none' } } }], undefined, 'tool_use'),
  ]);
  const r = await baseReq();
  const out = await runTurn(r, ctx(c.f));
  assertEquals(out.status, 200);
  const b = out.body as any;
  assertEquals(checkResponse(b, { request_id: r.request_id, turn_id: r.turn_id, max_reply_chars: 8000 }), null);
  assertEquals([b.usage.model_calls, b.usage.input_tokens, b.usage.output_tokens, b.usage.cache_read_input_tokens], [2, 6000, 160, 4000]);
  assertEquals(b.actions.map((a: any) => a.activity_code), ['HD01-01']);
  assertEquals(b.sources.map((s: any) => s.code), ['HD01-01']);
  assertEquals(b.model, 'claude-haiku-5-5');
  const first = c.bodies[0];
  assertEquals(first.system[0].cache_control, { type: 'ephemeral' });
  assertEquals(first.system[2].cache_control, undefined, 'phần theo lượt không cache');
  assertEquals(first.tool_choice, { type: 'any' });
  assertEquals(first.tools.map((t: any) => t.name), TOOLS.map((t) => t.name));
  assert(!JSON.stringify(first).includes('Bảo An'));
  const toolResult = c.bodies[1].messages.at(-1).content[0];
  assertEquals(toolResult.type, 'tool_result');
});

Deno.test('AI-LOOP: model không chịu kết thúc thì lượt cuối bị ép final_answer; tối đa 4 lần gọi', async () => {
  const c = fakeClaude([
    (b) => b.tool_choice.type === 'tool'
      ? msg([{ type: 'tool_use', id: 'f', name: 'final_answer', input: { reply: 'Mình gợi ý chị thử đọc sách cùng con 15 phút mỗi tối.', safety: { action: 'none' } } }])
      : msg([{ type: 'tool_use', id: `t${Math.random()}`, name: 'kb_search', input: { query: 'đọc sách' } }]),
  ]);
  const out = await runTurn(await baseReq(), ctx(c.f));
  assertEquals([out.status, c.bodies.length, c.bodies[3].tool_choice.type], [200, 4, 'tool']);
});

Deno.test('AI-LOOP: không có khóa thì AGENT_MAINTENANCE; khẩn cấp không gọi model; 429 thành AGENT_OVERLOADED; liều bị bỏ và đánh dấu softened', async () => {
  const none = fakeClaude([() => msg([])]);
  assertEquals((await runTurn(await baseReq(), ctx(none.f, {}))).body, { error: { code: 'AGENT_MAINTENANCE', message: 'AGENT_MAINTENANCE', retryable: false, request_id: (await baseReq()).request_id } });
  const em = await runTurn(await baseReq({ user_message: 'con nói không muốn thức dậy nữa' }), ctx(none.f));
  assertEquals([(em.body as any).safety.action, (em.body as any).finish_reason, none.bodies.length], ['escalate_emergency', 'safety', 0]);
  const busy = fakeClaude([() => ({ status: 429, json: {} })]);
  assertEquals(((await runTurn(await baseReq(), ctx(busy.f))).body as any).error.code, 'AGENT_OVERLOADED');
  const dose = fakeClaude([() => msg([{ type: 'tool_use', id: 'f', name: 'final_answer', input: { reply: 'Chị cho con nghỉ sớm. Cho con uống 5 ml mỗi tối.', safety: { action: 'none' } } }])]);
  const d = (await runTurn(await baseReq(), ctx(dose.f))).body as any;
  assertEquals([d.safety.action, d.reply.text.includes('ml')], ['softened', false]);
});

Deno.test('AI-LOOP: model báo escalate thì chuyển nguyên cho cổng; vượt 70% trần token thì ép kết thúc', async () => {
  const esc = fakeClaude([() => msg([{ type: 'tool_use', id: 'f', name: 'final_answer', input: { reply: 'Mình rất lo.', safety: { flags: ['EMERGENCY_SELF_HARM'], action: 'escalate_emergency' } } }])]);
  const e = (await runTurn(await baseReq(), ctx(esc.f))).body as any;
  assertEquals([e.safety.action, e.safety.flags], ['escalate_emergency', ['EMERGENCY_SELF_HARM']]);
  const big = fakeClaude([
    () => msg([{ type: 'tool_use', id: 't1', name: 'kb_search', input: { query: 'x' } }], { input_tokens: 8000, output_tokens: 100, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }),
    () => msg([{ type: 'tool_use', id: 'f', name: 'final_answer', input: { reply: 'Ngắn gọn nhé.', safety: { action: 'none' } } }]),
  ]);
  await runTurn(await baseReq(), ctx(big.f));
  assertEquals(big.bodies[1].tool_choice, { type: 'tool', name: 'final_answer' });
});
