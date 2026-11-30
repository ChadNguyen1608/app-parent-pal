import { useApp } from '@/state/app';
import { Btn, H1, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

// CA-03 Ghép thành công.
export default function GhepXong() {
  const { acknowledgeJustPaired } = useApp();
  return (
    <Screen big>
      <H1>{t('ca03.tieu_de.da_ket_noi')}</H1>
      <P big>{t('ca03.doan.may_cua_con_da_ket')}</P>
      <Btn big label={t('ca03.nut.tiep_tuc')} onPress={acknowledgeJustPaired} />
    </Screen>
  );
}
