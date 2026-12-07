import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { errorMessage } from '@/data/errors';
import type { Proposal } from '@/data/types';
import { useApp } from '@/state/app';
import { H1, Note, Notice, P, Screen } from '@/ui/kit';
import { ProposalCard } from '@/ui/proposal';
import { Text } from '@/ui/Text';
import { C } from '@/ui/theme';
import { t } from '@/content/cau-chu';

// PA-05 Lên kế hoạch. Vào từ ô "Kế hoạch" trong trang của con (UI-Q2).
// Hàng chờ chung đề xuất của mọi con (UI-Q5, BE-03: proposalList không truyền childId). Phần lên lịch mới chưa dựng.
export default function KeHoach() {
  const { api, home } = useApp();
  const isOwner = home?.role === 'PRIMARY';
  const [list, setList] = useState<Proposal[] | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const names = new Map((home?.children ?? []).map((c) => [c.id, c.callName]));

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      setError(null);
      api.proposalList(undefined, 'CHO_DUYET').then(
        (r) => alive && setList(r.items),
        (e) => {
          if (!alive) return;
          setList(null);
          setError(errorMessage(e));
        },
      );
      return () => {
        alive = false;
      };
    }, [api]),
  );

  return (
    <Screen>
      <H1>{t('pa05.tieu_de.len_ke_hoach')}</H1>
      <Text style={{ fontSize: 19, fontWeight: '600', color: C.text }} accessibilityRole="header">
        {t('pa05.muc.de_xuat_cho_duyet')}
      </Text>
      {list === undefined ? <P muted>{t('pa003.cau.dang_tai')}</P> : null}
      {error ? <Notice>{error}</Notice> : null}
      {list && list.length === 0 ? <P muted>{t('pa05.cau.khong_co_de_xuat_cho')}</P> : null}
      {list?.map((p) => (
        <ProposalCard
          key={p.id}
          api={api}
          proposal={p}
          childName={names.get(p.childId)}
          isOwner={isOwner}
          onChanged={(np) => setList((cur) => cur?.map((x) => (x.id === np.id ? np : x)) ?? cur)}
        />
      ))}
      <Note>{t('pa05.ghi_chu.giu_cho_pa_05_pa')}</Note>
    </Screen>
  );
}
