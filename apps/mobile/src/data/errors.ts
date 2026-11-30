// Ánh xạ lỗi PostgREST / Supabase Auth / mạng sang thông báo tiếng Việt.
// Hợp đồng lỗi của backend (backend/supabase/README.md, "Hai kiểu trả lỗi"):
//  1. Lỗi raise (app.fail): message = mã (FORBIDDEN, FROZEN, VALIDATION, NOT_FOUND, UNAUTHENTICATED, CONFLICT_REV,
//     RATE_LIMITED, FEATURE_OFF, BLOCKED_H4, PLAN_REQUIRED (402, D-68), TRIAL_USED (409, D-72), DEVICE_KEY_LIMIT (402, D-74), TERMS_REQUIRED (428, D-76), ...), hint = lời tiếng Việt, detail = quy tắc.
//  2. Thất bại cần đếm (pair_confirm mã sai, unlink_device PIN sai, pair_accept quá hạn): HTTP 200 với
//     {"ok": false, "error": {code, rule, message_vi, attempts_left?, locked_until?}}. `apiErrorFromFailure` đổi sang ApiError.

import { t } from '../content/cau-chu.ts';

export type ApiErrorCode =
  | 'UNAUTHENTICATED'
  | 'PLAN_REQUIRED'
  | 'DEVICE_KEY_LIMIT'
  | 'TRIAL_USED'
  | 'TERMS_REQUIRED'
  | 'FORBIDDEN'
  | 'FROZEN'
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'FEATURE_OFF'
  | 'BLOCKED_H4'
  | 'CONFLICT_REV'
  | 'LOCKED'
  | 'PAL_LOCKED'
  | 'OTP_INVALID'
  | 'RATE_LIMITED'
  | 'EMAIL_INVALID'
  | 'AUTH_DISABLED'
  | 'NETWORK'
  | 'UNKNOWN';

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly rule: string | null;
  /** Lời tiếng Việt hiển thị cho người dùng. */
  readonly userMessage: string;
  /** Chỉ có khi sai PIN: số lần thử còn lại trước khi khóa (đã nằm trong userMessage). */
  readonly attemptsLeft: number | null;
  /** Chỉ có khi PIN đang khóa: thời điểm mở khóa, ISO (đã nằm trong userMessage). */
  readonly lockedUntil: string | null;
  constructor(
    code: ApiErrorCode,
    userMessage: string,
    rule: string | null = null,
    extra: { attemptsLeft?: number | null; lockedUntil?: string | null } = {},
  ) {
    super(`${code}: ${userMessage}`);
    this.name = 'ApiError';
    this.code = code;
    this.rule = rule;
    this.userMessage = userMessage;
    this.attemptsLeft = extra.attemptsLeft ?? null;
    this.lockedUntil = extra.lockedUntil ?? null;
  }
}

export const FALLBACK_MESSAGES: Record<ApiErrorCode, string> = {
  UNAUTHENTICATED: t('loi.unauthenticated'),
  PLAN_REQUIRED: t('loi.plan_required'),
  DEVICE_KEY_LIMIT: t('loi.device_key_limit'),
  TRIAL_USED: t('loi.trial_used'),
  TERMS_REQUIRED: t('loi.terms_required'),
  FORBIDDEN: t('loi.forbidden'),
  FROZEN: t('loi.frozen'),
  VALIDATION: t('loi.validation'),
  NOT_FOUND: t('loi.not_found'),
  FEATURE_OFF: t('loi.feature_off'),
  BLOCKED_H4: t('loi.blocked_h4'),
  CONFLICT_REV: t('loi.conflict_rev'),
  LOCKED: t('loi.locked'),
  PAL_LOCKED: t('loi.pal_locked'),
  OTP_INVALID: t('loi.otp_invalid'),
  RATE_LIMITED: t('loi.rate_limited'),
  EMAIL_INVALID: t('loi.email_invalid'),
  AUTH_DISABLED: t('loi.auth_disabled'),
  NETWORK: t('loi.network'),
  UNKNOWN: t('loi.unknown'),
};

