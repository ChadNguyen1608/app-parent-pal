-- D-77, D-78, D-79 (30/11/2026): FamilySpace V1.0 làm nền cho gói dịch vụ. Giai đoạn 1: Seat, License Pool, quyền theo gói, dùng thử.
-- Người soạn: AI, chưa kiểm chứng độc lập. KHÔNG áp lên đám mây. Nguồn: app-design-document/progress/FamilySpace_Business_Logic_V1.0.md
--
-- THAY (ở mọi chỗ mâu thuẫn): D-68 (FREE/TRIAL/PREMIUM, chặn tạo lịch), D-72 (đếm theo con, 1 kế hoạch + 3 lần sửa), D-74 (khóa ghép máy).
--
-- Mô hình (V1.0 mục 1):
--   * FamilySpace = households (một Owner). Seat KHÔNG có bảng riêng, để khỏi có hai nguồn sự thật:
--       Owner seat   = app.members role PRIMARY, status DA_THAM_GIA
--       Guardian seat= app.members role SUPPORTER/OBSERVER, status DA_THAM_GIA (mời Guardian còn tắt: member_invite = FEATURE_OFF)
--       Child seat   = app.children chưa ẩn (hidden_at null). Membership = hàng children + liên kết hộ; hồ sơ giữ khi đổi license.
--   * app.licenses (License Pool theo hộ): kind OWNER | CHILD, source TRIAL | PAID | MANUAL, hạn, child_id (Seat được cấp; null = trong Pool),
--     last_moved_at (lần cấp/chuyển gần nhất, để tính cooldown LIC-03).
--   * Gói hiệu lực của hộ (private.plan_tier): SUBSCRIBED = có Owner License PAID/MANUAL còn hạn; TRIAL = chỉ có Owner License TRIAL còn hạn; FREE.
--   * Sức chứa (V1.0 mục 1): Free 1 Child + 1 Guardian; Owner License còn hạn (TRIAL hay trả phí) = Subscribed: 3 Child + 2 Guardian; tối đa 3 Child License còn hạn.
--   * Child tier (private.child_tier): SUBSCRIBED khi con có Child License còn hạn, ngược lại FREE (SUB-02: hết hạn thì Seat về Free, giữ hồ sơ).
--
-- QUYẾT ĐỊNH MẶC ĐỊNH (V1.0 chưa chốt; CHỜ CHỦ SẢN PHẨM DUYỆT):
--   a. (CHỐT 01/12/2026, D-82) Cooldown 7 ngày liên tục TÍNH TỪ LẦN CHUYỂN gần nhất của license đó; đủ đúng 7x24 giờ là được.
--      Cấp lần đầu KHÔNG đặt mốc. "Chuyển" = license đổi sang một con khác con giữ nó lần trước (last_child_id), kể cả khi đi qua Pool
--      (thu hồi rồi cấp cho con khác, hoặc Remove Child rồi cấp cho con khác). Thu hồi rồi cấp lại đúng con cũ không tính là chuyển.
--   b. Remove Child = ẩn hồ sơ con (app.child_delete, hidden_at): trigger đưa license về Pool, giữ last_moved_at. Suspended/Reactivate là giai đoạn sau.
--   c. Vượt sức chứa khi thêm con: PLAN_REQUIRED (HTTP 402) quy tắc FS-CAP.child. Hộ đã có nhiều con hơn mức Free khi Owner hết hạn thì giữ nguyên (SUB-01).
--   d. Dùng thử một lần theo HỘ (đã từng có bất kỳ Owner License) và theo máy/email (private.trial_claims, như D-72). 10 ngày (D-78), cố định theo setting trial_days.
--      (CHỐT 01/12/2026, D-82) Chỉ bật được từ ngày thứ 3 kể từ ngày tạo FamilySpace (giờ Việt Nam; ngày tạo là ngày 1), setting trial_open_day.
--      License Child TRIAL: phụ huynh chọn con (Seat) khi bật, hoặc để trong Pool rồi cấp sau. Không tự gán.
--   e. License PAID/MANUAL do chủ sản phẩm cấp bằng app.license_grant (chỉ hệ thống); chưa có thanh toán thật. Hạn bắt buộc khai rõ.
--   f. Dữ liệu cũ household_plans chuyển thành license (xem khối DO bên dưới): PREMIUM -> Owner MANUAL + tối đa 3 Child MANUAL hạn 90 ngày; TRIAL -> Owner TRIAL + 1 Child TRIAL.
--   g. Giới hạn máy (DEV-01): mỗi Child tối đa `device_max_child` (2) máy, áp cho mã 6 số; vượt -> DEVICE_LIMIT (HTTP 409). Thay DEVICE_KEY_LIMIT (D-74).
--      Chỉ mục "một liên kết hiệu lực mỗi con" bị bỏ; vẫn một liên kết hiệu lực mỗi máy. Giới hạn Owner 3, Guardian 2 chỉ là setting (chưa có luồng máy cho người lớn).
--   h. app.schedule_plan_check giữ lại (Edge Function schedule-preview vẫn gọi) nhưng chỉ kiểm quyền với con, không còn kiểm gói.

-- ============================================================ setting
update private.settings set value_int = 10, status = 'DA_CHOT', grp = 'goi',
  note = 'D-78: dùng thử 10 ngày (Owner License + Child License TRIAL)' where key = 'trial_days';
delete from private.settings where key in ('trial_plans_max', 'trial_edits_max', 'trial_device_keys');
insert into private.settings (key, value_int, grp, status, note) values
  ('lic_cooldown_days', 7, 'license', 'DA_CHOT', 'LIC-03, D-82: cooldown chuyển Child License, 7 ngày liên tục tính từ lần chuyển gần nhất của license đó (cấp lần đầu không đặt mốc)'),
  ('trial_open_day', 3, 'goi', 'DA_CHOT', 'D-82: dùng thử bật được từ ngày thứ mấy kể từ ngày tạo FamilySpace (ngày tạo = ngày 1, giờ Việt Nam)'),
  ('cap_child_free', 1, 'license', 'DA_CHOT', 'V1.0 mục 1: sức chứa Child, Owner Free'),
  ('cap_guardian_free', 1, 'license', 'DA_CHOT', 'V1.0 mục 1: sức chứa Guardian, Owner Free'),
  ('cap_child_subscribed', 3, 'license', 'DA_CHOT', 'V1.0 mục 1: sức chứa Child, Owner License còn hạn (cũng là số Child License tối đa)'),
  ('cap_guardian_subscribed', 2, 'license', 'DA_CHOT', 'V1.0 mục 1: sức chứa Guardian, Owner License còn hạn'),
  ('device_max_child', 2, 'thiet_bi', 'DA_CHOT', 'DEV-01: số máy tối đa của một Child'),
  ('device_max_guardian', 2, 'thiet_bi', 'DA_CHOT', 'DEV-01: số máy tối đa của một Guardian (chưa áp, chưa có luồng máy người lớn)'),
  ('device_max_owner', 3, 'thiet_bi', 'DA_CHOT', 'DEV-01: số máy tối đa của Owner (chưa áp)');

