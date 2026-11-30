import type { AlertKind } from '@/data/types';
import { t } from '../content/cau-chu.ts';

// Câu chữ "Báo bố mẹ ngay" (D-67). Phía con: ba câu hỏi có sẵn (D-67 ghi nguyên ví dụ). Phía bố mẹ: câu khẳng định tương ứng.
// Tất cả "tạm", chờ chủ sản phẩm duyệt. Máy chủ chỉ nhận mã (AlertKind), không nhận chữ.
export const ALERT_KINDS: AlertKind[] = ['KHONG_KHOE', 'DON_SOM', 'GOI_BO_ME'];
export const CHILD_QUESTION: Record<AlertKind, string> = {
  KHONG_KHOE: t('ca21.cau.khong_khoe'),
  DON_SOM: t('ca21.cau.don_som'),
  GOI_BO_ME: t('ca21.cau.goi_bo_me'),
};
export const PARENT_LINE: Record<AlertKind, string> = {
  KHONG_KHOE: t('pa15.cau.khong_khoe'),
  DON_SOM: t('pa15.cau.don_som'),
  GOI_BO_ME: t('pa15.cau.goi_bo_me'),
};
