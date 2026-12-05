import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';

import { BACKEND } from '@/config';
import { AppProvider } from '@/state/app';
import { Center, H1, P } from '@/ui/kit';
import { t } from '@/content/cau-chu';

export default function RootLayout() {
  // Font Inter đóng gói trong app (không tải mạng). Lỗi nạp font thì vẫn mở app bằng font hệ thống.
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  if (!fontsLoaded && !fontError) return null;
  if (BACKEND === 'missing') {
    return (
      <Center>
        <H1>{t('goc.tieu_de.chua_cau_hinh')}</H1>
        <P>{t('goc.doan.thieu_expo_public_supabase_url')}</P>
      </Center>
    );
  }
  return (
    <AppProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AppProvider>
  );
}
