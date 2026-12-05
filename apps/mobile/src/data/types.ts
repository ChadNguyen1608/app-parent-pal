// Kiểu dữ liệu và giao diện của lớp gọi máy chủ (T1.7). Tên hàm khớp RPC schema `app`.
// Khớp hợp đồng RPC thật ở backend/supabase/migrations (T1.2, T1.5, T1.6): xem README mục "Hợp đồng RPC".
// Hàm có {"ok": false} (pair_confirm, pair_accept, unlink_device) ném ApiError, nên chỗ gọi chỉ cần try/catch.

import type { AuthLink } from './auth-link.ts';

export type SessionInfo = { userId: string; email: string | null; isAnonymous: boolean };

export type PairState = 'NONE' | 'PENDING' | 'PAIRED';

export type Child = {
  id: string;
  callName: string;
  grade: number | null;
  ageYears: number | null;
  hasDevice: boolean;
  pairState: PairState;
  /** MD-LICH (mục lõi) đang bật: chưa có thì chưa được dùng hồ sơ này (PA-02 chặn). */
  coreConsent: boolean;
  /** MD-SUCKHOE (đồng ý riêng, D-66) đang bật cho con này. */
  healthConsent: boolean;
  /** MD-CONBAO (đồng ý riêng, D-67) đang bật cho con này. */
  alertConsent: boolean;
};

export type HouseholdState = 'HOAT_DONG' | 'DONG_BANG' | 'CHO_XOA' | 'DA_XOA';
/** PRIMARY = người quản lý chính (QL); SUPPORTER, OBSERVER = người lớn khác. */
export type MemberRole = 'PRIMARY' | 'SUPPORTER' | 'OBSERVER';

export type DeletionScope = 'HO_SO_CON' | 'GIA_DINH' | 'NGUOI_LON_ROI';
/** Yêu cầu xóa đang mở (chưa bị hủy). Không có hạn xóa hẳn: PR-CON-01 chưa chốt. */
export type OpenDeletion = { id: string; scope: DeletionScope; childId: string | null; acceptedAt: string | null; state: string };

export type TermsStatus = { currentVersion: string; accepted: boolean };

/** Hộ của người lớn đang đăng nhập; null nếu chưa tạo hộ. */
export type Home = {
  householdId: string;
  memberCallName: string;
  role: MemberRole;
  householdState: HouseholdState;
  children: Child[];
  openDeletions: OpenDeletion[];
} | null;

// ---- Đồng ý theo mục đích (T2.1), rút toàn bộ (T2.2), đóng băng và xóa (T2.3)
export type Purpose = { code: string; nameVi: string; kind: 'LOI' | 'TUY_CHON'; collectEnabled: boolean };
/** CHUA_HOI = chưa có dòng trong purpose_state. */
export type PurposeStatus = 'CHUA_HOI' | 'DANG_BAT' | 'DA_RUT';
export type ConsentOverview = { purposes: Purpose[]; states: Record<string, { state: PurposeStatus; activeSince: string | null }> };

export type ChildSettings = { aiChatEnabled: boolean };

export type ConsentEvent = 'DONG_Y' | 'RUT';
export type ConsentRecordInput = {
  childId: string;
  purposeCode: string;
  event: ConsentEvent;
  /** true: đồng ý của chính người lớn đang gọi (không theo con). */
  forSelf?: boolean;
  /** Gửi lặp cùng khóa trả kết quả cũ. */
  idempotencyKey?: string;
};
export type ConsentRecordResult = {
  /** false: đã đúng trạng thái đó từ trước, không ghi sổ. */
  changed: boolean;
  replay: boolean;
  /** Mục đang hiệu lực sau lần ghi (máy chủ tính). */
  effective: boolean;
};

