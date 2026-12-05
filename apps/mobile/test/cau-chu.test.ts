// Bảng câu chữ: toàn vẹn, và chống tái phát chữ tiếng Việt nằm ngoài bảng (quét cây cú pháp, bỏ qua chú thích).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { CAU_CHU, t } from '../src/content/cau-chu.ts';

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const VN = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const LETTER = /\p{L}/u;
const DISPLAY_ATTR = new Set(['label', 'title', 'placeholder', 'hint', 'note', 'desc', 'error', 'accessibilityLabel', 'headerTitle', 'text', 'message', 'subtitle', 'body']);

// Thư mục quét (bắt buộc: app, ui; thêm: nơi khác trong src có chữ hiển thị).
const SCAN_DIRS = ['app', 'ui', 'data', 'state', 'types', 'lab', 'content'];
// Ngoại lệ, mỗi mục có lý do. Thêm chữ hiển thị mới thì đưa vào cau-chu.ts, KHÔNG thêm vào đây.
const EXCEPT_FILES: Record<string, string> = {
  'content/cau-chu.ts': 'chính là bảng câu chữ',
  'data/mock.ts': 'máy chủ giả lập: lời của máy chủ (hint) và đoạn Pal giả, không phải câu chữ của app',
  'data/mock-ui.ts': 'dữ liệu mẫu chỉ chạy ở bản giả lập (lịch, đề xuất chờ hàm BE-01..BE-03), không phải câu chữ của app',
  'lab/tests.ts': 'phòng đo nhắc giờ nội bộ, chỉ ghi nhật ký đo; không phải câu chữ sản phẩm',
  'lab/notification-log.ts': 'nhật ký đo nội bộ (như lab/tests.ts)',
};

