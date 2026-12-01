import assert from 'node:assert/strict';
import { test } from 'node:test';

import { PLAN_RULES, canAddChild, childLicenseLine, cooldownLine, coolingDown, formatDateVn, licenseLabel, planLines, planRequiredCopy, poolLicenses, tierLabel } from '../src/data/plan.ts';
import type { SpaceInfo } from '../src/data/types.ts';

const base: SpaceInfo = {
  tier: 'SUBSCRIBED', expired: false, ownerExpiresAt: '2027-01-01T00:00:00Z', capacity: { childMax: 3, guardianMax: 2, childUsed: 2, guardianUsed: 0 },
  deviceMaxChild: 2, cooldownDays: 7,
  licenses: [
    { id: 'o1', kind: 'OWNER', source: 'MANUAL', childId: null, startsAt: null, expiresAt: '2027-01-01T00:00:00Z', cooldownUntil: null },
    { id: 'l1', kind: 'CHILD', source: 'MANUAL', childId: 'c1', startsAt: null, expiresAt: '2027-01-01T00:00:00Z', cooldownUntil: '2026-12-07T00:00:00Z' },
    { id: 'l2', kind: 'CHILD', source: 'TRIAL', childId: null, startsAt: null, expiresAt: '2026-12-10T00:00:00Z', cooldownUntil: null },
  ],
  children: [], palQuestionsLeft: 30, trialAvailable: false, trialOpensOn: null, trialDays: 10,
};

test('formatDateVn: dd/mm/yyyy theo giờ Việt Nam, không phụ thuộc múi giờ máy; rỗng khi không hợp lệ', () => {
  assert.equal(formatDateVn('2026-12-07T00:00:00Z'), '07/12/2026');
  assert.equal(formatDateVn('2026-12-07T18:00:00Z'), '08/12/2026'); // 01:00 ngày 08 giờ VN
  assert.equal(formatDateVn(null), '');
  assert.equal(formatDateVn('khong-hop-le'), '');
});

test('tierLabel và planLines: gói, sức chứa, hạn; hết hạn thì nói rõ vẫn giữ thành viên (SUB-01)', () => {
  assert.equal(tierLabel(base), 'Trả phí');
  assert.equal(tierLabel({ ...base, tier: 'TRIAL' }), 'Dùng thử');
  assert.equal(tierLabel({ ...base, tier: 'FREE', expired: true }), 'Miễn phí (gói đã hết hạn)');
  assert.deepEqual(planLines(base), ['Con: 2/3. Người lớn theo dõi: 0/2.', 'Gói còn hạn đến 01/01/2027.']);
  const free = planLines({ ...base, tier: 'FREE', capacity: { childMax: 1, guardianMax: 1, childUsed: 3, guardianUsed: 0 }, expired: true });
  assert.equal(free[0], 'Con: 3/1. Người lớn theo dõi: 0/1.');
  assert.match(free[1], /đã hết hạn.*vẫn được giữ/);
  assert.match(planLines({ ...base, tier: 'FREE' })[1], /bảng lịch cơ bản/);
});

test('canAddChild: theo sức chứa; chưa biết gói thì cho thử (máy chủ vẫn chặn)', () => {
  assert.equal(canAddChild(base), true);
  assert.equal(canAddChild({ ...base, capacity: { ...base.capacity, childUsed: 3 } }), false);
  assert.equal(canAddChild({ ...base, capacity: { childMax: 1, guardianMax: 1, childUsed: 3, guardianUsed: 0 } }), false);
  assert.equal(canAddChild(null), true);
});

test('cooldown: coolingDown và cooldownLine theo giờ truyền vào', () => {
  const now = Date.parse('2026-12-01T00:00:00Z');
  assert.equal(coolingDown('2026-12-07T00:00:00Z', now), true);
  assert.equal(coolingDown('2026-12-01T00:00:00Z', now), false);
  assert.equal(coolingDown(null, now), false);
  assert.equal(cooldownLine('2026-12-07T00:00:00Z', now), 'Chuyển lại được sau 07/12/2026.');
  assert.equal(cooldownLine(null, now), null);
});

test('childLicenseLine, licenseLabel, poolLicenses', () => {
  assert.equal(childLicenseLine(undefined), 'Chưa có license (quyền miễn phí).');
  assert.equal(childLicenseLine({ childId: 'c', tier: 'FREE', licenseId: null, licenseSource: null, licenseActive: false, licenseExpiresAt: null, cooldownUntil: null, deviceMax: 1 }), 'Chưa có license (quyền miễn phí).');
  assert.equal(childLicenseLine({ childId: 'c', tier: 'SUBSCRIBED', licenseId: 'l1', licenseSource: 'TRIAL', licenseActive: true, licenseExpiresAt: '2026-12-10T00:00:00Z', cooldownUntil: null, deviceMax: 2 }), 'Có license dùng thử, hết hạn 10/12/2026.');
  assert.match(licenseLabel(base.licenses[0]), /^License của Owner \(cấp tay\)/);
  assert.match(licenseLabel(base.licenses[2]), /^License cho con \(dùng thử\), hết hạn 10\/12\/2026$/);
  assert.deepEqual(poolLicenses(base).map((l) => l.id), ['l2']);
});

test('planRequiredCopy: theo quy tắc máy chủ; mời dùng thử khi còn dùng thử được', () => {
  const cap = planRequiredCopy(PLAN_RULES.capChild, 10);
  assert.match(cap.title, /đủ số con/);
  assert.match(cap.body, /dùng thử 10 ngày/);
  assert.doesNotMatch(planRequiredCopy(PLAN_RULES.capChild, null).body, /dùng thử/);
  assert.match(planRequiredCopy(PLAN_RULES.deviceLimit, 10).body, /tối đa 2 máy/);
  assert.doesNotMatch(planRequiredCopy(PLAN_RULES.deviceLimit, 10).body, /dùng thử/);
  assert.match(planRequiredCopy(undefined, null).title, /Cần gói/);
  assert.deepEqual(Object.values(PLAN_RULES), ['FS-CAP.child', 'LIC-03', 'D-78.household', 'DEV-01']);
});
