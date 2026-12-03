#!/usr/bin/env node
// Dựng gói kho kiến thức cho agent pal-agent từ nội dung TRONG REPO (milestone M4, bản 1).
// Người soạn: AI. Nguồn: documents/knowledge/**/*.md (lớp bằng chứng) và ai-data-gen/*.json (lớp năng lực, thực thi).
// Ra: backend/supabase/functions/pal-agent/kb/kb.json (đoạn đã chia, có phong bì metadata) + manifest.json (phiên bản, băm).
// Quy tắc chia đoạn (spec-khung-du-lieu-theo-lop-agent §6): một đoạn = một mục có nghĩa (mục "## " của mẩu KT, một hoạt động,
// một phương pháp...), không cắt theo số ký tự trừ khi mục quá dài. Nội dung chỉ có ở project claude.ai KHÔNG đưa vào đây.
// Dùng: node scripts/build-pal-kb.mjs           (ghi file)
//       node scripts/build-pal-kb.mjs --check   (CI: báo lỗi nếu gói chưa dựng lại sau khi nội dung đổi)
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KDIR = join(ROOT, 'documents/knowledge');
const JDIR = join(ROOT, 'app-design-document/Database-design-document/ai-data-gen');
const OUT = join(ROOT, 'backend/supabase/functions/pal-agent/kb');
const MAX_CHARS = 1800;

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const rel = (p) => relative(ROOT, p).split('\\').join('/');
const uniq = (a) => [...new Set(a)];
const sources = (t) => uniq(t.match(/NG-\d{3,4}/g) ?? []);
const elementsIn = (t) => uniq(t.match(/\b(?:THAN|TAM|DUC|TD|GT|TQ|DS)-\d{2}\b/g) ?? []);

/** Tuổi (tháng) theo tên thư mục/file: "6-8-tuoi", "12-18-thang", "age-06-11". */
function ageRange(path) {
  const f = path.toLowerCase();
  let m = f.match(/(\d{1,2})-(\d{1,2})-thang/);
  if (m) return [Number(m[1]), Number(m[2])];
  m = f.match(/(\d{1,2})-(\d{1,2})-tuoi/);
  if (m) return [Number(m[1]) * 12, Number(m[2]) * 12];
  m = f.match(/age-(\d{2})-(\d{2})/);
  if (m) return [Number(m[1]) * 12, Number(m[2]) * 12];
  if (/mam-non/.test(f)) return [36, 72];      // giáo trình kỹ năng mềm theo cấp học
  if (/tieu-hoc/.test(f)) return [72, 132];
  if (/thcs/.test(f)) return [132, 180];
  if (/thpt/.test(f)) return [180, 216];
  return [0, 216];
}

const KIND_BY_DIR = { 'by-age': 'kien_thuc_tuoi', foundations: 'kien_thuc_nen', methods: 'phuong_phap', seasonal: 'theo_mua',
  procedures: 'thu_tuc', 'soft-skills': 'ky_nang_mem' };