/** Hệ quả của rút toàn bộ do máy chủ tính (bước 1). */
export type WithdrawConsequences = {
  purposesWithdrawn: string[];
  childHidden: boolean;
  deviceUnlinked: boolean;
  deletionRequest: boolean;
  hardDeletedNow: boolean;
  canReconsent: boolean;
};
export type WithdrawStep1 = { confirmToken: string; expiresAt: string | null; consequences: WithdrawConsequences };
export type WithdrawStep2 = { replay: boolean; deletionRequestId: string | null; acceptedAt: string | null; state: string; hardDeleted: boolean };
export type DeletionResult = { replay: boolean; scope: DeletionScope; deletionRequestId: string | null; acceptedAt: string | null; state: string; hardDeleted: boolean };

/** Máy con: ACTIVE hoặc FROZEN (gia đình tạm dừng, CA-18). */
export type FamilyState = 'ACTIVE' | 'FROZEN';

// ---- Ghi chú sức khỏe của con (D-66, nấc 1 chỉ lưu và hiển thị)
export type HealthKind = 'DI_UNG' | 'THUOC' | 'KHAC';
export type HealthNote = {
  id: string;
  childId: string;
  kind: HealthKind;
  content: string;
  /** Tên gọi người khai (từ members); null nếu không đọc được. */
  declaredByName: string | null;
  declaredByRole: MemberRole;
  /** Ngày khai, YYYY-MM-DD (giờ VN). */
  declaredAt: string;
  sourceNote: string | null;
  active: boolean;
};
export type HealthNotePatch = { kind?: HealthKind; content?: string; sourceNote?: string | null; declaredAt?: string; active?: boolean };

// ---- Con báo bố mẹ ngay (D-67): chỉ ba câu có sẵn, không chữ tự do
export type AlertKind = 'KHONG_KHOE' | 'DON_SOM' | 'GOI_BO_ME';
export type ChildAlert = { id: string; childId: string; kind: AlertKind; createdAt: string; seenAt: string | null };

export type ChildInput = {
  householdId: string;
  callName: string;
  grade?: number | null;
  ageYears?: number | null;
  hasDevice: boolean;
  /** Gửi lặp cùng khóa trả kết quả cũ (idempotent). */
  idempotencyKey?: string;
};

/** Gói của hộ (D-77): suy từ Owner License còn hạn. SUBSCRIBED = có Owner License trả phí hoặc cấp tay; TRIAL = chỉ có license dùng thử; FREE = không có license còn hạn. */
export type PlanTier = 'FREE' | 'TRIAL' | 'SUBSCRIBED';

/** Sức chứa FamilySpace theo gói (V1.0 mục 1): Free 1 Child + 1 Guardian, Subscribed 3 + 2. Số đã dùng có thể vượt sức chứa khi Owner hết hạn (SUB-01: giữ thành viên). */
export type SpaceCapacity = { childMax: number; guardianMax: number; childUsed: number; guardianUsed: number };

/** Một license còn hạn trong Pool của gia đình. childId null = đang nằm trong Pool (chưa cấp cho con). cooldownUntil: chưa tới mốc này thì chưa chuyển được (LIC-03). */
export type LicenseInfo = {
  id: string;
  kind: 'OWNER' | 'CHILD';
  source: 'TRIAL' | 'PAID' | 'MANUAL';
  childId: string | null;
  startsAt: string | null;
  expiresAt: string;
  cooldownUntil: string | null;
};

/** Quyền của một con (người lớn xem): tier theo Child License. licenseId null: con chưa có license (Seat Free). */
export type SpaceChild = {
  childId: string;
  tier: 'FREE' | 'SUBSCRIBED';
  licenseId: string | null;
  licenseSource: 'TRIAL' | 'PAID' | 'MANUAL' | null;
  licenseActive: boolean;
  licenseExpiresAt: string | null;
  cooldownUntil: string | null;
  /** D-83 (DEC-10): số máy tối đa của con này: Free 1, có Child License 2. */
  deviceMax: number;
};

