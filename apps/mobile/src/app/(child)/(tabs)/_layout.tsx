import { Tabs } from 'expo-router';

import { TABS_OPTIONS } from '@/ui/nav-style';
import { t } from '@/content/cau-chu';

// 3 tab theo IA 6.1 (CA). D-75: không có nút "Con cần giúp đỡ" ở thanh trên.
export default function ChildTabsLayout() {
  return (
    <Tabs screenOptions={TABS_OPTIONS}>
      <Tabs.Screen name="hom-nay" options={{ title: t('ca_tab.tieu_de.hom_nay') }} />
      <Tabs.Screen name="tuan-cua-con" options={{ title: t('ca_tab.tieu_de.tuan_cua_con') }} />
      <Tabs.Screen name="cua-con" options={{ title: t('ca_tab.tieu_de.cua_con') }} />
    </Tabs>
  );
}
