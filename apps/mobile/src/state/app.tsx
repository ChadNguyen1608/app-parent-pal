// Trạng thái dùng chung: api, phiên đăng nhập, hộ (phụ huynh) hoặc giai đoạn ghép (máy con).
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import { AppState } from 'react-native';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { getApi } from '../data';
import { parseAuthLink } from '../data/auth-link';
import { ApiError, errorMessage } from '../data/errors';
import { readDeviceInfo } from '../data/device-info';
import { registerPush, unregisterPush } from '../data/push';
import { uuidv4 } from '../data/uuid';
import type { Api, Binding, ChildAccess, Home, SessionInfo, SpaceInfo, TermsStatus } from '../data/types';
import { APP_VARIANT } from '../variant';
import { t } from '@/content/cau-chu';

/**
 * Phụ huynh: loading → out (PA-01) → needTerms (thỏa thuận Điều khoản, D-76) → needHome (tạo hộ, thêm con; đồng ý ghi mặc định, D-73) → ready.
 * needTerms cũng chặn người đã có hộ khi Điều khoản đổi phiên bản (hỏi lại một lần); hộ đóng băng hoặc đang chờ xóa không bị chặn.
 * frozen: hộ đóng băng (PA-39). closing: hộ đang chờ xóa (đã gửi yêu cầu xóa gia đình).
 */
export type ParentStage = 'loading' | 'out' | 'needTerms' | 'needHome' | 'frozen' | 'closing' | 'ready';
/** Máy con: loading → unpaired (CA-01, CA-02) → justPaired (CA-03) → intro (CA-16) → ready. */
/** offline: chưa hỏi được máy chủ (mất mạng, máy chủ lỗi); máy vẫn giữ phiên và liên kết, không coi là chưa ghép (AUTH-08, D-83). */
export type ChildStage = 'loading' | 'offline' | 'unpaired' | 'justPaired' | 'intro' | 'ready';

type Ctx = {
  api: Api;
  session: SessionInfo | null;
  // phụ huynh
  parentStage: ParentStage;
  home: Home;
  refreshHome: () => Promise<void>;
  /** D-76: bản Điều khoản hiện hành và đã đồng ý chưa; null khi chưa nạp được (không chặn: máy chủ vẫn chặn tạo hộ). */
  terms: TermsStatus | null;
  /** D-76: bấm "Đồng ý" ở màn thỏa thuận: ghi lên máy chủ rồi mở cổng. Lỗi thì ném ra để màn báo. */
  acceptTerms: () => Promise<void>;
  refreshTerms: () => Promise<void>;
  /** FamilySpace của hộ (gói, sức chứa, license; D-77); null khi chưa nạp được (màn không đoán, để máy chủ quyết). */
  plan: SpaceInfo | null;
  refreshPlan: () => Promise<void>;
  signOut: () => Promise<void>;
  /** Lỗi khi hoàn tất đăng nhập từ link trong thư (D-59), hiện ở PA-01. */
  linkError: string | null;
  clearLinkError: () => void;
  // máy con
  childStage: ChildStage;
  childId: string | null;
  /** Quyền của máy con theo Child License (D-79). null tới khi máy chủ báo. Free vẫn xem lịch, hỏi thăm, báo bố mẹ; đánh dấu Xong, báo cáo, nhắc, AI cần license. */
  childAccess: ChildAccess | null;
  /** binding_epoch của liên kết hiện hành (nhận từ pair_accept); unlink_device phải gửi kèm. */
  bindingEpoch: number | null;
  onPaired: (b: Binding) => void;
  /** Đọc lại liên kết từ máy chủ (sau CONFLICT_REV). Trả false nếu liên kết không còn (đã về màn chưa ghép). */
  refreshBinding: () => Promise<boolean>;
  /** Máy con: hỏi lại máy chủ sau khi mất mạng (màn offline). */
  retryChild: () => void;
  acknowledgeJustPaired: () => void;
  acknowledgeIntro: () => Promise<void>;
  /** CA-17: máy từng ghép nhưng nay không còn liên kết (tự hủy hoặc bố mẹ rút/xóa). */
  disconnected: boolean;
  /** Bấm "Lấy mã mới" ở CA-17: quay về luồng ghép. */
  startNewPairing: () => Promise<void>;
  /** CA-18: gia đình đang tạm dừng và con chưa bấm "Xem lịch đã có". */
  paused: boolean;
  dismissPause: () => void;
  onUnlinked: () => Promise<void>;
};

