// Phân loại câu hỏi bằng mã (không gọi model): chọn quy trình nạp vào prompt và loại đoạn kho ưu tiên.
// Người soạn: AI, chưa kiểm chứng độc lập. Sai loại chỉ làm prompt thiếu phần quy trình, không làm sai an toàn
// (an toàn do safety.ts và cổng lo). Thứ tự: lịch → phương pháp → lộ trình dài hạn → hành vi/cảm xúc → chung.
import { foldVi } from '../_shared/pal-safety.ts';
import type { QuestionType } from './prompt.ts';

const has = (t: string, words: string[]) => words.some((w) => new RegExp(`(?:^| )${w}(?: |$)`).test(t));

const SCHEDULE = ['lich', 'thoi gian bieu', 'thoi khoa bieu', 'sap xep', 'gio ngu', 'gio hoc', 'buoi toi', 'buoi sang', 'cuoi tuan', 'ke hoach',
  'hoc ky', 'he nay', 'nghi he', 'mot ngay', 'gio giac', 'xep lich', 'lap lich', 'thoi gian'];
const METHOD = ['montessori', 'steam', 'stem', 'reggio', 'waldorf', 'shichida', 'glenn doman', 'easy', 'phuong phap', 'tomatis', 'kich hoat nao giua',
  'ehon', 'hoc som', 'flash card', 'flashcard', 'kumon', 'soroban'];
const LONG = ['dinh huong', 'lo trinh', 'nghe nghiep', 'nghe gi', 'tuong lai', 'du hoc', 'dai hoc', 'cap 3', 'lop 10', 'chon truong', 'chuyen',
  'thi vao', 'ielts', 'sat', 'ib', 'a level', 'nam toi', 'lau dai', 'chon nganh', 'nganh'];
const BEHAVIOR = ['cau', 'cau gian', 'gian du', 'an va', 'nhut nhat', 'ngai', 'noi doi', 'danh ban', 'khong chiu', 'chong doi', 'buong', 'lam nung',
  'nghien', 'dien thoai', 'ipad', 'game', 'so di hoc', 'khong chia se', 'khoc', 'la het', 'hon', 'cai lai', 'bat nat', 'ghen', 'tu ti', 'mat tap trung',
  'khong tap trung', 'lam bai cham', 'luoi', 'bo do', 'cham chap', 'hay quen', 'sop', 'buon', 'lo lang', 'so hai', 'cau ky', 'bi ban', 'cai nhau'];

export function classify(message: string, history: Array<{ role: string; content: string }> = []): { type: QuestionType; kinds: string[] } {
  const t = foldVi(message);
  if (has(t, METHOD)) return { type: 'method', kinds: ['phuong_phap', 'phuong_phap_bang'] };
  if (has(t, LONG)) return { type: 'long_term', kinds: ['uu_tien', 'kien_thuc_tuoi', 'ky_nang_mem', 'hoat_dong'] };
  if (has(t, SCHEDULE)) return { type: 'schedule', kinds: ['hoat_dong', 'kien_thuc_tuoi', 'kien_thuc_nen'] };
  if (has(t, BEHAVIOR)) return { type: 'LH-02', kinds: ['kien_thuc_tuoi', 'kien_thuc_nen', 'ky_nang_mem', 'cong_cu', 'bai_luyen'] };
  // Câu nối tiếp ngắn ("vâng", "con 8 tuổi"): giữ loại của tin trước của phụ huynh.
  if (t.split(' ').length <= 6) {
    const prev = [...history].reverse().find((m) => m.role === 'user');
    if (prev) return classify(prev.content);
  }
  return { type: 'general', kinds: [] };
}
