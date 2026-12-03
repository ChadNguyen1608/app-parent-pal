import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AUTH_CALLBACK_PATH } from '@/data/auth-link';
import { OTP_LENGTH, OTP_RESEND_SECONDS, OTP_TTL_MINUTES, checkEmail, checkOtp } from '@/data/validate';
import { useApp } from '@/state/app';
import { Btn, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// PA-01 Đăng ký / Đăng nhập (D-49, D-85): email nhận mã 6 số, không mật khẩu, không Guest. Người mới và người cũ dùng cùng một luồng.
// Phải xác minh mới dùng app. Mã hết hạn sau OTP_TTL_MINUTES phút; gửi lại sau OTP_RESEND_SECONDS giây (máy chủ cũng chặn).
export default function DangNhap() {
  const { api, linkError, clearLinkError } = useApp();
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [sentNote, setSentNote] = useState<string | null>(null);
  const [wait, setWait] = useState(0); // số giây còn phải chờ trước khi gửi lại mã
  const send = useAction();
  const verify = useAction();

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  async function sendCode() {
    const bad = checkEmail(email);
    setFieldError(bad);
    if (bad) return;
    clearLinkError();
    const ok = await send.run(() => api.auth.sendEmailOtp(email, Linking.createURL(AUTH_CALLBACK_PATH)));
    if (ok) {
      setToken('');
      setSentNote(`${t('pa01.cau.minh_da_gui_ma_so', { otpLength: OTP_LENGTH, email: email.trim() })} ${t('pa01.cau.ma_dung_duoc_trong', { phut: OTP_TTL_MINUTES })}`);
      setWait(OTP_RESEND_SECONDS);
      setStep('otp');
    }
  }

  async function checkCode() {
    const bad = checkOtp(token);
    setFieldError(bad);
    if (bad) return;
    // Thành công: phiên đổi, cổng ở _layout tự chuyển màn.
    await verify.run(async () => {
      await api.auth.verifyEmailOtp(email, token);
    });
  }

  return (
    <Screen>
      <H1>{t('pa01.tieu_de.chao_ban')}</H1>
      {linkError ? <Notice>{linkError}</Notice> : null}
      {step === 'email' ? (
        <>
          <P>{t('pa01.doan.parent_pal_giup_bo_me')}</P>
          <Field
            label={t('pa01.nhan.email_cua_ban')}
            hint={t('pa01.huong_dan.minh_se_gui_mot_ma')}
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setFieldError(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            error={fieldError}
          />
          {send.error ? <Notice>{send.error}</Notice> : null}
          <Btn label={t('pa01.nut.gui_ma_cho_minh')} onPress={sendCode} busy={send.busy} />
        </>
      ) : (
        <>
          {sentNote ? <Notice kind="info">{sentNote}</Notice> : null}
          <Field
            label={t('pa01.nhan.ma_so', { otpLength: OTP_LENGTH })}
            value={token}
            onChangeText={(t) => {
              setToken(t.replace(/\D/g, '').slice(0, OTP_LENGTH));
              setFieldError(null);
            }}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            error={fieldError}
          />
          {verify.error ? <Notice>{verify.error}</Notice> : null}
          <Btn label={t('pa01.nut.xac_nhan')} onPress={checkCode} busy={verify.busy} />
          <View style={{ gap: 10 }}>
            <Btn
              label={wait > 0 ? t('pa01.nut.gui_lai_ma_sau', { giay: wait }) : t('pa01.nut.gui_lai_ma')}
              kind="secondary"
              onPress={sendCode}
              busy={send.busy}
              disabled={wait > 0}
            />
            <Btn
              label={t('pa01.nut.doi_email')}
              kind="secondary"
              onPress={() => {
                setStep('email');
                setSentNote(null);
                setFieldError(null);
                verify.setError(null);
              }}
            />
          </View>
          {send.error ? <Notice>{send.error}</Notice> : null}
        </>
      )}
    </Screen>
  );
}