/** Kết quả app.my_space() (D-77, thay my_plan). Chỉ người lớn trong hộ; người lớn chỉ thấy con mình có quyền xem. */
export type SpaceInfo = {
  tier: PlanTier;
  /** Từng có Owner License nhưng đã hết hạn (đang FREE): không dùng thử lại được. */
  expired: boolean;
  ownerExpiresAt: string | null;
  capacity: SpaceCapacity;
  /** Số máy tối đa của một Child (DEV-01). */
  deviceMaxChild: number;
  /** Số ngày cooldown giữa hai lần chuyển một license (LIC-03). */
  cooldownDays: number;
  licenses: LicenseInfo[];
  children: SpaceChild[];
  /** Số câu hỏi Pal còn lại hôm nay; null khi chưa có bộ đếm. */
  palQuestionsLeft: number | null;
  /** Hộ chưa từng có Owner License: được bấm "Dùng thử" (máy chủ còn kiểm mã máy và email). */
  trialAvailable: boolean;
  /** Ngày (YYYY-MM-DD, giờ VN) mở dùng thử (D-82: ngày thứ 3 từ khi tạo FamilySpace); null khi hộ đã từng có license. */
  trialOpensOn: string | null;
  trialDays: number;
};

/** Quyền của máy con theo Child License (V1.0 mục 5, D-79). Free vẫn xem lịch, hỏi thăm sau giờ học và "Báo bố mẹ ngay". */
export type ChildAccess = {
  childTier: 'FREE' | 'SUBSCRIBED';
  canViewSchedule: boolean;
  canCheckin: boolean;
  canAlert: boolean;
  canMarkDone: boolean;
  canReport: boolean;
  canReminders: boolean;
  canAi: boolean;
  /** BE-03: gửi đề xuất đổi lịch (Child License còn hạn). */
  canPropose: boolean;
};

/** Kết quả app.my_family_state() cho máy con. */
export type MyFamilyState = { frozen: boolean } & ChildAccess;

export type PairCode = { code: string; expiresAt: string | null };

/** CHO_XAC_NHAN_MAY_CON: máy con sẽ hỏi "Kết nối với ...?". CHO_XAC_MINH: máy từng ghép ở hộ khác, chưa có quyền gì (AC-FAM-16). */
export type PairConfirmState = 'CHO_XAC_NHAN_MAY_CON' | 'CHO_XAC_MINH';
export type PairConfirmResult = { state: PairConfirmState; epoch: number; pinSet: boolean };

/** Yêu cầu ghép đang chờ máy con bấm Đồng ý / Không. */
export type PairPending = { pending: false } | { pending: true; adultCallName: string; expiresAt: string | null };

/** Liên kết hiệu lực của máy con. epoch phải gửi lại khi hủy (FR01-T09). */
export type Binding = { childId: string; epoch: number };

/** D-80: QR ghép máy do Owner tạo. payload là nội dung vẽ thành QR ('ppal:pair:v1:<mã>'), dùng một lần, có hạn. */
export type PairQr = { payload: string; expiresAt: string | null; ttlMinutes: number; pinSet: boolean };
/** D-86: lời mời Guardian. QR có payload, mã 6 số có code. Hạn ngắn (tạo xong quét ngay). */
export type GuardianInvite = { kind: 'QR' | 'CODE'; payload: string | null; code: string | null; expiresAt: string | null; ttlMinutes: number };
/** Người lớn đang tham gia gia đình (Owner hoặc Guardian). */
export type Adult = { memberId: string; callName: string; role: MemberRole; isSelf: boolean };

