// Test Deno cho notify-dispatch (T3.5): ký JWT tài khoản dịch vụ, gửi FCM, báo kết quả. FCM và OAuth GIẢ (không gọi mạng).
// Chạy: deno test --allow-read backend/supabase/functions/_tests/notify.test.ts
import { assertEquals, assert } from './assert.ts';
import type { Db } from '../_shared/api.ts';
import { PUSH_TEXT, parseServiceAccount, resetFcmCache, sendFcm, signServiceJwt } from '../_shared/fcm.ts';
import { run, type NotifyDeps } from '../notify-dispatch/handler.ts';

async function testAccount() {
  const kp = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const der = new Uint8Array(await crypto.subtle.exportKey('pkcs8', kp.privateKey));
  const b64 = btoa(String.fromCharCode(...der)).replace(/(.{64})/g, '$1\n');
  // Khóa sinh ngẫu nhiên lúc chạy test (không phải khóa thật). Ghép nhãn PEM từng phần để bộ quét bí mật không báo nhầm.
  const label = ['PRIVATE', 'KEY'].join(' ');
  const pem = `-----BEGIN ${label}-----\n${b64}\n-----END ${label}-----\n`;
  return { sa: { project_id: 'pp-test', client_email: 'push@pp-test.iam.gserviceaccount.com', private_key: pem }, pub: kp.publicKey };
}

const b64urlDecode = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

type Call = { url: string; body: string };
function fakeFetch(fcmStatus: (token: string) => { status: number; body?: unknown }) {
  const calls: Call[] = [];
  const f = (async (url: string, init: RequestInit) => {
    const body = String(init.body ?? '');
    calls.push({ url, body });
    if (url.includes('oauth2')) return new Response(JSON.stringify({ access_token: 'ya29.test', expires_in: 3600 }), { status: 200 });
    const token = JSON.parse(body).message.token;
    const r = fcmStatus(token);
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status });
  }) as unknown as typeof fetch;
  return { f, calls };
}

function fakeDeps(opts: { household?: string | null; sa?: string | null; items?: unknown[]; fcm?: (t: string) => { status: number; body?: unknown } }) {
  const userCalls: string[] = [];
  const svcCalls: { fn: string; args: any }[] = [];
  const db: Db = { async rpc(fn) { userCalls.push(fn); return { household_id: opts.household === undefined ? 'h1' : opts.household }; } };
  const svc: Db = {
    async rpc(fn, args) {
      svcCalls.push({ fn, args });
      return fn === 'notify_claim' ? (opts.items ?? []) : { ok: true };
    },
  };
  const ff = fakeFetch(opts.fcm ?? (() => ({ status: 200 })));
  const deps: NotifyDeps = { db, svc, fetch: ff.f, env: (k) => (k === 'FCM_SERVICE_ACCOUNT' ? opts.sa ?? undefined : undefined), nowSec: () => 1_800_000_000 };
  return { deps, userCalls, svcCalls, calls: ff.calls };
}

Deno.test('FCM-JWT: JWT tài khoản dịch vụ ký RS256 đúng, đúng phạm vi firebase.messaging, hạn 1 giờ', async () => {
  const { sa, pub } = await testAccount();
  const jwt = await signServiceJwt(sa, 1_800_000_000);
  const [h, c, s] = jwt.split('.');
  assertEquals(JSON.parse(new TextDecoder().decode(b64urlDecode(h))), { alg: 'RS256', typ: 'JWT' });
  const claims = JSON.parse(new TextDecoder().decode(b64urlDecode(c)));
  assertEquals(claims.iss, sa.client_email);
  assertEquals(claims.scope, 'https://www.googleapis.com/auth/firebase.messaging');
  assertEquals(claims.exp - claims.iat, 3600);
  assert(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pub, b64urlDecode(s), new TextEncoder().encode(`${h}.${c}`)));
});

Deno.test('FCM-SA: khóa tài khoản dịch vụ thiếu trường hoặc không phải JSON thì coi như chưa cấu hình', () => {
  assertEquals(parseServiceAccount(undefined), null);
  assertEquals(parseServiceAccount('khong-phai-json'), null);
  assertEquals(parseServiceAccount(JSON.stringify({ project_id: 'x' })), null);
  assertEquals(parseServiceAccount(JSON.stringify({ project_id: 'x', client_email: 'a@b', private_key: 'k' }))?.project_id, 'x');
});

