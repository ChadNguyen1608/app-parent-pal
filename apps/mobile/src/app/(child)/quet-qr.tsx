import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { errorMessage } from '@/data/errors';
import { useApp } from '@/state/app';
import { Btn, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

type Asking = { adultCallName: string };

// CA-02 (D-80, ID-01): máy con quét QR bố mẹ tạo. Quét đúng thì máy chủ tạo yêu cầu chờ; máy hỏi "Kết nối với [tên]?" (AD-11) như khi ghép bằng mã.
// Bản web (chỉ dùng để thử) không có camera: hiện ô dán nội dung mã. Bản Android dùng camera (expo-camera), chỉ nhận mã QR.
export default function QuetQr() {
  const router = useRouter();
  const { api, session, onPaired, startNewPairing } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answering, setAnswering] = useState(false);
  const [typed, setTyped] = useState('');
  const busy = useRef(false); // camera báo cùng một mã nhiều lần liên tiếp: chỉ gửi một lần

  async function submit(content: string) {
    if (busy.current || !content.trim()) return;
    busy.current = true;
    setChecking(true);
    setError(null);
    setNote(null);
    try {
      if (!session) await api.auth.signInAnonymously();
      await startNewPairing();
      const r = await api.pairQrRedeem(content);
      if (r.state === 'CHO_XAC_MINH') {
        setNote(t('ca02qr.thong_bao.cho_xac_minh'));
        return;
      }
      const p = await api.pairPending();
      if (p.pending) setAsking({ adultCallName: p.adultCallName });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setChecking(false);
      busy.current = false;
    }
  }

  async function accept() {
    if (answering) return;
    setAnswering(true);
    setError(null);
    try {
      onPaired(await api.pairAccept());
    } catch (e) {
      setError(errorMessage(e));
      setAsking(null);
    } finally {
      setAnswering(false);
    }
  }

  async function decline() {
    if (answering) return;
    setAnswering(true);
    try {
      await api.pairDecline();
      setAsking(null);
      setNote(t('ca02.cau.con_da_chon_khong_ket'));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setAnswering(false);
    }
  }

  if (asking) {
    return (
      <Screen big>
        <H1>{t('ca02.tieu_de.ket_noi_voi', { adultCallName: asking.adultCallName })}</H1>
        <P big>{t('ca02qr.doan.vua_tao_ma', { adultCallName: asking.adultCallName })}</P>
        {error ? <Notice>{error}</Notice> : null}
        <Btn big label={t('ca02.nut.dong_y')} onPress={() => void accept()} busy={answering} />
        <Btn big kind="secondary" label={t('ca02.nut.khong')} onPress={() => void decline()} disabled={answering} />
      </Screen>
    );
  }

  const web = Platform.OS === 'web';
  return (
    <Screen big>
      <H1>{t('ca02qr.tieu_de.quet_ma')}</H1>
      <P big>{t('ca02qr.doan.huong_dan')}</P>
      {web ? (
        <>
          <Field label={t('ca02qr.nhan.dan_ma')} value={typed} onChangeText={setTyped} autoCapitalize="none" autoCorrect={false} />
          <Btn big label={t('ca02qr.nut.gui_ma')} onPress={() => void submit(typed)} busy={checking} disabled={!typed.trim()} />
        </>
      ) : !permission ? null : permission.granted ? (
        <View style={s.camBox}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={checking || error ? undefined : ({ data }) => void submit(data)}
          />
        </View>
      ) : (
        <>
          <P big>{permission.canAskAgain ? t('ca02qr.doan.can_camera') : t('ca02qr.thong_bao.camera_bi_tu_choi')}</P>
          {permission.canAskAgain ? <Btn big label={t('ca02qr.nut.cho_phep_camera')} onPress={() => void requestPermission()} /> : null}
        </>
      )}
      {checking ? <P muted>{t('ca02qr.cau.dang_kiem_tra')}</P> : null}
      {note ? <Notice kind="info">{note}</Notice> : null}
      {error ? (
        <>
          <Notice>{error}</Notice>
          {!web ? <Btn big kind="secondary" label={t('ca02qr.nut.quet_lai')} onPress={() => setError(null)} /> : null}
        </>
      ) : null}
      <Btn kind="secondary" label={t('ca02qr.nut.dung_ma_6_so')} onPress={() => router.replace('/(child)/ma-ghep')} />
      <Btn kind="secondary" label={t('ca02.nut.quay_lai')} onPress={() => router.back()} />
    </Screen>
  );
}

const s = StyleSheet.create({
  camBox: { width: '100%', aspectRatio: 1, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' },
});
