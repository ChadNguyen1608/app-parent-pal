import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { C } from '@/ui/theme';

import { useApp } from '@/state/app';
import { deletionLine } from '@/ui/deletion-status';
import { Btn, H1, Note, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ minHeight: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: C.border }}>
      <Text style={{ fontSize: 15, flexShrink: 1 }}>{label}</Text>
      <Text style={{ fontSize: 15, color: C.textSecondary }}>{value}</Text>
    </View>
  );
}

// PA-33 Dữ liệu của gia đình. Hàng và ghi chú lấy nguyên từ wireframe. Màn xem, sửa từng loại dữ liệu chưa có
// (thuộc task sau), nên các hàng đó ghi "chưa có ở bản này" (tạm). Cài đặt dữ liệu (công tắc, xóa) dẫn tới màn riêng (D-73).
export default function DuLieu() {
  const router = useRouter();
  const { home } = useApp();
  const kids = home?.children ?? [];
  return (
    <Screen>
      <H1>{t('pa33.tieu_de.du_lieu_cua_gia_dinh')}</H1>
      {kids.map((c) => (
        <View key={c.id}>
          <Row label={t('pa33.nhan.ho_so_cua', { callName: c.callName })} value={t('pa33.value.chua_co_o_ban_nay')} />
          <Row label={t('pa33.nhan.thoi_khoa_bieu_va_hoat')} value={t('pa33.value.chua_co_o_ban_nay_2')} />
          <Row label={t('pa33.nhan.nhat_ky_xong')} value={t('pa33.value.chua_co_o_ban_nay_3')} />
          <Row label={t('pa33.nhan.mong_muon_con_da_gui')} value={t('pa33.value.chua_co_o_ban_nay_4')} />
        </View>
      ))}
      <Row label={t('pa33.nhan.cai_dat_du_lieu')} value={t('pa33.value.mo')} />
      <Btn label={t('pa33.nut.mo_cai_dat_du_lieu')} kind="secondary" onPress={() => router.push('/(parent)/cai-dat-du-lieu')} />
      <Note>{t('pa33.ghi_chu.lua_chon_hoi_tham_tung')}</Note>
      <Note>{t('pa33.ghi_chu.xoa_luc_nay_la_an')}</Note>
      {(home?.openDeletions ?? []).map((d) => (
        <P key={d.id} muted>
          {deletionLine(d, kids.find((c) => c.id === d.childId)?.callName)}
        </P>
      ))}
      <Btn label={t('pa33.nut.yeu_cau_xuat_du_lieu')} kind="secondary" onPress={() => router.push('/(parent)/xuat-du-lieu')} />
      <Btn label={t('pa33.nut.xoa_tai_khoan_va_du')} kind="secondary" onPress={() => router.push('/(parent)/xoa')} />
    </Screen>
  );
}
