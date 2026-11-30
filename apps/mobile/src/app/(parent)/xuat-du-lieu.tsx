import { useState } from 'react';
import { View } from 'react-native';

import { useApp } from '@/state/app';
import { Btn, Choice, H1, Note, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// PA-34 Xuất dữ liệu (giữ có điều kiện). Wireframe chưa vẽ màn này: toàn bộ câu chữ là tạm.
// Ở bản thử máy chủ luôn trả BLOCKED_H4 ("chưa mở"): app hiện đúng lời của máy chủ, không hứa có bản xuất.
export default function XuatDuLieu() {
  const { api, home } = useApp();
  const kids = home?.children ?? [];
  const [target, setTarget] = useState<string>('GIA_DINH');
  const act = useAction();
  async function send() {
    await act.run(async () => {
      if (target === 'GIA_DINH') await api.exportRequest('GIA_DINH');
      else await api.exportRequest('HO_SO_CON', target);
    });
  }
  return (
    <Screen>
      <H1>{t('pa34.tieu_de.xuat_du_lieu')}</H1>
      <P>{t('pa34.doan.ban_co_the_xin_ban')}</P>
      <View style={{ gap: 8 }}>
        <Choice label={t('pa34.lua_chon.ca_gia_dinh')} selected={target === 'GIA_DINH'} onPress={() => setTarget('GIA_DINH')} />
        {kids.map((c) => (
          <Choice key={c.id} label={t('pa34.lua_chon.ho_so_cua', { callName: c.callName })} selected={target === c.id} onPress={() => setTarget(c.id)} />
        ))}
      </View>
      <Note>{t('pa34.ghi_chu.tinh_nang_nay_chua_mo')}</Note>
      {act.error ? <Notice>{act.error}</Notice> : null}
      <Btn label={t('pa34.nut.gui_yeu_cau_xuat')} onPress={send} busy={act.busy} />
    </Screen>
  );
}
