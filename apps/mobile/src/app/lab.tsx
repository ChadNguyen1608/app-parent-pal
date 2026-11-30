import { Redirect, Stack } from 'expo-router';

import { LabScreen } from '@/lab/LabScreen';
import { LAB_ENABLED } from '@/variant';
import { t } from '@/content/cau-chu';

export default function Lab() {
  if (!LAB_ENABLED) return <Redirect href="/" />;
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('lab_man.tieu_de.do_nhac_gio') }} />
      <LabScreen />
    </>
  );
}
