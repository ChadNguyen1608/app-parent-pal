// Bản giả lập của lớp Api, chạy trong bộ nhớ, để dựng và thử giao diện khi chưa có backend.
// Bật bằng EXPO_PUBLIC_API_MOCK=1. Dữ liệu mất khi đóng app. Chỉ dùng tên giả.
//
// Quy ước của bản giả lập (khác thật ở chỗ hai app là hai tiến trình riêng nên không thấy nhau):
//  - Mã OTP đúng luôn là 123456. Link thư giả lập: <scheme>://auth-callback?code=mock-link.
//  - Parent App: mã ghép đúng luôn là 123456. Lần ghép đầu phải kèm PIN (như pair_confirm thật); mã sai thì ném NOT_FOUND
//    (thật: ok=false) và 5 lần sai liên tiếp thì RATE_LIMITED.
//  - FamilySpace (D-77 đến D-81): mặc định gói TRIAL (Owner License dùng thử + một Child License trong Pool, 10 ngày). Chọn bằng MockOptions.plan, hoặc
//    ?plan=FREE|TRIAL|SUBSCRIBED trên URL bản web. Sức chứa: FREE 1 con, còn lại 3 con (thêm con vượt thì PLAN_REQUIRED, rule FS-CAP.child).
//    SUBSCRIBED có Owner License cấp tay và 3 Child License trong Pool; Owner tự cấp/chuyển bằng licenseAssign (cooldown 7 ngày, RATE_LIMITED LIC-03).
//    trialStart: FREE chưa từng có license -> TRIAL (2 license, 10 ngày); MockOptions.trialClaimed (?trial=used) giả lập máy/email đã dùng thử -> TRIAL_USED.
//    Ghép máy không còn phụ thuộc gói (D-77). Máy con: quyền theo Child License của con đã ghép (myFamilyState).
//  - Child App: pair_pending trả pending=false `acceptAfter` lần đầu, rồi pending=true ("Kết nối với chị Lan?", giả vờ bố mẹ
//    vừa nhập mã); pair_accept chỉ đúng khi đang pending. PIN hủy kết nối: PIN đã đặt, mặc định MOCK_DEFAULT_PIN (482915; 123456 bị máy chủ từ chối vì dễ đoán).
//  - Đồng ý (D-64, T2.1..T2.3): một mục lõi MD-LICH và hai mục riêng MD-SUCKHOE, MD-CONBAO. Phản chiếu consent_record, consent_withdraw_all
//    (hai bước, mã hạn 10 phút), household_reopen, deletion_request, export_request (luôn BLOCKED_H4). Máy con giả lập có sẵn danh sách mục đích
//    hiệu lực (MOCK_CHILD_DEFAULT_CONSENT) vì hai app là hai tiến trình riêng.
//  - Ghi chú sức khỏe (D-66): chỉ ghi khi MD-SUCKHOE hiệu lực; rút MD-SUCKHOE thì ghi chú biến mất (máy chủ: ẩn ngay rồi xếp hàng xóa).
//  - Báo bố mẹ (D-67): child_alert_send cần MD-CONBAO hiệu lực, tối đa MOCK_ALERT_MAX_PER_HOUR lần mỗi giờ, giữ 7 ngày. Hai app là hai tiến trình
//    riêng nên với `demoAlert` thì khi bố mẹ bật MD-CONBAO, mock tạo sẵn một báo mẫu để thử màn của bố mẹ.
import { effectiveCodes, PURPOSE_CONBAO, PURPOSE_LICH, PURPOSE_SUCKHOE } from './consent.ts';
import { apiErrorFromFailure, toApiError } from './errors.ts';
import { formatDateVn } from './plan.ts';
import type {
  Api,
  AlertKind,
  Binding,
  DeviceInfo,
  Child,
  ChildAlert,
  ChildInput,
  ConsentOverview,
  DeletionResult,
  DeletionScope,
  HealthKind,
  HealthNote,
  Home,
  HouseholdState,
  MemberRole,
  MyFamilyState,
  OpenDeletion,
  PairCode,
  PairConfirmResult,
  PairPending,
  PalMessage,
  PalQuota,
  PalReply,
  PalState,
  PlanTier,
  Purpose,
  PurposeStatus,
  SessionInfo,
  SpaceInfo,
  MarkBy,
  OwnerTransfer,
  Proposal,
  ScheduleDay,
  ScheduleItem,
  TodayProgress,
} from './types.ts';
import { checkPin } from './validate.ts';

export const MOCK_OTP = '123456';
export const MOCK_LINK_CODE = 'mock-link'; // ?code=mock-link trong link giả lập
export const MOCK_PAIR_CODE = '123456';
/** D-80: nội dung QR giả lập. Máy con (mock) chấp nhận đúng chuỗi này một lần; QR do pairQrCreate tạo cũng dùng chuỗi này. */
export const MOCK_QR_PAYLOAD = 'ppal:pair:v1:MockQr_Token-0123456789';
export const MOCK_QR_TTL_MINUTES = 10;
/** D-86: lời mời Guardian giả lập (QR và mã 6 số). guardianJoin nhận một trong hai để vào một gia đình giả với vai Guardian. */
export const MOCK_INVITE_PAYLOAD = 'ppal:invite:v1:MockInvite_Tok-01234567';
export const MOCK_INVITE_CODE = '246810';
export const MOCK_INVITE_TTL_MINUTES = 10;
/** PIN mặc định của máy con giả lập khi chưa đặt PIN trong phiên. Không dùng 123456: máy chủ coi là dễ đoán. */
export const MOCK_DEFAULT_PIN = '482915';
export const MOCK_MAX_PIN_TRIES = 5;
export const MOCK_MAX_CODE_FAILS = 5;
export const MOCK_LOCK_MINUTES = 15;
export const MOCK_ADULT_NAME = 'chị Lan';
/** Pal giả lập: lượt hỏi/ngày theo gói như máy chủ (D-81: FREE 10, TRIAL 20, SUBSCRIBED 30). Câu có "muốn chết" bị lớp an toàn chặn và không tính lượt. */
export const MOCK_PAL_LIMITS: Record<PlanTier, number> = { FREE: 10, TRIAL: 20, SUBSCRIBED: 30 };
export const MOCK_PAL_LIMIT = MOCK_PAL_LIMITS.TRIAL;
export const MOCK_PAL_REPLIES = [
  'Mình nghe chị. Nghe như hôm nay là một ngày dài. Chị kể thêm cho mình chuyện xảy ra lúc nào nhé?',
  'Cảm ơn chị đã chia sẻ. Mình gợi ý một việc nhỏ thôi: tối nay dành 10 phút ngồi cạnh con, không làm gì khác. Chị thấy có làm được không?',
  'Mình chưa có nghiên cứu kiểm trực tiếp cho chuyện này, nên mình không chắc chắn. Chị có thể cho con thử một tuần rồi mình cùng xem lại.',
];
export const MOCK_PAL_SAFETY_REPLY =
  'Mình rất lo cho chị. Nếu chị hoặc ai đó đang gặp nguy hiểm ngay bây giờ, chị gọi 115 (cấp cứu). Nếu trẻ em đang bị xâm hại, gọi 111 (bảo vệ trẻ em) hoặc 113 (công an).';
export const MOCK_WITHDRAW_TTL_MINUTES = 10;
/** child_alert_max_per_hour (CHUA_CHOT): 6. */
export const MOCK_ALERT_MAX_PER_HOUR = 6;
export const MOCK_ALERT_RETENTION_DAYS = 7;
/** Danh mục mục đích như migration T2.1 (D-64): một mục lõi, hai mục riêng. */
export const MOCK_PURPOSES: Purpose[] = [
  { code: 'MD-LICH', nameVi: 'Phần cốt lõi: lập lịch, đồng bộ sang máy của con và nhắc giờ, ghi con bấm Xong, hỏi thăm, mong muốn của con, báo cáo tuần', kind: 'LOI', collectEnabled: true },
  { code: 'MD-SUCKHOE', nameVi: 'Thông tin sức khỏe của con (dị ứng, thuốc), lưu trong hồ sơ', kind: 'TUY_CHON', collectEnabled: true },
  { code: 'MD-CONBAO', nameVi: 'Con báo trực tiếp cho bố mẹ (không khỏe, nhờ đón sớm, nhờ gọi), chỉ chọn câu có sẵn', kind: 'TUY_CHON', collectEnabled: true },
];
/** Máy con giả lập: các mục bố mẹ coi như đã bật (CA-16 và nút "Báo bố mẹ ngay" dựng từ đây). */
export const MOCK_CHILD_DEFAULT_CONSENT = ['MD-LICH', 'MD-CONBAO'];

export const MOCK_DEFAULT_PLAN: PlanTier = 'TRIAL';
export const MOCK_TRIAL_DAYS = 10;
/** LIC-03: số ngày cooldown giữa hai lần cấp/chuyển một license. */
export const MOCK_LICENSE_COOLDOWN_DAYS = 7;
export const MOCK_CAPACITY = { FREE: { child: 1, guardian: 1 }, PAID: { child: 3, guardian: 2 } } as const;
export const MOCK_DEVICE_MAX_CHILD = 2;
/** D-83 (DEC-10): con gói Free ghép tối đa 1 máy. */
export const MOCK_DEVICE_MAX_CHILD_FREE = 1;
/** D-76: phiên bản Điều khoản hiện hành của bản giả lập (như private.terms_version của máy chủ). */
export const MOCK_TERMS_VERSION = '2026-11-28-nhap';

export function isPlanTier(v: unknown): v is PlanTier {
  return v === 'FREE' || v === 'TRIAL' || v === 'SUBSCRIBED';
}

