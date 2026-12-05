import { useRouter } from 'expo-router';

import { Btn, H1, Screen } from '@/ui/kit';
import { LabLink } from '@/ui/LabLink';
import { t } from '@/content/cau-chu';

// CA tab "Của con": tối thiểu có lối vào CA-16 và CA-11. Quỹ giờ, mong muốn: task sau.
export default function CuaCon() {
  const router = useRouter();
  return (
    <Screen big top>
      <H1>{t('ca_cuacon.tieu_de.cua_con')}</H1>
      <Btn big kind="secondary" label={t('ca_cuacon.nut.nhung_gi_bo_me_thay')} onPress={() => router.push('/(child)/bo-me-thay')} />
      <Btn big kind="secondary" label={t('ca_cuacon.nut.cai_dat')} onPress={() => router.push('/(child)/cai-dat')} />
      <LabLink />
    </Screen>
  );
}
