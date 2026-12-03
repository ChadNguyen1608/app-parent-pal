import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { toApiError } from '@/data/errors';
import { checkCallName } from '@/data/validate';
import { useApp } from '@/state/app';
import { Btn, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

// D-86: người lớn chưa thuộc gia đình nào tham gia FamilySpace đã có. Cách chính: quét QR trên máy của người quản lý (Owner).
// Dự phòng: nhập mã 6 số Owner đọc cho. Vào ngay với vai Guardian (không chờ duyệt). Bản web (chỉ để thử) không có camera: dán nội dung mã.
export function GuardianJoin({ onBack }: { onBack: () => void }) {
  const { api, refreshHome, refreshTerms } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [mode, setMode] = useState<'qr' | 'code'>('qr');
  const [typed, setTyped] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sending = useRef(false); // camera báo cùng một mã nhiều lần liên tiếp: chỉ gửi một lần

  async function submit(secret: string) {
    const bad = checkCallName(name, t('pa04.cau.cach_ban_muon_duoc_goi'));
    setNameError(bad);
    if (bad || sending.current || !secret.trim()) return;
    sending.current = true;
    setBusy(true);
    setError(null);
    try {
      await api.guardianJoin(secret, name);
      await refreshHome(); // cổng ở _layout tự chuyển vào khung chính
    } catch (e) {
      const err = toApiError(e);
      if (err.code === 'TERMS_REQUIRED') await refreshTerms().catch(() => undefined);
      setError(err.userMessage);
    } finally {
      setBusy(false);
      sending.current = false;
    }
  }

  const web = Platform.OS === 'web';
  return (
    <Screen>
      <H1>{t('pa04.tieu_de.tham_gia_familyspace')}</H1>
      <P>{t('pa04.doan.tham_gia_huong_dan')}</P>
      <Field label={t('pa04.nhan.cach_goi_ban')} value={name} onChangeText={(v) => { setName(v); setNameError(null); }} autoCapitalize="words" error={nameError} />
      {mode === 'qr' ? (
        <>
          <P>{t('pa04.doan.quet_qr_cua_owner')}</P>
          {web ? (
            <>
              <Field label={t('pa04.nhan.dan_ma_qr')} value={typed} onChangeText={setTyped} autoCapitalize="none" autoCorrect={false} />
              <Btn label={t('pa04.nut.tham_gia')} onPress={() => void submit(typed)} busy={busy} disabled={!typed.trim()} />
            </>
          ) : !permission ? null : permission.granted ? (
            <View style={s.camBox}>
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={busy || error ? undefined : ({ data }) => void submit(data)}
              />
            </View>
          ) : (
            <>
              <P>{permission.canAskAgain ? t('pa04.doan.can_camera') : t('pa04.thong_bao.camera_bi_tu_choi')}</P>
              {permission.canAskAgain ? <Btn label={t('pa04.nut.cho_phep_camera')} onPress={() => void requestPermission()} /> : null}
            </>
          )}
          <Btn label={t('pa04.nut.dung_ma_6_so')} kind="secondary" onPress={() => { setMode('code'); setError(null); }} />
        </>
      ) : (
        <>
          <Field
            label={t('pa04.nhan.ma_moi_6_so')}
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
          />
          <Btn label={t('pa04.nut.tham_gia')} onPress={() => void submit(code)} busy={busy} disabled={code.length !== 6} />
          <Btn label={t('pa04.nut.quet_qr')} kind="secondary" onPress={() => { setMode('qr'); setError(null); }} />
        </>
      )}
      {busy ? <P muted>{t('pa04.cau.dang_kiem_tra')}</P> : null}
      {error ? (
        <>
          <Notice>{error}</Notice>
          {mode === 'qr' && !web ? <Btn label={t('pa04.nut.quet_lai')} kind="secondary" onPress={() => setError(null)} /> : null}
        </>
      ) : null}
      <Btn label={t('pa04.nut.quay_lai')} kind="secondary" onPress={onBack} disabled={busy} />
    </Screen>
  );
}

const s = StyleSheet.create({
  camBox: { width: '100%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' },
});
