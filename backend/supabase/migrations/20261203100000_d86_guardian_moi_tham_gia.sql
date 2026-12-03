-- D-86 (03/12/2026): Guardian tham gia FamilySpace bằng QR (mã 6 số dự phòng), Owner gỡ, Guardian rời; Guardian chỉ theo dõi.
-- Người soạn: AI, chưa kiểm chứng độc lập. Căn cứ: D-85, D-86, FamilySpace V1.0 (FS-01, PER-01, MEM-01),
-- product-design-document/Phase 03 - System Design/08 Business Logic/Identity_Authentication_Business_Logic_V1.1.md.
--
-- Quyết định của chủ sản phẩm (03/12/2026):
--   * QR là cách chính, mã 6 số dự phòng. Hạn NGẮN (tạo xong là quét ngay): guardian_invite_ttl_minutes = 10.
--   * Quét xong là vào ngay, Owner không phải duyệt thêm (tạo mã là đã đồng ý).
--   * Guardian thấy TẤT CẢ trẻ trong FamilySpace: grant MD-LICH (phần cốt lõi: lịch, việc con bấm Xong) và MD-CONBAO (tin con báo).
--     Không grant MD-SUCKHOE (sức khỏe). Trẻ thêm sau cũng tự có grant (trigger).
--   * Mỗi người lớn chỉ thuộc một FamilySpace lúc này. Để mở sau (người hỗ trợ nhiều gia đình): setting adult_max_families;
--     muốn > 1 phải thêm migration bỏ chỉ mục members_one_active_per_user và làm màn chuyển gia đình.
--   * Guardian KHÔNG hỏi Pal (thay phần Pal của PER-03): private.pal_state trả 'NOT_OWNER' cho người không phải Owner.
--   * Duyệt yêu cầu của trẻ: để đợt sau (chưa có tính năng yêu cầu).
--
-- Luồng:
--   Owner      app.guardian_invite_create('QR' | 'CODE') -> mã thô trả đúng một lần; chỉ lưu HMAC trong app.invitations.
--   Người lớn  app.guardian_join(mã QR hoặc 6 số, tên gọi)  -> thành viên SUPPORTER (Guardian) + grant cho mọi trẻ.
--   Owner      app.guardian_invite_cancel()                  -> hủy lời mời còn hạn.
--   Owner      app.guardian_remove(member)                   -> DA_GO, thu hồi grant.
--   Guardian   rời gia đình: app.deletion_request('NGUOI_LON_ROI') có sẵn.
--
-- Bảo mật:
--   * Mã sai (không có, hết hạn, đã dùng) trả CÙNG một lỗi {"ok": false} (HTTP 200) để lần sai được đếm (private.pair_throttle,
--     scope USER, khóa theo người gọi); vượt ngưỡng thì RATE_LIMITED. Mã 6 số chỉ nhập được khi đã đăng nhập email (giới hạn theo tài khoản).
--   * Máy con (phiên ẩn danh) không tạo, không dùng lời mời.
--   * Lời mời hết hiệu lực thì code_hmac đổi thành 'x:<id>' để giải phóng không gian mã 6 số (code_hmac là unique).

-- ============================================================ setting
alter table private.settings drop constraint settings_grp_fmt;
alter table private.settings
  add constraint settings_grp_fmt check (grp in ('ghep_may', 'pin', 'pal', 'goi', 'license', 'thiet_bi', 'dieu_khoan', 'vong_doi',
                                                  'thu_noi_bo', 'nguoi_lon', 'khac'));
insert into private.settings (key, value_int, grp, status, note) values
  ('guardian_invite_ttl_minutes', 10, 'nguoi_lon', 'DA_CHOT', 'D-86: hạn của QR và mã 6 số mời Guardian (phút). Chủ sản phẩm: hạn ngắn, tạo xong quét ngay'),
  ('guardian_invite_per_hour', 10, 'nguoi_lon', 'CHUA_CHOT', 'D-86: số lời mời Guardian tối đa một gia đình tạo trong một giờ (RATE_LIMITED); đề xuất nội bộ'),
  ('adult_max_families', 1, 'nguoi_lon', 'DA_CHOT', 'D-86: số FamilySpace một người lớn tham gia cùng lúc. Lớn hơn 1 cần migration bỏ chỉ mục members_one_active_per_user');

