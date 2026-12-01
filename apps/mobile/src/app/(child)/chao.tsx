import { useRouter } from 'expo-router';

import { useApp } from '@/state/app';
import { MatKetNoi } from '@/ui/MatKetNoi';
import { Btn, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// CA-01 Chào / chưa ghép. D-80: cách chính là quét QR của bố mẹ; mã 6 số là đường dự phòng. Máy từng ghép mà nay mất liên kết thì hiện CA-17 ở cùng route. Lời ngắn, một ý một câu. "Lấy mã" đăng nhập ẩn danh (máy này chưa có tài khoản).
export default function Chao() {
  const router = useRouter();
  const { api, session, disconnected, startNewPairing } = useApp();
  const act = useAction();
  async function getCode() {
    const ok = await act.run(async () => {
      if (!session) await api.auth.signInAnonymously();
    });
    if (ok) {
      await startNewPairing();
      router.push('/(child)/ma-ghep');
    }
  }
  if (disconnected) return <MatKetNoi onNewCode={getCode} busy={act.busy} />; // CA-17
  return (
    <Screen big>
      <H1>{t('ca01.tieu_de.chao_con')}</H1>
      <P big>{t('ca01.doan.may_nay_chua_ket_noi')}</P>
      {act.error ? <Notice>{act.error}</Notice> : null}
      <Btn big label={t('ca01.nut.quet_qr')} onPress={() => router.push('/(child)/quet-qr')} disabled={act.busy} />
      <P big>{t('ca01.doan.hoac_quet_qr')}</P>
      <Btn big kind="secondary" label={t('ca01.nut.lay_ma')} onPress={getCode} busy={act.busy} />
    </Screen>
  );
}
