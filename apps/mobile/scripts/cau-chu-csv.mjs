#!/usr/bin/env node
// Xuất / nhập bảng câu chữ (src/content/cau-chu.ts) qua CSV để chủ sản phẩm sửa trong bảng tính.
//
//   node scripts/cau-chu-csv.mjs --export out.csv
//   node scripts/cau-chu-csv.mjs --import in.csv
//   (tùy chọn) --bang <đường dẫn cau-chu.ts>   dùng cho test; mặc định src/content/cau-chu.ts
//   (tùy chọn) --force                         cho nhập dù câu sửa khác tập {biến} của câu cũ
//
// Cột CSV: key, man, trang_thai, cau_hien_tai, cau_sua, ghi_chu.
// Khi nhập: chỉ đọc dòng có cau_sua không rỗng; ghi đè vi, đổi trang_thai thành da_duyet.
// Mọi dòng khác trong file (chú thích, khoảng trắng, định dạng) giữ nguyên từng byte.
// File CSV xuất ra có BOM UTF-8 để Excel đọc đúng tiếng Việt; khi nhập, BOM và CRLF đều được chấp nhận.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_BANG = path.join(HERE, '..', 'src', 'content', 'cau-chu.ts');
const COLS = ['key', 'man', 'trang_thai', 'cau_hien_tai', 'cau_sua', 'ghi_chu'];
const STR = '"(?:[^"\\\\]|\\\\.)*"';
const ENTRY = new RegExp(`^(  )(${STR}): \\{ vi: (${STR}), man: (${STR}), trang_thai: (${STR})(?:, ghi_chu: (${STR}))? \\},$`);
const TRANG_THAI = new Set(['tam', 'da_duyet', 'wireframe']);

function fail(msg) {
  console.error('Lỗi: ' + msg);
  process.exit(1);
}

// ---------- đọc bảng ----------
export function parseBang(text) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim() === '// BANG-BAT-DAU');
  const end = lines.findIndex((l) => l.trim() === '// BANG-KET-THUC');
  if (start < 0 || end < 0 || end < start) throw new Error('Không thấy cặp dấu // BANG-BAT-DAU và // BANG-KET-THUC trong file bảng.');
  const rows = [];
  for (let i = start + 1; i < end; i++) {
    const m = ENTRY.exec(lines[i]);
    if (!m) continue;
    rows.push({
      line: i,
      key: JSON.parse(m[2]),
      vi: JSON.parse(m[3]),
      man: JSON.parse(m[4]),
      trang_thai: JSON.parse(m[5]),
      ghi_chu: m[6] === undefined ? undefined : JSON.parse(m[6]),
    });
  }
  return { lines, rows, start, end };
}

// ---------- CSV ----------
export function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
export function toCsv(rows) {
  const out = [COLS.join(',')];
  for (const r of rows) out.push([r.key, r.man, r.trang_thai, r.vi, '', r.ghi_chu ?? ''].map(csvEscape).join(','));
  return '﻿' + out.join('\r\n') + '\r\n';
}
export function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const records = [];
  let rec = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else q = false;
      } else cell += c;
    } else if (c === '"' && cell === '') q = true;
    else if (c === ',') { rec.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      rec.push(cell); cell = '';
      records.push(rec); rec = [];
    } else cell += c;
  }
  if (q) throw new Error('CSV sai: ngoặc kép chưa đóng.');
  if (cell !== '' || rec.length) { rec.push(cell); records.push(rec); }
  return records.filter((r) => !(r.length === 1 && r[0] === ''));
}

const varsOf = (s) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join(',');

// ---------- nhập ----------
export function applyImport(bangText, csvText, { force = false } = {}) {
  const { lines, rows } = parseBang(bangText);
  const recs = parseCsv(csvText);
  if (recs.length === 0) throw new Error('CSV rỗng.');
  const head = recs[0].map((h) => h.trim());
  const idx = Object.fromEntries(COLS.map((c) => [c, head.indexOf(c)]));
  if (idx.key < 0 || idx.cau_sua < 0) throw new Error('CSV thiếu cột key hoặc cau_sua.');
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const errors = [];
  const changes = [];
  const seen = new Set();
  for (let n = 1; n < recs.length; n++) {
    const rec = recs[n];
    const key = (rec[idx.key] ?? '').trim();
    const sua = rec[idx.cau_sua] ?? '';
    if (key === '' || sua.trim() === '') continue;
    const row = byKey.get(key);
    if (!row) { errors.push(`dòng ${n + 1}: không có khóa "${key}" trong bảng`); continue; }
    if (seen.has(key)) { errors.push(`dòng ${n + 1}: khóa "${key}" xuất hiện hai lần có câu sửa`); continue; }
    seen.add(key);
    const moi = sua.replace(/^\s+|\s+$/g, '') === sua ? sua : sua.trim();
    if (!force && varsOf(moi) !== varsOf(row.vi)) {
      errors.push(`dòng ${n + 1}: "${key}" đổi tập biến {..}: cũ [${varsOf(row.vi)}], mới [${varsOf(moi)}] (chạy --force nếu cố ý)`);
      continue;
    }
    changes.push({ row, moi });
  }
  if (errors.length) { const e = new Error(errors.join('\n')); e.userErrors = errors; throw e; }
  const out = lines.slice();
  for (const { row, moi } of changes) {
    const m = ENTRY.exec(out[row.line]);
    out[row.line] = `${m[1]}${m[2]}: { vi: ${JSON.stringify(moi)}, man: ${m[4]}, trang_thai: ${JSON.stringify('da_duyet')}${m[6] === undefined ? '' : `, ghi_chu: ${m[6]}`} },`;
  }
  return { text: out.join('\n'), changed: changes.length };
}

// ---------- chạy ----------
function main(argv) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  const bangPath = get('--bang') ?? DEFAULT_BANG;
  const exp = get('--export');
  const imp = get('--import');
  if ((exp === undefined) === (imp === undefined)) fail('Dùng đúng một trong hai: --export out.csv hoặc --import in.csv');
  const bangText = fs.readFileSync(bangPath, 'utf8');
  if (exp !== undefined) {
    const { rows } = parseBang(bangText);
    for (const r of rows) if (!TRANG_THAI.has(r.trang_thai)) fail(`khóa ${r.key} có trang_thai lạ: ${r.trang_thai}`);
    fs.writeFileSync(exp, toCsv(rows));
    console.log(`Đã xuất ${rows.length} câu ra ${exp}`);
    return;
  }
  try {
    const { text, changed } = applyImport(bangText, fs.readFileSync(imp, 'utf8'), { force: argv.includes('--force') });
    if (changed > 0) fs.writeFileSync(bangPath, text);
    console.log(`Đã nhập ${changed} câu (trang_thai = da_duyet) vào ${bangPath}`);
  } catch (e) {
    fail(e.userErrors ? `không nhập gì cả.\n${e.message}` : e.message);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