-- ============================================================ mã lỗi: DEVICE_KEY_LIMIT -> DEVICE_LIMIT (409)
create or replace function app.fail(p_code text, p_rule text default null, p_message_vi text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_state text;
begin
  v_state := case p_code
    when 'UNAUTHENTICATED'   then 'PT401'
    when 'PLAN_REQUIRED'     then 'PT402'
    when 'FORBIDDEN'         then 'PT403'
    when 'FEATURE_OFF'       then 'PT403'
    when 'BLOCKED_H4'        then 'PT403'
    when 'NOT_FOUND'         then 'PT404'
    when 'VALIDATION'        then 'PT422'
    when 'FROZEN'            then 'PT423'
    when 'TERMS_REQUIRED'    then 'PT428'
    when 'CONFLICT_REV'      then 'PT409'
    when 'LOCKED'            then 'PT409'
    when 'TRIAL_USED'        then 'PT409'
    when 'DEVICE_LIMIT'      then 'PT409'
    when 'RATE_LIMITED'      then 'PT429'
    else 'PT500'
  end;
  raise exception using errcode = v_state, message = p_code, detail = coalesce(p_rule, ''), hint = coalesce(p_message_vi, '');
end $$;

-- ============================================================ app.licenses
create table app.licenses (
  id               uuid primary key default gen_random_uuid(),
  household_id     uuid not null references app.households (id),
  kind             text not null check (kind in ('OWNER', 'CHILD')),
  source           text not null check (source in ('TRIAL', 'PAID', 'MANUAL')),
  starts_at        timestamptz not null default now(),
  expires_at       timestamptz not null,
  child_id         uuid references app.children (id) on delete set null,     -- Seat được cấp; null = trong Pool
  last_moved_at    timestamptz,                                               -- lần CHUYỂN gần nhất (cooldown LIC-03, D-82); cấp lần đầu không đặt
  last_child_id    uuid references app.children (id) on delete set null,     -- con giữ license gần nhất (để nhận ra chuyển qua Pool)
  expired_noted_at timestamptz,                                               -- job đã ghi nhận hết hạn
  set_by           text not null default 'system' check (set_by ~ '^[A-Za-z0-9_.:-]{1,40}$'),
  note             text check (note is null or char_length(note) <= 500),     -- ghi chú vận hành, KHÔNG ghi dữ liệu cá nhân
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (expires_at > starts_at),
  check (kind = 'CHILD' or child_id is null)
);
create index licenses_household_idx on app.licenses (household_id);
create unique index licenses_one_per_child on app.licenses (child_id) where child_id is not null;
alter table app.licenses enable row level security;     -- không chính sách: người dùng đọc qua app.my_space()
revoke all on app.licenses from public, anon, authenticated;
grant all on app.licenses to service_role;

insert into private.audit_events (event_code, allowed_meta_keys, note) values
  ('license.changed', '{action,kind,source}', 'D-77: license được cấp, chuyển, thu hồi về Pool hoặc đổi hạn (action GRANT, ASSIGN, TRANSFER, RELEASE, EXPIRY); không ghi tên con');
-- 'plan.changed' của D-68 không còn dòng mới (giữ mã cho các dòng audit cũ).

-- ============================================================ chuyển dữ liệu cũ household_plans -> licenses
do $$
declare
  r     record;
  v_end timestamptz;
  v_beg timestamptz;
  v_src text;
  v_oid uuid;
  v_n   int;
  c     record;
begin
  for r in select * from app.household_plans p order by p.household_id loop
    if r.tier = 'FREE' and r.trial_started_at is null and not r.had_premium then continue; end if;
    v_beg := coalesce(r.trial_started_at, r.updated_at - interval '2 days');
    if r.tier = 'PREMIUM' then v_src := 'MANUAL'; v_end := now() + interval '90 days'; v_beg := least(v_beg, now() - interval '1 minute');
    elsif r.tier = 'TRIAL' then v_src := 'TRIAL'; v_end := coalesce(r.trial_ends_at, now() + interval '90 days');
    elsif r.trial_started_at is not null then v_src := 'TRIAL'; v_end := coalesce(r.trial_ends_at, r.updated_at);
    else v_src := 'MANUAL'; v_end := v_beg + interval '1 day'; end if;
    if v_end <= v_beg then v_end := v_beg + interval '1 day'; end if;
    insert into app.licenses (household_id, kind, source, starts_at, expires_at, set_by, note, expired_noted_at)
    values (r.household_id, 'OWNER', v_src, v_beg, v_end, 'migrated', 'chuyển từ household_plans', case when v_end <= now() then now() end)
    returning id into v_oid;
    if v_end > now() then
      v_n := 0;
      for c in select ch.id from app.children ch where ch.household_id = r.household_id and ch.hidden_at is null order by ch.created_at, ch.id loop
        exit when v_n >= (case when r.tier = 'PREMIUM' then 3 else 1 end);
        insert into app.licenses (household_id, kind, source, starts_at, expires_at, child_id, last_child_id, set_by, note)
        values (r.household_id, 'CHILD', v_src, v_beg, v_end, c.id, c.id, 'migrated', 'chuyển từ household_plans');
        v_n := v_n + 1;
      end loop;
    end if;
  end loop;
end $$;

-- Bỏ cơ chế gói cũ (D-68, D-72, D-74)
drop table app.household_plans;
drop function app.plan_set(uuid, text, timestamptz, text, text, int);
drop function app.my_plan();
drop function app.trial_start(text);
drop function app.tg_audit_plan();
drop function app.tg_plan_flags();
drop function app.tg_plan_notify();
drop function private.plan_check_schedule(uuid);
drop function private.plan_child_usage(uuid);
drop function private.binding_in_plan(uuid);
drop function private.device_key_require(uuid, uuid, uuid);
drop function private.device_keys_used(uuid, uuid, uuid);
drop function private.device_keys(uuid);
drop function private.device_keys_of(text, timestamptz, int);
drop function private.plan_tier_of(text, timestamptz);

-- ============================================================ nội bộ: gói, sức chứa, Seat
create or replace function private.plan_tier(p_household uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from app.licenses l where l.household_id = p_household and l.kind = 'OWNER' and l.source in ('PAID', 'MANUAL')
                   and l.starts_at <= now() and l.expires_at > now()) then 'SUBSCRIBED'
    when exists (select 1 from app.licenses l where l.household_id = p_household and l.kind = 'OWNER' and l.source = 'TRIAL'
                   and l.starts_at <= now() and l.expires_at > now()) then 'TRIAL'
    else 'FREE' end
$$;

create function private.child_tier(p_child uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from app.licenses l join app.children c on c.id = l.child_id
                            where l.child_id = p_child and l.kind = 'CHILD' and l.starts_at <= now() and l.expires_at > now()
                              and c.hidden_at is null) then 'SUBSCRIBED' else 'FREE' end
$$;

create function private.capacity(p_household uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'child_max', case when t.tier = 'FREE' then private.param_int('cap_child_free') else private.param_int('cap_child_subscribed') end,
    'guardian_max', case when t.tier = 'FREE' then private.param_int('cap_guardian_free') else private.param_int('cap_guardian_subscribed') end,
    'child_used', (select count(*) from app.children c where c.household_id = p_household and c.hidden_at is null),
    'guardian_used', (select count(*) from app.members m where m.household_id = p_household and m.status = 'DA_THAM_GIA' and m.role <> 'PRIMARY'))
  from (select private.plan_tier(p_household) as tier) t
$$;
revoke all on function private.plan_tier(uuid), private.child_tier(uuid), private.capacity(uuid) from public, anon, authenticated;

-- ============================================================ trigger: thông báo máy con, Remove Child trả license về Pool
create function app.tg_license_notify() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_old uuid := null;
begin
  if tg_op = 'UPDATE' then v_old := old.child_id; end if;
  insert into app.notifications (type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min)
  select 'goi_doi', 'device', b.id, b.child_id, gen_random_uuid(), jsonb_build_object('type', 'goi_doi', 'id', b.id)
  from app.device_bindings b
  where b.state = 'HIEU_LUC' and (b.child_id = new.child_id or b.child_id = v_old);
  return null;
end $$;
create trigger licenses_notify after insert or update of child_id, starts_at, expires_at on app.licenses
  for each row execute function app.tg_license_notify();
revoke all on function app.tg_license_notify() from public, anon, authenticated;

create function app.tg_child_release_license() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.hidden_at is null and new.hidden_at is not null then
    update app.licenses set child_id = null, updated_at = now() where child_id = new.id;     -- LIC-03: giữ last_moved_at, last_child_id
  end if;
  return null;
end $$;
create trigger children_release_license after update of hidden_at on app.children
  for each row execute function app.tg_child_release_license();
revoke all on function app.tg_child_release_license() from public, anon, authenticated;

-- ============================================================ ghép máy: bỏ "một liên kết hiệu lực mỗi con" (DEV-01 cho tối đa 2)
drop index app.device_bindings_one_active_per_child;

-- ============================================================ app.licenses: cấp, chuyển, thu hồi
-- Chỉ Owner (PRIMARY) của hộ, hộ không đóng băng. Owner hết hạn VẪN cấp/chuyển được Child License còn hạn (SUB-01).
create function app.license_assign(p_license uuid, p_child uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_state text;
  v_c     app.children;
  v_l     app.licenses;
  v_cd    int := private.param_int('lic_cooldown_days');
  v_until timestamptz;
  v_prev  uuid;
  v_move  boolean;
  v_mark  timestamptz;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if p_license is null or p_child is null then perform app.fail('VALIDATION', 'LIC', 'Thiếu license hoặc con.'); end if;
  v_state := app.access_state(v_uid, 'child.update', p_child, null);
  if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, p_child); end if;
  select * into v_c from app.children c where c.id = p_child;
  perform 1 from app.households h where h.id = v_c.household_id for update;
  select * into v_l from app.licenses l where l.id = p_license and l.household_id = v_c.household_id and l.kind = 'CHILD' for update;
  if not found then perform app.fail('NOT_FOUND', null, 'Không tìm thấy license.'); end if;
  if v_c.hidden_at is not null or v_c.state <> 'HOAT_DONG' then perform app.fail('NOT_FOUND', null, 'Không tìm thấy.'); end if;
  if v_l.expires_at <= now() or v_l.starts_at > now() then
    perform app.fail('VALIDATION', 'LIC-EXP', 'License này đã hết hạn hoặc chưa có hiệu lực.');
  end if;
  if v_l.child_id = p_child then
    return jsonb_build_object('ok', true, 'replay', true, 'license_id', v_l.id, 'child_id', p_child);
  end if;
  update app.licenses l set child_id = null, updated_at = now() where l.child_id = p_child and l.expires_at <= now();   -- bỏ license hết hạn còn gắn với con
  if exists (select 1 from app.licenses l where l.child_id = p_child and l.id <> p_license) then
    perform app.fail('VALIDATION', 'LIC-02', 'Con này đã có license. Hãy thu hồi hoặc chuyển license đó trước.');
  end if;
  -- D-82: là CHUYỂN khi license đang ở con khác, hoặc lần trước ở con khác (đi qua Pool). Cấp lần đầu, hoặc cấp lại đúng con cũ, không phải chuyển.
  v_move := v_l.child_id is not null or (v_l.last_child_id is not null and v_l.last_child_id <> p_child);
  if v_move and v_l.last_moved_at is not null then
    v_until := v_l.last_moved_at + make_interval(days => v_cd);
    if v_until > now() then
      perform app.fail('RATE_LIMITED', 'LIC-03',
        format('License này vừa được chuyển. Chuyển lại được sau %s.', to_char(v_until at time zone 'Asia/Ho_Chi_Minh', 'DD/MM/YYYY HH24:MI')));
    end if;
  end if;
  v_prev := v_l.child_id;
  v_mark := case when v_move then now() else v_l.last_moved_at end;
  update app.licenses l set child_id = p_child, last_child_id = p_child, last_moved_at = v_mark, updated_at = now() where l.id = p_license;
  perform private.audit_write_auto(v_c.household_id, 'license.changed', 'license:' || p_license,
    jsonb_build_object('action', case when v_move then 'TRANSFER' else 'ASSIGN' end, 'kind', 'CHILD', 'source', v_l.source));
  return jsonb_build_object('ok', true, 'replay', false, 'license_id', p_license, 'child_id', p_child,
    'action', case when v_move then 'TRANSFER' else 'ASSIGN' end, 'from_child_id', coalesce(v_prev, case when v_move then v_l.last_child_id end),
    'cooldown_until', case when v_mark is not null and v_mark + make_interval(days => v_cd) > now() then v_mark + make_interval(days => v_cd) end);
end $$;

-- Thu hồi về Pool: Seat về Free, license giữ hạn và mốc cooldown (không đặt lại). Luôn được phép (không có cooldown ở chiều này).
create function app.license_release(p_license uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_state text;
  v_l     app.licenses;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if p_license is null then perform app.fail('VALIDATION', 'LIC', 'Thiếu license.'); end if;
  select * into v_l from app.licenses l where l.id = p_license;
  if not found then perform app.fail('NOT_FOUND', null, 'Không tìm thấy license.'); end if;
  v_state := app.household_access_state(v_uid, 'child.create', v_l.household_id);
  if v_state <> 'ALLOW' then perform app.reject_household(v_uid, v_state, v_l.household_id); end if;
  perform 1 from app.households h where h.id = v_l.household_id for update;
  select * into v_l from app.licenses l where l.id = p_license for update;
  if v_l.kind <> 'CHILD' then perform app.fail('VALIDATION', 'LIC', 'Chỉ thu hồi Child License.'); end if;
  if v_l.child_id is null then
    return jsonb_build_object('ok', true, 'replay', true, 'license_id', p_license);
  end if;
  update app.licenses l set child_id = null, updated_at = now() where l.id = p_license;
  perform private.audit_write_auto(v_l.household_id, 'license.changed', 'license:' || p_license,
    jsonb_build_object('action', 'RELEASE', 'kind', 'CHILD', 'source', v_l.source));
  return jsonb_build_object('ok', true, 'replay', false, 'license_id', p_license);
end $$;

-- Chủ sản phẩm cấp license PAID/MANUAL (chỉ hệ thống). Child License có thể gắn thẳng vào một con (tính là lần cấp đầu).
create function app.license_grant(p_household uuid, p_kind text, p_source text, p_expires_at timestamptz,
                                  p_child uuid default null, p_note text default null, p_set_by text default 'owner') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id  uuid;
  v_cap int := private.param_int('cap_child_subscribed');
  v_c   app.children;
begin
  perform private.require_system();
  if p_household is null or p_kind not in ('OWNER', 'CHILD') or p_source not in ('PAID', 'MANUAL') or p_expires_at is null or p_expires_at <= now() then
    perform app.fail('VALIDATION', 'LIC', 'Hộ, loại, nguồn hoặc hạn không hợp lệ (hạn phải ở tương lai).');
  end if;
  if p_set_by is null or p_set_by !~ '^[A-Za-z0-9_.:-]{1,40}$' or char_length(coalesce(p_note, '')) > 500 then
    perform app.fail('VALIDATION', 'LIC', 'Người đặt hoặc ghi chú không hợp lệ.');
  end if;
  perform 1 from app.households h where h.id = p_household for update;
  if not found then perform app.fail('NOT_FOUND'); end if;
  if p_kind = 'OWNER' and p_child is not null then perform app.fail('VALIDATION', 'LIC', 'Owner License không gắn với con.'); end if;
  if p_kind = 'CHILD' then
    if (select count(*) from app.licenses l where l.household_id = p_household and l.kind = 'CHILD' and l.starts_at <= now() and l.expires_at > now()) >= v_cap then
      perform app.fail('VALIDATION', 'LIC-01', format('Tối đa %s Child License còn hạn trong một FamilySpace.', v_cap));
    end if;
    if p_child is not null then
      select * into v_c from app.children c where c.id = p_child and c.household_id = p_household and c.hidden_at is null and c.state = 'HOAT_DONG';
      if not found then perform app.fail('NOT_FOUND', null, 'Không tìm thấy con.'); end if;
      update app.licenses l set child_id = null, updated_at = now() where l.child_id = p_child and l.expires_at <= now();
      if exists (select 1 from app.licenses l where l.child_id = p_child) then
        perform app.fail('VALIDATION', 'LIC-02', 'Con này đã có license.');
      end if;
    end if;
  end if;
  insert into app.licenses (household_id, kind, source, starts_at, expires_at, child_id, last_child_id, set_by, note)
  values (p_household, p_kind, p_source, now(), p_expires_at, p_child, p_child, p_set_by, nullif(btrim(p_note), ''))
  returning id into v_id;
  perform private.audit_write_auto(p_household, 'license.changed', 'license:' || v_id,
    jsonb_build_object('action', 'GRANT', 'kind', p_kind, 'source', p_source));
  return jsonb_build_object('ok', true, 'license_id', v_id, 'tier', private.plan_tier(p_household));
end $$;

-- Chủ sản phẩm đổi hạn license (gia hạn, hoặc cho hết hạn ngay bằng hạn <= now()). Hạn mới phải sau starts_at.
create function app.license_set_expiry(p_license uuid, p_expires_at timestamptz) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_l app.licenses;
begin
  perform private.require_system();
  if p_license is null or p_expires_at is null then perform app.fail('VALIDATION', 'LIC', 'Thiếu license hoặc hạn.'); end if;
  select * into v_l from app.licenses l where l.id = p_license for update;
  if not found then perform app.fail('NOT_FOUND'); end if;
  begin
    update app.licenses l set expires_at = p_expires_at,
           expired_noted_at = case when p_expires_at > now() then null else l.expired_noted_at end, updated_at = now()
     where l.id = p_license;
  exception when check_violation then
    perform app.fail('VALIDATION', 'LIC', 'Hạn phải sau thời điểm bắt đầu.');
  end;
  perform private.audit_write_auto(v_l.household_id, 'license.changed', 'license:' || p_license,
    jsonb_build_object('action', 'EXPIRY', 'kind', v_l.kind, 'source', v_l.source));
  return jsonb_build_object('ok', true, 'license_id', p_license, 'tier', private.plan_tier(v_l.household_id));
end $$;

-- ============================================================ dùng thử (D-78, D-82): 1 Owner License + 1 Child License TRIAL, 10 ngày, một lần
-- Ngày (giờ Việt Nam) bắt đầu bật được dùng thử: ngày tạo FamilySpace là ngày 1, setting trial_open_day (3) là ngày thứ mấy.
create function private.trial_open_date(p_created timestamptz) returns date
language sql stable security definer set search_path = '' as $$
  select (p_created at time zone 'Asia/Ho_Chi_Minh')::date + greatest(private.param_int('trial_open_day') - 1, 0);
$$;
revoke all on function private.trial_open_date(timestamptz) from public, anon, authenticated;

create function app.trial_start(p_device_hash text, p_child uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid    uuid := (select auth.uid());
  v_m      app.members;
  v_h      app.households;
  v_email  text;
  v_ehash  text;
  v_days   int := private.param_int('trial_days');
  v_ends   timestamptz;
  v_child  uuid;
  v_open   date;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'D-78', 'Chỉ Owner của gia đình bắt đầu dùng thử.'); end if;
  if p_device_hash is null or p_device_hash !~ '^[0-9a-f]{64}$' then
    perform app.fail('VALIDATION', 'D-78', 'Mã máy không hợp lệ.');
  end if;
  select * into v_m from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA' and m.role = 'PRIMARY';
  if not found then perform app.fail('FORBIDDEN', 'D-78', 'Chỉ Owner của gia đình bắt đầu dùng thử.'); end if;
  select * into v_h from app.households h where h.id = v_m.household_id for update;
  if v_h.hidden_at is not null then perform app.fail('NOT_FOUND'); end if;
  if v_h.state <> 'HOAT_DONG' or v_h.frozen_at is not null then
    perform app.fail('FROZEN', 'D-78', 'Gia đình đang tạm dừng, chưa bắt đầu dùng thử được.');
  end if;
  if exists (select 1 from app.licenses l where l.household_id = v_h.id and l.kind = 'OWNER') then
    perform app.fail('TRIAL_USED', 'D-78.household', 'Gia đình này đã dùng thử hoặc đã có gói.');
  end if;
  v_open := private.trial_open_date(v_h.created_at);
  if (now() at time zone 'Asia/Ho_Chi_Minh')::date < v_open then
    perform app.fail('VALIDATION', 'D-82.trial_open', format('Dùng thử mở từ ngày %s.', to_char(v_open, 'DD/MM/YYYY')));
  end if;

  select u.email into v_email from auth.users u where u.id = v_uid;
  if v_email is null or btrim(v_email) = '' then
    perform app.fail('VALIDATION', 'D-78', 'Tài khoản cần có email để dùng thử.');
  end if;
  v_ehash := private.email_hash(v_email);
  if exists (select 1 from private.trial_claims c where c.device_hash = p_device_hash or c.email_norm_hash = v_ehash) then
    perform app.fail('TRIAL_USED', 'D-78.claim', 'Máy này hoặc email này đã dùng thử rồi.');
  end if;

  if p_child is not null then     -- D-82: phụ huynh chọn Seat; không chọn thì license Child nằm trong Pool, cấp sau ở màn License
    select c.id into v_child from app.children c where c.id = p_child and c.household_id = v_h.id and c.hidden_at is null and c.state = 'HOAT_DONG';
    if v_child is null then perform app.fail('NOT_FOUND', null, 'Không tìm thấy con.'); end if;
  end if;

  begin
    insert into private.trial_claims (device_hash, email_norm_hash, household_id) values (p_device_hash, v_ehash, v_h.id);
  exception when unique_violation then
    perform app.fail('TRIAL_USED', 'D-78.claim', 'Máy này hoặc email này đã dùng thử rồi.');
  end;

  v_ends := now() + make_interval(days => v_days);
  insert into app.licenses (household_id, kind, source, starts_at, expires_at, set_by) values (v_h.id, 'OWNER', 'TRIAL', now(), v_ends, 'self');
  insert into app.licenses (household_id, kind, source, starts_at, expires_at, child_id, last_child_id, set_by)
  values (v_h.id, 'CHILD', 'TRIAL', now(), v_ends, v_child, v_child, 'self');
  perform private.audit_write_auto(v_h.id, 'license.changed', 'household:' || v_h.id, jsonb_build_object('action', 'GRANT', 'kind', 'OWNER', 'source', 'TRIAL'));
  return jsonb_build_object('ok', true, 'tier', 'TRIAL', 'trial_ends_at', v_ends, 'child_id', v_child);
end $$;

-- ============================================================ app.my_space (thay my_plan)
create function app.my_space() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid  uuid := (select auth.uid());
  v_hh   uuid;
  v_tier text;
  v_cd   int := private.param_int('lic_cooldown_days');
  v_pal  jsonb;
  v_lics jsonb;
  v_kids jsonb;
  v_exp  timestamptz;
  v_ever boolean;
  v_open date;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'D-77', 'Chỉ người lớn trong gia đình xem gói.'); end if;
  select m.household_id into v_hh from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  if v_hh is null then perform app.fail('FORBIDDEN', 'D-77', 'Chỉ người lớn trong gia đình xem gói.'); end if;
  v_tier := private.plan_tier(v_hh);
  v_pal := private.pal_state(v_uid);
  select max(l.expires_at) into v_exp from app.licenses l where l.household_id = v_hh and l.kind = 'OWNER' and l.starts_at <= now() and l.expires_at > now();
  select exists (select 1 from app.licenses l where l.household_id = v_hh and l.kind = 'OWNER') into v_ever;
  select private.trial_open_date(h.created_at) into v_open from app.households h where h.id = v_hh;
  select coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'kind', l.kind, 'source', l.source, 'starts_at', l.starts_at, 'expires_at', l.expires_at,
           'child_id', l.child_id,
           'cooldown_until', case when l.kind = 'CHILD' and l.last_moved_at is not null and l.last_moved_at + make_interval(days => v_cd) > now()
                                  then l.last_moved_at + make_interval(days => v_cd) end)
           order by l.kind desc, l.expires_at, l.id), '[]'::jsonb)
    into v_lics
  from app.licenses l where l.household_id = v_hh and l.expires_at > now();
  select coalesce(jsonb_agg(jsonb_build_object('child_id', c.id, 'tier', private.child_tier(c.id),
           'license_id', k.id, 'license_source', k.source, 'license_expires_at', k.expires_at,
           'license_active', k.id is not null and k.starts_at <= now() and k.expires_at > now(),
           'cooldown_until', case when k.last_moved_at is not null and k.last_moved_at + make_interval(days => v_cd) > now()
                                  then k.last_moved_at + make_interval(days => v_cd) end)
           order by c.created_at, c.id), '[]'::jsonb)
    into v_kids
  from app.children c left join app.licenses k on k.child_id = c.id
  where c.household_id = v_hh and c.hidden_at is null and app.access_state(v_uid, 'child.view', c.id, null) = 'ALLOW';
  return jsonb_build_object('ok', true, 'tier', v_tier,
    'expired', v_tier = 'FREE' and v_ever,
    'owner_expires_at', v_exp,
    'capacity', private.capacity(v_hh),
    'device_max_child', private.param_int('device_max_child'),
    'licenses', v_lics,
    'children', v_kids,
    'pal_questions_left', (v_pal -> 'remaining'),
    'trial_available', v_tier = 'FREE' and not v_ever and (now() at time zone 'Asia/Ho_Chi_Minh')::date >= v_open,
    'trial_opens_on', case when not v_ever then to_char(v_open, 'YYYY-MM-DD') end,
    'trial_days', private.param_int('trial_days'),
    'cooldown_days', v_cd);
