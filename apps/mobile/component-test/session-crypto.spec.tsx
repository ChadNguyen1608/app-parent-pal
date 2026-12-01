// D-83 (SES-08). Chạy bằng jest (cần aes-js của app; job check ở gốc không cài thư viện của app).
//: phiên đăng nhập lưu dạng mã hóa; bản cũ chưa mã hóa hay khóa sai đều không dùng lại.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

import { decrypt, encrypt } from '../src/data/session-crypto';

const key = randomBytes(32).toString('hex');
const iv = () => new Uint8Array(randomBytes(16));
const session = JSON.stringify({ access_token: 'a.b.c', refresh_token: 'r', user: { id: 'u', is_anonymous: true } });

test('mã hóa rồi giải mã ra đúng; bản mã không chứa nội dung phiên; IV khác nhau thì bản mã khác nhau', () => {
  const a = encrypt(session, key, iv());
  const b = encrypt(session, key, iv());
  assert.equal(decrypt(a, key), session);
  assert.notEqual(a, b);
  assert.ok(!a.includes('refresh_token') && !a.includes('is_anonymous'));
  assert.match(a, /^enc1:[0-9a-f]{32}:[0-9a-f]+$/);
});

test('không dùng: bản cũ chưa mã hóa (JSON trơn), khóa sai, khóa hỏng, bản mã hỏng', () => {
  assert.equal(decrypt(session, key), null);
  const a = encrypt(session, key, iv());
  assert.equal(decrypt(a, randomBytes(32).toString('hex')), null);
  assert.equal(decrypt(a, 'khong-phai-hex'), null);
  assert.equal(decrypt('enc1:zz:11', key), null);
  assert.equal(decrypt('enc1:', key), null);
});

test('giữ đúng tiếng Việt có dấu và chuỗi dài (phiên Supabase khoảng 2-4 KB)', () => {
  const long = JSON.stringify({ ten: 'Bé Na Nguyễn', x: 'đ'.repeat(4000) });
  assert.equal(decrypt(encrypt(long, key, iv()), key), long);
});
