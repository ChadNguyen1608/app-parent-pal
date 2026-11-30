import { useApp } from '@/state/app';
import { Btn, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// PA-38 rút gọn: phiên của chính mình. (Danh sách nhiều phiên cần backend, task sau.)
export default function Phien() {
  const { session, signOut } = useApp();
  const act = useAction();
  return (
    <Screen>
      <H1>{t('pa38.tieu_de.phien_dang_nhap')}</H1>
      <P>{t('pa38.doan.ban_dang_dang_nhap_tren', { email: session?.email ? t('pa38.doan.bang', { email: session.email }) : '' })}</P>
      <P muted>{t('pa38.doan.dang_xuat_may_nay_khong')}</P>
      {act.error ? <Notice>{act.error}</Notice> : null}
      <Btn label={t('pa38.nut.dang_xuat_may_nay')} kind="danger" onPress={() => void act.run(signOut)} busy={act.busy} />
    </Screen>
  );
}