end $$;

-- ============================================================ máy con: quyền theo Child License (V1.0 mục 5, D-79)
create or replace function app.my_family_state() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid    uuid := (select auth.uid());
  v_state  text;
  v_frozen timestamptz;
  v_child  uuid;
  v_tier   text;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if not app.is_anonymous_caller() then
    perform app.fail('FORBIDDEN', 'D-41', 'Chỉ máy của con dùng hàm này.');
  end if;
  select h.state, h.frozen_at, c.id into v_state, v_frozen, v_child
  from app.device_bindings b join app.children c on c.id = b.child_id join app.households h on h.id = c.household_id
  where b.device_user_id = v_uid and b.state = 'HIEU_LUC' and c.hidden_at is null and h.hidden_at is null;
  if not found then perform app.fail('NOT_FOUND'); end if;
  v_tier := private.child_tier(v_child);
  -- Free: xem lịch, hỏi thăm sau giờ học, "Báo bố mẹ ngay" (D-79). Subscribed (Child License còn hạn): đủ quyền (đánh dấu Xong, báo cáo, nhắc tự động, AI).
  return jsonb_build_object('ok', true, 'state', v_state, 'frozen', v_state <> 'HOAT_DONG' or v_frozen is not null,
    'child_tier', v_tier,
    'can_view_schedule', true,
    'can_checkin', true,
    'can_alert', true,
    'can_mark_done', v_tier = 'SUBSCRIBED',
    'can_report', v_tier = 'SUBSCRIBED',
    'can_reminders', v_tier = 'SUBSCRIBED',
    'can_ai', v_tier = 'SUBSCRIBED');
