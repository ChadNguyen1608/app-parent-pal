// Nơi lưu phiên đăng nhập Supabase (D-83, Child App Auth V1.0: SES-08, SES-09, INS-01..07).
//
// 1. Phiên được MÃ HÓA (AES-256-CTR, aes-js). Khóa ngẫu nhiên nằm trong SecureStore (Keychain iOS / Keystore Android) với chế độ
//    "chỉ máy này" (không theo sao lưu iCloud). Bản mã nằm ở AsyncStorage (SecureStore giới hạn dung lượng, phiên lớn hơn).
//    Đây là cách Supabase hướng dẫn cho Expo. Thiếu khóa hoặc giải mã hỏng thì coi như không có phiên.
// 2. App con: nhận ra BẢN CÀI MỚI. installation_id ghi ở cả SecureStore ("chỉ máy này") và AsyncStorage. Hai bản không khớp nghĩa là
//    vừa cài lại (iOS còn sót Keychain, INS-07) hoặc dữ liệu app được khôi phục sang máy khác (SES-09). Khi đó xóa sạch dữ liệu cục bộ
//    (phiên cũ, cờ đã ghép) rồi tạo installation_id mới: máy phải ghép lại (INS-06). Không bao giờ dùng lại phiên cũ.
//    Android: app con đã tắt Auto Backup (app.config.ts), cài lại thì cả hai bản đều mất, cũng ra "bản cài mới".
import AsyncStorage from '@react-native-async-storage/async-storage';
import aesjs from 'aes-js';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

import { decrypt, encrypt } from './session-crypto';

const OPTS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
export const INSTALLATION_KEY = 'ppal.installation_id';
/** Tên khóa phiên của supabase-js (đặt cố định ở createClient để biết chắc khóa nào cần xóa trong Keychain). */
export const SESSION_STORAGE_KEY = 'ppal-auth';
const SESSION_KEYS = [SESSION_STORAGE_KEY, `${SESSION_STORAGE_KEY}-code-verifier`, `${SESSION_STORAGE_KEY}-user`];

/** Tên khóa SecureStore hợp lệ (chỉ chữ, số, '.', '-', '_'). */
const keyName = (k: string) => `ppal.k.${k.replace(/[^A-Za-z0-9._-]/g, '_')}`;

async function secureGet(k: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(k, OPTS);
  } catch {
    return null; // Keystore/Keychain không đọc được: coi như không có (phiên sẽ phải tạo lại)
  }
}

const hex = (b: Uint8Array) => aesjs.utils.hex.fromBytes(b);

/**
 * Kiểm bản cài (chỉ app con). Trả true khi vừa phát hiện bản cài mới (đã xóa dữ liệu cục bộ).
 * Gọi một lần trước khi Supabase đọc phiên.
 */
export async function ensureInstallation(): Promise<boolean> {
  const [inSecure, inFiles] = await Promise.all([secureGet(INSTALLATION_KEY), AsyncStorage.getItem(INSTALLATION_KEY).catch(() => null)]);
  if (inSecure && inFiles && inSecure === inFiles) return false;
  // Bản cài mới: xóa mọi dữ liệu cục bộ của app (phiên mã hóa, cờ đã ghép, đã xem giới thiệu).
  const keys = await AsyncStorage.getAllKeys().catch(() => [] as readonly string[]);
  // Xóa khóa giải mã trong Keychain: của các mục còn trong bộ nhớ app, và của khóa phiên đã biết (iOS cài lại: bộ nhớ app trống, Keychain còn).
  await Promise.all([...new Set([...keys, ...SESSION_KEYS])].map((k) => SecureStore.deleteItemAsync(keyName(k), OPTS).catch(() => undefined)));
  await AsyncStorage.clear().catch(() => undefined);
  const id = Crypto.randomUUID();
  await SecureStore.setItemAsync(INSTALLATION_KEY, id, OPTS);
  await AsyncStorage.setItem(INSTALLATION_KEY, id);
  return true;
}

/** Bộ lưu phiên cho supabase-js (giao diện getItem/setItem/removeItem). `ready` chạy xong mới đọc ghi (kiểm bản cài). */
export function createSessionStorage(ready: Promise<unknown> = Promise.resolve()) {
  return {
    async getItem(key: string): Promise<string | null> {
      await ready.catch(() => undefined);
      const stored = await AsyncStorage.getItem(key);
      if (stored === null) return null;
      const k = await secureGet(keyName(key));
      const plain = k ? decrypt(stored, k) : null;
      if (plain === null) await AsyncStorage.removeItem(key).catch(() => undefined); // không giải mã được: bỏ, không dùng lại
      return plain;
    },
    async setItem(key: string, value: string): Promise<void> {
      await ready.catch(() => undefined);
      const k = hex(Crypto.getRandomBytes(32)); // khóa mới cho mỗi lần ghi
      await SecureStore.setItemAsync(keyName(key), k, OPTS);
      await AsyncStorage.setItem(key, encrypt(value, k, Crypto.getRandomBytes(16)));
    },
    async removeItem(key: string): Promise<void> {
      await ready.catch(() => undefined);
      await AsyncStorage.removeItem(key);
      await SecureStore.deleteItemAsync(keyName(key), OPTS).catch(() => undefined);
    },
  };
}
