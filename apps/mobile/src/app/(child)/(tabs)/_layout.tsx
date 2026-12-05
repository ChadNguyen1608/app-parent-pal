import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CalendarDays, Sun, UserRound, type LucideIcon } from '@/ui/icons';
import { tabsOptions } from '@/ui/nav-style';
import { t } from '@/content/cau-chu';

// 3 tab theo IA 6.1 (CA). D-75: không có nút "Con cần giúp đỡ" ở thanh trên.
export const unstable_settings = { initialRouteName: 'hom-nay' };

const icon = (I: LucideIcon) =>
  function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <I color={typeof color === 'string' ? color : undefined} size={size - 2} strokeWidth={2} />;
  };

export default function ChildTabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs screenOptions={tabsOptions(insets.bottom)}>
      <Tabs.Screen name="hom-nay" options={{ title: t('ca_tab.tieu_de.hom_nay'), tabBarIcon: icon(Sun) }} />
      <Tabs.Screen name="tuan-cua-con" options={{ title: t('ca_tab.tieu_de.tuan_cua_con'), tabBarIcon: icon(CalendarDays) }} />
      <Tabs.Screen name="cua-con" options={{ title: t('ca_tab.tieu_de.cua_con'), tabBarIcon: icon(UserRound) }} />
    </Tabs>
  );
}
