// Câu chữ hiển thị của các mục đồng ý (D-64: một mục lõi, hai mục riêng).
// Wireframe PA-02, PA-32 chưa vẽ theo mô hình mới nên MỌI câu ở đây là "tạm": chờ chủ sản phẩm duyệt (xem báo cáo T2.6).

import { t } from '../content/cau-chu.ts';

export type PurposeLabel = { code: string; title: string; desc: string; short: string };

/** Mục lõi: một đồng ý gộp, mô tả gọn phần lõi. */
export const CORE_LABEL: PurposeLabel = {
  code: 'MD-LICH',
  title: t('muc_dich.tieu_de.phan_cot_loi_cua_app'),
  desc: t('muc_dich.mo_ta.lich_cua_con_dong_bo'),
  short: t('muc_dich.ten_ngan.phan_cot_loi'),
};
/** Hai mục riêng, không chọn sẵn. */
export const OPTIONAL_LABELS: PurposeLabel[] = [
  {
    code: 'MD-SUCKHOE',
    title: t('muc_dich.tieu_de.luu_thong_tin_suc_khoe'),
    desc: t('muc_dich.mo_ta.di_ung_thuoc_va_ghi'),
    short: t('muc_dich.ten_ngan.thong_tin_suc_khoe_cua'),
  },
  {
    code: 'MD-CONBAO',
    title: t('muc_dich.tieu_de.cho_con_bao_bo_me'),
    desc: t('muc_dich.mo_ta.con_chon_mot_cau_co'),
    short: t('muc_dich.ten_ngan.con_bao_bo_me_ngay'),
  },
];
export const PURPOSE_LABELS: PurposeLabel[] = [CORE_LABEL, ...OPTIONAL_LABELS];
export const labelOf = (code: string) => PURPOSE_LABELS.find((l) => l.code === code);
export const shortName = (code: string) => labelOf(code)?.short ?? code;