/** BE-01: ai bấm Xong cho một khối. CHILD: máy con ("Con bấm Xong", "Ảnh"); PARENT: Owner ("Bố mẹ xác nhận"); null: không tính việc. */
export type MarkBy = 'CHILD' | 'PARENT' | null;
/** BE-01: một khối của lịch đã chốt trong một ngày. key = "HH:MM|tên khối", dùng cho taskCheck. */
export type ScheduleItem = {
  key: string;
  start: string;
  end: string;
  title: string;
  tasks: string[];
  group: string | null;
  kind: string | null;
  confirm: string | null;
  markBy: MarkBy;
  /** Khối có tính vào "Đã xong x/y" không. */
  counts: boolean;
  done: boolean;
  doneAt: string | null;
};
export type ScheduleDay = { date: string; weekday: string; exception: boolean; done: number; total: number; items: ScheduleItem[] };
/** BE-01: lịch đã chốt trong khoảng ngày. hasSchedule=false: con chưa có lịch, days rỗng. today: ngày hôm nay theo giờ Việt Nam. */
export type ChildSchedule = { childId: string; hasSchedule: boolean; versionId: string | null; rev: number | null; today: string; days: ScheduleDay[] };
/** BE-02: tiến độ hôm nay, chỉ x/y (không phần trăm, không điểm; UI-Q6). */
/** BE-06: yêu cầu chuyển Owner. state HET_HAN khi quá hạn chưa trả lời. */
export type OwnerTransfer = {
  id: string;
  state: 'CHO' | 'DONG_Y' | 'TU_CHOI' | 'HUY' | 'HET_HAN';
  fromMemberId: string;
  fromCallName: string;
  toMemberId: string;
  toCallName: string;
  createdAt: string;
  expiresAt: string;
  decidedAt: string | null;
};

/** BE-05: con đã gỡ khỏi gia đình, còn hồ sơ trên máy chủ. */
export type RemovedChild = { childId: string; callName: string; grade: number | null; ageYears: number | null; hasDevice: boolean; removedAt: string; hasSchedule: boolean };

/** BE-03: loại đề xuất của con. */
export type ProposalKind = 'XIN_NGHI' | 'DOI_MON' | 'BOT_LICH' | 'KHAC';
/** NGAY: một hoặc vài ngày (tối đa 14); THANG: từ dateFrom, áp vào lịch tháng. */
export type ProposalScope = 'NGAY' | 'THANG';
/** CHO_DUYET -> DA_DUYET (chờ Owner lưu lịch mới) -> DA_AP_DUNG; hoặc TU_CHOI; hoặc DA_HUY (con rút). */
export type ProposalState = 'CHO_DUYET' | 'DA_DUYET' | 'TU_CHOI' | 'DA_AP_DUNG' | 'DA_HUY';
export type Proposal = {
  id: string;
  childId: string;
  kind: ProposalKind;
  scope: ProposalScope;
  dateFrom: string;
  dateTo: string | null;
  activityId: string | null;
  activityName: string | null;
  blockKey: string | null;
  note: string | null;
  state: ProposalState;
  createdAt: string;
  decidedAt: string | null;
  decidedByCallName: string | null;
  decidedByRole: MemberRole | null;
  /** Lời nhắn của người duyệt (tùy chọn, cả khi duyệt hoặc từ chối); con đọc được. */
  comment: string | null;
  appliedVersionId: string | null;
  appliedAt: string | null;
  /** Người gọi được Duyệt/Từ chối đề xuất này ngay bây giờ. */
  canDecide: boolean;
};
export type ProposalInput = {
  kind: ProposalKind;
  scope: ProposalScope;
  dateFrom: string;
  dateTo?: string;
  activityId?: string;
  blockKey?: string;
  note?: string;
  idempotencyKey?: string;
};
export type TodayProgress = { childId: string; hasSchedule: boolean; date: string; done: number; total: number };
/** D-80, DEV-02: một máy đang ghép của con (để Owner chọn máy cần gỡ). */
/** D-83 (mục 6): tên mẫu máy, không phải tên máy do người dùng đặt (hay chứa tên thật của trẻ). */
export type ChildDevice = {
  bindingId: string;
  epoch: number;
  pairedAt: string | null;
  deviceModel: string | null;
  osName: string | null;
  osVersion: string | null;
  appVersion: string | null;
  lastActiveAt: string | null;
};
/** Thông tin máy con tự báo (D-83). */
export type DeviceInfo = { model: string | null; osName: string | null; osVersion: string | null; appVersion: string | null };
export type ChildDevices = { deviceMax: number; devices: ChildDevice[] };

/**
 * Trạng thái Pal tư vấn (D-69) do máy chủ quyết. OK: dùng được. OFF: cờ tắt (app ẩn mục Pal). LOCKED: đang tạm dừng cho hộ này.
 * Các trạng thái còn lại: Pal hiện nhưng chưa trả lời được (hết lượt, quá nhanh, chưa đồng ý lập lịch, hộ tạm dừng).
 */
