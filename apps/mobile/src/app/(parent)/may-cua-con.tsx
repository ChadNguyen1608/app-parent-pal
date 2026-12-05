import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { C, RADIUS } from '@/ui/theme';

import { formatDateVn } from '@/data/plan';
import type { ChildDevice, ChildDevices } from '@/data/types';
import { PIN_LENGTH } from '@/data/validate';
import { useApp } from '@/state/app';
import { Btn, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

/** Ngày giờ theo giờ Việt Nam: dd/mm/yyyy hh:mm. */
function formatDateTimeVn(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const d = new Date(ms + 7 * 3_600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

// D-80, D-83: máy đang ghép của một con (Free 1 máy, có Child License 2 máy). Owner gỡ máy được chọn bằng Parent PIN (unlink_device với p_binding).
// Gỡ máy chỉ thu hồi máy đó; hồ sơ và dữ liệu của con giữ nguyên (FR01-T10).
export default function MayCuaCon() {
  const router = useRouter();
  const { childId } = useLocalSearchParams<{ childId?: string }>();
  const { api, home, refreshHome } = useApp();
  const child = home?.children.find((c) => c.id === childId) ?? null;
  const [list, setList] = useState<ChildDevices | null>(null);
  const [picked, setPicked] = useState<ChildDevice | null>(null);
  const [pin, setPin] = useState('');
  const [done, setDone] = useState(false);
  const load = useAction();
  const act = useAction();

  const reload = useCallback(async () => {
    if (!child) return;
    await load.run(async () => setList(await api.childDevices(child.id)));
  }, [api, child, load]);

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [child?.id]);

  async function remove() {
    if (!child || !picked) return;
    const ok = await act.run(async () => {
      await api.unlinkDevice(child.id, pin, picked.epoch, picked.bindingId);
      await refreshHome().catch(() => undefined);
    });
    setPin('');
    if (ok) {
      setPicked(null);
      setDone(true);
      void reload();
    }
  }

  if (!child) {
    return (
      <Screen>
        <H1>{t('maycon.tieu_de_man')}</H1>
        <Btn label={t('maycon.nut.quay_lai')} kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }
  const full = list !== null && list.devices.length >= list.deviceMax;
  return (
    <Screen>
      <H1>{t('maycon.tieu_de.may_cua', { callName: child.callName })}</H1>
      {load.error ? <Notice>{load.error}</Notice> : null}
      {done ? <Notice kind="info">{t('maycon.thong_bao.da_go')}</Notice> : null}
      {list ? (
        <>
          <P muted>{t('maycon.cau.da_ghep', { n: list.devices.length, max: list.deviceMax })}</P>
          {list.devices.length === 0 ? <P>{t('maycon.cau.chua_co_may')}</P> : null}
          {list.devices.map((d) => (
            <View key={d.bindingId} style={s.card}>
              <Text style={s.name}>{d.deviceModel ?? t('maycon.cau.may_khong_ro')}</Text>
              <Text style={s.meta}>
                {[d.osName ? t('maycon.cau.he_dieu_hanh', { os: d.osName, version: d.osVersion ?? '' }).trim() : null, d.appVersion ? t('maycon.cau.phien_ban_app', { version: d.appVersion }) : null]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
              <Text style={s.meta}>{t('maycon.cau.may_ghep_ngay', { date: formatDateVn(d.pairedAt) })}</Text>
              <Text style={s.meta}>{d.lastActiveAt ? t('maycon.cau.dung_gan_nhat', { when: formatDateTimeVn(d.lastActiveAt) }) : t('maycon.cau.chua_dung')}</Text>
              {picked?.bindingId === d.bindingId ? (
                <>
                  <Field label={t('maycon.nhan.pin_de_go')} value={pin} onChangeText={(v) => setPin(v.replace(/\D/g, '').slice(0, PIN_LENGTH))} keyboardType="number-pad" secureTextEntry maxLength={PIN_LENGTH} />
                  {act.error ? <Notice>{act.error}</Notice> : null}
                  <Btn label={t('maycon.nut.xac_nhan_go')} onPress={remove} busy={act.busy} disabled={pin.length !== PIN_LENGTH} />
                  <Btn label={t('maycon.nut.huy')} kind="secondary" onPress={() => { setPicked(null); setPin(''); }} disabled={act.busy} />
                </>
              ) : (
                <Btn label={t('maycon.nut.go_may')} kind="secondary" onPress={() => { setPicked(d); setDone(false); setPin(''); }} />
              )}
            </View>
          ))}
          {full ? <P muted>{t('maycon.cau.du_may', { max: list.deviceMax })}</P> : null}
          {list.deviceMax <= 1 ? <P muted>{t('maycon.cau.goi_free_1_may')}</P> : null}
          {!full && child.hasDevice ? (
            <Btn label={t('maycon.nut.ghep_them')} onPress={() => router.push({ pathname: '/(parent)/ghep-qr', params: { childId: child.id } })} />
          ) : null}
        </>
      ) : null}
      <Btn label={t('maycon.nut.quay_lai')} kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderColor: C.border, borderRadius: RADIUS.card, backgroundColor: C.surface, padding: 14, gap: 8 },
  name: { fontSize: 17, fontWeight: '600' },
  meta: { fontSize: 14, color: C.textSecondary },
});
