/** QD-87: lịch năm đầu và mục tiêu tới 18 tuổi. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { lichNam } from '../src/index.ts';
import { con, yeuCau } from './ho-so.ts';

const nam = (lop: number, ngay: string, boMe: string[]) => { const c = con(lop); return lichNam({ ...yeuCau([{ ...c, mucTieu: { ...c.mucTieu, boMe } }]), ngayBatDau: ngay }); };

test('đủ 52 tuần liền nhau, có Tết, hè; mục tiêu bố mẹ chọn chạy đầu tiên', () => {
  const l = nam(4, '2026-09-14', ['UT-B04']), id = Object.keys(l.loTrinh)[0];
  assert.equal(l.tuan.length, 52);
  l.tuan.slice(1).forEach((t, i) => assert.equal(Date.parse(t.bd) - Date.parse(l.tuan[i].bd), 7 * 864e5));
  assert.deepEqual(l.tuan.filter((t) => t.loai === 'nghi_tet').map((t) => t.bd), ['2027-02-01', '2027-02-08']);
  assert.ok(l.tuan.filter((t) => t.loai === 'he').length >= 12);
  assert.equal(l.doan[0].dot[id]!.ma, 'TH-A1');
  assert.ok(new Set(l.doan.map((d) => d.dot[id]?.ma)).size >= 5, 'đổi mục tiêu theo kỳ');
});

test('lộ trình tới hết lớp 12; đợt bị thay chuyển sang năm khác cùng cấp học, không mất', () => {
  const l = nam(4, '2026-09-14', ['UT-B04']), lt = Object.values(l.loTrinh)[0];
  assert.equal(lt.nam.at(-1)!.lop, 12);
  assert.ok(lt.nam.at(-1)!.tuoi >= 17);
  assert.ok(lt.nam.some((n) => n.dot.some((d) => d.ma === 'TH-B1' && d.vi === 'chuyen')));
});

test('hoạt động thử thay đổi qua các kỳ, không lặp lại y nguyên từ đầu', () => {
  const l = nam(4, '2026-09-14', ['UT-B04']), id = Object.keys(l.loTrinh)[0];
  const thu = l.doan.slice(0, 3).map((d) => new Set(l.tuan.slice(d.tu, d.den + 1).flatMap((t) => t.con[id].flatMap((n) => n.khoi.filter((k) => k.vaiTro === 'kham_pha').map((k) => k.bienThe)))));
  assert.ok([...thu[1]].some((x) => !thu[0].has(x)) && [...thu[2]].some((x) => !thu[0].has(x)));
});

test('mục tiêu kèm: năm học thêm một và chỉ cuối tuần, hè 3–4 mục tiêu, không lặp trong năm (QD-91)', () => {
  const x = nam(4, '2026-09-14', ['UT-B04']), id = Object.keys(x.loTrinh)[0], hd = new Map<string, Set<string>>();
  for (const d of x.doan) {
    const kem = d.kem[id], tuan = x.tuan.filter((t) => t.tuan >= d.tu && t.tuan <= d.den), he = tuan.filter((t) => t.loai === 'he').length * 2 > tuan.length;
    if (d.den - d.tu < 3) continue;
    if (he) assert.ok(kem.length + (d.dot[id] ? 1 : 0) >= 3 && kem.length <= 3, `hè tuần ${d.tu + 1}: ${kem.length} mục tiêu kèm`);
    else assert.ok(kem.length <= 1 && kem.every((m) => m.cuoiTuan && m.nhip === 1));
    for (const m of kem) {
      hd.set(m.maHd, (hd.get(m.maHd) ?? new Set()).add(he ? 'he' : d.tu < 17 ? '1' : '2'));
      assert.ok(m.dich && m.bai);
      const buoi = tuan.flatMap((t) => t.con[id].flatMap((n) => n.khoi.filter((k) => k.bienThe?.startsWith(m.maHd) && k.vaiTro === 'muc_tieu_chinh').map(() => n.ngay)));
      assert.ok(buoi.length, `không có buổi cho ${m.ten}`);
      if (m.cuoiTuan) assert.ok(buoi.every((n) => n >= 5));
    }
  }
  assert.ok([...hd.values()].every((s) => s.size === 1));
  assert.ok(x.doan.filter((d) => d.den - d.tu >= 3).some((d) => d.kem[id].length === 1));
});

test('hè: tuần nào cũng ít việc thử, mục tiêu kèm có thêm buổi, vẫn đủ giờ tự chơi (QD-92)', () => {
  const x = nam(4, '2026-09-14', ['UT-B04']), id = Object.keys(x.loTrinh)[0];
  const he = x.tuan.filter((t) => t.loai === 'he');
  assert.ok(he.length >= 10);
  for (const t of he) {
    const khoi = t.con[id].flatMap((n) => n.khoi), thu = new Set(khoi.filter((k) => k.loai === 'hoat_dong' && k.vaiTro === 'kham_pha').map((k) => k.bienThe!.split(':')[0]));
    assert.ok(thu.size <= 6, `tuần ${t.tuan + 1}: ${thu.size} việc thử`);
    const kem = x.doan[t.doan].kem[id];
    for (const m of kem) assert.ok(khoi.filter((k) => k.bienThe?.startsWith(m.maHd)).length >= m.nhip, `tuần ${t.tuan + 1}: ${m.ten} dưới ${m.nhip} buổi`);
    for (const n of t.con[id]) assert.ok(n.khoi.filter((k) => k.loai === 'choi_tu_do').reduce((s, k) => s + k.den - k.tu, 0) >= 120);
  }
  const tong = he.map((t) => x.doan[t.doan].kem[id].reduce((s, m) => s + m.nhip, 0));
  assert.ok(Math.max(...tong) >= 8, `chỉ ${Math.max(...tong)} buổi mục tiêu kèm`);
});
