// D-83 (Child App Auth V1.0: SES-08, SES-09, INS-01..07): bản cài mới, khôi phục sang máy khác thì không dùng lại phiên cũ.
// Keychain/Keystore và AsyncStorage được giả lập bằng bộ nhớ.
import AsyncStorage from '@react-native-async-storage/async-storage';

const mockKeychain = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 6,
  getItemAsync: jest.fn(async (k: string) => mockKeychain.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockKeychain.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockKeychain.delete(k)),
}));
jest.mock('expo-crypto', () => {
  const { randomBytes, randomUUID } = require('node:crypto');
  return { getRandomBytes: (n: number) => new Uint8Array(randomBytes(n)), randomUUID: () => randomUUID() };
});

import { createSessionStorage, ensureInstallation, INSTALLATION_KEY, SESSION_STORAGE_KEY } from '../src/data/session-storage';

const KEY = SESSION_STORAGE_KEY;
const SESSION = JSON.stringify({ access_token: 'a', refresh_token: 'r', user: { id: 'u1', is_anonymous: true } });

async function freshInstallWithSession() {
  mockKeychain.clear();
  await AsyncStorage.clear();
  expect(await ensureInstallation()).toBe(true);
  const s = createSessionStorage();
  await s.setItem(KEY, SESSION);
  await AsyncStorage.setItem('ppal.was_paired', '1');
}

describe('Phiên mã hóa và nhận ra bản cài mới (D-83)', () => {
  it('lần cài đầu: tạo installation_id ở cả Keychain và bộ nhớ app; phiên lưu dạng mã hóa, đọc lại đúng', async () => {
    await freshInstallWithSession();
    expect(mockKeychain.get(INSTALLATION_KEY)).toBe(await AsyncStorage.getItem(INSTALLATION_KEY));
    const raw = await AsyncStorage.getItem(KEY);
    expect(raw).toMatch(/^enc1:/);
    expect(raw).not.toContain('refresh_token');
    expect(await createSessionStorage().getItem(KEY)).toBe(SESSION);
  });

  it('mở lại app, khởi động lại máy (SES-02, SES-03): giữ nguyên phiên', async () => {
    await freshInstallWithSession();
    expect(await ensureInstallation()).toBe(false);
    expect(await createSessionStorage().getItem(KEY)).toBe(SESSION);
    expect(await AsyncStorage.getItem('ppal.was_paired')).toBe('1');
  });

  it('cài lại trên iOS, Keychain còn sót (INS-06, INS-07): là bản cài mới, không dùng lại phiên cũ', async () => {
    await freshInstallWithSession();
    const oldId = mockKeychain.get(INSTALLATION_KEY);
    await AsyncStorage.clear(); // gỡ app: dữ liệu app mất, Keychain còn
    expect(await ensureInstallation()).toBe(true);
    expect(mockKeychain.get(INSTALLATION_KEY)).not.toBe(oldId);
    expect(await createSessionStorage().getItem(KEY)).toBeNull();
    expect([...mockKeychain.keys()].filter((k) => k.startsWith('ppal.k.'))).toEqual([]);
  });

  it('dữ liệu app được khôi phục sang máy khác (SES-09, INS-04): Keychain "chỉ máy này" không theo, phiên bị xóa, phải ghép lại', async () => {
    await freshInstallWithSession();
    mockKeychain.clear(); // máy mới: không có Keychain cũ, nhưng AsyncStorage được khôi phục
    expect(await ensureInstallation()).toBe(true);
    expect(await createSessionStorage().getItem(KEY)).toBeNull();
    expect(await AsyncStorage.getItem('ppal.was_paired')).toBeNull();
  });

  it('phiên cũ chưa mã hóa (bản app trước) không được dùng và bị xóa', async () => {
    mockKeychain.clear();
    await AsyncStorage.clear();
    await ensureInstallation();
    await AsyncStorage.setItem(KEY, SESSION);
    expect(await createSessionStorage().getItem(KEY)).toBeNull();
    expect(await AsyncStorage.getItem(KEY)).toBeNull();
  });

  it('đăng xuất (removeItem) xóa cả bản mã và khóa', async () => {
    await freshInstallWithSession();
    await createSessionStorage().removeItem(KEY);
    expect(await AsyncStorage.getItem(KEY)).toBeNull();
    expect([...mockKeychain.keys()].filter((k) => k.startsWith('ppal.k.'))).toEqual([]);
  });
});
