// Gói và license của FamilySpace (D-77 đến D-81, FamilySpace V1.0): câu chữ hiển thị và quy tắc "được làm gì". Hàm thuần, test được bằng node.
// CÂU CHỮ TẠM, chờ chủ sản phẩm duyệt (liệt kê trong báo cáo). Chưa có thanh toán thật: đổi gói do chủ sản phẩm đặt ở máy chủ.
import type { LicenseInfo, PlanTier, SpaceChild, SpaceInfo } from './types.ts';
import { t } from '../content/cau-chu.ts';

/** Mã quy tắc máy chủ gắn vào lỗi (backend/supabase/migrations: …d77_familyspace_license.sql). */
export const PLAN_RULES = {
  /** PLAN_REQUIRED: thêm con vượt sức chứa của gói. */
  capChild: 'FS-CAP.child',
  /** RATE_LIMITED: license vừa được cấp hoặc chuyển, chưa đủ cooldown (LIC-03). */
  cooldown: 'LIC-03',
  /** TRIAL_USED: hộ đã từng có Owner License nên không dùng thử nữa. */
  trialHousehold: 'D-78.household',
  /** DEVICE_LIMIT: con đã ghép đủ số máy (DEV-01). */
  deviceLimit: 'DEV-01',
} as const;

export const TIER_LABEL: Record<PlanTier, string> = { FREE: t('goi.free'), TRIAL: t('goi.trial'), SUBSCRIBED: t('goi.subscribed') };

/** Ngày giờ theo giờ Việt Nam, dạng dd/mm/yyyy. Cố định múi giờ để kết quả không đổi theo máy. */
export function formatDateVn(iso: string | null | undefined): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const d = new Date(ms + 7 * 3_600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

/** Gói hiệu lực: Owner License hết hạn đã được máy chủ trả thành FREE (expired = true). */
export function tierLabel(space: SpaceInfo): string {
  return space.expired ? t('goi.cau.mien_phi_goi_het_han') : TIER_LABEL[space.tier];
}

/** Còn thêm con được không (sức chứa Child của gói). Hộ đã vượt ngưỡng Free khi hết hạn thì không thêm được (SUB-01). Chưa biết gói thì cho thử: máy chủ vẫn chặn. */
export function canAddChild(space: SpaceInfo | null | undefined): boolean {
  if (!space) return true;
  return space.capacity.childUsed < space.capacity.childMax;
}

/** Các dòng mô tả gói trong tab Gia đình. */
export function planLines(space: SpaceInfo): string[] {
  const c = space.capacity;
  const lines = [t('goi.cau.suc_chua', { childUsed: c.childUsed, childMax: c.childMax, guardianUsed: c.guardianUsed, guardianMax: c.guardianMax })];
  if (space.tier === 'FREE') {
    lines.push(space.expired ? t('goi.cau.goi_het_han_van_giu') : t('goi.cau.lich_co_ban'));
    const opens = trialOpenLine(space);
    if (opens) lines.push(opens);
  } else {
    lines.push(t('goi.cau.goi_con_han_den', { date: formatDateVn(space.ownerExpiresAt) }));
  }
  return lines;
}

/** D-82: dùng thử chỉ bật được từ ngày thứ 3 kể từ khi tạo FamilySpace. Trước ngày đó trả dòng "Dùng thử mở từ ngày ..."; còn lại null. */
export function trialOpenLine(space: SpaceInfo): string | null {
  if (space.tier !== 'FREE' || space.trialAvailable || !space.trialOpensOn) return null;
  return t('goi.cau.dung_thu_mo_tu', { date: formatDateVn(`${space.trialOpensOn}T00:00:00+07:00`) });
}

/** Một license còn hạn có chuyển được ngay không (đã qua cooldown), tính theo giờ máy khách. Máy chủ vẫn kiểm lại. */
export function coolingDown(cooldownUntil: string | null | undefined, now: number = Date.now()): boolean {
  if (!cooldownUntil) return false;
  const ms = Date.parse(cooldownUntil);
  return !Number.isNaN(ms) && ms > now;
}

/** Dòng cooldown ("Chuyển lại được sau 07/12/2026"), hoặc null khi chuyển được ngay. */
export function cooldownLine(cooldownUntil: string | null | undefined, now: number = Date.now()): string | null {
  return coolingDown(cooldownUntil, now) ? t('goi.cau.chuyen_lai_duoc_sau', { date: formatDateVn(cooldownUntil) }) : null;
}

/** Dòng license của một con trong màn license và tab Gia đình. */
export function childLicenseLine(child: SpaceChild | undefined | null): string {
  if (!child || !child.licenseActive) return t('goi.cau.chua_co_license');
  const src = child.licenseSource === 'TRIAL' ? t('goi.cau.nguon_dung_thu') : t('goi.cau.nguon_tra_phi');
  return t('goi.cau.co_license', { source: src, date: formatDateVn(child.licenseExpiresAt) });
}

/** Tên hiển thị của một license trong danh sách. */
export function licenseLabel(l: LicenseInfo): string {
  const src = l.source === 'TRIAL' ? t('goi.cau.nguon_dung_thu') : l.source === 'PAID' ? t('goi.cau.nguon_tra_phi') : t('goi.cau.nguon_cap_tay');
  return t('goi.cau.license_nhan', { kind: l.kind === 'OWNER' ? t('goi.cau.license_cua_owner') : t('goi.cau.license_cho_con'), source: src, date: formatDateVn(l.expiresAt) });
}

/** Các license cho con chưa cấp cho ai (trong Pool). */
export function poolLicenses(space: SpaceInfo): LicenseInfo[] {
  return space.licenses.filter((l) => l.kind === 'CHILD' && l.childId === null);
}

export type PlanCopy = { title: string; body: string };

/** Màn "Cần gói": tiêu đề và lời giải thích theo quy tắc máy chủ báo. trialDays: số ngày dùng thử nếu hộ còn dùng thử được. */
export function planRequiredCopy(rule: string | null | undefined, trialDays?: number | null): PlanCopy {
  const trial = trialDays && trialDays > 0 ? t('goi.cau.ban_co_the_dung_thu', { trialDays }) : '';
  switch (rule) {
    case PLAN_RULES.capChild:
      return { title: t('goi.tieu_de.da_du_so_con'), body: t('goi.noi_dung.da_du_so_con', { trial }) };
    case PLAN_RULES.deviceLimit:
      return { title: t('goi.tieu_de.da_ghep_du_may'), body: t('goi.noi_dung.da_ghep_du_may') };
    default:
      return { title: t('goi.tieu_de.can_goi_tra_phi'), body: t('goi.noi_dung.can_goi_tra_phi', { trial }) };
  }
}

/** Dòng chung cuối màn "Cần gói" (chưa có thanh toán trong app). */
export const PLAN_CONTACT_NOTE = t('goi.plan_contact_note');
