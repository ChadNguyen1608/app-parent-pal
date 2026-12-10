// Chặn đường dẫn không checkout được trên Windows. CI chạy Linux nên không tự bắt được lỗi này
// (06/12/2026: thư mục `con` làm `git clone` trên Windows thất bại).
// Bắt: tên dành riêng (con, prn, aux, nul, com1..9, lpt1..9, có hoặc không có đuôi),
// ký tự cấm < > : " | ? * \, tên kết thúc bằng dấu chấm hoặc khoảng trắng,
// và hai đường dẫn chỉ khác nhau chữ hoa, chữ thường.
import { execFileSync } from 'node:child_process';

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const RESERVED = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])$/i;
const BAD_CHARS = /[<>:"|?*\\\x00-\x1f]/;
const problems = [];
const seen = new Map();

for (const f of files) {
  for (const part of f.split('/')) {
    const stem = part.split('.')[0].trimEnd();
    if (RESERVED.test(stem)) problems.push(`${f}: "${part}" là tên dành riêng của Windows`);
    else if (BAD_CHARS.test(part)) problems.push(`${f}: "${part}" có ký tự Windows không cho phép`);
    else if (/[ .]$/.test(part)) problems.push(`${f}: "${part}" kết thúc bằng dấu chấm hoặc khoảng trắng`);
  }
  const key = f.toLowerCase();
  if (seen.has(key)) problems.push(`${f}: trùng với "${seen.get(key)}" khi không phân biệt hoa thường`);
  else seen.set(key, f);
}

const unique = [...new Set(problems)];
if (unique.length) {
  console.error('Đường dẫn không checkout được trên Windows:\n' + unique.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`OK: ${files.length} đường dẫn đều hợp lệ trên Windows.`);