insert into private.audit_events (event_code, allowed_meta_keys, note) values
  ('guardian.invited', '{kind}', 'D-86: Owner tạo lời mời Guardian (kind QR hoặc CODE); không ghi mã'),
  ('guardian.joined',  '{kind}', 'D-86: người lớn tham gia gia đình bằng lời mời, vai Guardian'),
  ('guardian.removed', '{}',     'D-86: Owner gỡ Guardian');

-- ============================================================ members: một người một gia đình ĐANG tham gia (rời rồi được vào lại)
alter table app.members drop constraint members_user_id_key;
create unique index members_one_active_per_user on app.members (user_id) where status = 'DA_THAM_GIA';
create index members_user_idx on app.members (user_id);
-- Guardian vào bằng lời mời D-86 thấy mọi trẻ, kể cả trẻ thêm sau (trigger). Người lớn cũ (grant từng con) không đổi.
alter table app.members add column sees_all_children boolean not null default false;

-- Hàm cũ chọn thành viên theo user_id mà không lọc trạng thái (trước đây một người chỉ có một dòng). Sửa đúng chỗ đó.
do $$
declare
  d text;
begin
  d := pg_get_functiondef('app.family_create(text)'::regprocedure);
  if position('select * into v_m from app.members m where m.user_id = v_uid;' in d) = 0 then
    raise exception 'family_create: không thấy đoạn cần sửa';
  end if;
  execute replace(d, 'select * into v_m from app.members m where m.user_id = v_uid;',
                     'select * into v_m from app.members m where m.user_id = v_uid and m.status = ''DA_THAM_GIA'';');

  d := pg_get_functiondef('app.deletion_request(text, uuid, boolean)'::regprocedure);
  if position('select * into v_m from app.members m where m.user_id = v_uid;' in d) = 0 then
    raise exception 'deletion_request: không thấy đoạn cần sửa';
  end if;
  -- Ưu tiên dòng đang tham gia; không có thì dòng gần nhất (giữ cách trả lặp của NGUOI_LON_ROI).
  execute replace(d, 'select * into v_m from app.members m where m.user_id = v_uid;',
                     'select * into v_m from app.members m where m.user_id = v_uid order by (m.status = ''DA_THAM_GIA'') desc, m.joined_at desc limit 1;');
end $$;

-- ============================================================ invitations: thêm cột cho QR, mã 6 số, người nhận
alter table app.invitations
  add column kind               text not null default 'CODE' check (kind in ('QR', 'CODE')),
  add column accepted_member_id uuid references app.members (id),
  add column accepted_at        timestamptz,
  add column cancelled_at       timestamptz;
create index invitations_open_idx on app.invitations (household_id) where state = 'DA_GUI';

create function private.guardian_invite_hmac(p_kind text, p_secret text) returns text
language sql stable security definer set search_path = '' as $$
  select encode(extensions.hmac(convert_to(case when p_kind = 'QR' then 'ginv:' else 'gcode:' end || p_secret, 'UTF8'),
                                convert_to(private.secret('pairing_secret'), 'UTF8'), 'sha256'), 'hex')
$$;
revoke all on function private.guardian_invite_hmac(text, text) from public, anon, authenticated;

-- Lời mời hết hiệu lực: đổi trạng thái và giải phóng mã.
create function private.guardian_invite_close(p_household uuid, p_state text) returns void
language sql security definer set search_path = '' as $$
  update app.invitations i
     set state = p_state, code_hmac = 'x:' || i.id::text,
         cancelled_at = case when p_state = 'DA_HUY' then now() else i.cancelled_at end
   where i.household_id = p_household and i.state = 'DA_GUI';
$$;
revoke all on function private.guardian_invite_close(uuid, text) from public, anon, authenticated;

