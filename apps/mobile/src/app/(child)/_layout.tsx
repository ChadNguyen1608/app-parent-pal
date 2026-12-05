import { Redirect, Stack } from 'expo-router';

import { useApp } from '@/state/app';
import { STACK_OPTIONS } from '@/ui/nav-style';
import { Btn, Center, H1, P } from '@/ui/kit';
import { APP_VARIANT } from '@/variant';
import { t } from '@/content/cau-chu';

// D-79: mọi gói đều dùng được máy con; chỉ tạm dừng khi cả nhà tạm dừng.
// Cổng theo giai đoạn ghép. Chưa ghép: chỉ CA-01, CA-02 (không thấy chương trình của phụ huynh).
// D-75: không có nút "Con cần giúp đỡ"; mọi vấn đề của con đi qua bố mẹ ("Báo bố mẹ ngay").
export default function ChildLayout() {
  const { childStage, paused, retryChild } = useApp();
  if (APP_VARIANT !== 'child') return <Redirect href="/" />;
  if (childStage === 'offline') {
    // AUTH-08 (D-83): mất mạng không phải "chưa ghép"; giữ phiên, cho thử lại.
    return (
      <Center>
        <H1>{t('ca_layout.tieu_de.chua_ket_noi')}</H1>
        <P>{t('ca_layout.doan.chua_ket_noi')}</P>
        <Btn label={t('ca_layout.nut.thu_lai')} onPress={retryChild} />
      </Center>
    );
  }
  if (childStage === 'loading') {
    return (
      <Center>
        <P muted>{t('ca_layout.doan.dang_mo')}</P>
      </Center>
    );
  }
  return (
    <Stack screenOptions={STACK_OPTIONS}>
      <Stack.Protected guard={childStage === 'unpaired'}>
        <Stack.Screen name="chao" options={{ title: 'Parent-Pal' }} />
        <Stack.Screen name="ma-ghep" options={{ title: t('ca02.tieu_de_man') }} />
        <Stack.Screen name="quet-qr" options={{ title: t('ca02qr.tieu_de_man') }} />
      </Stack.Protected>
      <Stack.Protected guard={childStage === 'justPaired'}>
        <Stack.Screen name="ghep-xong" options={{ title: t('ca03.tieu_de_man') }} />
      </Stack.Protected>
      <Stack.Protected guard={childStage === 'intro' || childStage === 'ready'}>
        <Stack.Screen name="bo-me-thay" options={{ title: t('ca16.tieu_de_man') }} />
      </Stack.Protected>
      <Stack.Protected guard={childStage === 'ready' && paused}>
        <Stack.Screen name="tam-dung" options={{ title: t('ca18.tieu_de_man') }} />
      </Stack.Protected>
      <Stack.Protected guard={childStage === 'ready' && !paused}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="bao-bo-me" options={{ title: t('ca21.tieu_de_man') }} />
        <Stack.Screen name="cai-dat" options={{ title: t('ca11.tieu_de_man') }} />
        <Stack.Screen name="nhap-pin" options={{ title: t('ca12.tieu_de_man') }} />
      </Stack.Protected>
    </Stack>
  );
}
