import { Redirect, Stack } from 'expo-router';

import { useApp } from '@/state/app';
import { STACK_OPTIONS } from '@/ui/nav-style';
import { Center, P } from '@/ui/kit';
import { APP_VARIANT } from '@/variant';
import { t } from '@/content/cau-chu';

// Cổng theo trạng thái: chưa đăng nhập chỉ thấy PA-01; chưa đồng ý Điều khoản (D-76) chỉ thấy màn thỏa thuận; chưa có hộ/con chỉ thấy bước bắt đầu (đồng ý ghi mặc định lúc tạo con, D-73); xong mới vào khung chính.
export default function ParentLayout() {
  const { parentStage } = useApp();
  if (APP_VARIANT !== 'parent') return <Redirect href="/" />;
  if (parentStage === 'loading') {
    return (
      <Center>
        <P muted>{t('pa_layout.doan.dang_mo')}</P>
      </Center>
    );
  }
  return (
    <Stack screenOptions={STACK_OPTIONS}>
      <Stack.Protected guard={parentStage === 'out'}>
        <Stack.Screen name="dang-nhap" options={{ title: t('pa01.tieu_de_man'), headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={parentStage === 'needTerms'}>
        <Stack.Screen name="thoa-thuan" options={{ title: t('thoa_thuan.tieu_de_man'), headerBackVisible: false }} />
      </Stack.Protected>
      <Stack.Protected guard={parentStage === 'needHome'}>
        <Stack.Screen name="bat-dau" options={{ title: t('pa04.tieu_de_man') }} />
      </Stack.Protected>
      <Stack.Protected guard={parentStage === 'frozen'}>
        <Stack.Screen name="tam-khoa" options={{ title: t('pa39.tieu_de_man'), headerBackVisible: false }} />
      </Stack.Protected>
      <Stack.Protected guard={parentStage === 'closing'}>
        <Stack.Screen name="dang-xoa" options={{ title: t('dangxoa.tieu_de_man'), headerBackVisible: false }} />
      </Stack.Protected>
      <Stack.Protected guard={parentStage === 'ready'}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="quyen-rieng-tu" options={{ title: t('pa32.tieu_de_man') }} />
        <Stack.Screen name="cai-dat-du-lieu" options={{ title: t('cdl.tieu_de_man') }} />
        <Stack.Screen name="suc-khoe" options={{ title: t('pa06.tieu_de_man') }} />
        <Stack.Screen name="thong-bao" options={{ title: t('pa15.tieu_de_man') }} />
        <Stack.Screen name="du-lieu" options={{ title: t('pa33.tieu_de_man') }} />
        <Stack.Screen name="xuat-du-lieu" options={{ title: t('pa34.tieu_de_man') }} />
        <Stack.Screen name="xoa" options={{ title: t('pa35.tieu_de_man') }} />
        <Stack.Screen name="ghep-may" options={{ title: t('pa13.tieu_de_man') }} />
        <Stack.Screen name="ghep-qr" options={{ title: t('pa13qr.tieu_de_man') }} />
        <Stack.Screen name="may-cua-con" options={{ title: t('maycon.tieu_de_man') }} />
        <Stack.Screen name="can-goi" options={{ title: t('cangoi.tieu_de_man') }} />
        <Stack.Screen name="license" options={{ title: t('license.tieu_de_man') }} />
        <Stack.Screen name="dat-pin" options={{ title: t('pa14.tieu_de_man') }} />
        <Stack.Screen name="phien" options={{ title: t('pa38.tieu_de_man') }} />
        <Stack.Screen name="pal" options={{ title: t('pa22.tieu_de_man') }} />
        <Stack.Screen name="ke-hoach" options={{ title: t('pa05.tieu_de.len_ke_hoach') }} />
        <Stack.Screen name="bao-cao" options={{ title: t('pa21.tieu_de.tuan_qua') }} />
        <Stack.Screen name="con/[childId]" options={{ title: '' }} />
        <Stack.Screen name="nguoi-lon" options={{ title: t('nguoilon.tieu_de_man') }} />
      </Stack.Protected>
    </Stack>
  );
}