-- Mã sai: đếm theo người gọi (dùng chung ngưỡng với ghép máy). Trả JSON (không raise) để lần đếm không bị hủy.
create function private.guardian_join_fail(p_user uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_max  int := private.param_int('pair_confirm_max_fails');
  v_win  int := private.param_int('pair_confirm_window_minutes');
  v_lock int := private.param_int('pair_confirm_lock_minutes');
begin
  insert into private.pair_throttle as t (scope, key, failed_count, window_start)
  values ('USER', p_user, 1, now())
  on conflict (scope, key) do update set
    failed_count = case when t.window_start <= now() - make_interval(mins => v_win) then 1 else t.failed_count + 1 end,
    window_start = case when t.window_start <= now() - make_interval(mins => v_win) then now() else t.window_start end,
    locked_until = null;
  update private.pair_throttle t set locked_until = now() + make_interval(mins => v_lock)
  where t.scope = 'USER' and t.key = p_user and t.failed_count >= v_max;
  return jsonb_build_object('ok', false, 'error', jsonb_build_object(
    'code', 'NOT_FOUND', 'rule', 'D-86', 'message_vi', 'Mã mời không đúng hoặc đã hết hạn. Hãy nhờ người quản lý gia đình tạo mã mới.'));
end $$;
revoke all on function private.guardian_join_fail(uuid) from public, anon, authenticated;

-- Grant theo dõi cho một Guardian trên một trẻ: MD-LICH (lịch, việc đã làm) và MD-CONBAO (tin con báo). Không có sức khỏe.
create function private.guardian_grant(p_member uuid, p_child uuid) returns void
language sql security definer set search_path = '' as $$
  insert into app.grants (member_id, child_id, resource, action, purpose_code)
  select p_member, p_child, 'guardian', 'view', x.code
  from (values ('MD-LICH'), ('MD-CONBAO')) as x(code)
  on conflict (member_id, child_id, resource, purpose_code)
  do update set state = 'ACTIVE', revoked_at = null, granted_at = now();
$$;
revoke all on function private.guardian_grant(uuid, uuid) from public, anon, authenticated;

-- ============================================================ app.guardian_invite_create (Owner)
create function app.guardian_invite_create(p_kind text default 'QR') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid    uuid := (select auth.uid());
  v_m      app.members;
  v_h      app.households;
  v_cap    jsonb;
  v_ttl    int := private.param_int('guardian_invite_ttl_minutes');
  v_per_h  int := private.param_int('guardian_invite_per_hour');
  v_secret text;
  v_exp    timestamptz;
  v_id     uuid;
  v_try    int := 0;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'D-86', 'Máy của con không mời người lớn.'); end if;
  if p_kind is null or p_kind not in ('QR', 'CODE') then
    perform app.fail('VALIDATION', 'D-86', 'Kiểu lời mời không hợp lệ.');
  end if;
  select * into v_m from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  if v_m.id is null then perform app.fail('NOT_FOUND'); end if;
  if v_m.role <> 'PRIMARY' then perform app.fail('FORBIDDEN', 'D-86', 'Chỉ người quản lý gia đình (Owner) mời được Guardian.'); end if;
  select * into v_h from app.households h where h.id = v_m.household_id and h.hidden_at is null for update;   -- tuần tự hóa theo hộ
  if v_h.id is null then perform app.fail('NOT_FOUND'); end if;
  if v_h.state <> 'HOAT_DONG' or v_h.frozen_at is not null then
    perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng, chưa thay đổi được.');
  end if;
  v_cap := private.capacity(v_h.id);
  if (v_cap ->> 'guardian_used')::int >= (v_cap ->> 'guardian_max')::int then
    perform app.fail('VALIDATION', 'FS-01', format('Gia đình đã đủ %s Guardian theo gói hiện tại.', v_cap ->> 'guardian_max'));
  end if;
  if (select count(*) from app.invitations i where i.household_id = v_h.id and i.created_at > now() - interval '1 hour') >= v_per_h then
    perform app.fail('RATE_LIMITED', 'D-86', 'Tạo lời mời quá nhiều lần. Hãy thử lại sau.');
  end if;

  perform private.guardian_invite_close(v_h.id, 'HET_HAN');   -- mỗi gia đình chỉ một lời mời còn hạn
  v_exp := now() + make_interval(mins => v_ttl);
  loop
    v_try := v_try + 1;
    if p_kind = 'QR' then
      v_secret := translate(rtrim(encode(extensions.gen_random_bytes(16), 'base64'), '='), '+/', '-_');   -- 128 bit, 22 ký tự
    else
      v_secret := lpad((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint % 1000000)::text, 6, '0');
    end if;
    begin
      insert into app.invitations (household_id, invited_by, role, code_hmac, expires_at, kind)
      values (v_h.id, v_m.id, 'SUPPORTER', private.guardian_invite_hmac(p_kind, v_secret), v_exp, p_kind)
      returning id into v_id;
      exit;
    exception when unique_violation then
      if v_try >= 5 then perform app.fail('INTERNAL', 'D-86', 'Chưa tạo được mã, hãy thử lại.'); end if;
    end;
  end loop;
  perform private.audit_write_auto(v_h.id, 'guardian.invited', null, jsonb_build_object('kind', p_kind));

  return jsonb_build_object('ok', true, 'invitation_id', v_id, 'kind', p_kind,
    'token', case when p_kind = 'QR' then v_secret end,
    'payload', case when p_kind = 'QR' then 'ppal:invite:v1:' || v_secret end,
    'code', case when p_kind = 'CODE' then v_secret end,
    'expires_at', v_exp, 'ttl_minutes', v_ttl);
