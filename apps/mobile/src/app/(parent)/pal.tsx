import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';

import { errorMessage } from '@/data/errors';
import type { PalMessage, PalQuota } from '@/data/types';
import { uuidv4 } from '@/data/uuid';
import { useApp } from '@/state/app';
import { useAction } from '@/ui/useAction';
import { Btn, COLORS, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { t } from '@/content/cau-chu';

/** Độ dài tối đa một câu hỏi; khớp private.params pal_max_question_chars (CHUA_CHOT) ở backend. */
export const PAL_MAX_CHARS = 2000;

// Câu chữ tạm, chờ chủ sản phẩm duyệt (xem báo cáo giao việc D-69).
export const PAL_TEXT = {
  title: t('pa22.tieu_de.tro_chuyen_voi_pal'),
  intro:
    t('pa22.gioi_thieu.pal_la_nguoi_ban_dong') +
    t('pa22.gioi_thieu.neu_dang_khan_cap_ban'),
  privacy: t('pa22.rieng_tu.cuoc_tro_chuyen_nay_chi'),
  empty: t('pa22.rong.ban_muon_ke_gi_voi'),
  inputLabel: t('pa22.input_label.nhan_cho_pal'),
  send: t('pa22.nut_gui.gui'),
  sending: t('pa22.dang_gui.pal_dang_nghi'),
  remaining: (n: number) => t('pa22.cau.hom_nay_ban_con_luot', { n }),
  noMore: t('pa22.no_more.hom_nay_ban_da_dung'),
  off: t('pa22.off.tinh_nang_tro_chuyen_voi'),
  locked: t('pa22.locked.pal_dang_tam_dung_minh'),
  frozen: t('pa22.frozen.gia_dinh_dang_tam_dung'),
  noConsent: t('pa22.no_consent.ban_can_dong_y_cho'),
  busy: t('pa22.busy.pal_dang_ban_ban_thu'),
  rate: t('pa22.rate.ban_nhan_hoi_nhanh_cho'),
  noHousehold: t('pa22.no_household.ban_can_tao_gia_dinh'),
  notOwner: t('pa22.not_owner.chi_owner'),
  safetyTag: t('pa22.safety_tag.thong_tin_ho_tro'),
} as const;

/** Lời hiện thay ô nhập khi chưa gửi được; null nghĩa là gửi được. */
export function palBlockedText(q: PalQuota | null): string | null {
  if (!q) return null;
  switch (q.state) {
    case 'OK': return null;
    case 'OFF': return PAL_TEXT.off;
    case 'LOCKED': return PAL_TEXT.locked;
    case 'FROZEN': return PAL_TEXT.frozen;
    case 'NO_CONSENT': return PAL_TEXT.noConsent;
    case 'NO_HOUSEHOLD': return PAL_TEXT.noHousehold;
    case 'NOT_OWNER': return PAL_TEXT.notOwner;
    case 'QUOTA': return PAL_TEXT.noMore;
    case 'TOKENS': return PAL_TEXT.noMore;
    case 'BUSY': return PAL_TEXT.busy;
    case 'RATE': return PAL_TEXT.rate;
  }
}

// PA-22: Trò chuyện với Pal (D-69). Lớp an toàn và việc gọi AI nằm ở Edge Function pal-chat; app chỉ gửi chữ và hiện trả lời.
export default function Pal() {
  const { api } = useApp();
  const [quota, setQuota] = useState<PalQuota | null>(null);
  const [messages, setMessages] = useState<PalMessage[]>([]);
  const [conv, setConv] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);
  const send = useAction();
  // Giữ khóa idempotent cho đến khi gửi xong, để bấm lại sau lỗi mạng không tính thêm một lượt.
  const pending = useRef<{ text: string; key: string } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        try {
          const q = await api.palQuota();
          if (!alive) return;
          setQuota(q);
          setLoadError(null);
          if (q.state === 'OFF' || q.state === 'NO_HOUSEHOLD') return;
          const h = await api.palHistory();
          if (!alive) return;
          setConv(h.conversationId);
          setMessages(h.messages);
        } catch (e) {
          if (alive) setLoadError(errorMessage(e));
        }
      })();
      return () => {
        alive = false;
      };
    }, [api]),
  );

  const blocked = palBlockedText(quota);
  const canSend = quota !== null && blocked === null && text.trim() !== '' && text.length <= PAL_MAX_CHARS;

  const onSend = () => {
    const msg = text.trim();
    if (!msg) return;
    if (!pending.current || pending.current.text !== msg) pending.current = { text: msg, key: uuidv4() };
    const p = pending.current;
    void send.run(async () => {
      const r = await api.palSend({ message: p.text, conversationId: conv, idempotencyKey: p.key });
      pending.current = null;
      setConv(r.conversationId);
      const at = new Date().toISOString();
      setMessages((m) => [
        ...m,
        { id: `u-${p.key}`, role: 'user', content: p.text, flags: [], createdAt: at },
        { id: `a-${p.key}`, role: 'assistant', content: r.reply, flags: r.flags, createdAt: at },
      ]);
      setText('');
      setQuota((q) => (q ? { ...q, remaining: r.remaining, state: r.state } : q));
    });
  };

  return (
    <Screen>
      <H1>{PAL_TEXT.title}</H1>
      <Notice kind="info">{PAL_TEXT.intro}</Notice>
      <P muted>{PAL_TEXT.privacy}</P>
      {loadError ? <Notice>{loadError}</Notice> : null}
      {quota?.remaining !== null && quota?.remaining !== undefined && quota.state === 'OK' ? <P>{PAL_TEXT.remaining(quota.remaining)}</P> : null}
      {messages.length === 0 && !loadError ? <P muted>{PAL_TEXT.empty}</P> : null}
      {messages.map((m) => (
        <View key={m.id} style={[s.bubble, m.role === 'user' ? s.mine : s.pal]} accessibilityLabel={m.role === 'user' ? t('pa22.nhan_doc.ban', { content: m.content }) : `Pal: ${m.content}`}>
          <Text style={s.who}>{m.role === 'user' ? t('pa22.chu.ban') : t('pa22.chu.pal')}</Text>
          <Text style={s.body}>{m.content}</Text>
          {m.role === 'assistant' && m.flags.some((f) => f.startsWith('EMERGENCY')) ? <Text style={s.tag}>{PAL_TEXT.safetyTag}</Text> : null}
        </View>
      ))}
      {send.busy ? <P muted>{PAL_TEXT.sending}</P> : null}
      {send.error ? <Notice>{send.error}</Notice> : null}
      {blocked ? (
        <Notice kind="info">{blocked}</Notice>
      ) : (
        <>
          <Field label={PAL_TEXT.inputLabel} value={text} onChangeText={setText} multiline maxLength={PAL_MAX_CHARS} editable={!send.busy} style={s.input} />
          <Btn label={PAL_TEXT.send} onPress={onSend} busy={send.busy} disabled={!canSend} />
        </>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  bubble: { borderRadius: 12, padding: 12, gap: 4, maxWidth: '92%' },
  mine: { alignSelf: 'flex-end', backgroundColor: COLORS.bgSoft },
  pal: { alignSelf: 'flex-start', borderWidth: 1, borderColor: COLORS.line },
  who: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  body: { fontSize: 17, lineHeight: 24, color: COLORS.text },
  tag: { fontSize: 13, color: COLORS.danger, fontWeight: '700' },
  input: { minHeight: 96, textAlignVertical: 'top', paddingVertical: 10 },
});
