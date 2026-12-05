import { Tabs } from 'expo-router';

import { TABS_OPTIONS } from '@/ui/nav-style';

import { useApp } from '@/state/app';
import { t } from '@/content/cau-chu';

// 4 tab theo IA 6.1 mục 3.2 (nhãn đề xuất).
export default function ParentTabs() {
  // D-86: Guardian chỉ theo dõi, không lập kế hoạch, không trò chuyện với Pal: ẩn tab Lên kế hoạch.
  const { home } = useApp();
  const isOwner = home?.role === 'PRIMARY';
  return (
    <Tabs screenOptions={TABS_OPTIONS}>
      <Tabs.Screen name="lich-tuan" options={{ title: t('pa_tab.tieu_de.lich_tuan') }} />
      <Tabs.Screen name="len-ke-hoach" options={{ title: t('pa_tab.tieu_de.len_ke_hoach'), href: isOwner ? undefined : null }} />
      <Tabs.Screen name="tuan-qua" options={{ title: t('pa_tab.tieu_de.tuan_qua') }} />
      <Tabs.Screen name="gia-dinh" options={{ title: t('pa_tab.tieu_de.gia_dinh') }} />
    </Tabs>
  );
}
