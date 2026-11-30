// BẢN NHÁP, người soạn: AI, chờ luật sư duyệt (D-73, 19/11/2026).
// Không phải văn bản pháp lý đã duyệt. Câu chữ có thể đổi hoàn toàn sau khi luật sư xem.
// Hai thứ trong file này: (1) tuyên bố quyền riêng tư của PA-32 (nguyên văn theo D-73, câu chữ chờ duyệt),
// (2) bản nháp "Điều khoản sử dụng" hiển thị trong khung cuộn ở PA-32.
// Nội dung chữ nằm trong bảng src/content/cau-chu.ts (khóa dieu_khoan.*, trạng thái tam); file này chỉ giữ cấu trúc (số mục, thứ tự).
import { t } from './cau-chu.ts';

/** Tuyên bố quyền riêng tư của PA-32: áp chung cho mọi con (không chia theo con). Nguyên văn theo D-73. */
export const TUYEN_BO_QUYEN_RIENG_TU = t('dieu_khoan.tuyen_bo');

export const GHI_CHU_TUYEN_BO = t('dieu_khoan.ghi_chu_tuyen_bo');

export const DIEU_KHOAN_NHAN_DE = t('dieu_khoan.nhan_de');

// Màn thỏa thuận lúc đăng ký (D-76). CÂU CHỮ TẠM, chờ chủ sản phẩm và luật sư duyệt.
export const THOA_THUAN_TIEU_DE = t('dieu_khoan.thoa_thuan.tieu_de');
export const THOA_THUAN_MO_DAU = t('dieu_khoan.thoa_thuan.mo_dau');
export const THOA_THUAN_DOI_PHIEN_BAN = t('dieu_khoan.thoa_thuan.doi_phien_ban');
export const THOA_THUAN_NUT_DONG_Y = t('dieu_khoan.thoa_thuan.nut_dong_y');
export const THOA_THUAN_NUT_KHONG_DONG_Y = t('dieu_khoan.thoa_thuan.nut_khong_dong_y');
export const THOA_THUAN_GHI_CHU_KHONG_DONG_Y = t('dieu_khoan.thoa_thuan.ghi_chu_khong_dong_y');

export type DieuKhoan = { so: number; tieuDe: string; noiDung: string };

export const DIEU_KHOAN: readonly DieuKhoan[] = [
  { so: 1, tieuDe: t('dieu_khoan.muc01.tieu_de'), noiDung: t('dieu_khoan.muc01.noi_dung') },
  { so: 2, tieuDe: t('dieu_khoan.muc02.tieu_de'), noiDung: t('dieu_khoan.muc02.noi_dung') },
  { so: 3, tieuDe: t('dieu_khoan.muc03.tieu_de'), noiDung: t('dieu_khoan.muc03.noi_dung') },
  { so: 4, tieuDe: t('dieu_khoan.muc04.tieu_de'), noiDung: t('dieu_khoan.muc04.noi_dung') },
  { so: 5, tieuDe: t('dieu_khoan.muc05.tieu_de'), noiDung: t('dieu_khoan.muc05.noi_dung') },
  { so: 6, tieuDe: t('dieu_khoan.muc06.tieu_de'), noiDung: t('dieu_khoan.muc06.noi_dung') },
  { so: 7, tieuDe: t('dieu_khoan.muc07.tieu_de'), noiDung: t('dieu_khoan.muc07.noi_dung') },
  { so: 8, tieuDe: t('dieu_khoan.muc08.tieu_de'), noiDung: t('dieu_khoan.muc08.noi_dung') },
  { so: 9, tieuDe: t('dieu_khoan.muc09.tieu_de'), noiDung: t('dieu_khoan.muc09.noi_dung') },
  { so: 10, tieuDe: t('dieu_khoan.muc10.tieu_de'), noiDung: t('dieu_khoan.muc10.noi_dung') },
  { so: 11, tieuDe: t('dieu_khoan.muc11.tieu_de'), noiDung: t('dieu_khoan.muc11.noi_dung') },
  { so: 12, tieuDe: t('dieu_khoan.muc12.tieu_de'), noiDung: t('dieu_khoan.muc12.noi_dung') },
  { so: 13, tieuDe: t('dieu_khoan.muc13.tieu_de'), noiDung: t('dieu_khoan.muc13.noi_dung') },
];