const AppCtx = createContext<Ctx | null>(null);
const INTRO_KEY = 'pp.child.ca16_seen';
const WAS_PAIRED_KEY = 'pp.child.was_paired';

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error(t('app.cau.useapp_ngoai_appprovider'));
  return c;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const api = getApi();
  if (!api) return <>{children}</>; // màn gốc đã báo thiếu cấu hình
  return <Inner api={api}>{children}</Inner>;
}

function Inner({ api, children }: { api: Api; children: ReactNode }) {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [booted, setBooted] = useState(false);
  const [home, setHome] = useState<Home>(null);
  const [homeLoaded, setHomeLoaded] = useState(false);
  const [plan, setPlan] = useState<SpaceInfo | null>(null);
  const [terms, setTerms] = useState<TermsStatus | null>(null);
  const [termsLoaded, setTermsLoaded] = useState(false);
  const [childId, setChildId] = useState<string | null>(null);
  const [bindingEpoch, setBindingEpoch] = useState<number | null>(null);
  const [childStage, setChildStage] = useState<ChildStage>('loading');
  const [bindingCheck, setBindingCheck] = useState(0); // tăng để hỏi lại máy chủ máy này còn được ghép không
  const recheckBinding = useCallback(() => setBindingCheck((n) => n + 1), []);
  const lastDeviceReport = useRef(0);
  // Máy con thôi được ghép (tự hủy bằng PIN, hoặc bố mẹ gỡ): bỏ phiên ẩn danh, quên dữ liệu cục bộ, về màn mất kết nối (RMV-14, D-83).
  // Ghép lại sẽ dùng tài khoản ẩn danh mới.
  const forgetDevice = useCallback(async () => {
    await AsyncStorage.removeItem(INTRO_KEY).catch(() => undefined);
    await AsyncStorage.setItem(WAS_PAIRED_KEY, '1').catch(() => undefined);
    setDisconnected(true);
    await api?.auth.signOut().catch(() => undefined);
    setSession(null);
    setChildId(null);
    setBindingEpoch(null);
    setChildAccess(null);
    setChildStage('unpaired');
  }, [api]); // eslint-disable-line react-hooks/exhaustive-deps
  const [childAccess, setChildAccess] = useState<ChildAccess | null>(null);
  const [disconnected, setDisconnected] = useState(false);
  const [frozenFamily, setFrozenFamily] = useState(false);
  const [pauseSeen, setPauseSeen] = useState(false);

  const isParent = APP_VARIANT === 'parent';
  const [linkError, setLinkError] = useState<string | null>(null);
  const handledUrl = useRef<string | null>(null);
  const introKey = useRef(uuidv4());

  // Link đăng nhập trong thư mở app (D-59): hoàn tất phiên. Chỉ app phụ huynh.
  useEffect(() => {
    if (!isParent) return;
    let alive = true;
    const handle = (url: string | null) => {
      const link = parseAuthLink(url);
      if (!link || !url || handledUrl.current === url) return;
      handledUrl.current = url; // mã trong link chỉ dùng được một lần
      setLinkError(null);
      api.auth.completeFromLink(link).catch((e) => {
        if (alive) setLinkError(t('app.cau.lien_ket_dang_nhap_khong', { errorMessage: errorMessage(e) }));
      });
    };
    void Linking.getInitialURL().then(handle);
    const sub = Linking.addEventListener('url', (ev) => handle(ev.url));
    return () => {
      alive = false;
      sub.remove();
    };
  }, [api, isParent]);

  // Khởi động: đọc phiên đã lưu và theo dõi thay đổi.
  useEffect(() => {
    let alive = true;
    api.auth
      .getSession()
      .then((s) => alive && setSession(s))
      .catch(() => alive && setSession(null))
      .finally(() => alive && setBooted(true));
    const off = api.auth.onChange((s) => alive && setSession(s));
    return () => {
      alive = false;
      off();
    };
  }, [api]);

  const refreshHome = useCallback(async () => {
    const h = await api.getHome();
    setHome(h);
    setHomeLoaded(true);
  }, [api]);

  const refreshTerms = useCallback(async () => {
    const t = await api.termsStatus();
    setTerms(t);
    setTermsLoaded(true);
  }, [api]);

  const refreshPlan = useCallback(async () => {
    setPlan(await api.mySpace());
  }, [api]);

  // Phụ huynh: có phiên (không ẩn danh) thì nạp hộ và báo "đang hoạt động".
  const parentSession = isParent && session && !session.isAnonymous ? session : null;
  useEffect(() => {
    if (!parentSession) {
      setHome(null);
      setHomeLoaded(false);
      return;
    }
    let alive = true;
    api
      .getHome()
      .then((h) => {
        if (!alive) return;
        setHome(h);
        setHomeLoaded(true);
      })
      .catch(() => {
        // Không nạp được hộ (mạng, quyền): coi như chưa có hộ để không treo; người dùng thử lại ở bước sau.
        if (alive) setHomeLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [api, parentSession?.userId]); // eslint-disable-line react-hooks/exhaustive-deps

  // D-76: nạp trạng thái đồng ý Điều khoản cùng lúc với hộ. Không nạp được (mạng): coi như chưa biết, không chặn (máy chủ vẫn chặn tạo hộ bằng TERMS_REQUIRED).
  useEffect(() => {
    if (!parentSession) {
      setTerms(null);
      setTermsLoaded(false);
      return;
    }
    let alive = true;
    api
      .termsStatus()
      .then((t) => {
        if (!alive) return;
        setTerms(t);
        setTermsLoaded(true);
      })
      .catch(() => {
        if (alive) setTermsLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [api, parentSession?.userId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Có hộ thì nạp FamilySpace (D-77). Lỗi thì để null: màn không chặn theo đoán, máy chủ vẫn là nơi quyết định.
  const hasHome = Boolean(home);
  useEffect(() => {
    if (!parentSession || !hasHome) {
      setPlan(null);
      return;
    }
    let alive = true;
    api
      .mySpace()
      .then((p) => alive && setPlan(p))
      .catch(() => alive && setPlan(null));
    return () => {
      alive = false;
    };
  }, [api, parentSession?.userId, hasHome]); // eslint-disable-line react-hooks/exhaustive-deps

  // Người lớn mở app (lúc nạp hộ xong và mỗi lần app trở lại nền trước) thì báo "đang hoạt động" (BR-FAM-050).
  // Chỉ thao tác có chủ đích của người lớn; client tự giới hạn 1 lần/giờ. Máy con không gọi hàm này.
  const touchEligible = Boolean(parentSession && home);
  useEffect(() => {
    if (!touchEligible) return;
    const touch = () => void api.touchActive().catch(() => undefined);
    touch();
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') touch();
    });
    return () => sub.remove();
  }, [api, touchEligible]);

  // T3.5: thông báo đẩy. Người lớn đã có gia đình, hoặc máy con đã vào app: đăng ký token FCM của máy (mỗi phiên một lần),
  // và mỗi lần mở app thì nhờ máy chủ gửi các thông báo còn chờ của gia đình (gửi lại hàng chưa gửi được).
  const pushEligible = isParent ? Boolean(parentSession && home) : childStage === 'ready';
  const pushUser = session?.userId ?? null;
  useEffect(() => {
    if (!pushEligible || !pushUser) return;
    void registerPush(api);
    const kick = () => void api.notifyKick();
    kick();
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') kick();
    });
    return () => sub.remove();
  }, [api, pushEligible, pushUser]);

  // Máy con: có phiên ẩn danh thì hỏi máy chủ đã ghép chưa.
  const childSession = !isParent && session ? session : null;
  useEffect(() => {
    if (isParent || !booted) return;
    if (!childSession) {
      setChildId(null);
      setBindingEpoch(null);
      void AsyncStorage.getItem(WAS_PAIRED_KEY).then((v) => setDisconnected(v === '1')).catch(() => undefined);
      setChildStage('unpaired');
      return;
    }
    let alive = true;
    (async () => {
      try {
        const b = await api.getMyBinding();
        if (!alive) return;
        if (!b) {
          setChildId(null);
          setBindingEpoch(null);
          // Máy từng ghép mà máy chủ không còn liên kết: đã bị gỡ (RMV-05). Bỏ phiên và dữ liệu cục bộ, về màn mất kết nối (RMV-14, D-83).
          if ((await AsyncStorage.getItem(WAS_PAIRED_KEY).catch(() => null)) === '1') await forgetDevice();
          else setChildStage('unpaired');
          return;
        }
        setChildId(b.childId);
        setBindingEpoch(b.epoch);
        await AsyncStorage.setItem(WAS_PAIRED_KEY, '1').catch(() => undefined);
        const seen = (await AsyncStorage.getItem(INTRO_KEY)) === '1';
        if (alive) setChildStage((cur) => (cur === 'justPaired' ? cur : seen ? 'ready' : 'intro'));
      } catch (e) {
        // AUTH-08 (D-83): lỗi mạng hay máy chủ tạm thời không có nghĩa là máy chưa ghép. Giữ phiên, không tạo tài khoản mới, cho thử lại.
        if (alive) setChildStage(e instanceof ApiError && (e.code === 'UNAUTHENTICATED' || e.code === 'FORBIDDEN') ? 'unpaired' : 'offline');
      }
    })();
    return () => {
      alive = false;
    };
  }, [api, isParent, booted, childSession?.userId, bindingCheck]); // eslint-disable-line react-hooks/exhaustive-deps

  // Máy con đã vào app: báo thông tin máy và lần dùng (D-83, mục 6), lúc vào và khi trở lại nền trước, tối đa mỗi giờ một lần.
  // Máy chủ trả "không còn ghép" thì hỏi lại liên kết (máy bị gỡ trong lúc đang mở app).
  useEffect(() => {
    if (isParent || childStage !== 'ready' || bindingEpoch === null) return;
    const report = () => {
      if (Date.now() - lastDeviceReport.current < 3_600_000) return;
      lastDeviceReport.current = Date.now();
      api.deviceReport(readDeviceInfo(), bindingEpoch).catch((e) => {
        if (e instanceof ApiError && (e.code === 'NOT_FOUND' || e.code === 'CONFLICT_REV')) recheckBinding();
        else lastDeviceReport.current = 0; // lỗi mạng: lần sau thử lại
      });
    };
    report();
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') report();
    });
    return () => sub.remove();
  }, [api, isParent, childStage, bindingEpoch, recheckBinding]);

  // Máy con đã vào app: hỏi máy chủ gia đình có đóng băng không và gói còn hoạt động không (D-72, D-74), lúc vào và mỗi lần app trở lại nền trước.
  useEffect(() => {
    if (isParent || childStage !== 'ready') return;
    let alive = true;
    const check = () =>
      api
        .myFamilyState()
        .then((st) => {
          if (!alive) return;
          setFrozenFamily(st.frozen);
          const { frozen: _f, ...access } = st;
          setChildAccess(access);
          if (!st.frozen) setPauseSeen(false);
        })
        .catch((e) => {
          // không đọc được thì giữ trạng thái cũ, không chặn; máy chủ báo máy không còn ghép thì hỏi lại liên kết (RMV-05)
          if (e instanceof ApiError && e.code === 'NOT_FOUND') recheckBinding();
        });
    void check();
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') void check();
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, [api, isParent, childStage, recheckBinding]);

  const baseStage: ParentStage = !booted
    ? 'loading'
    : !parentSession
      ? 'out'
      : !homeLoaded || !termsLoaded
        ? 'loading'
        : !home
          ? 'needHome'
          : home.householdState === 'CHO_XOA' || home.householdState === 'DA_XOA'
            ? 'closing'
            : home.householdState === 'DONG_BANG'
              ? 'frozen'
              : home.children.length === 0
                ? 'needHome'
                : 'ready';
  // D-76: chưa đồng ý bản Điều khoản hiện hành thì chỉ thấy màn thỏa thuận (trừ hộ đóng băng, đang chờ xóa: không chặn lối ra).
  const parentStage: ParentStage = (baseStage === 'needHome' || baseStage === 'ready') && terms && !terms.accepted ? 'needTerms' : baseStage;

  const value = useMemo<Ctx>(
    () => ({
      api,
      session,
      parentStage,
      home,
      refreshHome,
      terms,
      refreshTerms,
      acceptTerms: async () => {
        // Phiên bản lấy từ máy chủ lúc nạp; nếu đã đổi (VALIDATION) thì đọc lại để màn hiện đúng bản mới rồi báo lỗi.
        if (!terms) return;
        try {
          await api.termsAccept(terms.currentVersion);
        } catch (e) {
          await refreshTerms().catch(() => undefined);
          throw e;
        }
        await refreshTerms();
      },
      plan,
      refreshPlan,
      signOut: async () => {
        await unregisterPush(api);
        await api.auth.signOut();
        setSession(null);
      },
      linkError,
      clearLinkError: () => setLinkError(null),
      childStage,
      childId,
      childAccess,
      bindingEpoch,
      onPaired: (b) => {
        setChildId(b.childId);
        setBindingEpoch(b.epoch);
        setDisconnected(false);
        void AsyncStorage.setItem(WAS_PAIRED_KEY, '1').catch(() => undefined);
        setChildStage('justPaired');
      },
      refreshBinding: async () => {
        const b = await api.getMyBinding();
        if (!b) {
          setChildId(null);
          setBindingEpoch(null);
          setChildStage('unpaired');
          return false;
        }
        setChildId(b.childId);
        setBindingEpoch(b.epoch);
        return true;
      },
      acknowledgeJustPaired: () => setChildStage('intro'),
      acknowledgeIntro: async () => {
        // CA-16 kiêm bước con đồng ý (D-64): ghi đồng ý lên máy chủ TRƯỚC, lỗi thì ném ra để màn báo và cho thử lại
        // (không đặt cờ "đã xem", không vào app). Khóa gửi lặp giữ nguyên giữa các lần thử.
        await api.childConsentRecord(introKey.current);
        await AsyncStorage.setItem(INTRO_KEY, '1').catch(() => undefined);
        setChildStage('ready');
      },
      disconnected,
      startNewPairing: async () => {
        await AsyncStorage.removeItem(WAS_PAIRED_KEY).catch(() => undefined);
        setDisconnected(false);
      },
      paused: frozenFamily && !pauseSeen,
      dismissPause: () => setPauseSeen(true),
      onUnlinked: forgetDevice,
      retryChild: () => {
        setChildStage('loading');
        recheckBinding();
      },
    }),
    [api, session, parentStage, home, refreshHome, terms, refreshTerms, plan, refreshPlan, linkError, childStage, childId, childAccess, bindingEpoch, disconnected, frozenFamily, pauseSeen, forgetDevice, recheckBinding],
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
