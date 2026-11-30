import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { useApp } from '@/state/app';
import { Btn } from '@/ui/kit';
import { Placeholder } from '@/ui/Placeholder';
import { t } from '@/content/cau-chu';

export default function Screen() {
  const router = useRouter();
  const { api } = useApp();
  // Lối vào Pal (PA-22) chỉ hiện khi cờ pal_enabled bật (D-69). Lỗi hỏi trạng thái thì ẩn, không chặn màn.
  const [palOn, setPalOn] = useState(false);
  useFocusEffect(
    useCallback(() => {
      api.palQuota().then(
        (q) => setPalOn(q.state !== 'OFF' && q.state !== 'NO_HOUSEHOLD'),
        () => setPalOn(false),
      );
    }, [api]),
  );
  return (
    <Placeholder title={t('pa05.tieu_de.len_ke_hoach')} note={t('pa05.ghi_chu.giu_cho_pa_05_pa')}>
      {palOn ? <Btn label={t('pa05.nut.tro_chuyen_voi_pal')} onPress={() => router.push('/(parent)/pal')} /> : null}
    </Placeholder>
  );
}
