import type { OpenDeletion } from '@/data/types';
import { t } from '../content/cau-chu.ts';

/** Dòng trạng thái yêu cầu xóa (chờ duyệt câu chữ). Không hứa "đã xóa hết": hạn xóa hẳn chưa chốt. */
export function deletionLine(d: OpenDeletion, childName?: string): string {
  const day = d.acceptedAt ? new Date(d.acceptedAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '';
  const what = d.scope === 'GIA_DINH' ? t('xoa_tt.what.gia_dinh') : d.scope === 'NGUOI_LON_ROI' ? t('xoa_tt.what.viec_ban_roi_gia_dinh') : t('xoa_tt.what.ho_so_cua', { callName: childName ?? 'con' });
  return t('xoa_tt.cau.da_nhan_yeu_cau_xoa', { what, day: day ? t('xoa_tt.cau.ngay', { day }) : '' });
}
