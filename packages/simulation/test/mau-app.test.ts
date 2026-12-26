/** Lịch mẫu cho app: đúng khuôn, đúng số và khớp với bộ xếp lịch hiện hành. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { AppPlan, AppRoadmap } from '../../algo/src/index.ts';
import { MAU, mauApp } from '../src/mau-app.ts';

const moi = mauApp();
const ngay = (x: AppPlan) => x.children.flatMap((c) => [...c.weeks, ...c.lightWeeks].flatMap((w) => w.days));

for (const [ten, x] of Object.entries(moi)) test(`${ten}: file mẫu khớp bộ xếp lịch; mỗi ngày đủ 24 giờ, năm nhóm khớp khối`, () => {
  assert.deepEqual(JSON.parse(readFileSync(`${MAU}/${ten}.json`, 'utf8')), JSON.parse(JSON.stringify(x)), 'chạy lại src/mau-app.ts');
  const ma = ngay(x).flatMap((d) => d.blocks.map((b) => b.id));
  assert.equal(new Set(ma).size, ma.length);
  for (const d of ngay(x)) {
    const t = { study: 0, training: 0, play: 0, living: 0, sleep: d.wake + 1440 - d.lightsOut };
    let den = d.wake;
    for (const b of d.blocks) {
      assert.equal(b.start - b.go, den, `${d.date} ${b.name}: hở hoặc chồng giờ`);
      den = b.start + b.length + b.back; t[b.group] += b.length; t.living += b.go + b.back;
      assert.ok(b.minLength <= b.length && b.name && b.short);
    }
    assert.equal(den, d.lightsOut);
    assert.deepEqual(t, d.totals);
  }
  // Chữ bố mẹ đọc không có mã nội bộ.
  const chu = JSON.stringify(x, (k, v) => (['id', 'code', 'field'].includes(k) ? undefined : v));
  assert.doesNotMatch(chu, /\b(HD\d\d|UT-|DV-|QD-|TH-|THCS-|THPT-)/);
});

test('lộ trình của Khang: tháng liền nhau, thanh hoạt động nằm trong khung', () => {
  const r = JSON.parse(readFileSync(`${MAU}/khang-lo-trinh.json`, 'utf8')) as AppRoadmap;
  assert.equal(r.months.length, 114);
  assert.ok(r.months.every((m, i) => m.week.length === 7 && (!i || m.month > r.months[i - 1].month)));
  assert.ok(r.activities.every((a) => a.from >= r.from && a.to <= r.to && a.from <= a.to));
  assert.doesNotMatch(JSON.stringify(r), /\b(HD\d\d|UT-|DV-|QD-|TH-|THCS-|THPT-)/);
});
