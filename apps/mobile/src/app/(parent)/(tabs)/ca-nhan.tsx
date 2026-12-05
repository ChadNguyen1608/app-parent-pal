import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useApp } from '@/state/app';
import { Btn, H1, P, Screen } from '@/ui/kit';
import { LabLink } from '@/ui/LabLink';
import { Text } from '@/ui/Text';
import { C, RADIUS } from '@/ui/theme';
import { t } from '@/content/cau-chu';

// Tab Cá nhân (UI-Q2): người đang dùng máy, quyền riêng tư, dữ liệu, xóa tài khoản, phiên đăng nhập.
// Các lối vào chuyển từ tab Gia đình sang, giữ đúng quyền: Guardian không thấy Cài đặt dữ liệu, Dữ liệu của gia đình (D-86).
export default function CaNhan() {
  const router = useRouter();
  const { home } = useApp();
  const isOwner = home?.role === 'PRIMARY';
  return (
    <Screen top>
      <H1>{t('pa_tab.tieu_de.ca_nhan')}</H1>
      {home ? (
        <View style={s.card}>
          <Text style={s.name}>{home.memberCallName}</Text>
          <P muted>{isOwner ? t('nguoilon.vai.owner') : t('nguoilon.vai.guardian')}</P>
        </View>
      ) : null}
      {isOwner ? <Btn label={t('pa03.nut.cai_dat_du_lieu')} kind="secondary" onPress={() => router.push('/(parent)/cai-dat-du-lieu')} /> : null}
      <Btn label={t('pa03.nut.quyen_rieng_tu_va_dieu')} kind="secondary" onPress={() => router.push('/(parent)/quyen-rieng-tu')} />
      {isOwner ? <Btn label={t('pa03.nut.du_lieu_cua_gia_dinh')} kind="secondary" onPress={() => router.push('/(parent)/du-lieu')} /> : null}
      <Btn label={t('pa03.nut.xoa_tai_khoan_va_du')} kind="secondary" onPress={() => router.push('/(parent)/xoa')} />
      <Btn label={t('pa03.nut.phien_dang_nhap')} kind="secondary" onPress={() => router.push('/(parent)/phien')} />
      <LabLink />
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderColor: C.border, borderRadius: RADIUS.card, backgroundColor: C.surface, padding: 14, gap: 4 },
  name: { fontSize: 20, fontWeight: '700' },
});