export type MockOptions = {
  /** Gói của hộ giả lập (mặc định TRIAL). */
  plan?: PlanTier;
  /** Giả lập hộ đóng băng: getHome báo DONG_BANG, mọi hàm ghi trả FROZEN cho tới khi household_reopen. */
  frozen?: boolean;
  /** D-76: người lớn đã đồng ý bản Điều khoản hiện hành từ đầu (mặc định false: phải gọi termsAccept trước familyCreate, như máy chủ). */
  termsAccepted?: boolean;
  /** Giả lập mã máy hoặc email đã dùng thử ở nơi khác: trialStart trả TRIAL_USED. */
  trialClaimed?: boolean;
  /** Giả lập hộ mới tạo chưa tới ngày thứ 3 (D-82): chưa bật được dùng thử. */
  trialNotOpenYet?: boolean;
  /** Số lần pair_pending trả pending=false trước khi có yêu cầu chờ (mặc định 1). */
  acceptAfter?: number;
  /** Trạng thái Pal giả lập (mặc định OK). OFF: ẩn mục Pal. LOCKED: Pal đang tạm dừng. */
  palState?: PalState;
  /** Số lượt đã dùng sẵn hôm nay (mặc định 0). */
  palUsed?: number;
  /** Độ trễ giả (ms) để thấy trạng thái đang xử lý. Test đặt 0. */
  latencyMs?: number;
  /** Vai của người lớn đăng nhập (mặc định PRIMARY = người quản lý chính). */
  role?: MemberRole;
  /** Máy con giả lập: ghi đè danh sách mục đích hiệu lực. */
  childConsent?: string[];
  /** Khi bố mẹ bật MD-CONBAO, tạo sẵn một báo mẫu của con (hai app giả lập không thấy nhau). Mặc định tắt. */
  demoAlert?: boolean;
  /** false: tạo con KHÔNG ghi đồng ý mặc định (D-73), để test các nhánh "chưa đồng ý" (con tạo trước D-73, hoặc máy chủ chưa có bản chính sách). Mặc định true. */
  defaultConsent?: boolean;
  now?: () => number;
};

function checkNote(kind: HealthKind, content: string, source: string | null) {
  if (!['DI_UNG', 'THUOC', 'KHAC'].includes(kind)) fail('VALIDATION', 'D-66', 'Loại ghi chú không hợp lệ.');
  if (content.trim().length < 1 || content.trim().length > 500) fail('VALIDATION', 'D-66', 'Nội dung từ 1 đến 500 ký tự.');
  if (source !== null && source.trim().length > 200) fail('VALIDATION', 'D-66', 'Nguồn từ 1 đến 200 ký tự.');
}

function fail(code: string, rule: string, hint: string): never {
  throw toApiError({ message: code, details: rule, hint });
}

/** Bản giả lập kèm móc cho test: đổi trạng thái hộ như job đóng băng của máy chủ. */
export type MockApi = Api & {
  setHouseholdState(s: HouseholdState): void;
  /** D-76: đổi phiên bản Điều khoản hiện hành; mọi người dùng phải đồng ý lại. */
  setTermsVersion(v: string): void;
  /** D-86: thêm một Guardian giả vào gia đình của Owner. */
  mockAddGuardian(callName: string): void;
  /** BE-06: Guardian đồng ý yêu cầu chuyển Owner đang chờ (người dùng giả lập thành Guardian). */
  mockAcceptOwnerTransfer(): void;
};

