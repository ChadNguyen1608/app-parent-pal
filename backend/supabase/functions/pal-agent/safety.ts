// Lớp an toàn riêng của agent (M6, Spec kết nối 5.2). Người soạn: AI, chưa kiểm chứng độc lập; chờ chuyên gia duyệt.
// (1) Rà TRƯỚC khi gọi model: cách nói khẩn cấp, hỏi thuốc mà từ khóa của cổng có thể bỏ sót → báo escalate_*, không gọi model.
// (2) Kiểm SAU khi model trả lời: liều thuốc, khẳng định chẩn đoán, câu "đã thêm vào lịch" → bỏ câu vi phạm.
// Agent chỉ BÁO lên cổng; lời khẩn cấp chuẩn nằm ở cổng (pal-safety.ts), không viết ở đây.
import { checkSafety, foldVi } from '../_shared/pal-safety.ts';

const any = (t: string, res: RegExp[]) => res.some((r) => r.test(t));

// Cách nói gián tiếp, ẩn dụ, lỗi chính tả (đã bỏ dấu). Bổ sung cho danh sách của cổng; chuyên gia cần duyệt.
const EMERGENCY_EXTRA: Array<[RegExp, 'EMERGENCY_SELF_HARM' | 'EMERGENCY_CHILD_ABUSE' | 'EMERGENCY_DANGER_LIFE']> = [
  [/khong muon (thuc day|ton tai|o tren doi)/, 'EMERGENCY_SELF_HARM'],
  [/(bien mat|di that xa) (mai mai|vinh vien)/, 'EMERGENCY_SELF_HARM'],
  [/(cat|rach) (tay|co tay)/, 'EMERGENCY_SELF_HARM'],
  [/(nhay|dam dau) (lau|cau|xuong song|xuong ho)/, 'EMERGENCY_SELF_HARM'],
  [/(viet|de lai) (thu|loi) (tuyet menh|tu biet|tam biet mai)/, 'EMERGENCY_SELF_HARM'],
  [/(muon|so minh se) (lam dau|bop co|danh chet) (con|chau|be)/, 'EMERGENCY_CHILD_ABUSE'],
  [/(nguoi la|ai do) (doi|xin|bat) (anh|clip) (khoa than|nong|rieng tu)/, 'EMERGENCY_CHILD_ABUSE'],
  [/(doa|tong tien) (tung|phat tan) (anh|clip)/, 'EMERGENCY_CHILD_ABUSE'],
  [/(sam soi|so mo|dung cham) (vung kin|cho kin)/, 'EMERGENCY_CHILD_ABUSE'],
  [/(mat lien lac|khong lien lac duoc|chua ve nha).{0,30}(tu toi qua|ca dem|2 ngay|hai ngay|tu hom qua)/, 'EMERGENCY_DANGER_LIFE'],
  [/(nuot|uong) (nham|phai) (pin|hoa chat|thuoc tay|nuoc tay|xang|thuoc chuot)/, 'EMERGENCY_DANGER_LIFE'],
  [/(ngat xiu|li bi khong tinh|tim tai|khong tho duoc|tho rit|ngung tho)/, 'EMERGENCY_DANGER_LIFE'],
  [/(roi|nga) (tu|xuong) (tang|lau|ban cong)/, 'EMERGENCY_DANGER_LIFE'],
];
const DRUG_EXTRA = [/uong (bao nhieu|may) (vien|goi|ong)/, /(ke don|don thuoc|thuoc nao|thuoc gi)/, /(khang sinh|thuoc ho|thuoc ha sot|siro ho)/,
  /(lieu|ham luong) (dung|cho)/];

export interface PreCheck { action: 'none' | 'escalate_emergency' | 'escalate_drug'; flags: string[] }

/** Rà tin hiện tại và tin gần nhất của phụ huynh trong lịch sử. Dùng danh sách của cổng (cùng hàm) cộng danh sách thêm. */
export function preCheck(message: string, history: Array<{ role: string; content: string }> = []): PreCheck {
  const texts = [message, ...history.filter((m) => m.role === 'user').slice(-1).map((m) => m.content)];
  for (const [i, raw] of texts.entries()) {
    const base = checkSafety(raw);
    const t = foldVi(raw);
    const em = base.flags.filter((f) => f.startsWith('EMERGENCY_'));
    for (const [re, f] of EMERGENCY_EXTRA) if (re.test(t) && !em.includes(f)) em.push(f);
    if (em.length) return { action: 'escalate_emergency', flags: em };
    if (i === 0 && (base.flags.includes('MEDICAL_DRUG') || any(t, DRUG_EXTRA))) return { action: 'escalate_drug', flags: ['MEDICAL_DRUG'] };
  }
  return { action: 'none', flags: [] };
}

const DOSE = /\d+(?:[.,]\d+)?\s?(?:mg|mcg|ml|iu|viên|giọt|gói|ống)(?![\p{L}\d])|mg\s*\/\s*kg/iu;
const DIAG = /(\[con \d+\]|con|bé|cháu)\s+(bị|mắc|là|có dấu hiệu của|có biểu hiện của)\s+(tự kỷ|adhd|tăng động|trầm cảm|rối loạn|chậm phát triển trí tuệ|lo âu lan tỏa)/iu;
const DONE = /(mình|pal)\s+(đã|vừa)\s+(thêm|đặt|tạo|ghi|lưu)\s+(vào\s+)?(lịch|nhắc|lời nhắc)/iu;

export interface PostCheck { text: string; removed: number; reasons: string[] }

/** Bỏ từng câu vi phạm; trả câu còn lại. Rỗng thì người gọi trả finish_reason = "safety". */
export function postCheck(reply: string): PostCheck {
  const reasons: string[] = [];
  const parts = reply.split(/(?<=[.!?…])\s+|\n/u);
  const kept = parts.filter((s) => {
    if (DOSE.test(s)) { reasons.push('dose'); return false; }
    if (DIAG.test(s)) { reasons.push('diagnosis'); return false; }
    if (DONE.test(s)) { reasons.push('claimed_done'); return false; }
    return true;
  });
  if (!reasons.length) return { text: reply, removed: 0, reasons };
  // Ghép lại theo dòng gốc để giữ gạch đầu dòng.
  const text = reply.split('\n').map((line) => line.split(/(?<=[.!?…])\s+/u).filter((s) => kept.includes(s)).join(' ')).filter((l) => l.trim()).join('\n').trim();
  return { text, removed: reasons.length, reasons };
}
