// CA-16: dòng "bố mẹ thấy / không thấy" dựng từ các mục đích đang hiệu lực (khớp quyền thật, IA 3.5.1, D-03, D-64).
// Câu chữ lấy nguyên từ wireframe CA-16. Phần lõi luôn có (một đồng ý gộp); dòng "Báo bố mẹ ngay" chỉ khi MD-CONBAO hiệu lực.

import { t } from '../content/cau-chu.ts';

export type SeenLine = { see: boolean; text: string };

export function seenLines(effective: ReadonlySet<string>): SeenLine[] {
  const out: SeenLine[] = [
    { see: true, text: t('ca16_dong.dong.lich_cua_con') },
    { see: true, text: t('ca16_dong.dong.viec_con_bam_xong_va') },
    { see: true, text: t('ca16_dong.dong.con_hay_met_vao_loai') },
    { see: false, text: t('ca16_dong.dong.con_chon_gi_moi_ngay') },
    { see: true, text: t('ca16_dong.dong.mong_muon_con_gui') },
  ];
  if (effective.has('MD-CONBAO')) out.push({ see: true, text: t('ca16_dong.dong.khi_con_bam_bao_bo') });
  return out;
}
