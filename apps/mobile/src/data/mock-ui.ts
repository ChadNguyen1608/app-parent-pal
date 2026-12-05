// Dữ liệu mẫu cho các phần giao diện CHƯA có hàm máy chủ (UI_Backend_Handoff.md: BE-01 lịch, BE-02 tiến độ, BE-03 đề xuất).
// CHỈ chạy ở bản giả lập (EXPO_PUBLIC_API_MOCK=1). Bản thật trả null: màn hiện "chưa có dữ liệu", không bao giờ hiện lịch giả.
// Khi phiên chính có hàm thật, thay các hàm ở đây bằng lời gọi Api và xóa dữ liệu mẫu. Không ghi gì xuống máy chủ.
import { BACKEND } from '@/config';

export type DayItem = { id: string; time: string; title: string };
export type DayPlan = { done: number; total: number; items: DayItem[] };
export type ProposalStatus = 'CHO_DUYET' | 'DA_DUYET' | 'TU_CHOI';
export type Proposal = { id: string; childId: string; title: string; detail: string; status: ProposalStatus };

const ENABLED = BACKEND === 'mock';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Mẫu theo HF-02 (Lịch: 07:00 Đi học, 17:00 Vận động, 20:00 Đọc sách; tiến độ 3/4 thay cho 75%).
const SAMPLE_ITEMS: Omit<DayItem, 'id'>[] = [
  { time: '07:00', title: 'Đi học' },
  { time: '17:00', title: 'Vận động' },
  { time: '20:00', title: 'Đọc sách' },
];

const decided = new Map<string, ProposalStatus>();

export async function previewDay(childId: string): Promise<DayPlan | null> {
  if (!ENABLED) return null;
  await wait(150);
  return { done: 3, total: 4, items: SAMPLE_ITEMS.map((x, i) => ({ ...x, id: `${childId}-${i}` })) };
}

export async function previewProposals(childId: string, childName: string): Promise<Proposal[] | null> {
  if (!ENABLED) return null;
  await wait(150);
  const id = `${childId}-p1`;
  return [{ id, childId, title: 'Đổi giờ đọc sách', detail: `${childName} đề xuất chuyển sang 20:30.`, status: decided.get(id) ?? 'CHO_DUYET' }];
}

/** Mô phỏng Duyệt / Từ chối: chỉ đổi trong bộ nhớ của bản giả lập. Đề xuất đã xử lý thì báo lỗi như máy chủ (không xử lý hai lần). */
export async function previewDecide(id: string, approve: boolean): Promise<ProposalStatus> {
  if (!ENABLED) throw new Error('preview-disabled');
  await wait(400);
  if (decided.has(id)) throw new Error('already-decided');
  const st: ProposalStatus = approve ? 'DA_DUYET' : 'TU_CHOI';
  decided.set(id, st);
  return st;
}