end $$;

-- ============================================================ xem trước lịch: chỉ kiểm quyền với con (không còn kiểm gói, D-77)
create or replace function app.schedule_plan_check(p_profile uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_p     app.schedule_profiles;
  v_state text;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  select * into v_p from app.schedule_profiles where id = p_profile and hidden_at is null;
  if not found then perform app.fail('NOT_FOUND', null, 'Không tìm thấy hồ sơ lịch.'); end if;
  v_state := app.access_state(v_uid, 'child.update', v_p.child_id, 'MD-LICH');
  if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, v_p.child_id); end if;
  return jsonb_build_object('ok', true);
end $$;

-- ============================================================ job: license hết hạn (audit plan.expired cho dùng thử Owner, báo máy con khi Child License hết hạn)
create or replace function private.job_plan_expiry(p_now timestamptz default clock_timestamp()) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  r record;
  v_n int := 0;
begin
  for r in select l.* from app.licenses l where l.expires_at <= p_now and l.expired_noted_at is null order by l.id for update
  loop
    update app.licenses set expired_noted_at = p_now where id = r.id;
    if r.kind = 'OWNER' and r.source = 'TRIAL' then
      perform private.audit_write_auto(r.household_id, 'plan.expired', 'household:' || r.household_id);
    end if;
    if r.kind = 'CHILD' and r.child_id is not null then
      insert into app.notifications (type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min)
      select 'goi_doi', 'device', b.id, b.child_id, gen_random_uuid(), jsonb_build_object('type', 'goi_doi', 'id', b.id)
      from app.device_bindings b where b.child_id = r.child_id and b.state = 'HIEU_LUC';
    end if;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('expired', v_n);
