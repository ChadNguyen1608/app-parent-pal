// Kho kiến thức của agent (bản 1): gói kb/kb.json dựng từ nội dung trong repo bằng scripts/build-pal-kb.mjs.
// Tìm: lọc metadata trước (tuổi, loại), rồi xếp hạng BM25 trên âm tiết và cặp âm tiết đã bỏ dấu.
// Người soạn: AI, chưa kiểm chứng độc lập. Không chứa dữ liệu gia đình; không gọi mạng.
import KB from './kb/kb.json' with { type: 'json' };
import MANIFEST from './kb/manifest.json' with { type: 'json' };
import { foldVi } from '../_shared/pal-safety.ts';

export interface KbChunk {
  code: string; kind: string; title: string; text: string; file: string; age_from_m: number; age_to_m: number;
  status: string; evidence: 'direct' | 'internal' | 'inferred'; safety: boolean; source_codes: string[]; element_codes: string[];
  meta?: Record<string, unknown>;
}
export interface KbHit { code: string; kind: string; title: string; text: string; evidence: string; status: string; source_codes: string[]; score: number }

export const KB_VERSION: string = (MANIFEST as { kb_version: string }).kb_version;
const CHUNKS = (KB as { chunks: KbChunk[] }).chunks;
const BY_CODE = new Map(CHUNKS.map((c) => [c.code, c]));

// Từ rất phổ biến, bỏ khi xếp hạng.
const STOP = new Set(['va', 'la', 'cua', 'cho', 'co', 'khong', 'nhu', 'thi', 'de', 'voi', 'mot', 'nhung', 'cac', 'trong', 'khi', 'nay', 'duoc',
  'con', 'be', 'minh', 'toi', 'em', 'anh', 'chi', 'nao', 'gi', 'sao', 'the', 'lam', 'nen', 'hay', 'rat', 'qua', 'o', 'ra', 'vao', 'di', 'thoi']);

function terms(text: string): string[] {
  const w = foldVi(text).split(' ').filter((x) => x.length > 0);
  const out: string[] = [];
  for (let i = 0; i < w.length; i++) {
    if (!STOP.has(w[i]) && w[i].length > 1) out.push(w[i]);
    if (i + 1 < w.length) out.push(`${w[i]}_${w[i + 1]}`);
  }
  return out;
}

interface Index { df: Map<string, number>; tf: Array<Map<string, number>>; len: number[]; avg: number }
let index: Index | null = null;
function buildIndex(): Index {
  const df = new Map<string, number>();
  const tf: Array<Map<string, number>> = [];
  const len: number[] = [];
  for (const c of CHUNKS) {
    const m = new Map<string, number>();
    const ts = terms(`${c.title} ${c.title} ${c.text}`);
    for (const t of ts) m.set(t, (m.get(t) ?? 0) + 1);
    for (const t of m.keys()) df.set(t, (df.get(t) ?? 0) + 1);
    tf.push(m);
    len.push(ts.length);
  }
  return { df, tf, len, avg: len.reduce((a, b) => a + b, 0) / Math.max(1, len.length) };
}

export interface SearchOpts { ageMonths?: number[]; kinds?: string[]; limit?: number; maxChars?: number }

/** Tìm đoạn kiến thức. Lọc tuổi: giữ đoạn mà khoảng tuổi phủ ít nhất một con (nới 12 tháng mỗi phía). */
export function kbSearch(query: string, o: SearchOpts = {}): KbHit[] {
  index ??= buildIndex();
  const q = [...new Set(terms(query))];
  if (!q.length) return [];
  const N = CHUNKS.length, k1 = 1.2, b = 0.75;
  const ages = (o.ageMonths ?? []).filter((a) => Number.isFinite(a));
  const scored: Array<{ i: number; s: number }> = [];
  for (let i = 0; i < N; i++) {
    const c = CHUNKS[i];
    if (o.kinds?.length && !o.kinds.includes(c.kind)) continue;
    if (ages.length && !ages.some((a) => a >= c.age_from_m - 12 && a <= c.age_to_m + 12)) continue;
    const tf = index.tf[i];
    let s = 0;
    for (const t of q) {
      const f = tf.get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - (index.df.get(t) ?? 0) + 0.5) / ((index.df.get(t) ?? 0) + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * index.len[i] / index.avg)) * (t.includes('_') ? 1.5 : 1);
    }
    if (s > 0) scored.push({ i, s });
  }
  scored.sort((x, y) => y.s - x.s);
  const max = o.maxChars ?? 900;
  return scored.slice(0, Math.min(o.limit ?? 5, 8)).map(({ i, s }) => {
    const c = CHUNKS[i];
    return { code: c.code, kind: c.kind, title: c.title, text: c.text.length > max ? c.text.slice(0, max) + '…' : c.text,
      evidence: c.evidence, status: c.status, source_codes: c.source_codes, score: Math.round(s * 100) / 100 };
  });
}

export function kbGet(code: string): KbChunk | null { return BY_CODE.get(code) ?? null; }
export const kbStats = () => ({ chunks: CHUNKS.length, kb_version: KB_VERSION });
