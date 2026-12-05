import { Stack } from 'expo-router';

import { STACK_OPTIONS } from '@/ui/nav-style';

// Nhánh Trang chủ: trang của con (PA-003) nằm trong tab Trang chủ, giữ thanh tab và tab Trang chủ đang chọn (HF-02).
export default function TrangChuStack() {
  return <Stack screenOptions={{ ...STACK_OPTIONS, headerShown: false }} />;
}
