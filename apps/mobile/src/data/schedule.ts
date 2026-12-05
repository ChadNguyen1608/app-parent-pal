// BE-01, BE-02 (D-88): đọc kết quả child_schedule / child_today_progress / task_check từ máy chủ.
// Ai bấm Xong (mark_by) do máy chủ tính từ cách xác nhận của khối; client không so khớp chữ của bộ xếp lịch.
import type { ChildSchedule, MemberRole, OwnerTransfer, Proposal, ProposalKind, ProposalScope, ProposalState, ScheduleDay, ScheduleItem, TodayProgress } from './types.ts';

type Obj = Record<string, unknown>;
const asObj = (v: unknown): Obj => (typeof v === 'object' && v !== null ? (v as Obj) : {});
const asStr = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const asNum = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

function toItem(raw: unknown): ScheduleItem {
  const o = asObj(raw);
  const mb = o.mark_by;
  return {
    key: String(o.key ?? ''),
    start: String(o.start ?? ''),
    end: String(o.end ?? ''),
    title: String(o.title ?? ''),
    tasks: Array.isArray(o.tasks) ? o.tasks.filter((x): x is string => typeof x === 'string') : [],
    group: asStr(o.group),
    kind: asStr(o.kind),
    confirm: asStr(o.confirm),
    markBy: mb === 'CHILD' || mb === 'PARENT' ? mb : null,
    counts: o.counts === true,
    done: o.done === true,
    doneAt: asStr(o.done_at),
  };
}

function toDay(raw: unknown): ScheduleDay {
  const o = asObj(raw);
  return {
    date: String(o.date ?? ''),
    weekday: String(o.weekday ?? ''),
    exception: o.exception === true,
    done: asNum(o.done),
    total: asNum(o.total),
    items: Array.isArray(o.items) ? o.items.map(toItem) : [],
  };
}

export function toSchedule(raw: unknown): ChildSchedule {
  const o = asObj(raw);
  return {
    childId: String(o.child_id ?? ''),
    hasSchedule: o.has_schedule === true,
    versionId: asStr(o.version_id),
    rev: typeof o.rev === 'number' ? o.rev : null,
    today: String(o.today ?? ''),
    days: Array.isArray(o.days) ? o.days.map(toDay) : [],
  };
}

export function toProgress(raw: unknown): TodayProgress {
  const o = asObj(raw);
  return {
    childId: String(o.child_id ?? ''),
    hasSchedule: o.has_schedule === true,
    date: String(o.date ?? ''),
    done: asNum(o.done),
    total: asNum(o.total),
  };
}

const KINDS: ProposalKind[] = ['XIN_NGHI', 'DOI_MON', 'BOT_LICH', 'KHAC'];
const STATES: ProposalState[] = ['CHO_DUYET', 'DA_DUYET', 'TU_CHOI', 'DA_AP_DUNG', 'DA_HUY'];
const ROLES: MemberRole[] = ['PRIMARY', 'SUPPORTER', 'OBSERVER'];

export function toProposal(raw: unknown): Proposal {
  const o = asObj(raw);
  const kind = String(o.kind ?? '');
  const state = String(o.state ?? '');
  const role = String(o.decided_by_role ?? '');
  return {
    id: String(o.id ?? ''),
    childId: String(o.child_id ?? ''),
    kind: (KINDS.includes(kind as ProposalKind) ? kind : 'KHAC') as ProposalKind,
    scope: (o.scope === 'THANG' ? 'THANG' : 'NGAY') as ProposalScope,
    dateFrom: String(o.date_from ?? ''),
    dateTo: asStr(o.date_to),
    activityId: asStr(o.activity_id),
    activityName: asStr(o.activity_name),
    blockKey: asStr(o.block_key),
    note: asStr(o.note),
    state: (STATES.includes(state as ProposalState) ? state : 'CHO_DUYET') as ProposalState,
    createdAt: String(o.created_at ?? ''),
    decidedAt: asStr(o.decided_at),
    decidedByCallName: asStr(o.decided_by_call_name),
    decidedByRole: ROLES.includes(role as MemberRole) ? (role as MemberRole) : null,
    comment: asStr(o.comment),
    appliedVersionId: asStr(o.applied_version_id),
    appliedAt: asStr(o.applied_at),
    canDecide: o.can_decide === true,
  };
}

const T_STATES: OwnerTransfer['state'][] = ['CHO', 'DONG_Y', 'TU_CHOI', 'HUY', 'HET_HAN'];

export function toOwnerTransfer(raw: unknown): OwnerTransfer {
  const o = asObj(raw);
  const st = String(o.state ?? '');
  return {
    id: String(o.id ?? ''),
    state: (T_STATES.includes(st as OwnerTransfer['state']) ? st : 'HUY') as OwnerTransfer['state'],
    fromMemberId: String(o.from_member_id ?? ''),
    fromCallName: String(o.from_call_name ?? ''),
    toMemberId: String(o.to_member_id ?? ''),
    toCallName: String(o.to_call_name ?? ''),
    createdAt: String(o.created_at ?? ''),
    expiresAt: String(o.expires_at ?? ''),
    decidedAt: asStr(o.decided_at),
  };
}
