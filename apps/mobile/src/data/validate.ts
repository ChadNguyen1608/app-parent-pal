// Kiểm đầu vào phía máy trước khi gọi RPC (máy chủ vẫn kiểm lại). Trả lời tiếng Việt hoặc null nếu hợp lệ.

import { t } from '../content/cau-chu.ts';

export const PIN_LENGTH = 6; // Tech Spec T-03 (đề xuất nội bộ)
export const PAIR_CODE_LENGTH = 6; // pair_code_create: lpad(..., 6), khớp migration T1.5
export const OTP_LENGTH = 6;
/** D-85: mã OTP hết hạn sau 10 phút (cấu hình Auth của Supabase, `otp_expiry` = 600). */
export const OTP_TTL_MINUTES = 10;
/** Giãn cách tối thiểu giữa hai lần gửi mã cho cùng email (Supabase `max_frequency` mặc định 60 giây). */
export const OTP_RESEND_SECONDS = 60;

export function checkEmail(email: string): string | null {
  const v = email.trim();
  if (v === '') return t('kiem.cau.ban_nhap_email_giup_minh');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return t('kiem.cau.email_nay_chua_dung_ban');
  return null;
}

export function checkOtp(token: string): string | null {
  return /^\d{6}$/.test(token.trim()) ? null : t('kiem.cau.ma_gom_so_ban_kiem', { otpLength: OTP_LENGTH });
}

export function checkCallName(name: string, label = t('kiem.cau.ten_goi')): string | null {
  const v = name.trim();
  if (v === '') return t('kiem.cau.ban_nhap_giup_minh_nhe', { label });
  if (v.length > 40) return t('kiem.cau.toi_da_40_ky_tu', { label });
  return null;
}

/** Trả lớp hợp lệ (1-9), null nếu để trống; lỗi thì trả chuỗi. */
export function parseGrade(text: string): { grade: number | null; error: string | null } {
  const v = text.trim();
  if (v === '') return { grade: null, error: null };
  if (!/^\d+$/.test(v)) return { grade: null, error: t('kiem.error.lop_la_mot_so_tu') };
  const n = Number(v);
  if (n < 1 || n > 9) return { grade: null, error: t('kiem.error.lop_la_mot_so_tu_2') };
  return { grade: n, error: null };
}

export function checkPin(pin: string, confirm?: string): string | null {
  if (!new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin)) return t('kiem.cau.pin_gom_so', { pinLength: PIN_LENGTH });
  // Chỉ kiểm "dễ đoán" khi ĐẶT PIN mới (có ô nhập lại). Khi nhập PIN để hủy kết nối thì không chặn ở máy.
  if (confirm !== undefined && isEasyPin(pin)) return t('kiem.cau.pin_qua_de_doan_hay');
  if (confirm !== undefined && confirm !== pin) return t('kiem.cau.hai_lan_nhap_pin_chua');
  return null;
}

/** Giống private.pin_check_format ở máy chủ (migration T1.5): cùng một số, hoặc dãy tăng/giảm dần liên tiếp. */
export function isEasyPin(pin: string): boolean {
  return /^(.)\1+$/.test(pin) || '01234567890123456789'.includes(pin) || '98765432109876543210'.includes(pin);
}

export function checkPairCode(code: string): string | null {
  return new RegExp(`^\\d{${PAIR_CODE_LENGTH}}$`).test(code.trim()) ? null : t('kiem.cau.ma_gom_so', { pairCodeLength: PAIR_CODE_LENGTH });
}

/**
 * pair_confirm báo "chưa có PIN" bằng VALIDATION, rule FR-01, hint bắt đầu bằng chữ này (không có cờ riêng ở máy chủ).
 * test/contract.test.ts kiểm các chuỗi này còn nằm trong migration.
 */
export const PIN_REQUIRED_RULE = 'FR-01';
export const PIN_REQUIRED_HINT = t('kiem.pin_required_hint');
export const PIN_EXISTS_HINT = t('kiem.pin_exists_hint');