end $$;

-- ============================================================ app.guardian_invite_cancel (Owner)
create function app.guardian_invite_cancel() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_m   app.members;
  v_n   int;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'D-86', 'Máy của con không mời người lớn.'); end if;
  select * into v_m from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  if v_m.id is null then perform app.fail('NOT_FOUND'); end if;
  if v_m.role <> 'PRIMARY' then perform app.fail('FORBIDDEN', 'D-86', 'Chỉ người quản lý gia đình (Owner) hủy được lời mời.'); end if;
  select count(*) into v_n from app.invitations i where i.household_id = v_m.household_id and i.state = 'DA_GUI';
  perform private.guardian_invite_close(v_m.household_id, 'DA_HUY');
  return jsonb_build_object('ok', true, 'cancelled', v_n);
end $$;

-- ============================================================ app.guardian_join (người lớn quét QR hoặc nhập mã)
create function app.guardian_join(p_secret text, p_call_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_name  text := btrim(p_call_name);
  v_raw   text := btrim(coalesce(p_secret, ''));
  v_kind  text;
  v_until timestamptz;
  v_inv   app.invitations;
  v_h     app.households;
  v_cap   jsonb;
  v_mid   uuid;
begin
  if v_uid is null or not exists (select 1 from auth.users u where u.id = v_uid) then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'D-86', 'Máy của con không tham gia gia đình bằng mã mời.'); end if;
  if not exists (select 1 from app.terms_acceptances t where t.user_id = v_uid and t.terms_version = private.terms_current_version()) then
    perform app.fail('TERMS_REQUIRED', 'D-76', 'Bạn cần đồng ý Điều khoản sử dụng trước khi tham gia gia đình.');
  end if;
  if v_name is null or v_name = '' then perform app.fail('VALIDATION', 'BR-FAM-001', 'Cần tên gọi của bạn.'); end if;
  if char_length(v_name) > 40 then perform app.fail('VALIDATION', 'BR-FAM-001', 'Tên gọi tối đa 40 ký tự.'); end if;
  if (select count(*) from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA') >= private.param_int('adult_max_families') then
    perform app.fail('VALIDATION', 'BR-FAM-001', 'Tài khoản này đã thuộc một gia đình. Hãy rời gia đình đó trước.');
  end if;
  select max(t.locked_until) into v_until from private.pair_throttle t
  where t.scope = 'USER' and t.key = v_uid and t.locked_until > now();
  if v_until is not null then perform app.fail('RATE_LIMITED', 'D-86', 'Đã thử quá nhiều lần. Hãy thử lại sau ít phút.'); end if;

  if v_raw ~ '^[0-9]{6}$' then
    v_kind := 'CODE';
  else
    v_kind := 'QR';
    if v_raw like 'ppal:invite:v1:%' then v_raw := substr(v_raw, length('ppal:invite:v1:') + 1); end if;
    if v_raw !~ '^[A-Za-z0-9_-]{22}$' then return private.guardian_join_fail(v_uid); end if;
  end if;

  select * into v_inv from app.invitations i
  where i.code_hmac = private.guardian_invite_hmac(v_kind, v_raw) and i.kind = v_kind
    and i.state = 'DA_GUI' and i.expires_at > now();
  if v_inv.id is null then return private.guardian_join_fail(v_uid); end if;

  -- Khóa hộ trước (cùng thứ tự với guardian_invite_create), rồi đọc lại lời mời: hai người cùng quét một mã thì chỉ một người vào.
  select * into v_h from app.households h where h.id = v_inv.household_id and h.hidden_at is null for update;
  if v_h.id is null then return private.guardian_join_fail(v_uid); end if;
  select * into v_inv from app.invitations i where i.id = v_inv.id and i.state = 'DA_GUI' and i.expires_at > now() for update;
  if v_inv.id is null then return private.guardian_join_fail(v_uid); end if;
  if v_h.state <> 'HOAT_DONG' or v_h.frozen_at is not null then
    perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng, chưa tham gia được.');
  end if;
  v_cap := private.capacity(v_h.id);
  if (v_cap ->> 'guardian_used')::int >= (v_cap ->> 'guardian_max')::int then
    perform app.fail('VALIDATION', 'FS-01', 'Gia đình đã đủ Guardian theo gói hiện tại. Hãy báo người quản lý gia đình.');
  end if;

  begin
    insert into app.members (household_id, user_id, role, call_name, last_active_at, sees_all_children)
    values (v_h.id, v_uid, 'SUPPORTER', v_name, now(), true)
    returning id into v_mid;
  exception when unique_violation then
    perform app.fail('VALIDATION', 'BR-FAM-001', 'Tài khoản này đã thuộc một gia đình. Hãy rời gia đình đó trước.');
  end;
  perform private.guardian_grant(v_mid, c.id) from app.children c where c.household_id = v_h.id and c.hidden_at is null;
  update app.invitations set state = 'DA_CHAP_NHAN', accepted_member_id = v_mid, accepted_at = now(), code_hmac = 'x:' || id::text
   where id = v_inv.id;
  delete from private.pair_throttle t where t.scope = 'USER' and t.key = v_uid;
  perform private.audit_write_auto(v_h.id, 'guardian.joined', 'member:' || v_mid, jsonb_build_object('kind', v_kind));

  return jsonb_build_object('ok', true, 'household_id', v_h.id, 'member_id', v_mid, 'role', 'SUPPORTER', 'call_name', v_name);
end $$;

-- ============================================================ app.guardian_remove (Owner gỡ Guardian)
create function app.guardian_remove(p_member uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_me  app.members;
  v_g   app.members;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'D-86', 'Máy của con không gỡ người lớn.'); end if;
  select * into v_me from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  if v_me.id is null then perform app.fail('NOT_FOUND'); end if;
  select * into v_g from app.members m where m.id = p_member and m.household_id = v_me.household_id for update;
  if v_g.id is null then perform app.fail('NOT_FOUND'); end if;
  if v_me.role <> 'PRIMARY' then perform app.fail('FORBIDDEN', 'D-86', 'Chỉ người quản lý gia đình (Owner) gỡ được Guardian.'); end if;
  if v_g.role = 'PRIMARY' then perform app.fail('VALIDATION', 'D-86', 'Không gỡ được người quản lý gia đình.'); end if;
  if v_g.status <> 'DA_THAM_GIA' then
    return jsonb_build_object('ok', true, 'replay', true, 'member_id', v_g.id);
  end if;
  update app.grants set state = 'THU_HOI', revoked_at = now() where member_id = v_g.id and state <> 'THU_HOI';
  update app.members set status = 'DA_GO', left_at = now() where id = v_g.id;
  perform private.audit_write_auto(v_me.household_id, 'guardian.removed', 'member:' || v_g.id);
  return jsonb_build_object('ok', true, 'replay', false, 'member_id', v_g.id);
end $$;

-- ============================================================ trigger: trẻ thêm sau cũng có grant cho Guardian đang tham gia
create function app.tg_child_guardian_grant() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.guardian_grant(m.id, new.id)
  from app.members m
  where m.household_id = new.household_id and m.status = 'DA_THAM_GIA' and m.sees_all_children;
  return null;
end $$;
create trigger children_guardian_grant after insert on app.children
  for each row execute function app.tg_child_guardian_grant();

-- ============================================================ Pal: chỉ Owner (D-86, thay phần Pal của PER-03)
do $$
declare
  d text;
begin
  d := pg_get_functiondef('private.pal_state(uuid)'::regprocedure);
  if position('v_state := case' in d) = 0 then raise exception 'pal_state: không thấy đoạn cần sửa'; end if;
  execute replace(d, 'v_state := case',
                     'v_state := case' || chr(10) || '    when v_m.role <> ''PRIMARY'' then ''NOT_OWNER''');
end $$;

-- ============================================================ quyền gọi
revoke all on function app.guardian_invite_create(text), app.guardian_invite_cancel(), app.guardian_join(text, text),
  app.guardian_remove(uuid) from public, anon;
grant execute on function app.guardian_invite_create(text), app.guardian_invite_cancel(), app.guardian_join(text, text),
  app.guardian_remove(uuid) to authenticated, service_role;
revoke all on function app.tg_child_guardian_grant() from public, anon, authenticated;