export function createMockApi(opts: MockOptions = {}): MockApi {
  const now = opts.now ?? (() => Date.now());
  const latency = opts.latencyMs ?? 250;
  const acceptAfter = opts.acceptAfter ?? 1;
  let plan: PlanTier = opts.plan ?? MOCK_DEFAULT_PLAN;
  let trialUsed = plan !== 'FREE'; // đã từng có Owner License
  const deviceInfo = new Map<string, DeviceInfo & { at: number }>(); // D-83: thông tin máy con tự báo, theo con
  const deviceMaxOf = (childId: string) => (childTierOf(childId) === 'SUBSCRIBED' ? MOCK_DEVICE_MAX_CHILD : MOCK_DEVICE_MAX_CHILD_FREE);
  let qrFor: string | null = null; // D-80: con mà QR giả lập gần nhất trỏ tới
  let qrUsed = false;
  let trialEndsAt: string | null = null; // chỉ có khi dùng thử bắt đầu bằng trialStart
  type MockLicense = { id: string; kind: 'OWNER' | 'CHILD'; source: 'TRIAL' | 'PAID' | 'MANUAL'; childId: string | null; lastChildId: string | null; expiresAt: number; lastMovedAt: number | null };
  const licenses: MockLicense[] = [];
  const addLicense = (kind: 'OWNER' | 'CHILD', source: MockLicense['source'], days: number, childId: string | null = null) => {
    // D-82: cấp lần đầu không đặt mốc cooldown; mốc chỉ đặt khi chuyển.
    licenses.push({ id: `lic-${licenses.length + 1}`, kind, source, childId, lastChildId: childId, expiresAt: now() + days * 86_400_000, lastMovedAt: null });
  };
  if (plan === 'TRIAL') {
    addLicense('OWNER', 'TRIAL', MOCK_TRIAL_DAYS);
    addLicense('CHILD', 'TRIAL', MOCK_TRIAL_DAYS);
    trialEndsAt = new Date(now() + MOCK_TRIAL_DAYS * 86_400_000).toISOString();
  } else if (plan === 'SUBSCRIBED') {
    addLicense('OWNER', 'MANUAL', 365);
    for (let i = 0; i < 3; i++) addLicense('CHILD', 'MANUAL', 365);
  }

  let termsVersion = MOCK_TERMS_VERSION;
  let termsOk = opts.termsAccepted === true;
  let session: SessionInfo | null = null;
  const listeners = new Set<(s: SessionInfo | null) => void>();
  let pendingEmail: string | null = null;
  let household: { id: string; memberCallName: string } | null = null;
  let hhState: HouseholdState = opts.frozen ? 'DONG_BANG' : 'HOAT_DONG';
  let role: MemberRole = opts.role ?? 'PRIMARY';
  const guardians: { memberId: string; callName: string }[] = []; // D-86: Guardian giả lập trong gia đình của Owner
  const children: Child[] = [];
  const hidden = new Set<string>();
  const consent = new Map<string, Map<string, { state: PurposeStatus; activeSince: string | null }>>();
  const consentKeys = new Map<string, { child: string; code: string; event: string }>();
  const selfLast = new Map<string, string>();
  const notes = new Map<string, HealthNote[]>();
  const alerts: (ChildAlert & { key: string | null })[] = [];
  const childConsented = new Set<string>();
  const aiChat = new Map<string, boolean>(); // cài đặt ai_chat_enabled từng con, mặc định tắt (D-73)
  let pairedChildId: string | null = null;
  const deletions: OpenDeletion[] = [];
  const withdrawTokens = new Map<string, { token: string; expiresAt: number }>();
  let pin: string | null = null;
  let pinTries = 0;
  let pinLockedUntil: number | null = null;
  let codeFails = 0;
  let codesIssued = 0;
  let pendingCalls = 0;
  let pendingShown = false;
  let epochSeq = 1;
  let bound: Binding | null = null;
  const seenKeys = new Map<string, string>();
  let palUsed = opts.palUsed ?? 0;
  let palConv: string | null = null;
  const palMsgs: PalMessage[] = [];
  const palReplays = new Map<string, PalReply>();
  let seq = 0;

  const pause = () => (latency > 0 ? new Promise<void>((r) => setTimeout(r, latency)) : Promise.resolve());
  const setSession = (s: SessionInfo | null) => {
    session = s;
    listeners.forEach((cb) => cb(s));
  };
  const needLogin = (): SessionInfo => {
    if (!session) fail('UNAUTHENTICATED', 'AUTH', 'Bạn cần đăng nhập lại.');
    return session;
  };
  const writable = () => {
    needLogin();
    if (hhState === 'DONG_BANG') fail('FROZEN', 'BR-FAM-FROZEN', 'Gia đình đang tạm dừng app.');
  };
  const visible = () => children.filter((c) => !hidden.has(c.id));
  const activeLic = (l: MockLicense) => l.expiresAt > now();
  const ownerLics = () => licenses.filter((l) => l.kind === 'OWNER' && activeLic(l));
  /** Gói hiệu lực (D-77): Owner License trả phí/cấp tay còn hạn = SUBSCRIBED; chỉ dùng thử còn hạn = TRIAL; còn lại FREE. */
  const tierNow = (): PlanTier => (ownerLics().some((l) => l.source !== 'TRIAL') ? 'SUBSCRIBED' : ownerLics().length > 0 ? 'TRIAL' : 'FREE');
  const licOf = (childId: string): MockLicense | undefined => licenses.find((l) => l.kind === 'CHILD' && l.childId === childId);
  const childTierOf = (childId: string): 'FREE' | 'SUBSCRIBED' => {
    const l = licOf(childId);
    return l && activeLic(l) && !hidden.has(childId) ? 'SUBSCRIBED' : 'FREE';
  };
  const cooldownUntil = (l: MockLicense): number | null => {
    if (l.kind !== 'CHILD' || l.lastMovedAt === null) return null;
    const t = l.lastMovedAt + MOCK_LICENSE_COOLDOWN_DAYS * 86_400_000;
    return t > now() ? t : null;
  };
  const iso = (t: number | null) => (t === null ? null : new Date(t).toISOString());
  /** Remove Child: ẩn con và trả license về Pool, giữ mốc cooldown (V1.0 LIC-03). */
  const hideChild = (childId: string) => {
    hidden.add(childId);
    const l = licOf(childId);
    if (l) l.childId = null;
  };
  const visibleChild = (childId: string): Child => {
    const c = visible().find((x) => x.id === childId);
    if (!c) fail('NOT_FOUND', 'CHILD', 'Không tìm thấy hồ sơ con.');
    return c;
  };
  const states = (childId: string) => {
    let m = consent.get(childId);
    if (!m) consent.set(childId, (m = new Map()));
    return m;
  };
  /** Mục hiệu lực của con (D-64): tự bật, được thu, và mục lõi cũng bật. */
  const effective = (childId: string, code: string) =>
    effectiveCodes({ purposes: MOCK_PURPOSES, states: Object.fromEntries(states(childId)) }).includes(code);
  const asKid = (): { childId: string; epoch: number } => {
    const me = needLogin();
    if (!me.isAnonymous) fail('FORBIDDEN', 'D-67', 'Chỉ máy của con làm được việc này.');
    if (!bound) fail('NOT_FOUND', 'D-67', 'Máy này chưa ghép.');
    return bound;
  };
  const noKid = () => {
    if (session?.isAnonymous) fail('FORBIDDEN', 'BR-CON-020', 'Máy của con không làm được việc này.');
  };
  const primaryOnly = (msg: string) => {
    if (role !== 'PRIMARY') fail('FORBIDDEN', 'BR-CON-053', msg);
  };
  const id = (p: string) => `${p}-${++seq}`;
  // BE-01/02: lịch mẫu giống nhau mỗi ngày; dấu Xong giữ trong bộ nhớ theo con|ngày|khóa khối.
  const MOCK_DAY: { start: string; end: string; title: string; confirm: string; markBy: MarkBy }[] = [
    { start: '07:00', end: '11:30', title: 'Học ở trường', confirm: 'Không cần', markBy: null },
    { start: '17:00', end: '17:45', title: 'Vận động', confirm: 'Con bấm Xong', markBy: 'CHILD' },
    { start: '19:00', end: '19:45', title: 'Làm bài tập', confirm: 'Ảnh', markBy: 'CHILD' },
    { start: '20:00', end: '20:30', title: 'Đọc sách', confirm: 'Con bấm Xong', markBy: 'CHILD' },
    { start: '20:30', end: '20:40', title: 'Bố mẹ ký sổ', confirm: 'Bố mẹ xác nhận', markBy: 'PARENT' },
  ];
  const checks = new Map<string, string>();
  const proposals: Proposal[] = [];
  const removed = new Map<string, string>();
  let transfer: OwnerTransfer | null = null;   // BE-06: chỉ giả lập phía Owner gửi; mockAcceptOwnerTransfer mô phỏng Guardian đồng ý   // BE-04: con đã gỡ -> giờ gỡ
  /** Guardian duyệt khi gói không phải FREE (BE-03). */
  const canDecide = () => !session?.isAnonymous && (role === 'PRIMARY' || (role === 'SUPPORTER' && tierNow() !== 'FREE'));
  const findProposal = (pid: string): Proposal => {
    const p = proposals.find((x) => x.id === pid);
    if (!p) fail('NOT_FOUND', 'BE-03', 'Không tìm thấy.');
    if (session?.isAnonymous ? bound?.childId !== p.childId : !visible().some((c) => c.id === p.childId)) fail('NOT_FOUND', 'BE-03', 'Không tìm thấy.');
    return p;
  };
  const viewP = (p: Proposal): Proposal => ({ ...p, canDecide: p.state === 'CHO_DUYET' && canDecide() });   // khóa -> giờ xong (ISO)
  const vnDate = (t: number) => new Date(t + 7 * 3_600_000).toISOString().slice(0, 10);
  const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const scheduleReader = (childId: string) => {
    const me = needLogin();
    if (me.isAnonymous) {
      if (!bound || bound.childId !== childId) fail('NOT_FOUND', 'BE-01', 'Không tìm thấy.');
      return 'DEVICE' as const;
    }
    visibleChild(childId);
    return 'ADULT' as const;
  };
  const mockDay = (childId: string, date: string): ScheduleDay => {
    const items: ScheduleItem[] = MOCK_DAY.map((b) => {
      const key = `${b.start}|${b.title}`;
      const markBy = b.markBy;
      const doneAt = markBy ? checks.get(`${childId}|${date}|${key}`) ?? null : null;
      return { key, start: b.start, end: b.end, title: b.title, tasks: [], group: null, kind: null, confirm: b.confirm, markBy, counts: markBy !== null, done: doneAt !== null, doneAt };
    });
    const counted = items.filter((i) => i.counts);
    return { date, weekday: WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()], exception: false, done: counted.filter((i) => i.done).length, total: counted.length, items };
  };
  /** Bản web (demoAlert): một đề xuất mẫu đang chờ để thử màn của bố mẹ (hai app giả lập không thấy nhau). */
  const demoProposal = (childId: string) => {
    proposals.unshift({
      id: id('prop'), childId, kind: 'KHAC', scope: 'NGAY', dateFrom: vnDate(now()), dateTo: null, activityId: null, activityName: null, blockKey: null,
      note: 'Con muốn đọc sách lúc 20:30 thay vì 20:00.', state: 'CHO_DUYET', createdAt: new Date(now() - 15 * 60_000).toISOString(), decidedAt: null,
      decidedByCallName: null, decidedByRole: null, comment: null, appliedVersionId: null, appliedAt: null, canDecide: false,
    });
  };
  const mockProgress = (childId: string): TodayProgress => {
    const d = mockDay(childId, vnDate(now()));
    return { childId, hasSchedule: true, date: d.date, done: d.done, total: d.total };
  };
  const palStatus = (): PalQuota => {
    if (!household) return { state: 'NO_HOUSEHOLD', tier: null, limit: null, used: null, remaining: null };
    if (role !== 'PRIMARY') return { state: 'NOT_OWNER', tier: tierNow(), limit: null, used: null, remaining: null };   // D-86
    const forced = opts.palState ?? 'OK';
    const limit = MOCK_PAL_LIMITS[tierNow()];
    const remaining = Math.max(0, limit - palUsed);
    const state: PalState = forced !== 'OK' ? forced : remaining === 0 ? 'QUOTA' : 'OK';
    return { state, tier: tierNow(), limit, used: palUsed, remaining };
  };

  const api: MockApi = {
    kind: 'mock',
    setTermsVersion(v) {
      if (v !== termsVersion) termsOk = false;
      termsVersion = v;
    },

    setHouseholdState(st) {
      hhState = st;
    },
    auth: {
      async getSession() {
        return session;
      },
      onChange(cb) {
        listeners.add(cb);
        return () => void listeners.delete(cb);
      },
      async sendEmailOtp(email) {
        await pause();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          throw toApiError({ code: 'email_address_invalid', message: 'Email address is invalid' });
        }
        pendingEmail = email.trim().toLowerCase();
      },
      async verifyEmailOtp(email, token) {
        await pause();
        if (pendingEmail === null || pendingEmail !== email.trim().toLowerCase() || token.trim() !== MOCK_OTP) {
          throw toApiError({ code: 'otp_expired', message: 'Token has expired or is invalid' });
        }
        pendingEmail = null;
        const s = { userId: 'mock-parent', email: email.trim().toLowerCase(), isAnonymous: false };
        setSession(s);
        return s;
      },
      async completeFromLink(link) {
        await pause();
        if (link.kind !== 'code' || link.code !== MOCK_LINK_CODE) {
          throw toApiError({ code: 'otp_expired', message: 'link hết hạn' });
        }
        const s = { userId: 'mock-parent', email: pendingEmail ?? 'link@example.com', isAnonymous: false };
        pendingEmail = null;
        setSession(s);
        return s;
      },
      async signInAnonymously() {
        await pause();
        const s = { userId: 'mock-child-device', email: null, isAnonymous: true };
        setSession(s);
        return s;
      },
      async signOut() {
        await pause();
        setSession(null);
      },
    },

    async getHome(): Promise<Home> {
      needLogin();
      await pause();
      if (!household) return null;
      return {
        householdId: household.id,
        memberCallName: household.memberCallName,
        role,
        householdState: hhState,
        children: visible().map((c) => ({
          ...c,
          coreConsent: states(c.id).get(PURPOSE_LICH)?.state === 'DANG_BAT',
          healthConsent: states(c.id).get(PURPOSE_SUCKHOE)?.state === 'DANG_BAT',
          alertConsent: states(c.id).get(PURPOSE_CONBAO)?.state === 'DANG_BAT',
        })),
        openDeletions: deletions.map((d) => ({ ...d })),
      };
    },

    async termsStatus() {
      needLogin();
      await pause();
      return { currentVersion: termsVersion, accepted: termsOk };
    },

    async termsAccept(version) {
      needLogin();
      await pause();
      if (version !== termsVersion) fail('VALIDATION', 'D-76.version', 'Điều khoản đã đổi, hãy mở lại và đọc bản mới.');
      const replay = termsOk;
      termsOk = true;
      return { version: termsVersion, replay };
    },

    async familyCreate(callName) {
      writable();
      await pause();
      if (!household && !termsOk) fail('TERMS_REQUIRED', 'D-76', 'Bạn cần đồng ý Điều khoản sử dụng trước khi tạo gia đình.');
      const name = callName.trim();
      if (name === '') fail('VALIDATION', 'BR-001', 'Cần tên gọi của bạn.');
      if (name.length > 40) fail('VALIDATION', 'BR-001', 'Tên gọi tối đa 40 ký tự.');
      const replay = household !== null;
      if (!household) household = { id: id('hh'), memberCallName: name };
      return { householdId: household.id, replay };
    },

    async touchActive() {
      needLogin();
      return { touched: true };
    },

    async childCreate(input: ChildInput) {
      writable();
      await pause();
      if (!household || household.id !== input.householdId) fail('NOT_FOUND', 'HH', 'Không tìm thấy gia đình.');
      if (input.idempotencyKey && seenKeys.has(input.idempotencyKey)) return { childId: seenKeys.get(input.idempotencyKey)! };
      const name = input.callName.trim();
      if (name === '') fail('VALIDATION', 'BR-001', 'Cần tên gọi của con.');
      if (name.length > 40) fail('VALIDATION', 'BR-001', 'Tên gọi tối đa 40 ký tự.');
      const grade = input.grade ?? null;
      const age = input.ageYears ?? null;
      if (grade !== null && (grade < 1 || grade > 9)) fail('VALIDATION', 'BR-001', 'Lớp từ 1 đến 9.');
      if (age !== null && (age < 0 || age > 18)) fail('VALIDATION', 'BR-001', 'Tuổi từ 0 đến 18.');
      if (grade === null && age === null) fail('VALIDATION', 'BR-001', 'Cần lớp hoặc tuổi của con.');
      const capMax = tierNow() === 'FREE' ? MOCK_CAPACITY.FREE.child : MOCK_CAPACITY.PAID.child;
      if (visible().length >= capMax) fail('PLAN_REQUIRED', 'FS-CAP.child', `Gói hiện tại của gia đình có tối đa ${capMax} con.`);
      const childId = id('child');
      children.push({ id: childId, callName: name, grade, ageYears: age, hasDevice: input.hasDevice, pairState: 'NONE', coreConsent: opts.defaultConsent !== false, healthConsent: opts.defaultConsent !== false, alertConsent: opts.defaultConsent !== false });
      if (input.idempotencyKey) seenKeys.set(input.idempotencyKey, childId);
      // D-73: máy chủ ghi đồng ý mặc định (lõi + hai mục riêng) cùng lúc tạo con.
      const m = states(childId);
      if (opts.defaultConsent !== false) for (const code of [PURPOSE_LICH, PURPOSE_SUCKHOE, PURPOSE_CONBAO]) m.set(code, { state: 'DANG_BAT', activeSince: new Date(now()).toISOString() });
      if (opts.defaultConsent !== false && opts.demoAlert) alerts.push({ id: id('alert'), childId, kind: 'KHONG_KHOE', createdAt: new Date(now() - 5 * 60_000).toISOString(), seenAt: null, key: null });
      if (opts.demoAlert) demoProposal(childId);
      return { childId };
    },

    async mySpace(): Promise<SpaceInfo> {
      needLogin();
      await pause();
      const tier = tierNow();
      const paid = tier !== 'FREE';
      const cap = paid ? MOCK_CAPACITY.PAID : MOCK_CAPACITY.FREE;
      const live = licenses.filter((l) => activeLic(l));
      return {
        tier,
        expired: tier === 'FREE' && licenses.length > 0,
        ownerExpiresAt: iso(ownerLics().reduce<number | null>((m, l) => (m === null || l.expiresAt > m ? l.expiresAt : m), null)),
        capacity: { childMax: cap.child, guardianMax: cap.guardian, childUsed: visible().length, guardianUsed: 0 },
        deviceMaxChild: MOCK_DEVICE_MAX_CHILD,
        cooldownDays: MOCK_LICENSE_COOLDOWN_DAYS,
        licenses: live.map((l) => ({ id: l.id, kind: l.kind, source: l.source, childId: l.childId, startsAt: null, expiresAt: new Date(l.expiresAt).toISOString(), cooldownUntil: iso(cooldownUntil(l)) })),
        children: visible().map((c) => {
          const l = licOf(c.id);
          return { childId: c.id, tier: childTierOf(c.id), licenseId: l?.id ?? null, licenseSource: l?.source ?? null, licenseActive: l ? activeLic(l) : false, licenseExpiresAt: l ? new Date(l.expiresAt).toISOString() : null, cooldownUntil: l ? iso(cooldownUntil(l)) : null, deviceMax: deviceMaxOf(c.id) };
        }),
        palQuestionsLeft: palStatus().remaining,
        trialAvailable: tier === 'FREE' && !trialUsed && !opts.trialNotOpenYet,
        trialOpensOn: licenses.length > 0 || trialUsed ? null : opts.trialNotOpenYet ? new Date(now() + 86_400_000).toISOString().slice(0, 10) : new Date(now() - 86_400_000).toISOString().slice(0, 10),
        trialDays: MOCK_TRIAL_DAYS,
      };
    },

    async trialStart(childId) {
      writable();
      await pause();
      if (licenses.length > 0 || trialUsed) fail('TRIAL_USED', 'D-78.household', 'Gia đình này đã dùng thử hoặc đã có gói.');
      if (opts.trialClaimed) fail('TRIAL_USED', 'D-78.claim', 'Máy này hoặc email này đã dùng thử rồi.');
      if (opts.trialNotOpenYet) fail('VALIDATION', 'D-82.trial_open', 'Dùng thử chưa mở.');
      const target = childId ? visibleChild(childId).id : null; // D-82: phụ huynh chọn Seat; không chọn thì license con nằm trong kho
      addLicense('OWNER', 'TRIAL', MOCK_TRIAL_DAYS);
      addLicense('CHILD', 'TRIAL', MOCK_TRIAL_DAYS, target);
      trialUsed = true;
      plan = 'TRIAL';
      trialEndsAt = new Date(now() + MOCK_TRIAL_DAYS * 86_400_000).toISOString();
      return { trialEndsAt, childId: target };
    },

    async licenseAssign(licenseId, childId) {
      writable();
      primaryOnly('Chỉ người quản lý chính cấp được license.');
      await pause();
      visibleChild(childId);
      const l = licenses.find((x) => x.id === licenseId && x.kind === 'CHILD');
      if (!l) fail('NOT_FOUND', 'LIC', 'Không tìm thấy license.');
      if (!activeLic(l)) fail('VALIDATION', 'LIC-EXP', 'License này đã hết hạn hoặc chưa có hiệu lực.');
      if (l.childId === childId) return { action: null, replay: true, cooldownUntil: iso(cooldownUntil(l)) };
      const other = licOf(childId);
      if (other && other.id !== l.id) fail('VALIDATION', 'LIC-02', 'Con này đã có license. Hãy thu hồi hoặc chuyển license đó trước.');
      // D-82: chuyển = license đang ở con khác, hoặc lần trước ở con khác (đi qua Pool). Cooldown chỉ tính từ lần chuyển.
      const move = l.childId !== null || (l.lastChildId !== null && l.lastChildId !== childId);
      const until = move ? cooldownUntil(l) : null;
      if (until !== null) fail('RATE_LIMITED', 'LIC-03', `License này vừa được chuyển. Chuyển lại được sau ${formatDateVn(new Date(until).toISOString())}.`);
      const action = move ? 'TRANSFER' : 'ASSIGN';
      l.childId = childId;
      l.lastChildId = childId;
      if (move) l.lastMovedAt = now();
      return { action, replay: false, cooldownUntil: iso(cooldownUntil(l)) };
    },

    async licenseRelease(licenseId) {
      writable();
      primaryOnly('Chỉ người quản lý chính thu hồi được license.');
      await pause();
      const l = licenses.find((x) => x.id === licenseId);
      if (!l) fail('NOT_FOUND', 'LIC', 'Không tìm thấy license.');
      if (l.kind !== 'CHILD') fail('VALIDATION', 'LIC', 'Chỉ thu hồi Child License.');
      if (l.childId === null) return { replay: true };
      l.childId = null; // giữ lastMovedAt: không đặt lại cooldown
      return { replay: false };
    },

    async myFamilyState(): Promise<MyFamilyState> {
      needLogin();
      await pause();
      const cid = pairedChildId ?? visible()[0]?.id ?? null;
      const sub = cid !== null && childTierOf(cid) === 'SUBSCRIBED';
      return { frozen: hhState === 'DONG_BANG', childTier: sub ? 'SUBSCRIBED' : 'FREE', canViewSchedule: true, canCheckin: true, canAlert: true, canMarkDone: sub, canReport: sub, canReminders: sub, canAi: sub, canPropose: sub };
    },

    async pairConfirm(childId, code, pinIn): Promise<PairConfirmResult> {
      writable();
      await pause();
      const child = visibleChild(childId);
      if (codeFails >= MOCK_MAX_CODE_FAILS) fail('RATE_LIMITED', 'BR-FAM-031', 'Đã thử quá nhiều lần. Hãy thử lại sau ít phút.');
      if (!child.hasDevice) fail('VALIDATION', 'BR-FAM-037', 'Con chưa có máy riêng. Chưa ghép được.');
      if (pin === null && pinIn === undefined) fail('VALIDATION', 'FR-01', 'Cần đặt Parent PIN khi ghép lần đầu.');
      if (pin !== null && pinIn !== undefined) fail('VALIDATION', 'FR-01', 'Đã có PIN. Muốn đổi PIN, hãy dùng chức năng đổi PIN.');
      if (pinIn !== undefined) {
        const bad = checkPin(pinIn, pinIn); // như pin_check_format: định dạng + dễ đoán
        if (bad) fail('VALIDATION', 'FR-01', bad);
      }
      if (code.trim() !== MOCK_PAIR_CODE) {
        codeFails += 1;
        throw apiErrorFromFailure({ ok: false, error: { code: 'NOT_FOUND', rule: 'BR-FAM-031', message_vi: 'Mã không đúng hoặc đã hết hạn.' } }, now());
      }
      if (pinIn !== undefined) pin = pinIn;
      codeFails = 0;
      child.pairState = 'PENDING';
      pairedChildId = childId;
      return { state: 'CHO_XAC_NHAN_MAY_CON', epoch: 1, pinSet: pinIn !== undefined };
    },

    async pairQrCreate(childId, pinIn) {
      writable();
      primaryOnly('Chỉ Owner của gia đình tạo mã QR ghép máy.');
      await pause();
      const child = visibleChild(childId);
      if (!child.hasDevice) fail('VALIDATION', 'BR-FAM-037', 'Con chưa có máy riêng. Chưa ghép được.');
      if (child.pairState === 'PAIRED' && deviceMaxOf(childId) <= 1) fail('DEVICE_LIMIT', 'DEV-01', `Con này đã ghép đủ ${deviceMaxOf(childId)} máy. Hãy gỡ một máy cũ trước khi ghép máy mới.`);
      if (pin === null && pinIn === undefined) fail('VALIDATION', 'FR-01', 'Cần đặt Parent PIN khi ghép lần đầu.');
      if (pin !== null && pinIn !== undefined) fail('VALIDATION', 'FR-01', 'Đã có PIN. Muốn đổi PIN, hãy dùng chức năng đổi PIN.');
      if (pinIn !== undefined) {
        const bad = checkPin(pinIn, pinIn);
        if (bad) fail('VALIDATION', 'FR-01', bad);
        pin = pinIn;
      }
      qrFor = childId;
      return { payload: MOCK_QR_PAYLOAD, expiresAt: new Date(now() + MOCK_QR_TTL_MINUTES * 60_000).toISOString(), ttlMinutes: MOCK_QR_TTL_MINUTES, pinSet: pinIn !== undefined };
    },

    async guardianInviteCreate(kind) {
      writable();
      primaryOnly('Chỉ người quản lý gia đình (Owner) mời được Guardian.');
      await pause();
      const max = tierNow() === 'FREE' ? MOCK_CAPACITY.FREE.guardian : MOCK_CAPACITY.PAID.guardian;
      if (guardians.length >= max) fail('VALIDATION', 'FS-01', `Gia đình đã đủ ${max} Guardian theo gói hiện tại.`);
      const expiresAt = new Date(now() + MOCK_INVITE_TTL_MINUTES * 60_000).toISOString();
      return kind === 'QR'
        ? { kind, payload: MOCK_INVITE_PAYLOAD, code: null, expiresAt, ttlMinutes: MOCK_INVITE_TTL_MINUTES }
        : { kind, payload: null, code: MOCK_INVITE_CODE, expiresAt, ttlMinutes: MOCK_INVITE_TTL_MINUTES };
    },

    async guardianInviteCancel() {
      needLogin();
      primaryOnly('Chỉ người quản lý gia đình (Owner) hủy được lời mời.');
      await pause();
    },

    async guardianJoin(secret, callName) {
      needLogin();
      await pause();
      if (!termsOk) fail('TERMS_REQUIRED', 'D-76', 'Bạn cần đồng ý Điều khoản sử dụng trước khi tham gia gia đình.');
      const name = callName.trim();
      if (name === '') fail('VALIDATION', 'BR-FAM-001', 'Cần tên gọi của bạn.');
      if (name.length > 40) fail('VALIDATION', 'BR-FAM-001', 'Tên gọi tối đa 40 ký tự.');
      if (household) fail('VALIDATION', 'BR-FAM-001', 'Tài khoản này đã thuộc một gia đình. Hãy rời gia đình đó trước.');
      const v = secret.trim();
      if (v !== MOCK_INVITE_PAYLOAD && v !== MOCK_INVITE_CODE) fail('NOT_FOUND', 'D-86', 'Mã mời không đúng hoặc đã hết hạn. Hãy nhờ người quản lý gia đình tạo mã mới.');
      // Gia đình giả có sẵn một con (bé Na) đã bật đồng ý, kèm một tin con báo để Guardian thấy.
      household = { id: id('hh'), memberCallName: name };
      role = 'SUPPORTER';
      const childId = id('child');
      children.push({ id: childId, callName: 'Na', grade: 4, ageYears: null, hasDevice: true, pairState: 'PAIRED', coreConsent: true, healthConsent: true, alertConsent: true });
      const m = states(childId);
      for (const code of [PURPOSE_LICH, PURPOSE_SUCKHOE, PURPOSE_CONBAO]) m.set(code, { state: 'DANG_BAT', activeSince: new Date(now()).toISOString() });
      alerts.push({ id: id('alert'), childId, kind: 'DON_SOM', createdAt: new Date(now() - 10 * 60_000).toISOString(), seenAt: null, key: null });
      demoProposal(childId);
    },

    async guardianRemove(memberId) {
      writable();
      primaryOnly('Chỉ người quản lý gia đình (Owner) gỡ được Guardian.');
      await pause();
      const i = guardians.findIndex((g) => g.memberId === memberId);
      if (i >= 0) guardians.splice(i, 1);
    },

    async listAdults() {
      needLogin();
      await pause();
      if (!household) return [];
      const me = { memberId: 'mem-me', callName: household.memberCallName, role, isSelf: true };
      return [me, ...guardians.map((g) => ({ ...g, role: 'SUPPORTER' as MemberRole, isSelf: false }))];
    },

    async pushRegister() {
      needLogin();
    },

    async pushUnregister() {},

    async notifyKick() {},

    /** Chỉ giả lập: thêm một Guardian vào gia đình của Owner (như có người vừa quét QR). */
    mockAddGuardian(callName: string) {
      guardians.push({ memberId: id('mem'), callName });
    },

    async childSchedule(childId, from, to) {
      scheduleReader(childId);
      await pause();
      const today = vnDate(now());
      const f = from ?? today;
      const tt = to ?? from ?? today;
      if (tt < f) fail('VALIDATION', 'BE-01', 'Ngày kết thúc phải sau ngày bắt đầu.');
      const days: ScheduleDay[] = [];
      for (let t = Date.parse(`${f}T00:00:00Z`); t <= Date.parse(`${tt}T00:00:00Z`); t += 86_400_000) {
        if (days.length >= 42) fail('VALIDATION', 'BE-01', 'Mỗi lần đọc tối đa 42 ngày.');
        days.push(mockDay(childId, new Date(t).toISOString().slice(0, 10)));
      }
      return { childId, hasSchedule: true, versionId: 'mock-version-1', rev: 1, today, days };
    },

    async childTodayProgress(childId) {
      scheduleReader(childId);
      await pause();
      return mockProgress(childId);
    },

    async taskCheck(childId, key, done) {
      const who = scheduleReader(childId);
      writable();
      await pause();
      const today = vnDate(now());
      const item = mockDay(childId, today).items.find((i) => i.key === key);
      if (!item) fail('NOT_FOUND', 'BE-02', 'Không có việc này trong lịch hôm nay.');
      if (who === 'DEVICE' && item.markBy !== 'CHILD') fail('FORBIDDEN', 'BE-02', 'Việc này không do con tự đánh dấu.');
      if (who === 'DEVICE' && childTierOf(childId) !== 'SUBSCRIBED') fail('FORBIDDEN', 'D-79', 'Đánh dấu Xong cần Child License còn hạn.');
      if (who === 'ADULT' && item.markBy !== 'PARENT') fail('FORBIDDEN', 'BE-02', 'Việc này do con tự đánh dấu.');
      if (who === 'ADULT') primaryOnly('Chỉ người quản lý gia đình xác nhận việc này.');
      const k = `${childId}|${today}|${key}`;
      if (done && !checks.has(k)) checks.set(k, new Date(now()).toISOString());
      if (!done) checks.delete(k);
      return mockProgress(childId);
    },

    async ownerTransferRequest(toMemberId) {
      noKid();
      needLogin();
      primaryOnly('Chỉ Owner chuyển quyền Owner.');
      writable();
      await pause();
      const g = guardians.find((x) => x.memberId === toMemberId);
      if (!g) fail('VALIDATION', 'BE-06', 'Chỉ chuyển được cho Guardian đang tham gia gia đình.');
      if (transfer?.state === 'CHO' && transfer.toMemberId === toMemberId) return transfer;
      transfer = { id: id('transfer'), state: 'CHO', fromMemberId: 'mem-me', fromCallName: household?.memberCallName ?? '', toMemberId, toCallName: g.callName,
        createdAt: new Date(now()).toISOString(), expiresAt: new Date(now() + 72 * 3_600_000).toISOString(), decidedAt: null };
      return transfer;
    },

    async ownerTransferCancel() {
      noKid();
      primaryOnly('Chỉ Owner hủy yêu cầu chuyển Owner.');
      await pause();
      if (transfer?.state === 'CHO') transfer = { ...transfer, state: 'HUY', decidedAt: new Date(now()).toISOString() };
    },

    async ownerTransferPending() {
      noKid();
      needLogin();
      await pause();
      return transfer?.state === 'CHO' && role === 'PRIMARY' ? { transfer, direction: 'OUT' as const } : null;
    },

    async ownerTransferRespond() {
      noKid();
      await pause();
      fail('NOT_FOUND', 'BE-06', 'Không tìm thấy.');
    },

    /** Chỉ giả lập: Guardian đồng ý yêu cầu đang chờ -> người dùng giả lập thành Guardian. */
    mockAcceptOwnerTransfer() {
      if (transfer?.state !== 'CHO') return;
      transfer = { ...transfer, state: 'DONG_Y', decidedAt: new Date(now()).toISOString() };
      role = 'SUPPORTER';
    },

    async childRemove(childId, confirm) {
      needLogin();
      noKid();
      if (removed.has(childId) && role === 'PRIMARY') return { bindingsRevoked: 0, licenseId: null, replay: true };
      visibleChild(childId);
      primaryOnly('Chỉ Owner gỡ con khỏi gia đình.');
      if (!confirm) fail('VALIDATION', 'BE-04', 'Cần xác nhận lần hai để gỡ con khỏi gia đình.');
      await pause();
      const licenseId = licOf(childId)?.id ?? null;
      hideChild(childId);   // license về Pool, giữ hạn và mốc cooldown
      removed.set(childId, new Date(now()).toISOString());
      const c = children.find((x) => x.id === childId);
      const wasPaired = c?.pairState === 'PAIRED';
      if (c) c.pairState = 'NONE';
      if (bound?.childId === childId) bound = null;
      for (const p of proposals) if (p.childId === childId && p.state === 'CHO_DUYET') p.state = 'DA_HUY';
      return { bindingsRevoked: wasPaired ? 1 : 0, licenseId, replay: false };
    },

    async childrenRemoved() {
      needLogin();
      noKid();
      primaryOnly('Chỉ Owner xem con đã gỡ.');
      await pause();
      const childMax = tierNow() === 'FREE' ? MOCK_CAPACITY.FREE.child : MOCK_CAPACITY.PAID.child;
      const items = children.filter((c) => removed.has(c.id)).map((c) => ({ childId: c.id, callName: c.callName, grade: c.grade, ageYears: c.ageYears, hasDevice: c.hasDevice, removedAt: removed.get(c.id)!, hasSchedule: true }));
      return { items, capacity: { childMax, guardianMax: tierNow() === 'FREE' ? MOCK_CAPACITY.FREE.guardian : MOCK_CAPACITY.PAID.guardian, childUsed: visible().length, guardianUsed: guardians.length } };
    },

    async childRestore(childId) {
      needLogin();
      noKid();
      if (!removed.has(childId)) {
        if (visible().some((c) => c.id === childId)) return { childId, replay: true };
        fail('NOT_FOUND', 'BE-05', 'Không tìm thấy.');
      }
      primaryOnly('Chỉ Owner thêm lại con.');
      writable();
      await pause();
      const capMax = tierNow() === 'FREE' ? MOCK_CAPACITY.FREE.child : MOCK_CAPACITY.PAID.child;
      if (visible().length >= capMax) fail('PLAN_REQUIRED', 'FS-CAP.child', `Gói hiện tại của gia đình có tối đa ${capMax} con.`);
      removed.delete(childId);
      hidden.delete(childId);
      return { childId, replay: false };
    },

    async proposalCreate(input) {
      const kid = asKid();
      writable();
      await pause();
      const dup = input.idempotencyKey ? proposals.find((p) => p.id === `prop-${input.idempotencyKey}`) : undefined;
      if (dup) return viewP(dup);
      if (childTierOf(kid.childId) !== 'SUBSCRIBED') fail('FORBIDDEN', 'D-79', 'Gửi đề xuất cần Child License còn hạn.');
      if (input.kind === 'KHAC' && !input.note?.trim()) fail('VALIDATION', 'BE-03', 'Con ghi thêm mong muốn nhé.');
      if ((input.note ?? '').length > 300) fail('VALIDATION', 'BE-03', 'Ghi chú dài tối đa 300 ký tự.');
      if (input.scope === 'THANG' && input.dateTo) fail('VALIDATION', 'BE-03', 'Ngày kết thúc không hợp lệ.');
      if (proposals.filter((p) => p.childId === kid.childId && p.state === 'CHO_DUYET').length >= 5) {
        fail('RATE_LIMITED', 'BE-03', 'Con đang có nhiều đề xuất chờ bố mẹ xem. Chờ bố mẹ trả lời nhé.');
      }
      const p: Proposal = {
        id: input.idempotencyKey ? `prop-${input.idempotencyKey}` : id('prop'), childId: kid.childId, kind: input.kind, scope: input.scope,
        dateFrom: input.dateFrom, dateTo: input.dateTo ?? null, activityId: input.activityId ?? null, activityName: null, blockKey: input.blockKey ?? null,
        note: input.note?.trim() || null, state: 'CHO_DUYET', createdAt: new Date(now()).toISOString(), decidedAt: null, decidedByCallName: null,
        decidedByRole: null, comment: null, appliedVersionId: null, appliedAt: null, canDecide: false,
      };
      proposals.unshift(p);
      return viewP(p);
    },

    async proposalCancel(pid) {
      asKid();
      await pause();
      const p = findProposal(pid);
      if (p.state === 'DA_HUY') return;
      if (p.state !== 'CHO_DUYET') fail('VALIDATION', 'BE-03', 'Bố mẹ đã trả lời đề xuất này.');
      p.state = 'DA_HUY';
    },

    async proposalList(childId, state) {
      const me = needLogin();
      await pause();
      if (childId) scheduleReader(childId);
      const kids = childId ? [childId] : me.isAnonymous ? (bound ? [bound.childId] : []) : visible().map((c) => c.id);
      const all = proposals.filter((p) => kids.includes(p.childId));
      return { items: all.filter((p) => !state || p.state === state).map(viewP), pending: all.filter((p) => p.state === 'CHO_DUYET').length };
    },

    async proposalDecide(pid, approve, comment) {
      noKid();
      const p = findProposal(pid);
      if (!canDecide()) fail('FORBIDDEN', 'BE-03', 'Guardian duyệt đề xuất khi gia đình có gói. Nhờ Owner duyệt nhé.');
      writable();
      await pause();
      const st = approve ? 'DA_DUYET' : 'TU_CHOI';
      if (p.state === st) return { proposal: viewP(p), next: null };
      if (p.state !== 'CHO_DUYET') fail('VALIDATION', 'BE-03', 'Đề xuất này đã được xử lý.');
      Object.assign(p, { state: st, decidedAt: new Date(now()).toISOString(), decidedByCallName: household?.memberCallName ?? null, decidedByRole: role, comment: comment?.trim() || null });
      return { proposal: viewP(p), next: approve ? 'LAP_LICH' : null };
    },

    async proposalMarkApplied(pid, versionId) {
      noKid();
      const p = findProposal(pid);
      primaryOnly('Chỉ Owner cập nhật lịch.');
      writable();
      await pause();
      if (p.state === 'DA_AP_DUNG' && p.appliedVersionId === versionId) return viewP(p);
      if (p.state !== 'DA_DUYET') fail('VALIDATION', 'BE-03', 'Chỉ gắn lịch cho đề xuất đã duyệt.');
      Object.assign(p, { state: 'DA_AP_DUNG', appliedVersionId: versionId, appliedAt: new Date(now()).toISOString() });
      return viewP(p);
    },

    async childDevices(childId) {
      needLogin();
      primaryOnly('Chỉ Owner của gia đình xem máy của con.');
      await pause();
      const child = visibleChild(childId);
      const info = deviceInfo.get(childId);
      return { deviceMax: deviceMaxOf(childId), devices: child.pairState === 'PAIRED' ? [{ bindingId: `bind-${childId}`, epoch: 1, pairedAt: new Date(now() - 86_400_000).toISOString(), deviceModel: info?.model ?? null, osName: info?.osName ?? null, osVersion: info?.osVersion ?? null, appVersion: info?.appVersion ?? null, lastActiveAt: info ? new Date(info.at).toISOString() : null }] : [] };
    },

    async pinSet(p) {
      writable();
      await pause();
      const bad = checkPin(p, p);
      if (bad) fail('VALIDATION', 'FR-01', bad);
      pin = p;
      pinTries = 0;
      pinLockedUntil = null;
    },

    async getConsentOverview(childId): Promise<ConsentOverview> {
      needLogin();
      await pause();
      visibleChild(childId);
      const st: ConsentOverview['states'] = {};
      for (const [code, v] of states(childId)) st[code] = { ...v };
      return { purposes: MOCK_PURPOSES.map((p) => ({ ...p })), states: st };
    },

    async consentRecord(input) {
      if (input.event === 'RUT') needLogin(); // rút luôn được, kể cả khi đóng băng (D-64)
      else writable();
      await pause();
      noKid();
      const { childId, purposeCode: code, event } = input;
      visibleChild(childId);
      if (event !== 'DONG_Y' && event !== 'RUT') fail('VALIDATION', 'BR-CON-002', 'Sự kiện không hợp lệ.');
      if (role !== 'PRIMARY' && !input.forSelf) fail('FORBIDDEN', 'BR-CON-053', 'Chỉ người quản lý chính ghi đồng ý theo con.');
      const p = MOCK_PURPOSES.find((x) => x.code === code);
      if (!p) fail('VALIDATION', 'BR-CON-001', 'Mục đích không có trong danh mục.');
      if (event === 'DONG_Y' && !p.collectEnabled) fail('FEATURE_OFF', 'C-07', 'Mục này chưa mở ở bản thử.');
      if (event === 'RUT' && !input.forSelf && p.kind === 'LOI') {
        fail('VALIDATION', 'BR-CON-026', 'Rút mục lõi nghĩa là rút toàn bộ. Hãy dùng chức năng rút toàn bộ.');
      }
      if (input.idempotencyKey) {
        const old = consentKeys.get(input.idempotencyKey);
        if (old) {
          if (old.child === childId && old.code === code && old.event === event) return { changed: false, replay: true, effective: effective(childId, code) };
          fail('VALIDATION', 'idempotency', 'Khóa gửi lại không hợp lệ.');
        }
        consentKeys.set(input.idempotencyKey, { child: childId, code, event });
      }
      if (input.forSelf) {
        const k = `${childId}|${code}`;
        const changed = selfLast.get(k) !== event;
        selfLast.set(k, event);
        return { changed, replay: false, effective: false };
      }
      const m = states(childId);
      const cur = m.get(code)?.state;
      if ((event === 'DONG_Y' && cur === 'DANG_BAT') || (event === 'RUT' && cur !== 'DANG_BAT')) return { changed: false, replay: false, effective: effective(childId, code) };
      if (event === 'DONG_Y') {
        m.set(code, { state: 'DANG_BAT', activeSince: new Date(now()).toISOString() });
        if (code === PURPOSE_CONBAO && opts.demoAlert) {
          alerts.push({ id: id('alert'), childId, kind: 'KHONG_KHOE', createdAt: new Date(now() - 5 * 60_000).toISOString(), seenAt: null, key: null });
        }
        return { changed: true, replay: false, effective: effective(childId, code) };
      }
      m.set(code, { state: 'DA_RUT', activeSince: null });
      if (code === PURPOSE_SUCKHOE) notes.delete(childId); // máy chủ: ẩn ngay và xếp hàng xóa; đồng ý lại không hiện lại cái cũ
      if (code === PURPOSE_CONBAO) for (let i = alerts.length - 1; i >= 0; i--) if (alerts[i].childId === childId) alerts.splice(i, 1);
      return { changed: true, replay: false, effective: false };
    },

    async childSettingGet(childId) {
      needLogin();
      await pause();
      noKid();
      visibleChild(childId);
      return { aiChatEnabled: aiChat.get(childId) === true };
    },

    async childSettingSet(childId, key, value) {
      if (value) writable();
      else needLogin(); // tắt = thu hẹp, luôn được
      await pause();
      noKid();
      visibleChild(childId);
      primaryOnly('Chỉ người quản lý chính đổi cài đặt này.');
      if (key !== 'ai_chat_enabled') fail('VALIDATION', 'BR-CON-034', 'Cài đặt không hợp lệ.');
      aiChat.set(childId, value);
      return { aiChatEnabled: value };
    },

    async withdrawAllStart(childId) {
      needLogin(); // rút luôn được, kể cả khi đóng băng (D-64)
      await pause();
      noKid();
      primaryOnly('Chỉ người quản lý chính rút đồng ý toàn bộ.');
      const child = visibleChild(childId);
      const codes = [...states(childId)].filter(([, v]) => v.state === 'DANG_BAT').map(([c]) => c).sort();
      const token = id('tok');
      withdrawTokens.set(childId, { token, expiresAt: now() + MOCK_WITHDRAW_TTL_MINUTES * 60_000 });
      return {
        confirmToken: token,
        expiresAt: new Date(now() + MOCK_WITHDRAW_TTL_MINUTES * 60_000).toISOString(),
        consequences: {
          purposesWithdrawn: codes,
          childHidden: true,
          deviceUnlinked: child.pairState !== 'NONE',
          deletionRequest: true,
          hardDeletedNow: false,
          canReconsent: false,
        },
      };
    },

    async withdrawAllConfirm(childId, confirmToken) {
      needLogin();
      await pause();
      noKid();
      primaryOnly('Chỉ người quản lý chính rút đồng ý toàn bộ.');
      const done = deletions.find((d) => d.childId === childId && d.scope === 'HO_SO_CON');
      if (done) return { replay: true, deletionRequestId: done.id, acceptedAt: done.acceptedAt, state: done.state, hardDeleted: false };
      visibleChild(childId);
      const t = withdrawTokens.get(childId);
      if (!t || t.token !== confirmToken || t.expiresAt <= now()) fail('VALIDATION', 'D-42', 'Cần xác nhận lại từ bước đầu.');
      withdrawTokens.delete(childId);
      const m = states(childId);
      for (const [c, v] of m) if (v.state === 'DANG_BAT') m.set(c, { state: 'DA_RUT', activeSince: null });
      hideChild(childId);
      const d: OpenDeletion = { id: id('del'), scope: 'HO_SO_CON', childId, acceptedAt: new Date(now()).toISOString(), state: 'CHO_QUYET_HAN' };
      deletions.push(d);
      return { replay: false, deletionRequestId: d.id, acceptedAt: d.acceptedAt, state: d.state, hardDeleted: false };
    },

    async householdReopen(confirm) {
      needLogin();
      await pause();
      noKid();
      if (!household) fail('FORBIDDEN', 'BR-FAM-057', 'Bạn chưa thuộc gia đình nào.');
      if (role !== 'PRIMARY') fail('FORBIDDEN', 'BR-FAM-057', 'Chỉ người quản lý chính mở lại được. Bạn có thể nhắc người quản lý chính.');
      if (hhState === 'HOAT_DONG') return { changed: false };
      if (hhState !== 'DONG_BANG') fail('VALIDATION', 'BR-CON-086', 'Gia đình này không mở lại được.');
      if (confirm !== true) fail('VALIDATION', 'BR-FAM-057', 'Cần xác nhận rõ ràng để mở lại.');
      hhState = 'HOAT_DONG';
      return { changed: true };
    },

    async deletionRequest(scope, childId): Promise<DeletionResult> {
      needLogin();
      await pause();
      noKid();
      if (!household) fail('NOT_FOUND', '', '');
      if (!['HO_SO_CON', 'NGUOI_LON_ROI', 'GIA_DINH'].includes(scope)) fail('VALIDATION', 'BR-FAM-085', 'Phạm vi yêu cầu xóa không hợp lệ.');
      const same = (d: OpenDeletion) => d.scope === scope && (scope !== 'HO_SO_CON' || d.childId === childId);
      const replayOf = (d: OpenDeletion): DeletionResult => ({ replay: true, scope: d.scope, deletionRequestId: d.id, acceptedAt: d.acceptedAt, state: d.state, hardDeleted: false });
      if (scope === 'NGUOI_LON_ROI') {
        const d = deletions.find(same);
        if (d) return replayOf(d);
        if (role === 'PRIMARY') fail('VALIDATION', 'BR-FAM-016', 'Người quản lý chính chưa rời được: hãy chuyển quyền hoặc xóa gia đình.');
      } else {
        primaryOnly('Chỉ người quản lý chính gửi được yêu cầu này.');
        if (scope === 'HO_SO_CON') {
          if (!childId) fail('VALIDATION', 'BR-FAM-080', 'Cần chọn hồ sơ con.');
          if (!children.some((c) => c.id === childId)) fail('NOT_FOUND', '', '');
        }
        const d = deletions.find(same);
        if (d) return replayOf(d);
      }
      if (hhState !== 'HOAT_DONG' && hhState !== 'DONG_BANG') fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng, chưa thay đổi được.'); // đóng băng vẫn gửi được (D-64)
      const rec: OpenDeletion = { id: id('del'), scope, childId: scope === 'HO_SO_CON' ? (childId ?? null) : null, acceptedAt: new Date(now()).toISOString(), state: 'CHO_QUYET_HAN' };
      deletions.push(rec);
      if (scope === 'HO_SO_CON' && childId) hideChild(childId);
      if (scope === 'GIA_DINH') {
        for (const c of children) hideChild(c.id);
        hhState = 'CHO_XOA';
      }
      if (scope === 'NGUOI_LON_ROI') household = null;
      return { replay: false, scope, deletionRequestId: rec.id, acceptedAt: rec.acceptedAt, state: rec.state, hardDeleted: false };
    },

    async exportRequest(scope) {
      needLogin();
      await pause();
      noKid();
      primaryOnly('Chỉ người quản lý chính yêu cầu xuất dữ liệu của gia đình.');
      if (scope !== 'GIA_DINH' && scope !== 'HO_SO_CON') fail('VALIDATION', 'BR-CON-060', 'Phạm vi xuất không hợp lệ.');
      fail('BLOCKED_H4', 'BR-CON-056', 'Xuất dữ liệu chưa mở ở bản thử.');
    },

    async getMyConsent(childId) {
      needLogin();
      await pause();
      if (opts.childConsent) return [...opts.childConsent];
      const m = consent.get(childId);
      if (!m) return [...MOCK_CHILD_DEFAULT_CONSENT];
      return effectiveCodes({ purposes: MOCK_PURPOSES, states: Object.fromEntries(m) });
    },

    async getFamilyState() {
      needLogin();
      return hhState === 'DONG_BANG' ? 'FROZEN' : 'ACTIVE';
    },

    async childConsentRecord() {
      const b = asKid();
      await pause();
      if (hhState === 'DONG_BANG') fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng app.');
      if (consent.has(b.childId) && !effective(b.childId, PURPOSE_LICH)) fail('FORBIDDEN', 'BR-CON-001', 'Bố mẹ chưa đồng ý phần cốt lõi.');
      const changed = !childConsented.has(b.childId);
      childConsented.add(b.childId);
      return { changed, consentedAt: new Date(now()).toISOString() };
    },

    async childAlertSend(kind: AlertKind, idempotencyKey, bindingEpoch) {
      const b = asKid();
      await pause();
      if (bindingEpoch !== undefined && bindingEpoch !== b.epoch) fail('CONFLICT_REV', 'D-67', 'Máy này không còn là máy đã ghép.');
      if (hhState === 'DONG_BANG') fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng app.');
      if (!['KHONG_KHOE', 'DON_SOM', 'GOI_BO_ME'].includes(kind)) fail('VALIDATION', 'D-67', 'Chỉ chọn câu có sẵn.');
      if (idempotencyKey) {
        const old = alerts.find((a) => a.key === idempotencyKey);
        if (old) return { id: old.id, replay: true, createdAt: old.createdAt };
      }
      const codes = opts.childConsent ?? (consent.has(b.childId) ? effectiveCodes({ purposes: MOCK_PURPOSES, states: Object.fromEntries(states(b.childId)) }) : MOCK_CHILD_DEFAULT_CONSENT);
      if (!codes.includes(PURPOSE_CONBAO)) fail('FORBIDDEN', 'D-67', 'Bố mẹ chưa bật tính năng này.');
      const t = now();
      if (alerts.filter((a) => a.childId === b.childId && a.key !== null && Date.parse(a.createdAt) > t - 3_600_000).length >= MOCK_ALERT_MAX_PER_HOUR) {
        fail('RATE_LIMITED', 'D-67', 'Đã báo nhiều lần, hãy chờ một lúc.');
      }
      const a = { id: id('alert'), childId: b.childId, kind, createdAt: new Date(t).toISOString(), seenAt: null, key: idempotencyKey ?? `auto-${seq}` };
      alerts.push(a);
      return { id: a.id, replay: false, createdAt: a.createdAt };
    },

    async listHealthNotes(childId) {
      needLogin();
      await pause();
      visibleChild(childId);
      if (!effective(childId, PURPOSE_SUCKHOE)) return [];
      return (notes.get(childId) ?? []).map((n) => ({ ...n }));
    },

    async healthNoteAdd(input) {
      writable();
      await pause();
      noKid();
      primaryOnly('Chỉ người quản lý chính ghi thông tin sức khỏe.');
      visibleChild(input.childId);
      checkNote(input.kind, input.content, input.sourceNote ?? null);
      if (input.declaredAt && input.declaredAt > new Date(now()).toISOString().slice(0, 10)) fail('VALIDATION', 'D-66', 'Ngày khai không ở tương lai.');
      if (!effective(input.childId, PURPOSE_SUCKHOE)) fail('FORBIDDEN', 'D-66', 'Cần đồng ý riêng cho thông tin sức khỏe trước.');
      const list = notes.get(input.childId) ?? [];
      if (list.length >= 50) fail('VALIDATION', 'D-66', 'Mỗi con tối đa 50 ghi chú sức khỏe.');
      const n: HealthNote = {
        id: id('note'),
        childId: input.childId,
        kind: input.kind,
        content: input.content.trim(),
        declaredByName: household?.memberCallName ?? null,
        declaredByRole: role,
        declaredAt: input.declaredAt ?? new Date(now() + 7 * 3_600_000).toISOString().slice(0, 10),
        sourceNote: input.sourceNote?.trim() ? input.sourceNote.trim() : null,
        active: true,
      };
      notes.set(input.childId, [...list, n]);
      return { ...n };
    },

    async healthNoteUpdate(noteId, patch) {
      const found = [...notes.values()].flat().find((n) => n.id === noteId);
      const narrow = Object.keys(patch).length === 1 && patch.active === false;
      if (narrow) needLogin();
      else writable();
      await pause();
      noKid();
      primaryOnly('Chỉ người quản lý chính sửa thông tin sức khỏe.');
      if (Object.keys(patch).length === 0) fail('VALIDATION', 'D-66', 'Không có gì để sửa.');
      if (!found) fail('NOT_FOUND', '', '');
      if (!narrow && !effective(found.childId, PURPOSE_SUCKHOE)) fail('FORBIDDEN', 'D-66', 'Cần đồng ý riêng cho thông tin sức khỏe trước.');
      checkNote(patch.kind ?? found.kind, patch.content ?? found.content, patch.sourceNote === undefined ? found.sourceNote : patch.sourceNote);
      if (patch.kind !== undefined) found.kind = patch.kind;
      if (patch.content !== undefined) found.content = patch.content.trim();
      if (patch.sourceNote !== undefined) found.sourceNote = patch.sourceNote && patch.sourceNote.trim() ? patch.sourceNote.trim() : null;
      if (patch.declaredAt !== undefined) found.declaredAt = patch.declaredAt;
      if (patch.active !== undefined) found.active = patch.active;
      return { ...found };
    },

    async healthNoteDelete(noteId) {
      needLogin(); // thu hẹp: luôn được, kể cả đóng băng
      await pause();
      noKid();
      primaryOnly('Chỉ người quản lý chính xóa thông tin sức khỏe.');
      for (const [cid, list] of notes) {
        if (list.some((n) => n.id === noteId)) {
          notes.set(cid, list.filter((n) => n.id !== noteId));
          return;
        }
      }
      fail('NOT_FOUND', '', '');
    },

    async listChildAlerts() {
      needLogin();
      await pause();
      noKid();
      const cutoff = now() - MOCK_ALERT_RETENTION_DAYS * 86_400_000;
      const ok = new Set(visible().filter((c) => effective(c.id, PURPOSE_CONBAO)).map((c) => c.id));
      return alerts
        .filter((a) => ok.has(a.childId) && Date.parse(a.createdAt) > cutoff)
        .map(({ key: _k, ...a }) => ({ ...a }))
        .sort((x, y) => Date.parse(y.createdAt) - Date.parse(x.createdAt));
    },

    async childAlertSeen(alertId) {
      writable();
      await pause();
      noKid();
      const a = alerts.find((x) => x.id === alertId);
      if (!a) fail('NOT_FOUND', '', '');
      if (a.seenAt === null) a.seenAt = new Date(now()).toISOString();
    },

    async pairCodeCreate(): Promise<PairCode> {
      needLogin();
      await pause();
      codesIssued += 1;
      pendingCalls = 0;
      pendingShown = false;
      const code = codesIssued === 1 ? MOCK_PAIR_CODE : String(Math.floor(100000 + Math.random() * 900000));
      return { code, expiresAt: new Date(now() + 10 * 60_000).toISOString() };
    },

    async deviceReport(info, bindingEpoch) {
      needLogin();
      await pause();
      if (!bound) fail('NOT_FOUND', 'RMV-05', 'Máy này không còn được ghép.');
      if (bindingEpoch !== undefined && bindingEpoch !== bound.epoch) fail('CONFLICT_REV', 'RMV-05', 'Máy này không còn là máy đã ghép.');
      deviceInfo.set(bound.childId, { ...info, at: now() });
    },

    async pairQrRedeem(content) {
      needLogin();
      await pause();
      if (bound) fail('VALIDATION', 'BR-FAM-036', 'Máy này đã ghép. Hãy hủy liên kết trước khi ghép lại.');
      const c = content.trim();
      if (qrUsed || (c !== MOCK_QR_PAYLOAD && c !== MOCK_QR_PAYLOAD.replace('ppal:pair:v1:', ''))) {
        throw apiErrorFromFailure({ ok: false, error: { code: 'NOT_FOUND', rule: 'ID-01', message_vi: 'Mã QR không đúng hoặc đã hết hạn. Hãy nhờ bố mẹ tạo mã mới.' } }, now());
      }
      qrUsed = true;
      pairedChildId = qrFor ?? pairedChildId;
      codesIssued = Math.max(codesIssued, 1);
      pendingShown = true; // con quét QR là bố mẹ đã tạo yêu cầu: hỏi "Kết nối với ...?" ngay
      return { state: 'CHO_XAC_NHAN_MAY_CON' as const };
    },

    async pairPending(): Promise<PairPending> {
      needLogin();
      await pause();
      if (codesIssued === 0 || bound) return { pending: false };
      if (!pendingShown) {
        pendingCalls += 1;
        if (pendingCalls <= acceptAfter) return { pending: false };
        pendingShown = true;
      }
      return { pending: true, adultCallName: household?.memberCallName ?? MOCK_ADULT_NAME, expiresAt: new Date(now() + 5 * 60_000).toISOString() };
    },

    async pairAccept(): Promise<Binding> {
      needLogin();
      await pause();
      if (!pendingShown) fail('NOT_FOUND', 'AD-11', 'Không có yêu cầu ghép nào đang chờ.');
      epochSeq += 1;
      pendingShown = false;
      bound = { childId: pairedChildId ?? 'mock-child-1', epoch: epochSeq };
      const kid = children.find((c) => c.id === bound!.childId);
      if (kid) kid.pairState = 'PAIRED'; // phía bố mẹ (cùng mock) thấy con đã ghép
      return { ...bound };
    },

    async pairDecline() {
      needLogin();
      await pause();
      pendingShown = false;
      codesIssued = 0; // mã đã dùng, máy con phải lấy mã mới
    },

    async getMyBinding() {
      needLogin();
      return bound ? { ...bound } : null;
    },

    async unlinkDevice(childId, p, bindingEpoch, bindingId) {
      const me = needLogin();
      await pause();
      const bad = checkPin(p);
      if (bad) fail('VALIDATION', 'FR-01', bad);
      if (bindingId !== undefined) {
        // D-80, DEV-02: Owner gỡ một máy được chọn (danh sách từ childDevices).
        const child = visibleChild(childId);
        if (bindingId !== `bind-${childId}` || child.pairState !== 'PAIRED') fail('NOT_FOUND', '', 'Không có liên kết nào để hủy.');
        if (p !== (pin ?? MOCK_DEFAULT_PIN)) {
          pinTries += 1;
          throw apiErrorFromFailure({ ok: false, error: { code: 'FORBIDDEN', rule: 'FR01-T02', message_vi: 'PIN chưa đúng.', attempts_left: MOCK_MAX_PIN_TRIES - pinTries, locked_until: null } }, now());
        }
        child.pairState = 'NONE';
        pinTries = 0;
        return;
      }
      if (!bound || bound.childId !== childId) fail('NOT_FOUND', '', 'Không có liên kết nào để hủy.');
      if (me.isAnonymous && bindingEpoch === undefined) fail('VALIDATION', 'FR01-T09', 'Thiếu epoch của liên kết.');
      if (bindingEpoch !== undefined && bindingEpoch !== bound.epoch) fail('CONFLICT_REV', 'FR01-T09', 'Liên kết đã thay đổi. Hãy tải lại.');
      const t = now();
      if (pinLockedUntil !== null && pinLockedUntil > t) fail('RATE_LIMITED', 'PR-FAM-05', 'PIN đang tạm khóa. Hãy thử lại sau.');
      if (p !== (pin ?? MOCK_DEFAULT_PIN)) {
        pinTries += 1;
        if (pinTries >= MOCK_MAX_PIN_TRIES) {
          pinTries = 0;
          pinLockedUntil = t + MOCK_LOCK_MINUTES * 60_000;
        }
        throw apiErrorFromFailure(
          {
            ok: false,
            error: {
              code: 'FORBIDDEN',
              rule: 'FR01-T02',
              message_vi: 'PIN chưa đúng.',
              attempts_left: pinLockedUntil !== null ? 0 : MOCK_MAX_PIN_TRIES - pinTries,
              locked_until: pinLockedUntil !== null ? new Date(pinLockedUntil).toISOString() : null,
            },
          },
          t,
        );
      }
      bound = null;
      pinTries = 0;
      pinLockedUntil = null;
      codesIssued = 0;
      pendingShown = false;
    },

    async palQuota() {
      needLogin();
      return palStatus();
    },

    async palSend(input): Promise<PalReply> {
      needLogin();
      await pause();
      const done = palReplays.get(input.idempotencyKey);
      if (done) return done;
      const q = palStatus();
      if (q.state === 'LOCKED') fail('PAL_LOCKED', 'PAL-LOCKED', 'Pal đang tạm dừng.');
      if (q.state === 'OFF') fail('FEATURE_OFF', 'PAL-FLAG', 'Tính năng trò chuyện với Pal đang tắt.');
      const text = input.message.trim();
      if (text === '') fail('VALIDATION', 'PAL-IN', 'Bạn nhập câu hỏi trước nhé.');
      const blocked = /muốn chết|tự tử|tu tu/i.test(text);
      if (!blocked && q.state !== 'OK') fail('RATE_LIMITED', 'PAL-QUOTA', 'Hôm nay bạn đã dùng hết lượt hỏi Pal.');
      palConv = input.conversationId ?? palConv ?? id('pal-conv');
      const reply = blocked ? MOCK_PAL_SAFETY_REPLY : MOCK_PAL_REPLIES[palUsed % MOCK_PAL_REPLIES.length];
      if (!blocked) palUsed += 1;
      const flags = blocked ? ['EMERGENCY_SELF_HARM'] : [];
      const at = new Date(now()).toISOString();
      palMsgs.push({ id: id('pal-msg'), role: 'user', content: text, flags: [], createdAt: at });
      palMsgs.push({ id: id('pal-msg'), role: 'assistant', content: reply, flags, createdAt: at });
      const out: PalReply = { conversationId: palConv, reply, blocked, flags, remaining: palStatus().remaining, state: palStatus().state };
      palReplays.set(input.idempotencyKey, out);
      return out;
    },

    async palHistory() {
      needLogin();
      return { conversationId: palConv, messages: [...palMsgs] };
    },
  };
  return api;
}
