// Gói dịch vụ (D-68): câu chữ hiển thị và quy tắc "được làm gì". Hàm thuần, test được bằng node.
// CÂU CHỮ TẠM, chờ chủ sản phẩm duyệt (liệt kê trong báo cáo). Chưa có thanh toán thật: đổi gói do chủ sản phẩm đặt ở máy chủ.
import type { PlanInfo, PlanTier } from './types.ts';
import { t } from '../content/cau-chu.ts';

/** Mã quy tắc máy chủ gắn vào lỗi PLAN_REQUIRED (backend/supabase/migrations: …d68_goi_dich_vu.sql, …d72_goi_chi_tiet.sql). */
export const PLAN_RULES = {
  free: 'D-68.free',
  trialEdit: 'D-68.trial_edit',
  premium: 'D-68.premium',
  /** D-74: hết khóa ghép máy (lỗi DEVICE_KEY_LIMIT). */
  keys: 'D-74.keys',
} as const;

export const TIER_LABEL: Record<PlanTier, string> = { FREE: t('goi.free'), TRIAL: t('goi.trial'), PREMIUM: 'Premium' };

/** Gói hiệu lực: TRIAL quá hạn đã được máy chủ trả thành FREE (expired = true). */
export function tierLabel(plan: PlanInfo): string {
  return plan.expired ? t('goi.cau.dung_thu_da_het_han') : TIER_LABEL[plan.tier];
}

/**
 * Ghép máy con theo KHÓA ở máy bố mẹ (D-74): 1 khóa = ghép 1 máy con. FREE 0 khóa, dùng thử 1, Premium theo số chủ sản phẩm đặt.
 * Trả mã quy tắc để giải thích khi bị khóa, hoặc null khi ghép được. pending: con này đang có yêu cầu chờ (không tính, vì ghép lại sẽ thay yêu cầu cũ).
 */
export function pairLockRule(plan: PlanInfo | null | undefined, pending = false): string | null {
  if (!plan) return PLAN_RULES.premium;
  if (plan.tier === 'FREE') return PLAN_RULES.premium;
  return plan.deviceKeysUsed - (pending ? 1 : 0) >= plan.deviceKeys ? PLAN_RULES.keys : null;
}

export function canPair(plan: PlanInfo | null | undefined, pending = false): boolean {
  return pairLockRule(plan, pending) === null;
}

/** Dòng "Khóa ghép máy: đã dùng X/Y" trong tab Gia đình (D-74). */
export function deviceKeysLine(plan: PlanInfo): string {
  return t('goi.cau.khoa_ghep_may_da_dung', { deviceKeysUsed: plan.deviceKeysUsed, deviceKeys: plan.deviceKeys });
}

/** Các dòng mô tả gói trong tab Gia đình. Số kế hoạch và lượt sửa là MỖI CON (D-72). */
export function planLines(plan: PlanInfo): string[] {
  if (plan.tier === 'PREMIUM') return [t('goi.cau.tao_va_chinh_sua_ke'), t('goi.cau.ghep_may_cua_con_va')];
  if (plan.tier === 'TRIAL') {
    return [
      t('goi.cau.moi_con_tao_duoc_ke', { plansMax: plan.plansMax ?? 1, editsMax: plan.editsMax ?? 0 }),
      t('goi.cau.ghep_duoc_may_cua_con'),
    ];
  }
  return [
    plan.expired ? t('goi.cau.goi_dung_thu_da_het') : t('goi.cau.nhap_thong_tin_con_va'),
    t('goi.cau.can_goi_dung_thu_hoac'),
  ];
}

/** Dòng mức dùng của một con (chỉ gói TRIAL). */
export function childPlanLine(plan: PlanInfo | null | undefined, childId: string): string | null {
  if (!plan || plan.tier !== 'TRIAL') return null;
  const u = plan.children.find((c) => c.childId === childId);
  if (!u) return null;
  if (u.plansUsed === 0) return t('goi.cau.chua_tao_ke_hoach_tao');
  return t('goi.cau.da_tao_ke_hoach_con', { editsLeft: u.editsLeft ?? 0 });
}

export type PlanCopy = { title: string; body: string };

/** Màn "Cần gói": tiêu đề và lời giải thích theo quy tắc máy chủ báo. trialDays: số ngày dùng thử nếu hộ còn dùng thử được. */
export function planRequiredCopy(rule: string | null | undefined, trialDays?: number | null): PlanCopy {
  switch (rule) {
    case PLAN_RULES.premium:
      return {
        title: t('goi.tieu_de.ghep_may_can_goi_dung'),
        body: t('goi.noi_dung.ghep_may_cua_con_va', { trialHint: trialDays && trialDays > 0 ? t('goi.cau.ban_co_the_dung_thu', { trialDays }) : '' }),
      };
    case PLAN_RULES.keys:
      return { title: t('goi.tieu_de.da_dung_het_khoa_ghep'), body: t('goi.noi_dung.moi_khoa_ghep_duoc_mot') };
    case PLAN_RULES.trialEdit:
      return { title: t('goi.tieu_de.da_dung_het_luot_chinh'), body: t('goi.noi_dung.goi_dung_thu_cho_chinh') };
    default: {
      const days = trialDays && trialDays > 0 ? t('goi.days.ban_co_the_dung_thu', { trialDays }) : '';
      return {
        title: t('goi.tieu_de.can_goi_dung_thu_hoac'),
        body: t('goi.noi_dung.goi_mien_phi_cho_ban', { days }),
      };
    }
  }
}

/** Dòng chung cuối màn "Cần gói" (chưa có thanh toán trong app). */
export const PLAN_CONTACT_NOTE = t('goi.plan_contact_note');

/** Máy con khi gói không còn hoạt động (hết dùng thử, hạ gói, hoặc máy vượt số khóa ghép máy; CA-18 với câu khác, D-72, D-74). */
export const CHILD_PAUSED_TITLE = t('goi.child_paused_title');
export const CHILD_PAUSED_BODY = t('goi.child_paused_body');