/** NOT_OWNER (D-86): Guardian chỉ theo dõi, không trò chuyện với Pal. */
export type PalState = 'OK' | 'OFF' | 'LOCKED' | 'FROZEN' | 'NO_CONSENT' | 'BUSY' | 'TOKENS' | 'QUOTA' | 'RATE' | 'NO_HOUSEHOLD' | 'NOT_OWNER';
export type PalQuota = { state: PalState; tier: string | null; limit: number | null; used: number | null; remaining: number | null };
export type PalMessage = { id: string; role: 'user' | 'assistant'; content: string; flags: string[]; createdAt: string };
export type PalReply = {
  conversationId: string;
  reply: string;
  /** true: lớp an toàn trả lời sẵn, không gọi AI và không tính lượt. */
  blocked: boolean;
  flags: string[];
  remaining: number | null;
  state: PalState;
};
export type PalSendInput = { message: string; conversationId?: string | null; childId?: string | null; idempotencyKey: string };

export interface Api {
  readonly kind: 'mock' | 'supabase';
  auth: {
    getSession(): Promise<SessionInfo | null>;
    onChange(cb: (s: SessionInfo | null) => void): () => void;
    /** D-49: gửi mã 6 số về email, không mật khẩu. */
    /** redirectTo: URL deep link của app để thư có link (magic link) mở lại đúng app. */
    sendEmailOtp(email: string, redirectTo?: string): Promise<void>;
    /** Hoàn tất đăng nhập từ link trong thư (D-59). */
    completeFromLink(link: AuthLink): Promise<SessionInfo>;
    verifyEmailOtp(email: string, token: string): Promise<SessionInfo>;
    signInAnonymously(): Promise<SessionInfo>;
    signOut(): Promise<void>;
  };
  // Người lớn
  getHome(): Promise<Home>;
  /** D-76: bản Điều khoản hiện hành và người dùng đã đồng ý bản đó chưa. Chỉ người lớn đăng nhập. */
  termsStatus(): Promise<TermsStatus>;
  /** D-76: ghi đồng ý bản Điều khoản `version` (phải là bản hiện hành, nếu không VALIDATION). Gọi lặp an toàn. */
  termsAccept(version: string): Promise<{ version: string; replay: boolean }>;
  /** Ném TERMS_REQUIRED (428) nếu chưa đồng ý bản hiện hành (D-76). */
  familyCreate(callName: string): Promise<{ householdId: string; replay: boolean }>;
  /** Gọi khi người lớn mở app. Client tự giới hạn tối đa 1 lần/giờ như máy chủ. Trả touched=false nếu không gọi hoặc máy chủ bỏ qua. */
  touchActive(): Promise<{ touched: boolean }>;
  childCreate(input: ChildInput): Promise<{ childId: string }>;
  /** FamilySpace: gói, sức chứa, license, từng con và số lượt Pal còn lại (D-77). Chỉ người lớn trong hộ. */
  mySpace(): Promise<SpaceInfo>;
  /** Bắt đầu dùng thử 10 ngày (D-78): 1 Owner License + 1 Child License, một lần. childId: con nhận Child License (mặc định con đầu tiên). Ném TRIAL_USED nếu hộ đã từng có license hoặc máy/email đã dùng thử. */
  trialStart(childId?: string): Promise<{ trialEndsAt: string | null; childId: string | null }>;
  /** Cấp license từ Pool cho một con, hoặc chuyển license từ con khác sang (LIC-02). Ném RATE_LIMITED (rule LIC-03) khi chưa đủ cooldown. Chỉ Owner. */
  licenseAssign(licenseId: string, childId: string): Promise<{ action: 'ASSIGN' | 'TRANSFER' | null; replay: boolean; cooldownUntil: string | null }>;
  /** Trả license về Pool (con về Free); không đặt lại cooldown. Chỉ Owner. */
  licenseRelease(licenseId: string): Promise<{ replay: boolean }>;
  /** Máy con: hộ có đóng băng không và quyền theo Child License (D-77, D-79). */
  myFamilyState(): Promise<MyFamilyState>;
  /** pin: bắt buộc ở lần ghép đầu của QL (đặt PIN cùng lúc), không gửi các lần sau. */
  pairConfirm(childId: string, code: string, pin?: string): Promise<PairConfirmResult>;
  /** D-80: Owner tạo QR ghép máy cho con. pin: bắt buộc khi Owner chưa đặt PIN (như pairConfirm). */
  pairQrCreate(childId: string, pin?: string): Promise<PairQr>;
  /** D-86: Owner tạo lời mời Guardian (QR chính, mã 6 số dự phòng). Lời mời cũ còn hạn bị hủy. */
  guardianInviteCreate(kind: 'QR' | 'CODE'): Promise<GuardianInvite>;
  /** D-86: Owner hủy lời mời còn hạn. */
  guardianInviteCancel(): Promise<void>;
  /** D-86: người lớn chưa thuộc gia đình nào tham gia bằng nội dung QR hoặc mã 6 số; vào ngay với vai Guardian. */
  guardianJoin(secret: string, callName: string): Promise<void>;
  /** D-86: Owner gỡ một Guardian. */
  guardianRemove(memberId: string): Promise<void>;
  /** Người lớn đang tham gia gia đình của mình. */
  listAdults(): Promise<Adult[]>;
  /** T3.5: đăng ký token FCM của máy (người lớn đang tham gia, hoặc máy con đã ghép). */
  pushRegister(token: string, platform: 'android' | 'ios'): Promise<void>;
  /** T3.5: gỡ token FCM của máy (khi đăng xuất). */
  pushUnregister(token: string): Promise<void>;
  /** T3.5: nhờ máy chủ gửi các thông báo đẩy đang chờ của gia đình mình (Edge Function notify-dispatch). Không ném lỗi. */
  notifyKick(): Promise<void>;
  /** BE-01: lịch đã chốt của con theo ngày (from = to = hôm nay khi bỏ trống) hoặc theo tuần; tối đa 42 ngày.
   *  Owner, Guardian có quyền xem lịch, và máy con (lịch của chính mình). Hộ khác hoặc không có quyền: NOT_FOUND. */
  childSchedule(childId: string, from?: string, to?: string): Promise<ChildSchedule>;
  /** BE-02: "Đã xong x/y" của hôm nay. */
  childTodayProgress(childId: string): Promise<TodayProgress>;
  /** BE-02: bấm Xong (done=true) hoặc Hoàn tác (done=false) một khối của hôm nay. Máy con: khối markBy CHILD, cần Child License còn hạn (D-79, xem myFamilyState().canMarkDone); Owner: khối markBy PARENT.
   *  Sai người bấm: FORBIDDEN; khối không có hôm nay: NOT_FOUND; gia đình tạm dừng: FROZEN. Gọi lặp an toàn. Trả tiến độ mới. */
  taskCheck(childId: string, key: string, done: boolean): Promise<TodayProgress>;
  /** BE-04: Owner gỡ con khỏi gia đình (confirm=true là xác nhận lần hai). Seat trống; Child License về Pool, hạn không đổi;
   *  máy con bị thu hồi và tự xóa dữ liệu trên máy; hồ sơ, cài đặt, lịch giữ trên máy chủ để thêm lại. Gọi lặp an toàn. */
  childRemove(childId: string, confirm: boolean): Promise<{ bindingsRevoked: number; licenseId: string | null; replay: boolean }>;
  /** BE-05: con đã gỡ (Owner) và sức chứa hiện tại. */
  childrenRemoved(): Promise<{ items: RemovedChild[]; capacity: SpaceCapacity }>;
  /** BE-05: Owner thêm lại con đã gỡ, không nhập lại hồ sơ. Hết Seat: PLAN_REQUIRED. Con về Free cho tới khi được cấp license; máy ghép lại. */
  childRestore(childId: string): Promise<{ childId: string; replay: boolean }>;
  /** BE-06: Owner gửi yêu cầu chuyển Owner cho một Guardian đang tham gia (memberId từ listAdults). Yêu cầu cũ đang chờ bị thay. */
  ownerTransferRequest(toMemberId: string): Promise<OwnerTransfer>;
  /** BE-06: Owner hủy yêu cầu đang chờ. */
  ownerTransferCancel(): Promise<void>;
  /** BE-06: yêu cầu đang chờ liên quan tới mình: OUT (mình là Owner đã gửi), IN (mình được mời nhận). */
  ownerTransferPending(): Promise<{ transfer: OwnerTransfer; direction: 'IN' | 'OUT' } | null>;
  /** BE-06: người nhận Đồng ý (đổi vai ngay: mình thành Owner, Owner cũ thành Guardian) hoặc Từ chối. Trả vai mới của mình. */
  ownerTransferRespond(id: string, accept: boolean): Promise<{ transfer: OwnerTransfer; role: MemberRole }>;
  /** BE-03: máy con gửi đề xuất (cần canPropose). Ném RATE_LIMITED khi quá nhiều đề xuất chờ hoặc trong ngày. */
  proposalCreate(input: ProposalInput): Promise<Proposal>;
  /** BE-03: máy con rút đề xuất đang chờ. */
  proposalCancel(id: string): Promise<void>;
  /** BE-03: máy con: đề xuất của mình; người lớn: của một con (childId) hoặc mọi con được xem lịch. pending: số đang chờ. */
  proposalList(childId?: string, state?: ProposalState): Promise<{ items: Proposal[]; pending: number }>;
  /** BE-03: Duyệt hoặc Từ chối, comment tùy chọn. Owner; Guardian khi gia đình có gói. Duyệt xong next = 'LAP_LICH': Owner lập lịch mới rồi gọi proposalMarkApplied. */
  proposalDecide(id: string, approve: boolean, comment?: string): Promise<{ proposal: Proposal; next: 'LAP_LICH' | null }>;
  /** BE-03: Owner gắn phiên bản lịch vừa lưu (sau khi duyệt) vào đề xuất -> DA_AP_DUNG. */
  proposalMarkApplied(id: string, versionId: string): Promise<Proposal>;
  /** D-80, DEV-02: máy đang ghép của con. Chỉ Owner. */
  childDevices(childId: string): Promise<ChildDevices>;
  pinSet(pin: string): Promise<void>;
  /** PA-02, PA-32: danh mục mục đích và trạng thái của một con. */
  getConsentOverview(childId: string): Promise<ConsentOverview>;
  /** PA-02, PA-32: ghi đồng ý hoặc rút một mục (consent_record). */
  consentRecord(input: ConsentRecordInput): Promise<ConsentRecordResult>;
  /** D-73, Cài đặt dữ liệu: cài đặt của một con (hiện chỉ ai_chat_enabled, mặc định tắt; chuẩn bị cho chặng sau). */
  childSettingGet(childId: string): Promise<ChildSettings>;
  childSettingSet(childId: string, key: 'ai_chat_enabled', value: boolean): Promise<ChildSettings>;
  /** PA-35 lần 1: rút toàn bộ bước 1, máy chủ trả hệ quả và mã xác nhận dùng một lần (consent_withdraw_all). */
  withdrawAllStart(childId: string): Promise<WithdrawStep1>;
  /** PA-36 lần 2: rút toàn bộ bước 2, gửi mã của bước 1. */
  withdrawAllConfirm(childId: string, confirmToken: string): Promise<WithdrawStep2>;
  /** PA-39: QL mở lại hộ đóng băng. confirm phải true (xác nhận rõ ràng). */
  householdReopen(confirm: boolean): Promise<{ changed: boolean }>;
  /** PA-35, PA-36: yêu cầu xóa. Luôn gửi confirm=true (người dùng đã xác nhận lần hai). */
  deletionRequest(scope: DeletionScope, childId?: string | null): Promise<DeletionResult>;
  /** PA-06 (sức khỏe): đọc ghi chú của một con. Chưa có đồng ý hiệu lực hoặc đã rút thì máy chủ trả rỗng. */
  listHealthNotes(childId: string): Promise<HealthNote[]>;
  healthNoteAdd(input: { childId: string; kind: HealthKind; content: string; sourceNote?: string | null; declaredAt?: string }): Promise<HealthNote>;
  /** Sửa nội dung, loại, nguồn hoặc bật/tắt (active). */
  healthNoteUpdate(noteId: string, patch: HealthNotePatch): Promise<HealthNote>;
  healthNoteDelete(noteId: string): Promise<void>;
  /** PA-15: báo của con trong 7 ngày (máy chủ tự ẩn quá hạn), mới nhất trước. Mục đồng ý chưa bật thì rỗng. */
  listChildAlerts(): Promise<ChildAlert[]>;
  /** Đánh dấu một báo là đã xem. */
  childAlertSeen(alertId: string): Promise<void>;
  /** PA-34: yêu cầu xuất dữ liệu. Ở bản thử máy chủ luôn trả BLOCKED_H4 (ApiError). */
  exportRequest(scope: 'GIA_DINH' | 'HO_SO_CON', childId?: string | null): Promise<void>;
  // Máy con
  pairCodeCreate(): Promise<PairCode>;
  /** D-80: máy con quét QR của bố mẹ. Thành công thì có yêu cầu chờ con bấm Đồng ý (pairPending). Sai hoặc hết hạn: ApiError. */
  pairQrRedeem(content: string): Promise<{ state: PairConfirmState }>;
  pairPending(): Promise<PairPending>;
  /** Bấm Đồng ý. epoch là binding_epoch phải lưu để hủy sau này. */
  pairAccept(): Promise<Binding>;
  /** Bấm Không. */
  pairDecline(): Promise<void>;
  /** Liên kết hiệu lực của máy này (đọc device_bindings), để nhớ qua lần mở app sau. */
  getMyBinding(): Promise<Binding | null>;
  /** D-83: máy con báo thông tin máy và lần dùng (mở app). Máy đã bị gỡ: NOT_FOUND hoặc CONFLICT_REV. */
  deviceReport(info: DeviceInfo, bindingEpoch?: number): Promise<void>;
  /** CA-16: mã các mục đích đang HIỆU LỰC (bật, được thu, mục cha cũng hiệu lực) mà máy con được xem. */
  getMyConsent(childId: string): Promise<string[]>;
  /** CA-18: gia đình có đang tạm dừng không (my_family_state). */
  getFamilyState(): Promise<FamilyState>;
  /** CA-16: con bấm "Con hiểu rồi" thì ghi đồng ý của con (child_consent_record). Gửi lặp an toàn. */
  childConsentRecord(idempotencyKey?: string): Promise<{ changed: boolean; consentedAt: string | null }>;
  /** CA-21: gửi một trong ba câu có sẵn (child_alert_send). Máy chủ chỉ nhận mã câu; RATE_LIMITED khi bấm quá nhiều. */
  childAlertSend(kind: AlertKind, idempotencyKey?: string, bindingEpoch?: number): Promise<{ id: string; replay: boolean; createdAt: string | null }>;
  /** bindingEpoch: máy con bắt buộc gửi; QL có thể bỏ. */
  unlinkDevice(childId: string, pin: string, bindingEpoch?: number, bindingId?: string): Promise<void>;
  // Pal tư vấn (D-69). Chỉ người lớn; máy con bị từ chối.
  /** Trạng thái và số lượt còn lại hôm nay (giờ Việt Nam). */
  palQuota(): Promise<PalQuota>;
  /** Gửi một câu cho Pal qua Edge Function `pal-chat`. Gửi lặp cùng idempotencyKey trả câu đã lưu. */
  palSend(input: PalSendInput): Promise<PalReply>;
  /** Cuộc trò chuyện gần nhất của chính người này (RLS: người khác không thấy). */
  palHistory(): Promise<{ conversationId: string | null; messages: PalMessage[] }>;
}