end $$;

-- ============================================================ đặc quyền
revoke all on function app.license_assign(uuid, uuid), app.license_release(uuid), app.license_grant(uuid, text, text, timestamptz, uuid, text, text),
  app.license_set_expiry(uuid, timestamptz), app.trial_start(text, uuid), app.my_space(), app.my_family_state(), app.schedule_plan_check(uuid)
  from public, anon, authenticated;
grant execute on function app.license_assign(uuid, uuid), app.license_release(uuid), app.trial_start(text, uuid), app.my_space(),
  app.my_family_state(), app.schedule_plan_check(uuid) to authenticated;
grant execute on function app.license_grant(uuid, text, text, timestamptz, uuid, text, text), app.license_set_expiry(uuid, timestamptz) to service_role;

-- ============================================================ hàm đổi: child_create (sức chứa), ghép máy (DEV-01), hủy liên kết, lịch (không chặn gói)
create or replace function app.child_create(
  p_household uuid, p_call_name text, p_grade int default null, p_age_years int default null,
  p_has_device boolean default false, p_idempotency_key uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid    uuid := (select auth.uid());
  v_state  text;
  v_name   text := btrim(p_call_name);
  v_old    app.children;
  v_id     uuid;
  v_member uuid;
  v_pv     uuid;
  v_cap    jsonb;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  v_state := app.household_access_state(v_uid, 'child.create', p_household);
  if v_state <> 'ALLOW' then perform app.reject_household(v_uid, v_state, p_household); end if;

  if p_idempotency_key is not null then
    select * into v_old from app.children c where c.idempotency_key = p_idempotency_key;
    if found then
      if v_old.household_id = p_household then
        return app.child_json(v_old.id) || jsonb_build_object('replay', true);
      end if;
      perform app.fail('VALIDATION', 'idempotency', 'Khóa gửi lại không hợp lệ.');
    end if;
  end if;

  perform app.check_child_fields(v_name, p_grade, p_age_years);

  -- FS-01, SUB-01: sức chứa Child theo gói của Owner (Free 1, Subscribed 3). Khóa hàng hộ để hai lượt cùng lúc không vượt.
  perform 1 from app.households h where h.id = p_household for update;
  v_cap := private.capacity(p_household);
  if (v_cap ->> 'child_used')::int >= (v_cap ->> 'child_max')::int then
    perform app.fail('PLAN_REQUIRED', 'FS-CAP.child',
      format('Gói hiện tại của gia đình có tối đa %s con. Cần Owner License còn hạn để thêm con.', v_cap ->> 'child_max'));
  end if;

  insert into app.children (household_id, call_name, grade, age_years, has_device, idempotency_key)
  values (p_household, v_name, p_grade, p_age_years, coalesce(p_has_device, false), p_idempotency_key)
  returning id into v_id;     -- mode mặc định 'UNSET' (BR-FAM-041)

  -- D-73: đồng ý mặc định (lõi + hai mục riêng), cùng giao dịch.
  select m.id into v_member from app.members m
  where m.household_id = p_household and m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  select pv.id into v_pv from app.policy_versions pv where pv.effective_at <= clock_timestamp()
  order by pv.effective_at desc, pv.created_at desc limit 1;
  if v_member is not null and v_pv is not null then
    insert into app.consent_events (household_id, child_id, purpose_code, event, actor_member_id, policy_version_id, basis)
    select p_household, v_id, p.code, 'DONG_Y', v_member, v_pv, 'MAC_DINH_D73'
    from app.purposes p
    where p.code in ('MD-LICH', 'MD-SUCKHOE', 'MD-CONBAO') and p.collect_enabled
    order by case p.code when 'MD-LICH' then 1 when 'MD-SUCKHOE' then 2 else 3 end;
  end if;

  return app.child_json(v_id) || jsonb_build_object('replay', false);
end $$;



create or replace function app.pair_confirm(p_child uuid, p_code text, p_pin text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid     uuid := (select auth.uid());
  v_state   text;
  v_child   app.children;
  v_member  app.members;
  v_has_pin boolean;
  v_hmac    text;
  v_code    private.pairing_codes;
  v_max_att int := private.param_int('pair_code_max_attempts');
  v_other   boolean;
  v_epoch   int;
  v_bstate  text;
  v_bid     uuid;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then
    perform app.fail('FORBIDDEN', 'FR-01', 'Máy của con không xác nhận ghép.');
  end if;

  v_state := app.access_state(v_uid, 'child.pair', p_child, null);
  if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, p_child); end if;
  select * into v_child from app.children c where c.id = p_child;
  select * into v_member from app.members m
  where m.household_id = v_child.household_id and m.user_id = v_uid and m.status = 'DA_THAM_GIA' and m.role = 'PRIMARY';


  perform private.pair_throttle_check(v_uid, v_child.household_id);

  if not v_child.has_device then
    perform app.fail('VALIDATION', 'BR-FAM-037', 'Con chưa có máy riêng. Chưa ghép được.');
  end if;
  perform 1 from app.children c where c.id = p_child for update;     -- tuần tự hóa việc đếm máy của con
  if (select count(*) from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC') >= private.param_int('device_max_child') then
    perform app.fail('DEVICE_LIMIT', 'DEV-01', format('Con này đã ghép đủ %s máy. Hãy hủy liên kết một máy trước khi ghép thêm.', private.param_int('device_max_child')));
  end if;

  v_has_pin := exists (select 1 from private.parent_pins p where p.member_id = v_member.id);
  if not v_has_pin and p_pin is null then
    perform app.fail('VALIDATION', 'FR-01', 'Cần đặt Parent PIN khi ghép lần đầu.');
  end if;
  if v_has_pin and p_pin is not null then
    perform app.fail('VALIDATION', 'FR-01', 'Đã có PIN. Muốn đổi PIN, hãy dùng chức năng đổi PIN.');
  end if;
  if p_pin is not null then perform private.pin_check_format(p_pin); end if;

  -- Tra mã. Mã phải đúng 6 chữ số; sai định dạng vẫn tính một lần sai.
  if p_code is not null and p_code ~ '^[0-9]{6}$' then
    v_hmac := private.pair_hmac(p_code);
    select * into v_code from private.pairing_codes c where c.code_hmac = v_hmac and c.state = 'CON_HAN' for update;
  end if;
  if v_code.id is null then
    return private.pair_fail(v_uid, v_child.household_id);
  end if;
  if v_code.expires_at <= now() then
    update private.pairing_codes c set state = 'HET_HAN' where c.id = v_code.id;
    return private.pair_fail(v_uid, v_child.household_id);
  end if;

  -- Máy đã có liên kết hiệu lực (kể cả ở hộ khác): từ chối chung; tính lần thử trên mã, đủ ngưỡng thì khóa mã.
  if exists (select 1 from app.device_bindings b where b.device_user_id = v_code.device_user_id and b.state = 'HIEU_LUC') then
    update private.pairing_codes c set attempts = c.attempts + 1,
           state = case when c.attempts + 1 >= v_max_att then 'HET_HAN' else c.state end
    where c.id = v_code.id;
    return private.pair_fail(v_uid, v_child.household_id);
  end if;

  -- Từ đây mọi kiểm tra đã đạt: ghi PIN lần đầu, hủy yêu cầu chờ cũ, tạo binding.
  if p_pin is not null then perform private.pin_store(v_member.id, p_pin); end if;

  v_other := exists (
    select 1 from app.device_bindings b join app.children c on c.id = b.child_id
    where b.device_user_id = v_code.device_user_id and b.paired_at is not null
      and b.state in ('HIEU_LUC', 'DA_HUY') and c.household_id <> v_child.household_id);

  update app.device_bindings b set state = 'DA_HUY', revoked_at = now(), revoke_reason = 'THAY_THE'
  where b.state in ('CHO_XAC_NHAN_MAY_CON', 'CHO_XAC_MINH')
    and (b.child_id = p_child or b.device_user_id = v_code.device_user_id);

  select coalesce(max(b.epoch), 0) + 1 into v_epoch from app.device_bindings b where b.child_id = p_child;
  v_bstate := case when v_other then 'CHO_XAC_MINH' else 'CHO_XAC_NHAN_MAY_CON' end;
  insert into app.device_bindings (child_id, device_user_id, epoch, state, paired_by_member_id)
  values (p_child, v_code.device_user_id, v_epoch, v_bstate, v_member.id)
  returning id into v_bid;

  update private.pairing_codes c set state = 'DA_DUNG' where c.id = v_code.id;
  return jsonb_build_object('ok', true, 'binding_id', v_bid, 'state', v_bstate, 'epoch', v_epoch,
                            'pin_set', p_pin is not null);
end $$;


create or replace function app.pair_accept() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_win   int := private.param_int('pair_accept_window_minutes');
  v_b     app.device_bindings;
  v_c     app.children;
  v_hh    app.households;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if not app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'FR-01', 'Chỉ máy của con.'); end if;

  select * into v_b from app.device_bindings b
  where b.device_user_id = v_uid and b.state = 'CHO_XAC_NHAN_MAY_CON' for update;
  if not found then
    select * into v_b from app.device_bindings b where b.device_user_id = v_uid and b.state = 'HIEU_LUC';
    if found then
      return jsonb_build_object('ok', true, 'replay', true, 'binding_id', v_b.id, 'child_id', v_b.child_id, 'epoch', v_b.epoch);
    end if;
    perform app.fail('NOT_FOUND', 'AD-11', 'Không có yêu cầu ghép nào đang chờ.');
  end if;

  if v_b.created_at + make_interval(mins => v_win) <= now() then
    update app.device_bindings b set state = 'DA_HUY', revoked_at = now(), revoke_reason = 'HET_HAN_XAC_NHAN' where b.id = v_b.id;
    return jsonb_build_object('ok', false, 'error', jsonb_build_object(
      'code', 'NOT_FOUND', 'rule', 'AD-11', 'message_vi', 'Yêu cầu ghép đã hết hạn. Hãy tạo mã mới.'));
  end if;

  select * into v_c from app.children c where c.id = v_b.child_id;
  select * into v_hh from app.households h where h.id = v_c.household_id;
  if v_c.hidden_at is not null or v_hh.hidden_at is not null or not v_c.has_device
     or not exists (select 1 from app.members m where m.id = v_b.paired_by_member_id
                    and m.household_id = v_c.household_id and m.role = 'PRIMARY' and m.status = 'DA_THAM_GIA') then
    perform app.fail('NOT_FOUND', 'AD-11', 'Yêu cầu ghép không còn hiệu lực.');
  end if;
  if v_hh.state <> 'HOAT_DONG' or v_hh.frozen_at is not null then
    perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng, chưa ghép được.');
  end if;
  perform 1 from app.children c where c.id = v_b.child_id for update;     -- tuần tự hóa việc đếm máy của con
  if (select count(*) from app.device_bindings b where b.child_id = v_b.child_id and b.state = 'HIEU_LUC') >= private.param_int('device_max_child') then
    perform app.fail('DEVICE_LIMIT', 'DEV-01', format('Con này đã ghép đủ %s máy.', private.param_int('device_max_child')));
  end if;     -- DEV-01: Child tối đa 2 máy

  begin
    update app.device_bindings b set state = 'HIEU_LUC', epoch = b.epoch + 1, paired_at = now()
    where b.id = v_b.id returning * into v_b;
  exception when unique_violation then
    perform app.fail('VALIDATION', 'BR-FAM-032', 'Con này hoặc máy này đã có liên kết khác.');
  end;
  delete from private.pairing_codes c where c.device_user_id = v_uid;
  return jsonb_build_object('ok', true, 'replay', false, 'binding_id', v_b.id, 'child_id', v_b.child_id, 'epoch', v_b.epoch);
end $$;


drop function app.unlink_device(uuid, text, int);
create function app.unlink_device(p_child uuid, p_pin text, p_binding_epoch int default null, p_binding uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid     uuid := (select auth.uid());
  v_child   app.children;
  v_active  app.device_bindings;
  v_last    app.device_bindings;
  v_primary app.members;
  v_is_ql   boolean;
  v_is_dev  boolean;
  v_pin     jsonb;
  v_epoch   int;
  v_n       int;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;

  select * into v_child from app.children c where c.id = p_child;
  if not found then perform app.fail('NOT_FOUND', null, 'Không tìm thấy.'); end if;

  -- QL hiện hành của hộ (BR-FAM-034: PIN là kiểm tra thêm, quyền hiện hành vẫn do máy chủ xét; BR-FAM-028).
  select * into v_primary from app.members m
  where m.household_id = v_child.household_id and m.role = 'PRIMARY' and m.status = 'DA_THAM_GIA';
  v_is_ql := found and v_primary.user_id = v_uid and not app.is_anonymous_caller();

  -- DEV-01: một con có thể có tới 2 máy. Máy con hủy chính máy mình; QL chọn máy bằng p_binding (hoặc bỏ qua khi con chỉ có một máy).
  if p_binding is not null then
    select * into v_active from app.device_bindings b where b.id = p_binding and b.child_id = p_child and b.state = 'HIEU_LUC' for update;
  else
    select * into v_active from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC' and b.device_user_id = v_uid for update;
    if v_active.id is null and v_is_ql then
      select count(*) into v_n from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC';
      if v_n > 1 then perform app.fail('VALIDATION', 'DEV-02', 'Con có nhiều máy. Hãy chọn máy cần hủy.'); end if;
      select * into v_active from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC' for update;
    end if;
  end if;
  v_is_dev := v_active.id is not null and v_active.device_user_id = v_uid;

  if v_active.id is null then
    -- Không còn liên kết hiệu lực: replay nếu liên kết hiệu lực gần nhất của con đã DA_HUY và người gọi liên quan.
    select * into v_last from app.device_bindings b
    where b.child_id = p_child and b.paired_at is not null and (p_binding is null or b.id = p_binding)
      and (v_is_ql or b.device_user_id = v_uid)
    order by b.epoch desc limit 1;
    if found and v_last.state = 'DA_HUY' and (v_is_ql or v_last.device_user_id = v_uid) then
      if p_binding_epoch is not null and p_binding_epoch <> v_last.epoch - 1 and p_binding_epoch <> v_last.epoch then
        perform app.fail('CONFLICT_REV', 'FR01-T09', 'Yêu cầu hủy này đã cũ.');
      end if;
      return jsonb_build_object('ok', true, 'unlinked', true, 'replay', true, 'epoch', v_last.epoch);
    end if;
    if exists (select 1 from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC') then
      perform app.reject_child(v_uid, 'DENY', p_child);     -- con có máy đang ghép nhưng người gọi không liên quan tới máy nào: FORBIDDEN hoặc NOT_FOUND
    end if;
    perform app.fail('NOT_FOUND', null, 'Không có liên kết nào để hủy.');
  end if;

  if not (v_is_ql or v_is_dev) then
    perform app.reject_child(v_uid, 'DENY', p_child);     -- FORBIDDEN nếu thấy được con, NOT_FOUND nếu không
  end if;
  if v_child.hidden_at is not null then perform app.fail('NOT_FOUND', null, 'Không tìm thấy.'); end if;

  -- (1) epoch khớp. Máy con bắt buộc gửi; epoch cũ (biên nhận cũ, liên kết đã thay) bị chặn, không hủy gì.
  if v_is_dev and p_binding_epoch is null then
    perform app.fail('VALIDATION', 'FR01-T09', 'Thiếu epoch của liên kết.');
  end if;
  if p_binding_epoch is not null and p_binding_epoch <> v_active.epoch then
    perform app.fail('CONFLICT_REV', 'FR01-T09', 'Liên kết đã thay đổi. Hãy tải lại.');
  end if;

  -- (2) QL hiện hành còn hiệu lực
  if v_primary.id is null then
    perform app.fail('FORBIDDEN', 'BR-FAM-034', 'Gia đình chưa có người quản lý chính hợp lệ.');
  end if;

  -- (3)(4) PIN: khóa tạm, đúng/sai. Sai: ghi đếm rồi TRẢ (không raise) để bộ đếm được giữ.
  v_pin := app.pin_verify(v_primary.id, p_pin);
  case v_pin ->> 'result'
    when 'NOT_SET' then
      perform app.fail('VALIDATION', 'FR-01', 'Chưa đặt Parent PIN.');
    when 'LOCKED' then
      perform app.fail('RATE_LIMITED', 'PR-FAM-05', 'PIN đang tạm khóa. Hãy thử lại sau.');
    when 'WRONG' then
      return jsonb_build_object('ok', false, 'error', jsonb_build_object(
        'code', 'FORBIDDEN', 'rule', 'FR01-T02', 'message_vi', 'PIN chưa đúng.',
        'attempts_left', v_pin -> 'attempts_left', 'locked_until', v_pin -> 'locked_until'));
    when 'OK' then
      null;
    else
      perform app.fail('FORBIDDEN', 'FR01-T01', 'Không hủy được.');   -- kết quả lạ: từ chối
  end case;

  -- (5) commit: DA_HUY, epoch + 1, vô hiệu mã ghép còn lại của máy. Dữ liệu của con KHÔNG bị xóa hay đổi (FR01-T10).
  update app.device_bindings b
     set state = 'DA_HUY', epoch = b.epoch + 1, revoked_at = now(),
         revoke_reason = case when v_is_dev then 'PIN_MAY_CON' else 'PIN_QL' end
   where b.id = v_active.id
  returning b.epoch into v_epoch;
  update private.pairing_codes c set state = 'HET_HAN' where c.device_user_id = v_active.device_user_id and c.state = 'CON_HAN';

  return jsonb_build_object('ok', true, 'unlinked', true, 'replay', false, 'epoch', v_epoch);
end $$;

revoke all on function app.unlink_device(uuid, text, int, uuid) from public, anon, authenticated;
grant execute on function app.unlink_device(uuid, text, int, uuid) to authenticated;

create or replace function app.schedule_commit_apply(
  p_child uuid, p_profile uuid, p_expected_rev int, p_idempotency_key uuid, p_content_hash text, p_input_hash text,
  p_engine_version text, p_params_version text, p_balance_label text, p_output text, p_tradeoffs text, p_questions text,
  p_answers text, p_signature text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid     uuid := (select auth.uid());
  v_state   text;
  v_p       app.schedule_profiles;
  v_member  uuid;
  v_hh      uuid;
  v_v       app.schedule_versions;
  v_st      app.schedule_state;
  v_rev     int;
  v_out     jsonb;
  v_trade   jsonb;
  v_quest   jsonb;
  v_ans     jsonb;
  v_a       jsonb;
  v_vid     uuid;
  v_day     text;
  v_today   date := private.today_vn();
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  select * into v_p from app.schedule_profiles where id = p_profile and hidden_at is null;
  if not found or v_p.child_id is distinct from p_child then perform app.fail('NOT_FOUND', null, 'Không tìm thấy hồ sơ lịch.'); end if;
  v_state := app.access_state(v_uid, 'child.update', p_child, 'MD-LICH');
  if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, p_child); end if;
  select m.id, m.household_id into v_member, v_hh from app.members m join app.children c on c.household_id = m.household_id
   where c.id = p_child and m.user_id = v_uid and m.status = 'DA_THAM_GIA' and m.role = 'PRIMARY';

  perform 1 from app.children c where c.id = p_child for update;

  -- Gửi lại cùng khóa: trả kết quả cũ (AC-24), trước khi xét chữ ký/rev.
  select * into v_v from app.schedule_versions where child_id = p_child and idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('ok', true, 'version_id', v_v.id, 'rev', v_v.rev, 'label_status', v_v.label_status, 'replay', true);
  end if;

  -- D-77: Owner mọi gói đều tạo, sửa và đồng bộ Bảng 1 (không còn chặn theo gói).

  -- Chữ ký của Edge Function (so sánh sau khi chuẩn hóa chữ thường). Không nói rõ phần nào sai.
  if p_signature is null or lower(p_signature) is distinct from private.schedule_commit_sign(private.schedule_commit_message(
       p_child, p_profile, p_expected_rev, p_idempotency_key, p_content_hash, p_input_hash, p_engine_version, p_params_version,
       p_balance_label, p_output, p_tradeoffs, p_questions, p_answers)) then
    perform app.fail('FORBIDDEN', 'AD-03', 'Kết quả xếp lịch không do máy chủ xếp lịch xác nhận.');
  end if;

  select * into v_st from app.schedule_state where child_id = p_child for update;
  if v_st.lock_state = 'LOCKED' then perform app.fail('LOCKED', 'B01C-OD-05', 'Lịch đang khóa, cần mở khóa trước.'); end if;
  if coalesce(v_st.rev, 0) <> p_expected_rev then perform app.fail('CONFLICT_REV', 'AC-24', 'Lịch đã được lưu ở nơi khác, hãy xem lại.'); end if;
  if v_p.state not in ('DRAFT', 'ACTIVE') then perform app.fail('VALIDATION', 'BR-001', 'Hồ sơ này đã cũ.'); end if;
  if not app_internal.purpose_visible(p_child, 'MD-LICH', v_p.created_at) then perform app.fail('NOT_FOUND', null, 'Không tìm thấy hồ sơ lịch.'); end if;
  if private.profile_content_hash(p_profile) is distinct from p_content_hash then
    perform app.fail('CONFLICT_REV', 'AC-24', 'Hồ sơ lịch đã đổi trong lúc xếp, hãy xem trước lại.');
  end if;

  -- Cấu trúc (không thay kiểm sàn cứng của Edge Function).
  if p_input_hash !~ '^[0-9a-f]{64}$' or length(p_output) > 400000 or length(p_tradeoffs) > 100000 or length(p_questions) > 100000 or length(p_answers) > 20000 then
    perform app.fail('VALIDATION', 'BR-001', 'Kết quả xếp lịch không hợp lệ.');
  end if;
  begin
    v_out := p_output::jsonb; v_trade := p_tradeoffs::jsonb; v_quest := p_questions::jsonb; v_ans := p_answers::jsonb;
  exception when others then
    perform app.fail('VALIDATION', 'BR-001', 'Kết quả xếp lịch không hợp lệ.');
  end;
  if jsonb_typeof(v_out) <> 'object' or jsonb_typeof(v_out -> 'ngay') is distinct from 'object' or not (v_out ? 'tong_quan')
     or jsonb_typeof(v_trade) <> 'array' or jsonb_typeof(v_quest) <> 'array' or jsonb_typeof(v_ans) <> 'array' or jsonb_array_length(v_ans) > 20 then
    perform app.fail('VALIDATION', 'BR-001', 'Kết quả xếp lịch không hợp lệ.');
  end if;
  foreach v_day in array array['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] loop
    if jsonb_typeof(v_out -> 'ngay' -> v_day) is distinct from 'array' then perform app.fail('VALIDATION', 'BR-001', 'Thiếu ngày ' || v_day || ' trong lịch.'); end if;
  end loop;

  v_rev := coalesce(v_st.rev, 0) + 1;
  begin
    insert into app.schedule_versions (child_id, profile_id, profile_version, rev, engine_version, params_version, input_hash, output, tradeoffs,
                                       questions, balance_label, committed_by_kind, committed_by, commit_reason, idempotency_key)
    values (p_child, p_profile, v_p.version, v_rev, p_engine_version, p_params_version, p_input_hash, v_out, v_trade, v_quest,
            p_balance_label, 'member', v_member, 'bo_me_luu_lich', p_idempotency_key)
    returning id into v_vid;
  exception when check_violation then
    perform app.fail('VALIDATION', 'BR-001', 'Kết quả xếp lịch không hợp lệ.');
  end;

  -- Hồ sơ nháp trở thành hiệu lực; bản hiệu lực cũ của con thành SUPERSEDED (chỉ một CHUAN ACTIVE).
  if v_p.state = 'DRAFT' then
    update app.schedule_profiles set state = 'SUPERSEDED', updated_at = now() where child_id = p_child and kind = 'CHUAN' and state = 'ACTIVE';
    update app.schedule_profiles set state = 'ACTIVE', updated_at = now() where id = p_profile;
  end if;

  insert into app.schedule_state (child_id, rev, effective_version_id, base_version_id, updated_at)
  values (p_child, v_rev, v_vid, v_vid, now())
  on conflict (child_id) do update set rev = excluded.rev, effective_version_id = excluded.effective_version_id,
    base_version_id = excluded.base_version_id, updated_at = excluded.updated_at;

  for v_a in select * from jsonb_array_elements(v_ans) loop
    begin
      insert into app.schedule_answers (child_id, question_key, local_date, answer, answered_by)
      values (p_child, v_a ->> 'question_key', v_today, v_a ->> 'answer', v_member)
      on conflict (child_id, question_key, local_date) do update set answer = excluded.answer, answered_by = excluded.answered_by, at = now();
    exception when check_violation or not_null_violation then
      perform app.fail('VALIDATION', 'A2', 'Câu trả lời không hợp lệ.');
    end;
  end loop;

  perform private.audit_write_auto(v_hh, 'schedule.committed', 'child:' || p_child,
    jsonb_build_object('rev', v_rev, 'profile_version', v_p.version));

  -- Outbox (cùng giao dịch): báo mọi máy con đã ghép có lịch mới (D-77: Free cũng đồng bộ). Đồng bộ và nhắc nằm trong mục lõi MD-LICH (D-64), đã kiểm ở đầu hàm.
  -- Nội dung tối giản {type,id}.
  insert into app.notifications (type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min)
  select 'lich_moi', 'device', b.id, p_child, md5(p_idempotency_key::text || b.id::text)::uuid,
         jsonb_build_object('type', 'lich_moi', 'id', v_vid)
  from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC';     -- D-77: đồng bộ sang máy con cả gói Free

  return jsonb_build_object('ok', true, 'version_id', v_vid, 'rev', v_rev, 'label_status', 'chua_kiem_chung', 'replay', false);
end $$;