function splitLong(text) {
  if (text.length <= MAX_CHARS) return [text];
  const parts = [];
  let cur = '';
  for (const para of text.split(/\n(?=### |\n)/)) {
    if (cur && (cur + '\n' + para).length > MAX_CHARS) { parts.push(cur); cur = para; } else cur = cur ? cur + '\n' + para : para;
  }
  if (cur) parts.push(cur);
  return parts.flatMap((p) => (p.length <= MAX_CHARS * 1.5 ? [p] : p.match(new RegExp(`[\\s\\S]{1,${MAX_CHARS}}`, 'g'))));
}

function mdChunks() {
  const out = [];
  for (const p of walk(KDIR).filter((f) => f.endsWith('.md')).sort()) {
    const r = rel(p);
    const top = r.split('/')[2];
    if (!KIND_BY_DIR[top]) continue;   // bỏ file ở gốc (bản đồ, kho nguồn, hàng đợi): không phải nội dung trả lời
    const raw = readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
    const title = (raw.match(/^# (.+)$/m)?.[1] ?? r).trim();
    const status = /Trạng thái:\*\*\s*đã duyệt/i.test(raw) ? 'da_duyet' : 'nhap';
    const [a0, a1] = ageRange(r);
    const sections = raw.split(/\n(?=## )/).slice(1);
    sections.forEach((sec, si) => {
      const head = sec.match(/^## (.+)$/m)?.[1]?.trim() ?? '';
      const kt = sec.match(/`(KT-\d{4,5})`/)?.[1] ?? null;
      const labels = uniq([...sec.matchAll(/Nhãn:\s*`([^`]+)`/g)].map((m) => m[1]));
      const unsourced = /đề xuất nội bộ/.test(sec) && !sources(sec).length;
      splitLong(sec.trim()).forEach((text, pi) => {
        out.push({
          code: kt ? (pi ? `${kt}.${pi + 1}` : kt) : `${r.replace(/^documents\/knowledge\//, '').replace(/\.md$/, '')}#${si + 1}${pi ? `.${pi + 1}` : ''}`,
          kind: KIND_BY_DIR[top], title: `${title} › ${head}`, text, file: r,
          age_from_m: a0, age_to_m: a1, status, evidence: unsourced ? 'internal' : (sources(text).length ? 'direct' : 'internal'),
          safety: labels.includes('an_toàn') || /^Nền/.test(head), source_codes: sources(text), element_codes: elementsIn(text),
        });
      });
    });
  }
  return out;
}

const J = (f) => JSON.parse(readFileSync(join(JDIR, f), 'utf8'));
const rowsOf = (d) => (Array.isArray(d) ? d : Object.values(d).find(Array.isArray));
const yr = (y) => (y === null || y === undefined ? null : y * 12);
const line = (k, v) => (v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) ? null : `${k}: ${Array.isArray(v) ? v.join('; ') : typeof v === 'object' ? JSON.stringify(v) : v}`);

function tableChunks() {
  const out = [];
  for (const a of J('activities_v5.json').filter((x) => x.trang_thai !== 'chuyen_sang_cong_cu')) {
    const text = [`Hoạt động ${a.code}: ${a.name}`, line('Nhóm', a.group_name), line('Tuổi', `${a.age_min ?? '?'}–${a.age_max ?? 'trở lên'}`),
      line('Thời lượng mỗi buổi (phút)', a.s_min ? `${a.s_min}–${a.s_max}` : null), line('Số buổi mỗi tuần', a.w_min ? `${a.w_min}–${a.w_max}` : null),
      line('Rèn yếu tố', a.targets), line('Phù hợp', a.fit), line('Người lớn làm gì', a.adult), line('Nơi', a.location), line('Chi phí', a.cost_note),
      line('Dụng cụ', a.equipment), line('Không nên khi', a.contra), line('Khối lịch', a.khoi_lich), line('Tải', a.tai),
      line('Cần người chơi cùng', a.can_nguoi_choi_cung), line('Cảnh báo chấn thương', a.canh_bao_chan_thuong?.noi_dung ?? a.canh_bao_chan_thuong),
      line('Bản ngắn', a.bien_the_ngan)].filter(Boolean).join('\n');
    out.push({ code: a.code, kind: 'hoat_dong', title: a.name, text, file: rel(join(JDIR, 'activities_v5.json')),
      age_from_m: yr(a.age_min) ?? 0, age_to_m: yr(a.age_max) ?? 216, status: 'nhap', evidence: (a.nguon ?? []).length ? 'direct' : 'internal',
      safety: false, source_codes: (a.nguon ?? []).map(String), element_codes: elementsIn((a.targets ?? []).join(' ')),
      meta: { cost_level: a.cost_level, location: a.location, intensity: a.intensity, it_va_dap: a.it_va_dap ?? null, can_nguoi_choi_cung: a.can_nguoi_choi_cung ?? null,
        vung_chiu_tai: a.vung_chiu_tai ?? [], s_min: a.s_min, s_max: a.s_max, w_min: a.w_min, w_max: a.w_max } });
  }
  for (const e of J('elements.json')) {
    out.push({ code: e.code, kind: 'yeu_to', title: e.name, text: `Yếu tố ${e.code}: ${e.name} (trụ cột ${e.core})`, file: rel(join(JDIR, 'elements.json')),
      age_from_m: 0, age_to_m: 216, status: 'nhap', evidence: 'internal', safety: false, source_codes: [], element_codes: [e.code] });
  }
  for (const m of J('methods_v5.json')) {
    out.push({ code: m.code, kind: 'phuong_phap_bang', title: m.name, text: [`Phương pháp ${m.code}: ${m.name}`, line('Cách làm', m.mech), line('Bằng chứng', m.bang_chung)].filter(Boolean).join('\n'),
      file: rel(join(JDIR, 'methods_v5.json')), age_from_m: 0, age_to_m: 216, status: 'nhap', evidence: (m.nguon ?? []).length ? 'direct' : 'internal',
      safety: false, source_codes: (m.nguon ?? []).map(String), element_codes: [] });
  }
  for (const t of J('tools_v5.json')) {
    out.push({ code: t.code, kind: 'cong_cu', title: t.name, text: [`Công cụ ${t.code}: ${t.name}`, line('Cách làm', t.how), line('Ai làm', t.who), line('Thời lượng', t.dur),
      line('Tần suất', t.freq), line('Tuổi', t.age), line('Rèn', t.targets), line('Không nên khi', t.contra), line('Tránh', t.avoid), line('Lưu ý ở Việt Nam', t.vn), line('Bằng chứng', t.ev)].filter(Boolean).join('\n'),
      file: rel(join(JDIR, 'tools_v5.json')), age_from_m: 0, age_to_m: 216, status: 'nhap', evidence: (t.nguon ?? []).length ? 'direct' : 'internal',
      safety: false, source_codes: (t.nguon ?? []).map(String), element_codes: elementsIn(JSON.stringify(t.targets ?? '')) });
  }
  const CAP = { MN: [36, 72], TH: [72, 132], THCS: [132, 180], THPT: [180, 216] };
  for (const b of J('bl_v5.json').filter((x) => !/^bo_/.test(x.trang_thai ?? ''))) {
    const [a0, a1] = CAP[b.cap] ?? [0, 216];
    out.push({ code: b.bl, kind: 'bai_luyen', title: b.ten, text: [`Bài luyện ${b.bl}: ${b.ten}`, line('Cấp', b.cap), line('Kỹ năng', b.ky_nang), line('Rèn', b.goc),
      line('Thời lượng', b.thoi_luong), line('Mục tiêu', b.muc_tieu), line('Phương pháp', b.mh), line('Công cụ', b.cong_cu)].filter(Boolean).join('\n'),
      file: rel(join(JDIR, 'bl_v5.json')), age_from_m: a0, age_to_m: a1, status: 'nhap', evidence: 'internal', safety: false, source_codes: [], element_codes: elementsIn(b.goc ?? '') });
  }
  for (const u of rowsOf(J('ut_v1.json')).filter((x) => x.trang_thai !== 'bo')) {
    out.push({ code: u.ma_UT, kind: 'uu_tien', title: u.ten, text: [`Ưu tiên ${u.ma_UT} (nhóm ${u.nhom}): ${u.ten}`, line('Yếu tố', u.yeu_to), line('Mức theo cấp', u.muc_theo_cap),
      line('Tiêu chí đạt', u.tieu_chi_dat), line('Cách rèn', u.cach_ren)].filter(Boolean).join('\n'),
      file: rel(join(JDIR, 'ut_v1.json')), age_from_m: 0, age_to_m: 216, status: 'nhap', evidence: 'internal', safety: false, source_codes: [],
      element_codes: u.yeu_to ?? [], meta: { nhom: u.nhom } });
  }
  return out;
}

const chunks = [...mdChunks(), ...tableChunks()];
const codes = new Set();
for (const c of chunks) { let k = c.code, n = 1; while (codes.has(k)) k = `${c.code}~${++n}`; c.code = k; codes.add(k); }
const body = JSON.stringify({ chunks });
const sha = createHash('sha256').update(body).digest('hex');
const counts = chunks.reduce((m, c) => ((m[c.kind] = (m[c.kind] ?? 0) + 1), m), {});
const manifestPath = join(OUT, 'manifest.json');
const prev = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;

if (process.argv.includes('--check')) {
  if (!prev || prev.sha256 !== sha) { console.error('build-pal-kb: gói kho chưa khớp nội dung. Chạy: node scripts/build-pal-kb.mjs'); process.exit(1); }
  console.log(`build-pal-kb: khớp (${chunks.length} đoạn, ${prev.kb_version}).`);
  process.exit(0);
}
const today = new Date().toISOString().slice(0, 10);
const n = prev && prev.kb_version?.startsWith(`kb-${today}.`) && prev.sha256 !== sha ? Number(prev.kb_version.split('.').pop()) + 1 : 1;
const kbVersion = prev && prev.sha256 === sha ? prev.kb_version : `kb-${today}.${n}`;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'kb.json'), body + '\n');
writeFileSync(manifestPath, JSON.stringify({ kb_version: kbVersion, sha256: sha, built_from: 'repo', chunks: chunks.length, counts,
  unsourced: chunks.filter((c) => c.evidence === 'internal').length }, null, 2) + '\n');
console.log(`build-pal-kb: ${chunks.length} đoạn, ${kbVersion}`, counts);
