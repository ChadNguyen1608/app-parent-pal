// Text dùng chung: mặc định font Inter và màu chữ chính; chọn tệp font theo fontWeight
// (Android không tự in đậm font tự nạp). Dùng thay cho Text của react-native trong mọi màn.
import { StyleSheet, Text as RNText, type TextProps } from 'react-native';

import { C, fontFor } from './theme';

export function Text({ style, ...rest }: TextProps) {
  const flat = StyleSheet.flatten(style) ?? {};
  const fontFamily = flat.fontFamily ?? fontFor(flat.fontWeight);
  return <RNText {...rest} style={[base.text, style, { fontFamily, fontWeight: undefined }]} />;
}

const base = StyleSheet.create({ text: { color: C.text } });