function files(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files(p, out);
    else if (/\.(ts|tsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

// Bộ quét nhỏ, không phụ thuộc gói ngoài (job CI gốc chạy `npm test` khi chưa cài node_modules của apps/mobile).
// Tách mã thành: chuỗi/mẫu (kiểm chữ có dấu), chú thích (bỏ qua), regex (bỏ qua), mã còn lại (kiểm JSX text).
export function scan(src: string): { strings: { text: string; line: number; before: string }[]; code: string } {
  const strings: { text: string; line: number; before: string }[] = [];
  let code = '';
  let line = 1;
  let i = 0;
  const tplStack: number[] = []; // độ sâu ngoặc nhọn của từng ${ } đang mở
  let depth = 0;
  let prevSig = '';
  const n = src.length;
  const blank = (c: string) => (c === '\n' ? '\n' : ' ');
  const readString = (quote: string) => {
    const startLine = line;
    const before = code.slice(-30);
    let text = '';
    i++;
    code += ' ';
    while (i < n && src[i] !== quote) {
      if (src[i] === '\\') { text += src[i] + (src[i + 1] ?? ''); code += '  '; i += 2; continue; }
      if (src[i] === '\n') line++;
      text += src[i];
      code += blank(src[i]);
      i++;
    }
    i++;
    code += ' ';
    strings.push({ text, line: startLine, before });
  };
  const readTemplate = () => {
    // đọc phần chữ của mẫu tới ` hoặc ${ ; gặp ${ thì trả về để mã chạy tiếp
    let text = '';
    const startLine = line;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { text += c + (src[i + 1] ?? ''); code += '  '; i += 2; continue; }
      if (c === '`') { i++; code += ' '; strings.push({ text, line: startLine, before: '' }); return; }
      if (c === '$' && src[i + 1] === '{') {
        strings.push({ text, line: startLine, before: '' });
        tplStack.push(depth);
        depth++;
        i += 2;
        code += '  ';
        prevSig = '{';
        return;
      }
      if (c === '\n') line++;
      text += c;
      code += blank(c);
      i++;
    }
  };
  while (i < n) {
    const c = src[i];
    const d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') { code += ' '; i++; } continue; }
    if (c === '/' && d === '*') {
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; code += blank(src[i]); i++; }
      code += '  '; i += 2; continue;
    }
    if (c === "'" || c === '"') { readString(c); prevSig = 'a'; continue; }
    if (c === '`') { i++; code += ' '; readTemplate(); prevSig = 'a'; continue; }
    if (c === '/' && '(,=:[!&|?{;'.includes(prevSig || ';')) {
      // regex literal
      let inClass = false;
      code += ' '; i++;
      while (i < n && (inClass || src[i] !== '/')) {
        if (src[i] === '\\') { code += '  '; i += 2; continue; }
        if (src[i] === '[') inClass = true;
        if (src[i] === ']') inClass = false;
        code += blank(src[i]); i++;
      }
      code += ' '; i++; prevSig = 'a'; continue;
    }
    if (c === '{') depth++;
    if (c === '}') {
      depth--;
      if (tplStack.length && tplStack[tplStack.length - 1] === depth) { tplStack.pop(); i++; code += ' '; readTemplate(); continue; }
    }
    if (c === '\n') line++;
    code += c;
    if (!/\s/.test(c)) prevSig = c;
    i++;
  }
  return { strings, code };
}

function violations(file: string): string[] {
  const rel = path.relative(SRC, file);
  const { strings, code } = scan(fs.readFileSync(file, 'utf8'));
  const out: string[] = [];
  const attrRe = new RegExp(`\\b(${[...DISPLAY_ATTR].join('|')})=$`);
  for (const s of strings) {
    if (VN.test(s.text)) out.push(`${rel}:${s.line} ${JSON.stringify(s.text.slice(0, 40))}`);
    else if (attrRe.test(s.before) && LETTER.test(s.text)) out.push(`${rel}:${s.line} thuộc tính hiển thị ${JSON.stringify(s.text.slice(0, 40))}`);
  }
  // mã còn lại: chữ có dấu ngoài chuỗi (JSX text)
  code.split('\n').forEach((l, k) => {
    if (VN.test(l)) out.push(`${rel}:${k + 1} chữ có dấu ngoài chuỗi (JSX text?)`);
  });
  // JSX text không dấu (ví dụ <P>Xong</P>) và thuộc tính hiển thị là chuỗi chữ
  const jsxText = />\s*[A-Za-zÀ-ỹ][^<>{}]*<\//g;
  for (const m of code.matchAll(jsxText)) out.push(`${rel}:${code.slice(0, m.index).split('\n').length} JSX text ${JSON.stringify(m[0].slice(0, 40))}`);
  return out;
}

test('không còn chữ tiếng Việt hiển thị nằm ngoài bảng câu chữ (app, ui, data, state, types, lab)', () => {
  const bad: string[] = [];
  for (const d of SCAN_DIRS) {
    for (const f of files(path.join(SRC, d))) {
      const rel = path.relative(SRC, f).split(path.sep).join('/');
      if (EXCEPT_FILES[rel]) continue;
      bad.push(...violations(f));
    }
  }
  assert.deepEqual(bad, [], 'Chữ hiển thị phải nằm trong src/content/cau-chu.ts và gọi bằng t(). Vi phạm:\n' + bad.join('\n'));
});

test('ngoại lệ phải còn tồn tại và có lý do', () => {
  for (const [rel, why] of Object.entries(EXCEPT_FILES)) {
    assert.ok(why.length > 5);
    assert.ok(fs.existsSync(path.join(SRC, rel)), rel);
  }
});

test('bảng: trang_thai hợp lệ, không còn chữ "(tạm)", man không rỗng', () => {
  for (const [k, e] of Object.entries(CAU_CHU)) {
    assert.ok(['tam', 'da_duyet', 'wireframe'].includes(e.trang_thai), k);
    assert.ok(!/\(tạm\)/.test(e.vi), `${k} còn "(tạm)"`);
    assert.ok(e.man.length > 0 && e.vi.length > 0, k);
  }
});

test('mọi khóa trong bảng đều được dùng trong mã (không để câu mồ côi)', () => {
  const all = ['app', 'ui', 'data', 'state', 'types', 'lab', 'content'].flatMap((d) => files(path.join(SRC, d)));
  const text = all.filter((f) => !f.endsWith('content/cau-chu.ts')).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const orphan = Object.keys(CAU_CHU).filter((k) => !text.includes(`'${k}'`));
  assert.deepEqual(orphan, []);
});

test('t(): thay {biến}, giữ nguyên biến thiếu, khóa lạ thì lỗi', () => {
  assert.equal(t('pa22.chu.ban'.replace('chu.ban', 'chu.ban') as 'pa22.chu.ban'), CAU_CHU['pa22.chu.ban'].vi);
  assert.equal(t('pa06.tieu_de.suc_khoe_cua', { callName: 'Bơ' }), 'Sức khỏe của Bơ');
  assert.equal(t('pa06.tieu_de.suc_khoe_cua'), 'Sức khỏe của {callName}');
  assert.throws(() => t('khong.co' as never));
});
