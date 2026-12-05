// Gửi thông báo đẩy qua Firebase Cloud Messaging HTTP v1 (T3.5, F04-G07-M01). Người soạn: AI, chưa kiểm chứng độc lập trên Firebase thật.
// Khóa: secret FCM_SERVICE_ACCOUNT của Edge Function (JSON khóa tài khoản dịch vụ Firebase, chủ sản phẩm nhập ở Supabase). Không commit.
// Không phụ thuộc thư viện ngoài: ký JWT RS256 bằng WebCrypto, đổi lấy access token OAuth2 rồi gọi messages:send.

export type ServiceAccount = { project_id: string; client_email: string; private_key: string; token_uri?: string };
export type Fetch = typeof fetch;

/** Câu hiện trên màn hình khóa. Chung chung, KHÔNG có tên con hay loại tin (chi tiết đọc trong app). Câu chữ tạm, chờ duyệt. */
export const PUSH_TEXT: Record<string, { title: string; body: string }> = {
  con_bao: { title: 'ParentPal', body: 'Con vừa gửi tin cho bạn. Mở app để xem.' },
  lich_moi: { title: 'ParentPal', body: 'Bố mẹ vừa gửi lịch mới.' },
  goi_doi: { title: 'ParentPal', body: 'Gói của con vừa thay đổi.' },
  de_xuat_moi: { title: 'ParentPal', body: 'Con vừa gửi một đề xuất. Mở app để xem.' },
  owner_chuyen: { title: 'ParentPal', body: 'Có thay đổi về người quản lý gia đình. Mở app để xem.' },
  de_xuat_ket_qua: { title: 'ParentPal', body: 'Đề xuất đã có trả lời. Mở app để xem.' },
};

export function parseServiceAccount(raw: string | undefined): ServiceAccount | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw);
    if (typeof o?.project_id !== 'string' || typeof o?.client_email !== 'string' || typeof o?.private_key !== 'string') return null;
    return { project_id: o.project_id, client_email: o.client_email, private_key: o.private_key, token_uri: typeof o.token_uri === 'string' ? o.token_uri : undefined };
  } catch {
    return null;
  }
}

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlText = (s: string) => b64url(new TextEncoder().encode(s));

function pemToDer(pem: string): Uint8Array<ArrayBuffer> {
  const body = pem.replace(/-----BEGIN [^-]+-----/, '').replace(/-----END [^-]+-----/, '').replace(/\\n/g, '').replace(/\s+/g, '');
  const bin = atob(body);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** JWT ký RS256 để đổi lấy access token (Google OAuth2, luồng tài khoản dịch vụ). */
export async function signServiceJwt(sa: ServiceAccount, nowSec: number): Promise<string> {
  const header = b64urlText(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64urlText(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: sa.token_uri ?? 'https://oauth2.googleapis.com/token', iat: nowSec, exp: nowSec + 3600,
  }));
  const key = await crypto.subtle.importKey('pkcs8', pemToDer(sa.private_key), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claims}`)));
  return `${header}.${claims}.${b64url(sig)}`;
}

let cached: { token: string; exp: number; email: string } | null = null;

export async function accessToken(sa: ServiceAccount, fetchFn: Fetch, nowSec: number): Promise<string> {
  if (cached && cached.email === sa.client_email && cached.exp - 60 > nowSec) return cached.token;
  const assertion = await signServiceJwt(sa, nowSec);
  const res = await fetchFn(sa.token_uri ?? 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${assertion}`,
  });
  if (!res.ok) throw new Error(`oauth_${res.status}`);
  const o = await res.json();
  if (typeof o?.access_token !== 'string') throw new Error('oauth_body');
  cached = { token: o.access_token, exp: nowSec + (typeof o.expires_in === 'number' ? o.expires_in : 3600), email: sa.client_email };
  return cached.token;
}

/** Chỉ cho test: xóa token OAuth đã nhớ. */
export function resetFcmCache() {
  cached = null;
}

export type SendResult = { ok: boolean; errorCode?: string; badToken?: boolean };

/** Gửi một thông báo tới một token. Lỗi token hỏng (UNREGISTERED, INVALID_ARGUMENT, SENDER_ID_MISMATCH) thì badToken = true để xóa token. */
export async function sendFcm(sa: ServiceAccount, fetchFn: Fetch, access: string, token: string,
                              payload: { type: string; id: string }): Promise<SendResult> {
  const text = PUSH_TEXT[payload.type] ?? { title: 'ParentPal', body: 'Bạn có thông báo mới.' };
  const res = await fetchFn(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/messages:send`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${access}` },
    body: JSON.stringify({
      message: {
        token,
        data: { type: payload.type, id: payload.id },
        notification: text,
        android: { priority: 'HIGH', notification: { channel_id: 'default' } },
      },
    }),
  });
  if (res.ok) return { ok: true };
  let status = '';
  try {
    const o = await res.json();
    status = String(o?.error?.details?.find?.((d: any) => d?.errorCode)?.errorCode ?? o?.error?.status ?? '');
  } catch { /* thân không phải JSON */ }
  const code = (status || `HTTP_${res.status}`).toUpperCase().replace(/[^A-Z0-9_]/g, '_').slice(0, 30);
  const badToken = res.status === 404 || ['UNREGISTERED', 'INVALID_ARGUMENT', 'SENDER_ID_MISMATCH'].includes(code);
  return { ok: false, errorCode: code, badToken };
}
