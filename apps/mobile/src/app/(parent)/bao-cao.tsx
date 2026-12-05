import { Placeholder } from '@/ui/Placeholder';
import { t } from '@/content/cau-chu';

// PA-21 Tuần qua (giữ chỗ). Từ 05/12/2026 vào từ ô "Báo cáo" trong trang của con (UI-Q2).
export default function BaoCao() {
  return <Placeholder title={t('pa21.tieu_de.tuan_qua')} note={t('pa21.ghi_chu.giu_cho_pa_21_pa')} />;
}
