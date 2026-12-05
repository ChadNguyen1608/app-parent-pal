import { useLocalSearchParams } from 'expo-router';

import { useApp } from '@/state/app';
import { Placeholder } from '@/ui/Placeholder';
import { t } from '@/content/cau-chu';

// PA-003 trang của con (HF-02). Dựng ở bước sau; tạm giữ chỗ để ô con trên Trang chủ có đích.
export default function TrangCuaCon() {
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const { home } = useApp();
  const child = home?.children.find((c) => c.id === childId);
  return <Placeholder title={child?.callName ?? ''} note={t('chung.chua_co.tinh_nang_dang_lam')} />;
}
