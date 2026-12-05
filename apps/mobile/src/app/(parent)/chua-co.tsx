import { Stack, useLocalSearchParams } from 'expo-router';

import { Placeholder } from '@/ui/Placeholder';
import { t } from '@/content/cau-chu';

// Màn chung cho tính năng có trên thiết kế nhưng chưa có trong nấc 1 (UI_Backend_Handoff.md mục 3): Mục tiêu, Kỹ năng, Học tập, Thông tin được chia sẻ.
export default function ChuaCo() {
  const { title } = useLocalSearchParams<{ title?: string }>();
  return (
    <>
      <Stack.Screen options={{ title: title ?? '' }} />
      <Placeholder title={title ?? ''} note={t('chung.chua_co.tinh_nang_dang_lam')} />
    </>
  );
}
