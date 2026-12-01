// Chọn bản thật hoặc giả lập theo cấu hình. Chỉ file này (và session-storage.ts) import module native.
import { createClient } from '@supabase/supabase-js';
import * as Application from 'expo-application';
import { AppState, Platform } from 'react-native';

import { BACKEND, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, type BackendKind } from '../config';
import { t } from '../content/cau-chu';
import { createSupabaseApi } from './api';
import { FAKE_DEVICE_ID } from './device-hash';
import { createMockApi, isPlanTier } from './mock';
import { createSessionStorage, ensureInstallation, SESSION_STORAGE_KEY } from './session-storage';
import type { Api } from './types';
import { APP_VARIANT } from '../variant';

let instance: Api | null = null;

export function backendKind(): BackendKind {
  return BACKEND;
}

/** Trả null khi thiếu cấu hình (màn gốc hiện hướng dẫn thay vì sập). */
export function getApi(): Api | null {
  if (instance) return instance;
  if (BACKEND === 'mock') {
    // Bản web thử (E2E): ?plan=FREE|TRIAL|SUBSCRIBED chọn gói giả lập (không có thì mặc định SUBSCRIBED); ?trial=used giả lập máy/email đã dùng thử; ?trial=early giả lập hộ chưa tới ngày thứ 3 (D-82). Chỉ bản mock đọc tham số này.
    const q = typeof globalThis.location?.search === 'string' ? new URLSearchParams(globalThis.location.search).get('plan') : null;
    const trialQ = typeof globalThis.location?.search === 'string' ? new URLSearchParams(globalThis.location.search).get('trial') : null;
    const used = trialQ === 'used';
    const early = trialQ === 'early';
    // demoAlert: báo mẫu để thử màn của bố mẹ (hai app giả lập không thấy nhau)
    instance = createMockApi({ demoAlert: true, ...(isPlanTier(q) ? { plan: q } : {}), ...(used ? { trialClaimed: true } : {}), ...(early ? { trialNotOpenYet: true } : {}) });
  } else if (BACKEND === 'supabase') {
    // D-83: app con kiểm bản cài trước khi đọc phiên (cài lại, khôi phục sang máy khác thì phải ghép lại).
    const ready = APP_VARIANT === 'child' ? ensureInstallation() : Promise.resolve(false);
    const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        // Phiên (kể cả phiên ẩn danh của máy con) được mã hóa; khóa ở Keychain/Keystore "chỉ máy này" (session-storage.ts).
        storage: createSessionStorage(ready),
        storageKey: SESSION_STORAGE_KEY,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        // PKCE: link trong thư trả về ?code=..., không để token trên URL. Đổi bằng exchangeCodeForSession.
        flowType: 'pkce',
      },
    });
    // Chỉ tự làm mới token khi app ở nền trước.
    AppState.addEventListener('change', (s) => {
      if (s === 'active') void client.auth.startAutoRefresh();
      else void client.auth.stopAutoRefresh();
    });
    void client.auth.startAutoRefresh();
    // Android ID theo app (D-72): chỉ Android có; web hoặc nền khác dùng giá trị giả (không dùng được cho chống lặp thật).
    const getDeviceId = async () => {
      if (Platform.OS !== 'android') return FAKE_DEVICE_ID;
      const id = Application.getAndroidId();
      if (!id) throw new Error(t('chung.khong_doc_duoc_ma_may')); // không dùng mã chung: mọi máy sẽ trùng và chặn nhau
      return id;
    };
    instance = createSupabaseApi(client, () => Date.now(), getDeviceId);
  }
  return instance;
}
