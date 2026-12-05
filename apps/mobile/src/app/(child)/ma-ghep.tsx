import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';

import type { PairCode } from '@/data/types';
import { errorMessage } from '@/data/errors';
import { useApp } from '@/state/app';
import { Btn, COLORS, H1, Notice, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

const POLL_MS = 4000;

type Asking = { adultCallName: string };

// CA-02 Mã ghép: mã cỡ lớn, dùng một lần. Máy con hỏi máy chủ (pair_pending) xem bố mẹ đã nhập mã chưa.
// Khi có yêu cầu: "Kết nối với [tên]? Đồng ý / Không" (AD-11). Đồng ý -> pair_accept (lưu binding_epoch); Không -> pair_decline.
export default function MaGhep() {
  const router = useRouter();
  const { api, onPaired } = useApp();
  const [code, setCode] = useState<PairCode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [expired, setExpired] = useState(false);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answering, setAnswering] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const alive = useRef(true);
  const inFlight = useRef(false);
  const askingRef = useRef<Asking | null>(null);
  askingRef.current = asking;

  const newCode = useCallback(async () => {
    setError(null);
    setExpired(false);
    setAsking(null);
    setCode(null);
    try {
      const c = await api.pairCodeCreate();
      if (alive.current) setCode(c);
    } catch (e) {
      if (alive.current) setError(errorMessage(e));
    }
  }, [api]);

  const check = useCallback(
    async (manual: boolean) => {
      if (inFlight.current) return;
      inFlight.current = true;
      if (manual) {
        setChecking(true);
        setNote(null);
      }
      try {
        const r = await api.pairPending();
        if (!alive.current) return;
        if (r.pending) {
          setAsking({ adultCallName: r.adultCallName });
        } else if (askingRef.current) {
          // Yêu cầu đang hỏi đã biến mất (hết hạn hoặc bố mẹ thay yêu cầu): lấy mã mới.
          setNote(t('ca02.cau.yeu_cau_ket_noi_da'));
          void newCode();
        } else if (manual) {
          setNote(t('ca02.cau.bo_me_chua_nhap_ma'));
        }
      } catch (e) {
        if (alive.current && manual) setError(errorMessage(e));
      } finally {
        inFlight.current = false;
        if (alive.current) setChecking(false);
      }
    },
    [api, newCode],
  );

  async function accept() {
    if (answering) return;
    setAnswering(true);
    setError(null);
    try {
      onPaired(await api.pairAccept());
    } catch (e) {
      if (!alive.current) return;
      // Quá hạn (ok=false, NOT_FOUND) hoặc yêu cầu không còn: báo rồi lấy mã mới.
      setError(errorMessage(e));
      void newCode();
    } finally {
      if (alive.current) setAnswering(false);
    }
  }

  async function decline() {
    if (answering) return;
    setAnswering(true);
    setError(null);
    try {
      await api.pairDecline();
      if (alive.current) {
        setNote(t('ca02.cau.con_da_chon_khong_ket'));
        void newCode();
      }
    } catch (e) {
      if (alive.current) setError(errorMessage(e));
    } finally {
      if (alive.current) setAnswering(false);
    }
  }

  useEffect(() => {
    alive.current = true;
    void newCode();
    return () => {
      alive.current = false;
    };
  }, [newCode]);

  // Thăm dò khi đã có mã (kể cả khi đang hỏi, để biết yêu cầu hết hạn).
  useEffect(() => {
    if (!code) return;
    const t = setInterval(() => {
      if (!askingRef.current && code.expiresAt && Date.parse(code.expiresAt) <= Date.now()) setExpired(true);
      else void check(false);
    }, POLL_MS);
    return () => clearInterval(t);
  }, [code, check]);

  if (asking) {
    return (
      <Screen big>
        <H1>{t('ca02.tieu_de.ket_noi_voi', { adultCallName: asking.adultCallName })}</H1>
        <P big>{t('ca02.doan.vua_nhap_ma_cua_con', { adultCallName: asking.adultCallName })}</P>
        {error ? <Notice>{error}</Notice> : null}
        <Btn big label={t('ca02.nut.dong_y')} onPress={() => void accept()} busy={answering} />
        <Btn big kind="secondary" label={t('ca02.nut.khong')} onPress={() => void decline()} disabled={answering} />
      </Screen>
    );
  }

  return (
    <Screen big>
      <H1>{t('ca02.tieu_de.ma_cua_con')}</H1>
      <P big>{t('ca02.doan.dua_ma_nay_cho_bo')}</P>
      <View style={s.codeBox} accessibilityLabel={code ? t('ca02.nhan_doc.ma_ghep', { code: code.code.split('').join(' ') }) : t('ca02.nhan_doc.dang_lay_ma')}>
        <Text style={s.code} selectable={false}>
          {code && !expired ? code.code.split('').join(' ') : '· · · · · ·'}
        </Text>
      </View>
      {expired ? <Notice>{t('ca02.thong_bao.ma_het_han_roi_con')}</Notice> : null}
      {note ? <Notice kind="info">{note}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}
      <Btn big label={t('ca02.nut.bo_me_da_nhap')} onPress={() => void check(true)} busy={checking} disabled={!code || expired} />
      <Btn big kind="secondary" label={t('ca02.nut.lay_ma_moi')} onPress={() => void newCode()} />
      <Btn kind="secondary" label={t('ca02.nut.quay_lai')} onPress={() => router.back()} />
    </Screen>
  );
}

const s = StyleSheet.create({
  codeBox: { borderWidth: 2, borderColor: COLORS.primary, borderRadius: 16, paddingVertical: 24, alignItems: 'center', backgroundColor: COLORS.bgSoft },
  code: { fontSize: 52, fontWeight: '800', letterSpacing: 4, color: COLORS.text },
});
