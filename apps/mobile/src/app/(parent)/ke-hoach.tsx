import { Placeholder } from '@/ui/Placeholder';
import { t } from '@/content/cau-chu';

// PA-05 Lên kế hoạch (giữ chỗ). Từ 05/12/2026 vào từ ô "Kế hoạch" trong trang của con (UI-Q2); Pal ở tab AI Trợ lý.
// Hàng chờ đề xuất của con đặt ở đây khi có dữ liệu (UI-Q5, BE-03).
export default function KeHoach() {
  return <Placeholder title={t('pa05.tieu_de.len_ke_hoach')} note={t('pa05.ghi_chu.giu_cho_pa_05_pa')} />;
}
