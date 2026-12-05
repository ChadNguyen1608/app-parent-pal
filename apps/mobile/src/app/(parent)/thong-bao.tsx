import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { C, RADIUS } from '@/ui/theme';

import { errorMessage } from '@/data/errors';
import type { ChildAlert } from '@/data/types';
import { useApp } from '@/state/app';
import { PARENT_LINE } from '@/ui/alert-text';
import { Btn, H1, Note, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// PA-15 Thông báo (phần "con báo bố mẹ ngay", D-58, D-67): danh sách báo của con trong 7 ngày, đánh dấu đã xem.
// Máy chủ tự xóa sau 7 ngày và không đưa vào báo cáo tuần. Chỉ hiện khi bố mẹ đã bật MD-CONBAO cho con đó.
// Thông báo đẩy làm sau (T3.5): bố mẹ thấy báo khi mở app. Wireframe PA-15 chưa vẽ phần này: câu chữ "tạm".
function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export default function ThongBao() {
  const { api, home } = useApp();
  const [alerts, setAlerts] = useState<ChildAlert[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const act = useAction();
  const nameOf = (id: string) => home?.children.find((c) => c.id === id)?.callName ?? null;

  const load = useCallback(async () => {
    try {
      setAlerts(await api.listChildAlerts());
      setLoadError(null);
    } catch (e) {
      setLoadError(errorMessage(e));
    }
  }, [api]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function seen(a: ChildAlert) {
    await act.run(async () => {
      await api.childAlertSeen(a.id);
      await load();
    });
  }

  const shown = (alerts ?? []).filter((a) => nameOf(a.childId) !== null);
  return (
    <Screen>
      <H1>{t('pa15.tieu_de.thong_bao_cua_con')}</H1>
      <Note>{t('pa15.ghi_chu.con_bao_bang_cau_co')}</Note>
      {loadError ? <Notice>{loadError}</Notice> : null}
      {act.error ? <Notice>{act.error}</Notice> : null}
      {alerts !== null && shown.length === 0 && !loadError ? <P muted>{t('pa15.doan.chua_co_bao_nao_trong')}</P> : null}
      {shown.map((a) => (
        <View key={a.id} style={{ borderWidth: 1, borderColor: C.border, borderRadius: RADIUS.card, padding: 14, gap: 6, backgroundColor: a.seenAt ? C.surface : C.secondary }} accessible={false}>
          <Text style={{ fontSize: 17, fontWeight: '700' }}>
            {nameOf(a.childId)}: {PARENT_LINE[a.kind]}
          </Text>
          <P muted>
            {formatWhen(a.createdAt)} · {a.seenAt ? t('pa15.doan.da_xem') : t('pa15.doan.chua_xem')}
          </P>
          {a.seenAt ? null : <Btn label={t('pa15.nut.danh_dau_da_xem')} kind="secondary" onPress={() => void seen(a)} disabled={act.busy} />}
        </View>
      ))}
    </Screen>
  );
}