const SERVER_CODES: ReadonlySet<string> = new Set([
  'UNAUTHENTICATED', 'PLAN_REQUIRED', 'TRIAL_USED', 'DEVICE_KEY_LIMIT', 'TERMS_REQUIRED', 'FORBIDDEN', 'FROZEN', 'VALIDATION', 'NOT_FOUND', 'FEATURE_OFF', 'BLOCKED_H4', 'CONFLICT_REV', 'LOCKED', 'PAL_LOCKED', 'RATE_LIMITED',
]);

const AUTH_CODES: Record<string, ApiErrorCode> = {
  otp_expired: 'OTP_INVALID',
  otp_disabled: 'AUTH_DISABLED',
  anonymous_provider_disabled: 'AUTH_DISABLED',
  signup_disabled: 'AUTH_DISABLED',
  email_provider_disabled: 'AUTH_DISABLED',
  over_email_send_rate_limit: 'RATE_LIMITED',
  over_request_rate_limit: 'RATE_LIMITED',
  email_address_invalid: 'EMAIL_INVALID',
  validation_failed: 'EMAIL_INVALID',
  session_expired: 'UNAUTHENTICATED',
  session_not_found: 'UNAUTHENTICATED',
  refresh_token_not_found: 'UNAUTHENTICATED',
  bad_jwt: 'UNAUTHENTICATED',
};

type Loose = { message?: unknown; hint?: unknown; details?: unknown; detail?: unknown; code?: unknown; name?: unknown; status?: unknown };

function str(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
}

/** Hint của backend có chữ Việt có dấu thì dùng; hint rỗng hoặc tiếng Anh thì dùng câu dự phòng. */
const VIET_DIACRITIC = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  const e: Loose = typeof err === 'object' && err !== null ? (err as Loose) : {};
  const message = str(e.message) ?? (typeof err === 'string' ? err : null);
  const name = str(e.name);
  const authCode = str(e.code);
  const rule = str(e.details) ?? str(e.detail);

  // Lỗi do backend (app.fail): message là mã.
  if (message && SERVER_CODES.has(message)) {
    const code = message as ApiErrorCode;
    const hint = str(e.hint);
    return new ApiError(code, hint && VIET_DIACRITIC.test(hint) ? hint : FALLBACK_MESSAGES[code], rule);
  }

  // Thiếu quyền EXECUTE / RLS của Postgres (anon gọi hàm không cho phép).
  if (authCode === '42501') return new ApiError('FORBIDDEN', FALLBACK_MESSAGES.FORBIDDEN, rule);
  // PostgREST: errcode PT402 (PLAN_REQUIRED D-68, DEVICE_KEY_LIMIT D-74) thành HTTP 402 khi message không mang mã: coi là PLAN_REQUIRED.
  if (authCode === 'PT402') return new ApiError('PLAN_REQUIRED', FALLBACK_MESSAGES.PLAN_REQUIRED, rule);
  // PostgREST: errcode PT428 (TERMS_REQUIRED, D-76) khi message không mang mã.
  if (authCode === 'PT428') return new ApiError('TERMS_REQUIRED', FALLBACK_MESSAGES.TERMS_REQUIRED, rule);
  // PostgREST: errcode PT429 thành HTTP 429 (RATE_LIMITED) khi message không mang mã.
  // PT409 dùng chung cho CONFLICT_REV, LOCKED, TRIAL_USED: chỉ coi là TRIAL_USED khi message mang mã (nhánh trên); ở đây không đoán.
  if (authCode === 'PT429') return new ApiError('RATE_LIMITED', FALLBACK_MESSAGES.RATE_LIMITED, rule);

  // Lỗi mạng (fetch của React Native: TypeError "Network request failed").
  if (
    name === 'AuthRetryableFetchError' ||
    (message && /network request failed|failed to fetch|network error|timed out|fetch failed/i.test(message))
  ) {
    return new ApiError('NETWORK', FALLBACK_MESSAGES.NETWORK);
  }

  // Lỗi Supabase Auth: có mã chữ thường.
  if (authCode && AUTH_CODES[authCode]) {
    const c = AUTH_CODES[authCode];
    return new ApiError(c, FALLBACK_MESSAGES[c]);
  }
  if (name === 'AuthSessionMissingError') return new ApiError('UNAUTHENTICATED', FALLBACK_MESSAGES.UNAUTHENTICATED);
  if (e.status === 401) return new ApiError('UNAUTHENTICATED', FALLBACK_MESSAGES.UNAUTHENTICATED);
  if (e.status === 402) return new ApiError('PLAN_REQUIRED', FALLBACK_MESSAGES.PLAN_REQUIRED);
  if (e.status === 428) return new ApiError('TERMS_REQUIRED', FALLBACK_MESSAGES.TERMS_REQUIRED);
  if (e.status === 429) return new ApiError('RATE_LIMITED', FALLBACK_MESSAGES.RATE_LIMITED);

  return new ApiError('UNKNOWN', FALLBACK_MESSAGES.UNKNOWN);
}

