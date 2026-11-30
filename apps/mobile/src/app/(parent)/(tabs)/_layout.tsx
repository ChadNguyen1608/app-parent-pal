import { Tabs } from 'expo-router';
import { t } from '@/content/cau-chu';

// 4 tab theo IA 6.1 mục 3.2 (nhãn đề xuất).
export default function ParentTabs() {
  return (
    <Tabs>
      <Tabs.Screen name="lich-tuan" options={{ title: t('pa_tab.tieu_de.lich_tuan') }} />
      <Tabs.Screen name="len-ke-hoach" options={{ title: t('pa_tab.tieu_de.len_ke_hoach') }} />
      <Tabs.Screen name="tuan-qua" options={{ title: t('pa_tab.tieu_de.tuan_qua') }} />
      <Tabs.Screen name="gia-dinh" options={{ title: t('pa_tab.tieu_de.gia_dinh') }} />
    </Tabs>
  );
}
