// Mã hóa phiên (thuần JS, test được bằng node). Dùng bởi session-storage.ts (D-83, SES-08).
import aesjs from 'aes-js';

const ENC_PREFIX = 'enc1:';

export function encrypt(plain: string, keyHex: string, iv: Uint8Array): string {
  const ctr = new aesjs.ModeOfOperation.ctr(aesjs.utils.hex.toBytes(keyHex), new aesjs.Counter(iv));
  return ENC_PREFIX + aesjs.utils.hex.fromBytes(iv) + ':' + aesjs.utils.hex.fromBytes(ctr.encrypt(aesjs.utils.utf8.toBytes(plain)));
}

export function decrypt(stored: string, keyHex: string): string | null {
  if (!stored.startsWith(ENC_PREFIX)) return null; // bản cũ chưa mã hóa: không dùng (D-83)
  const [ivHex, body] = stored.slice(ENC_PREFIX.length).split(':');
  if (!ivHex || ivHex.length !== 32 || !body || !/^[0-9a-f]*$/.test(body) || !/^[0-9a-f]{64}$/.test(keyHex)) return null;
  try {
    const ctr = new aesjs.ModeOfOperation.ctr(aesjs.utils.hex.toBytes(keyHex), new aesjs.Counter(aesjs.utils.hex.toBytes(ivHex)));
    const plain = aesjs.utils.utf8.fromBytes(ctr.decrypt(aesjs.utils.hex.toBytes(body)));
    JSON.parse(plain); // supabase-js luôn lưu JSON; giải mã bằng khóa sai ra chuỗi rác thì bỏ
    return plain;
  } catch {
    return null;
  }
}

