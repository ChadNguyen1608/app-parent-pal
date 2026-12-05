// BE-01, BE-02 (D-88): đọc kết quả child_schedule / child_today_progress / task_check từ máy chủ.
// Ai bấm Xong (mark_by) do máy chủ tính từ cách xác nhận của khối; client không so khớp chữ của bộ xếp lịch.
import type { ChildSchedule, ScheduleDay, ScheduleItem, TodayProgress } from './types.ts';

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
