/** D-110: lộ trình dài nhiều năm. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loTrinh } from '../src/index.ts';
const duHoc = (them = {}) => loTrinh({ con: { id: 'k', ngaySinh: '2020-05', lop: 1 }, tuNgay: '2027-02-22', dich: { loai: 'du_hoc', tuoi: 16 }, ...them });

test('lớp 1 đến du học năm 16 tuổi: đủ 10 năm học, đi 9/2036, hỏi lại điều còn thiếu', () => {
  const l = duHoc();
  assert.equal(l.ngayDi, '2036-09-01');
  assert.deepEqual(l.nam.map((n) => n.lop), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(l.nam[0].chiTiet, 'lich');
  assert.equal(l.cauHoi.length, 3);
  assert.equal(duHoc({ dich: { loai: 'du_hoc', tuoi: 16, nuoc: 'Úc', hinhThuc: 'tu_tuc' }, tiengAnh: 'A1' }).cauHoi.length, 0);
});
test('các đợt không chồng nhau, đúng lớp; mỗi cấp mọi kỹ năng ưu tiên cao đều có đợt', () => {
  const l = duHoc(), ds = l.nam.flatMap((n) => n.dot);
  ds.slice(1).forEach((d, i) => assert.ok(d.tu > ds[i].den, `${ds[i].ma} và ${d.ma}`));
  for (const x of l.doPhu) assert.ok(x.dot.length, `${x.cap} ${x.ten}`);
});
test('năm cuối cấp để trống tháng 3–5, bố mẹ tự thêm được đợt; hồ sơ không rơi vào mùa ôn thi', () => {
  const l = duHoc();
  for (const lop of [5, 9]) assert.equal(l.nam.find((n) => n.lop === lop)!.deTrong.filter((x) => /Ôn thi|Kiểm tra/.test(x.lyDo)).length, 1);
  const them = duHoc({ them: [{ ma: 'TH-A4', tu: '2031-04-07' }] }).nam.find((n) => n.lop === 5)!;
  assert.ok(them.deTrong.length === 0 && them.dot.some((d) => d.ma === 'TH-A4' && d.tu === '2031-03-31'));
  for (const m of l.nam.flatMap((n) => n.moc).filter((x) => x.loai === 'ho_so')) assert.ok(m.den < '2035-04-01' || m.tu > '2035-06-30', m.noiDung);
});
test('lộ trình chung: không có đích du học thì không hỏi về du học', () => {
  const l = loTrinh({ con: { id: 'm', ngaySinh: '2017-08', lop: 4 }, tuNgay: '2027-02-22', dich: { loai: 'chung', denLop: 5 } });
  assert.deepEqual([l.nam.length, l.cauHoi.length, l.ngayDi], [2, 0, undefined]);
});

test('không nêu tuổi đi thì lấy 18 và hỏi lại; IELTS nằm sau sinh nhật 16 và còn hạn 2 năm tới ngày nhập học', () => {
  const l = duHoc({ dich: { loai: 'du_hoc' } }), ielts = l.nam.flatMap((n) => n.moc).filter((m) => /Thi IELTS/.test(m.noiDung));
  assert.equal(l.ngayDi, '2038-09-01');
  assert.match(l.cauHoi[0], /bao nhiêu tuổi/);
  assert.equal(ielts.length, 2);
  for (const m of ielts) assert.ok(m.tu >= '2036-09-01' && m.tu < l.ngayDi!, m.tu);
  assert.ok(l.nam.find((n) => n.lop === 11)!.deTrong.some((x) => /con tự chọn/.test(x.lyDo)));
});
test('đi năm 16 tuổi: không bắt thi IELTS, nhắc hỏi trường nhận bài thi nào', () => {
  const m = duHoc().nam.flatMap((n) => n.moc).filter((x) => x.loai === 'tieng_anh');
  assert.ok(!m.some((x) => /^Thi IELTS/.test(x.noiDung)) && m.some((x) => /Hỏi trường nhận bài thi nào/.test(x.noiDung)));
});
