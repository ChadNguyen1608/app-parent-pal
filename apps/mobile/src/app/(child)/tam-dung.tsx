import { useRouter } from 'expo-router';

import { useApp } from '@/state/app';
import { Btn, H1, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

// CA-18 Tạm dừng: gia đình đóng băng (câu chữ nguyên từ wireframe); con xem lại lịch đã có được.
// D-79: hết gói hay hết license KHÔNG còn làm máy con tạm dừng (Free vẫn xem lịch, hỏi thăm, báo bố mẹ).
export default function TamDung() {
  const router = useRouter();
  const { dismissPause } = useApp();
  return (
    <Screen big>
      <H1>{t('ca18.tieu_de.gia_dinh_dang_tam_dung')}</H1>
      <P big>{t('ca18.doan.con_van_xem_duoc_lich')}</P>
      <Btn
        big
        kind="secondary"
        label={t('ca18.nut.xem_lich_da_co')}
        onPress={() => {
          dismissPause();
          router.replace('/(child)/(tabs)/hom-nay');
        }}
      />
    </Screen>
  );
}