Deno.test('FCM-SEND: nội dung chỉ {type,id} và câu chung, không tên con; token hỏng được đánh dấu', async () => {
  const { sa } = await testAccount();
  const ok = fakeFetch(() => ({ status: 200 }));
  assertEquals(await sendFcm(sa, ok.f, 'ya29', 'tok-1', { type: 'con_bao', id: 'n1' }), { ok: true });
  const msg = JSON.parse(ok.calls[0].body).message;
  assertEquals(msg.data, { type: 'con_bao', id: 'n1' });
  assertEquals(msg.notification, PUSH_TEXT.con_bao);
  assert(ok.calls[0].url.endsWith('/v1/projects/pp-test/messages:send'));
  const gone = fakeFetch(() => ({ status: 404, body: { error: { status: 'NOT_FOUND', details: [{ errorCode: 'UNREGISTERED' }] } } }));
  assertEquals(await sendFcm(sa, gone.f, 'ya29', 'tok-2', { type: 'con_bao', id: 'n1' }), { ok: false, errorCode: 'UNREGISTERED', badToken: true });
  const busy = fakeFetch(() => ({ status: 503, body: { error: { status: 'UNAVAILABLE' } } }));
  assertEquals(await sendFcm(sa, busy.f, 'ya29', 'tok-3', { type: 'lich_moi', id: 'n2' }), { ok: false, errorCode: 'UNAVAILABLE', badToken: false });
});

Deno.test('NOTIFY: chưa có gia đình hoặc chưa có FCM_SERVICE_ACCOUNT thì không lấy hàng đợi, không gọi FCM', async () => {
  const a = fakeDeps({ household: null, sa: 'x' });
  assertEquals(await run({}, a.deps), { ok: true, sent: 0, failed: 0, skipped: 'NO_HOUSEHOLD' });
  assertEquals(a.svcCalls.length, 0);
  const b = fakeDeps({ sa: null });
  assertEquals(await run({}, b.deps), { ok: true, sent: 0, failed: 0, skipped: 'NO_FCM' });
  assertEquals(b.svcCalls.length, 0);
  assertEquals(b.calls.length, 0);
});

Deno.test('NOTIFY: lấy đúng gia đình người gọi, gửi mọi token, báo kết quả; một token được là gửi được; token hỏng bị báo xóa', async () => {
  resetFcmCache();
  const { sa } = await testAccount();
  const items = [
    { notification_id: 'n1', type: 'con_bao', payload: { type: 'con_bao', id: 'a1' }, tokens: ['tok-ok', 'tok-gone'] },
    { notification_id: 'n2', type: 'lich_moi', payload: { type: 'lich_moi', id: 'v1' }, tokens: ['tok-busy'] },
  ];
  const d = fakeDeps({ household: 'h1', sa: JSON.stringify(sa), items, fcm: (t) =>
    t === 'tok-ok' ? { status: 200 } : t === 'tok-gone' ? { status: 404, body: { error: { details: [{ errorCode: 'UNREGISTERED' }] } } } : { status: 503, body: { error: { status: 'UNAVAILABLE' } } } });
  assertEquals(await run({ bat_ky: 'gi' }, d.deps), { ok: true, sent: 1, failed: 1 });
  assertEquals(d.userCalls, ['notify_scope']);
  assertEquals(d.svcCalls[0], { fn: 'notify_claim', args: { p_household: 'h1', p_limit: 50 } });
  assertEquals(d.svcCalls[1].fn, 'notify_report');
  assertEquals(d.svcCalls[1].args.p_results, [
    { notification_id: 'n1', ok: true, bad_tokens: ['tok-gone'] },
    { notification_id: 'n2', ok: false, error_code: 'UNAVAILABLE' },
  ]);
  assertEquals(d.calls.filter((c) => c.url.includes('oauth2')).length, 1);
});

Deno.test('NOTIFY: không lấy được access token thì báo lỗi OAUTH cho mọi hàng (thử lại lần sau), không gọi FCM', async () => {
  resetFcmCache();
  const { sa } = await testAccount();
  const items = [{ notification_id: 'n1', type: 'con_bao', payload: { type: 'con_bao', id: 'a1' }, tokens: ['t'] }];
  const d = fakeDeps({ sa: JSON.stringify(sa), items });
  d.deps.fetch = (async () => new Response('{}', { status: 401 })) as unknown as typeof fetch;
  assertEquals(await run({}, d.deps), { ok: true, sent: 0, failed: 1 });
  assertEquals(d.svcCalls[1].args.p_results, [{ notification_id: 'n1', ok: false, error_code: 'OAUTH' }]);
});
