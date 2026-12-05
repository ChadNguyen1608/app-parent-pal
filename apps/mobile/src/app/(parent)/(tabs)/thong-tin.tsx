import { Placeholder } from '@/ui/Placeholder';
import { t } from '@/content/cau-chu';

// Tab Thông tin: chưa có nội dung (UI-Q2, hand-off backend mục 3).
export default function ThongTin() {
  return <Placeholder title={t('pa_tab.tieu_de.thong_tin')} note={t('chung.chua_co.tinh_nang_dang_lam')} top />;
}
