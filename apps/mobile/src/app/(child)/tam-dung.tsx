import { useRouter } from 'expo-router';

import { CHILD_PAUSED_BODY, CHILD_PAUSED_TITLE } from '@/data/plan';
import { useApp } from '@/state/app';
import { Btn, H1, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

// CA-18 Tạm dừng. Hai lý do:
//  - Gói không còn hoạt động (D-72, D-74: hết dùng thử, hạ gói, máy vượt số khóa ghép): không hiện lịch, không nhận lịch mới. Câu chữ tạm, chờ chủ sản phẩm duyệt.
//  - Gia đình đóng băng: câu chữ nguyên từ wireframe; con xem lại lịch đã có được.
export default function TamDung() {
  const router = useRouter();
  const { childPlanActive, dismissPause } = useApp();
  if (!childPlanActive) {
    return (
      <Screen big>
        <H1>{CHILD_PAUSED_TITLE}</H1>
        <P big>{CHILD_PAUSED_BODY}</P>
      </Screen>
    );
  }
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
