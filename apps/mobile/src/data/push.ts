// Thông báo đẩy FCM (T3.5, F04-G07-M01): xin quyền, lấy token FCM của máy, đăng ký với máy chủ (app.push_register).
// Bản web (chỉ để thử) và bản build chưa có google-services.json (chưa nối Firebase) thì bỏ qua, không báo lỗi: nhắc cục bộ vẫn chạy.
// Token lưu cục bộ để gỡ khi đăng xuất (app.push_unregister). Token không phải bí mật đăng nhập, chỉ là địa chỉ nhận đẩy của máy.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Api } from './types';

const TOKEN_KEY = 'ppal-push-token';

/** Đăng ký token đẩy của máy cho người đang đăng nhập. Trả true nếu đã đăng ký. Không ném lỗi. */
export async function registerPush(api: Api): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    let perm = await Notifications.getPermissionsAsync();
    if (!perm.granted && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return false;
    const t = await Notifications.getDevicePushTokenAsync();
    const token = typeof t.data === 'string' ? t.data : null;
    if (!token) return false;
    await api.pushRegister(token, Platform.OS === 'ios' ? 'ios' : 'android');
    await AsyncStorage.setItem(TOKEN_KEY, token).catch(() => undefined);
    return true;
  } catch {
    return false; // chưa nối Firebase, mất mạng, máy chưa thuộc gia đình: lần mở app sau thử lại
  }
}

/** Gỡ token của máy trước khi đăng xuất. Không ném lỗi. */
export async function unregisterPush(api: Api): Promise<void> {
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (token) await api.pushUnregister(token);
  } catch {
    /* bỏ qua: máy chủ cũng tự xóa token khi mất quyền */
  }
  await AsyncStorage.removeItem(TOKEN_KEY).catch(() => undefined);
}
