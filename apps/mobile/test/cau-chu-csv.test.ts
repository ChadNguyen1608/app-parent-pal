// Test script CSV câu chữ: khứ hồi, tiếng Việt, dấu phẩy và ngoặc kép, chặn đổi biến.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { CAU_CHU } from '../src/content/cau-chu.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, '..', 'scripts', 'cau-chu-csv.mjs');
const REAL = path.join(HERE, '..', 'src', 'content', 'cau-chu.ts');

const FIXTURE = `// ví dụ
export type X = 1;
// BANG-BAT-DAU
const BANG = {
  // PA-99
  "pa99.tieu_de": { vi: "Chào bạn", man: "PA-99", trang_thai: "tam", ghi_chu: "ghi chú, có dấu phẩy" },
  "pa99.cau.ten": { vi: "Xin chào {ten}, hôm nay thế nào?", man: "PA-99", trang_thai: "wireframe" },
  "pa99.cau.nhieu_dong": { vi: "Dòng một\\nDòng hai \\"trích dẫn\\"", man: "PA-99", trang_thai: "tam" },
} satisfies Record<string, unknown>;
// BANG-KET-THUC
export const sau = 1;
`;

function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'cau-chu-'));
}
function run(args: string[]) {
  return spawnSync('node', [SCRIPT, ...args], { encoding: 'utf8' });
}
const q = (s: string) => '"' + s.replace(/"/g, '""') + '"';

test('khứ hồi: xuất rồi nhập không sửa gì thì file giữ nguyên từng byte', () => {
  const d = tmp();
  const bang = path.join(d, 'bang.ts');
  fs.writeFileSync(bang, FIXTURE);
  const csv = path.join(d, 'a.csv');
  execFileSync('node', [SCRIPT, '--bang', bang, '--export', csv]);
  execFileSync('node', [SCRIPT, '--bang', bang, '--import', csv]);
  assert.equal(fs.readFileSync(bang, 'utf8'), FIXTURE);
});

test('xuất: đúng cột, BOM, ký tự đặc biệt được trích dẫn', () => {
  const d = tmp();
  const bang = path.join(d, 'bang.ts');
  fs.writeFileSync(bang, FIXTURE);
  const csv = path.join(d, 'a.csv');
  execFileSync('node', [SCRIPT, '--bang', bang, '--export', csv]);
  const text = fs.readFileSync(csv, 'utf8');
  assert.ok(text.startsWith('\ufeffkey,man,trang_thai,cau_hien_tai,cau_sua,ghi_chu\r\n'));
  assert.ok(text.includes('"ghi chú, có dấu phẩy"'));
  assert.ok(text.includes('"Dòng một\nDòng hai ""trích dẫn"""'));
});

test('nhập: ghi đè vi, đặt da_duyet, giữ nguyên dòng khác; có dấu phẩy, ngoặc kép, xuống dòng, CRLF', () => {
  const d = tmp();
  const bang = path.join(d, 'bang.ts');
  fs.writeFileSync(bang, FIXTURE);
  const moi1 = 'Chào bạn, "Lan" ơi';
  const moi2 = 'Chị {ten} ơi, ổn không?\nĐược không?';
  const csv = path.join(d, 'in.csv');
  const head = 'key,man,trang_thai,cau_hien_tai,cau_sua,ghi_chu';
  fs.writeFileSync(
    csv,
    '\ufeff' + [head, `pa99.tieu_de,PA-99,tam,x,${q(moi1)},`, `pa99.cau.ten,PA-99,wireframe,x,${q(moi2)},`, 'pa99.cau.nhieu_dong,PA-99,tam,x,,'].join('\r\n') + '\r\n',
  );
  const r = run(['--bang', bang, '--import', csv]);
  assert.equal(r.status, 0, r.stderr);
  const out = fs.readFileSync(bang, 'utf8');
  const lines = out.split('\n');
  assert.equal(lines[5], `  "pa99.tieu_de": { vi: ${JSON.stringify(moi1)}, man: "PA-99", trang_thai: "da_duyet", ghi_chu: "ghi chú, có dấu phẩy" },`);
  assert.equal(lines[6], `  "pa99.cau.ten": { vi: ${JSON.stringify(moi2)}, man: "PA-99", trang_thai: "da_duyet" },`);
  // dòng không sửa giữ nguyên
  assert.equal(lines[7], FIXTURE.split('\n')[7]);
  assert.equal(lines.length, FIXTURE.split('\n').length);
  // nhập lần hai với chính file đó vẫn ổn (idempotent)
  assert.equal(run(['--bang', bang, '--import', csv]).status, 0);
  assert.equal(fs.readFileSync(bang, 'utf8'), out);
});

test('nhập: khóa lạ hoặc đổi tập {biến} thì lỗi và không ghi gì', () => {
  const d = tmp();
  const bang = path.join(d, 'bang.ts');
  fs.writeFileSync(bang, FIXTURE);
  const head = 'key,man,trang_thai,cau_hien_tai,cau_sua,ghi_chu';
  const bad1 = path.join(d, 'b1.csv');
  fs.writeFileSync(bad1, [head, 'pa99.khong_co,PA-99,tam,x,Câu mới,'].join('\n'));
  const r1 = run(['--bang', bang, '--import', bad1]);
  assert.notEqual(r1.status, 0);
  const bad2 = path.join(d, 'b2.csv');
  fs.writeFileSync(bad2, [head, 'pa99.cau.ten,PA-99,wireframe,x,Xin chào bạn,'].join('\n'));
  const r2 = run(['--bang', bang, '--import', bad2]);
  assert.notEqual(r2.status, 0);
  assert.match(r2.stderr, /biến/);
  assert.equal(fs.readFileSync(bang, 'utf8'), FIXTURE);
  assert.equal(run(['--bang', bang, '--import', bad2, '--force']).status, 0);
});

test('bảng thật: xuất đủ số dòng, câu hiện tại khớp CAU_CHU, nhập rỗng không đổi file', () => {
  const d = tmp();
  const csv = path.join(d, 'real.csv');
  const before = fs.readFileSync(REAL, 'utf8');
  execFileSync('node', [SCRIPT, '--export', csv]);
  const rows = Object.keys(CAU_CHU).length;
  const text = fs.readFileSync(csv, 'utf8');
  assert.ok(text.split('\r\n').length >= rows + 1); // dòng xuống dòng trong ô làm nhiều hơn
  assert.ok(text.includes(JSON.parse(JSON.stringify(CAU_CHU['pa32.tieu_de_man'].vi))));
  execFileSync('node', [SCRIPT, '--import', csv]);
  assert.equal(fs.readFileSync(REAL, 'utf8'), before);
});