/** Dùng trong màn: lấy lời tiếng Việt từ bất kỳ lỗi nào. */
export function errorMessage(err: unknown): string {
  return toApiError(err).userMessage;
}

/** "15 phút", "1 giờ 30 phút", "ít giây". Làm tròn lên theo phút để không hẹn sớm hơn thực tế. */
export function formatWait(ms: number): string {
  if (!(ms > 0)) return t('loi.cau.it_giay');
  const totalMin = Math.ceil(ms / 60_000);
  if (totalMin < 60) return t('loi.cau.phut', { totalMin });
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? t('loi.cau.gio', { h }) : t('loi.cau.gio_phut', { h, m });
}

/**
 * Lời tiếng Việt khi nhập sai PIN (unlink_device ok:false). Không dùng popup: chuỗi này hiện ngay trong màn.
 * lockedUntil có: đang khóa, nói bao lâu nữa; không thì nói còn mấy lần thử.
 */
export function pinWrongMessage(attemptsLeft: number | null, lockedUntil: string | null, nowMs: number): string {
  if (lockedUntil) {
    const wait = Date.parse(lockedUntil) - nowMs;
    return t('loi.cau.pin_chua_dung_ban_da', { formatWait: formatWait(wait) });
  }
  if (attemptsLeft !== null && attemptsLeft <= 1) {
    return t('loi.cau.pin_chua_dung_ban_con');
  }
  if (attemptsLeft !== null) return t('loi.cau.pin_chua_dung_ban_con_2', { attemptsLeft });
  return t('loi.cau.pin_chua_dung_ban_thu');
}

/**
 * Đổi `{"ok": false, "error": {...}}` (HTTP 200) thành ApiError. Mã lạ thành UNKNOWN. Lời Việt của máy chủ được dùng nếu có dấu;
 * riêng sai PIN thì dựng lời từ attempts_left / locked_until.
 */
export function apiErrorFromFailure(payload: unknown, nowMs: number): ApiError {
  const p: Record<string, unknown> = typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : {};
  const e: Record<string, unknown> = typeof p.error === 'object' && p.error !== null ? (p.error as Record<string, unknown>) : {};
  const rawCode = str(e.code);
  const code: ApiErrorCode = rawCode && SERVER_CODES.has(rawCode) ? (rawCode as ApiErrorCode) : 'UNKNOWN';
  const rule = str(e.rule);
  const left = typeof e.attempts_left === 'number' ? e.attempts_left : null;
  const until = str(e.locked_until);
  if (rule === 'FR01-T02' && code === 'FORBIDDEN') {
    return new ApiError(code, pinWrongMessage(left, until, nowMs), rule, { attemptsLeft: left, lockedUntil: until });
  }
  const msg = str(e.message_vi);
  return new ApiError(code, msg && VIET_DIACRITIC.test(msg) ? msg : FALLBACK_MESSAGES[code], rule);
}
