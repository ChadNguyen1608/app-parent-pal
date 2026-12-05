import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/state/app';
import { ChartColumn, House, Sparkles, UserRound, Users, type LucideIcon } from '@/ui/icons';
import { tabsOptions } from '@/ui/nav-style';
import { t } from '@/content/cau-chu';

// 5 tab theo HF-01 (UI-Q1, 05/12/2026): Trang chủ, Thông tin, AI Trợ lý, Gia đình, Cá nhân.
// Icon theo hand-off câu chữ: House, biểu đồ cột, Sparkles, Users, UserRound.
// Vào khung chính là mở Trang chủ (mặc định expo-router lấy tab theo thứ tự tên tệp).
export const unstable_settings = { initialRouteName: 'trang-chu' };

const icon = (I: LucideIcon) =>
  function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <I color={typeof color === 'string' ? color : undefined} size={size - 2} strokeWidth={2} />;
  };

export default function ParentTabs() {
  // D-86: Guardian chỉ theo dõi, không trò chuyện với Pal: ẩn tab AI Trợ lý.
  const { home } = useApp();
  const insets = useSafeAreaInsets();
  const isOwner = home?.role === 'PRIMARY';
  return (
    <Tabs screenOptions={tabsOptions(insets.bottom)}>
      <Tabs.Screen name="trang-chu" options={{ title: t('pa_tab.tieu_de.trang_chu'), tabBarIcon: icon(House) }} />
      <Tabs.Screen name="thong-tin" options={{ title: t('pa_tab.tieu_de.thong_tin'), tabBarIcon: icon(ChartColumn) }} />
      <Tabs.Screen name="ai-tro-ly" options={{ title: t('pa_tab.tieu_de.ai_tro_ly'), headerShown: true, tabBarIcon: icon(Sparkles), href: isOwner ? undefined : null }} />
      <Tabs.Screen name="gia-dinh" options={{ title: t('pa_tab.tieu_de.gia_dinh'), tabBarIcon: icon(Users) }} />
      <Tabs.Screen name="ca-nhan" options={{ title: t('pa_tab.tieu_de.ca_nhan'), tabBarIcon: icon(UserRound) }} />
    </Tabs>
  );
}
