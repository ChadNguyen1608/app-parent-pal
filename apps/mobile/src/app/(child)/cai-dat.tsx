import { useRouter } from 'expo-router';

import { Btn, H1, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

// CA-11 Cài đặt (tối thiểu): xem CA-16 và "Hủy kết nối" (cần PIN của bố mẹ). Thông báo, CA-20: task sau.
export default function CaiDat() {
  const router = useRouter();
  return (
    <Screen big>
      <H1>{t('ca11.tieu_de.cai_dat')}</H1>
      <Btn big kind="secondary" label={t('ca11.nut.nhung_gi_bo_me_thay')} onPress={() => router.push('/(child)/bo-me-thay')} />
      <P muted>{t('ca11.doan.huy_ket_noi_la_go')}</P>
      <Btn big kind="danger" label={t('ca11.nut.huy_ket_noi')} onPress={() => router.push('/(child)/nhap-pin')} />
    </Screen>
  );
}
