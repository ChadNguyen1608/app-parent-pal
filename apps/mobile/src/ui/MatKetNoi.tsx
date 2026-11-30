import { Btn, H1, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

// CA-17 Máy không còn kết nối với gia đình. Câu chữ nguyên từ wireframe ("Chào con", câu thông báo, "Lấy mã mới").
export function MatKetNoi({ onNewCode, busy }: { onNewCode: () => void; busy?: boolean }) {
  return (
    <Screen big>
      <H1>{t('ca17.tieu_de.chao_con')}</H1>
      <P big>{t('ca17.doan.may_nay_khong_con_ket')}</P>
      <Btn big kind="secondary" label={t('ca17.nut.lay_ma_moi')} onPress={onNewCode} busy={busy} />
    </Screen>
  );
}
