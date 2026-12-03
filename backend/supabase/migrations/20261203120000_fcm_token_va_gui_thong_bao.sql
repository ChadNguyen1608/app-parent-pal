-- Thông báo đẩy FCM (T3.5, Tech Spec §2.5, F04-G07-M01; D-67 "thông báo đẩy cho bố mẹ làm sau"; D-86 Guardian cũng nhận tin con báo).
-- Người soạn: AI, chưa kiểm chứng độc lập.
--
-- Hàng đợi app.notifications đã có (T3.2): lich_moi (máy con), con_bao (Owner + Guardian có grant MD-CONBAO), goi_doi (máy con).
-- Migration này thêm:
--   * private.push_tokens: token FCM của từng máy (người lớn theo members.id, máy con theo device_bindings.id). Chỉ máy chủ đọc.
--   * app.push_register / app.push_unregister: máy tự đăng ký hoặc gỡ token của mình.
--   * app.notify_scope (người dùng): gia đình của người gọi, để Edge Function notify-dispatch biết hàng nào được gửi.
--   * app.notify_claim / app.notify_report (CHỈ service_role): Edge Function lấy hàng chờ gửi kèm token, rồi báo kết quả.
--   * Gỡ token khi người lớn rời hoặc bị gỡ, khi máy con bị thu hồi.
-- Cách chạy: không có lịch chạy nền. Sau khi tạo tin (con báo, lịch mới...), app gọi Edge Function notify-dispatch ("đẩy hàng đợi");
-- hàm đó chỉ gửi hàng của gia đình người gọi. Hàng chưa gửi được thì lần gọi sau gửi lại (tối đa notify_max_attempts lần).
-- Nội dung đẩy chỉ {type,id} và một câu chung; không tên con, không loại tin (xem Edge Function).

insert into private.settings (key, value_int, grp, status, note) values
  ('notify_max_attempts', 5, 'khac', 'CHUA_CHOT', 'Số lần thử gửi một thông báo đẩy trước khi bỏ (LOI); đề xuất nội bộ'),
  ('notify_lease_seconds', 120, 'khac', 'CHUA_CHOT', 'Giữ chỗ khi một lần đẩy hàng đợi đang gửi, tránh hai lần gửi trùng; đề xuất nội bộ'),
  ('notify_max_age_hours', 24, 'khac', 'CHUA_CHOT', 'Thông báo cũ hơn số giờ này thì không đẩy nữa (HUY); đề xuất nội bộ'),
  ('push_tokens_per_member', 5, 'khac', 'CHUA_CHOT', 'Số token FCM giữ cho một người lớn (máy mới nhất); đề xuất nội bộ');

-- ============================================================ bảng token
create table private.push_tokens (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  member_id  uuid references app.members (id) on delete cascade,
  binding_id uuid references app.device_bindings (id) on delete cascade,
  fcm_token  text not null unique check (fcm_token ~ '^[A-Za-z0-9_:.-]+$' and char_length(fcm_token) between 20 and 4096),
  platform   text not null default 'android' check (platform in ('android', 'ios')),
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  check ((member_id is null) <> (binding_id is null))
);
create index push_tokens_member_idx on private.push_tokens (member_id) where member_id is not null;
create index push_tokens_binding_idx on private.push_tokens (binding_id) where binding_id is not null;
alter table private.push_tokens enable row level security;
revoke all on private.push_tokens from public, anon, authenticated;
grant all on private.push_tokens to service_role;

-- ============================================================ đăng ký, gỡ token (máy tự làm)
create function app.push_register(p_token text, p_platform text default 'android') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_mid uuid;
  v_bid uuid;
  v_tok text := btrim(coalesce(p_token, ''));
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if v_tok !~ '^[A-Za-z0-9_:.-]+$' or char_length(v_tok) not between 20 and 4096 then perform app.fail('VALIDATION', 'F04-G07', 'Mã thông báo của máy không hợp lệ.'); end if;
  if p_platform is null or p_platform not in ('android', 'ios') then perform app.fail('VALIDATION', 'F04-G07', 'Nền tảng không hợp lệ.'); end if;
  if app.is_anonymous_caller() then
    select b.id into v_bid from app.device_bindings b where b.device_user_id = v_uid and b.state = 'HIEU_LUC';
  else
    select m.id into v_mid from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  end if;
  if v_mid is null and v_bid is null then perform app.fail('NOT_FOUND', 'F04-G07', 'Máy này chưa thuộc gia đình nào.'); end if;

  insert into private.push_tokens as t (user_id, member_id, binding_id, fcm_token, platform)
  values (v_uid, v_mid, v_bid, v_tok, p_platform)
  on conflict (fcm_token) do update
    set user_id = excluded.user_id, member_id = excluded.member_id, binding_id = excluded.binding_id,
        platform = excluded.platform, updated_at = clock_timestamp();
  -- Máy con: mỗi liên kết một token (máy mới nhất). Người lớn: giữ vài máy mới nhất.
  if v_bid is not null then
    delete from private.push_tokens t where t.binding_id = v_bid and t.fcm_token <> v_tok;
  else
    delete from private.push_tokens t where t.member_id = v_mid and t.id not in (
      select x.id from private.push_tokens x where x.member_id = v_mid order by x.updated_at desc, x.id
      limit private.param_int('push_tokens_per_member'));
  end if;
  return jsonb_build_object('ok', true);
end $$;

create function app.push_unregister(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_n   int;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  delete from private.push_tokens t where t.fcm_token = btrim(coalesce(p_token, '')) and t.user_id = v_uid;
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', true, 'removed', v_n);
end $$;

-- ============================================================ gỡ token khi mất quyền
create function app.tg_push_tokens_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.status = 'DA_THAM_GIA' and new.status <> 'DA_THAM_GIA' then
    delete from private.push_tokens t where t.member_id = new.id;
  end if;
  return null;
end $$;
create trigger members_push_tokens after update of status on app.members
  for each row execute function app.tg_push_tokens_member();

create function app.tg_push_tokens_binding() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.state = 'HIEU_LUC' and new.state <> 'HIEU_LUC' then
    delete from private.push_tokens t where t.binding_id = new.id;
  end if;
  return null;
end $$;
create trigger device_bindings_push_tokens after update of state on app.device_bindings
  for each row execute function app.tg_push_tokens_binding();

-- ============================================================ đẩy hàng đợi
-- Người gọi (người lớn đang tham gia hoặc máy con đã ghép): gia đình của mình. Không có thì null.
create function app.notify_scope() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_hh  uuid;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then
    select c.household_id into v_hh from app.device_bindings b join app.children c on c.id = b.child_id
    where b.device_user_id = v_uid and b.state = 'HIEU_LUC';
  else
    select m.household_id into v_hh from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  end if;
  return jsonb_build_object('household_id', v_hh);
end $$;

-- CHỈ service_role (Edge Function). Lấy hàng chờ gửi của một gia đình kèm token, giữ chỗ (lease) để lần gọi song song không gửi trùng.
-- Hàng quá cũ, hết lượt thử, người nhận không còn quyền hoặc không có token: kết thúc ngay (HUY/LOI), không gửi.
create function app.notify_claim(p_household uuid, p_limit int default 50) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_max   int := private.param_int('notify_max_attempts');
  v_lease int := private.param_int('notify_lease_seconds');
  v_age   int := private.param_int('notify_max_age_hours');
  v_out   jsonb;
begin
  if coalesce((select auth.jwt()) ->> 'role', '') <> 'service_role' then perform app.fail('FORBIDDEN', 'F04-G07', 'Chỉ máy chủ gọi.'); end if;
  if p_household is null then return '[]'::jsonb; end if;

  update app.notifications n set state = 'HUY', last_error_code = 'EXPIRED'
  from app.children c
  where c.id = n.child_id and c.household_id = p_household and n.state = 'CHO_GUI'
    and n.created_at < now() - make_interval(hours => v_age);

  with cand as (
    select n.id, n.type, n.payload_min, n.recipient_kind, n.recipient_id
    from app.notifications n join app.children c on c.id = n.child_id
    where c.household_id = p_household and n.state = 'CHO_GUI' and n.send_after <= now() and n.attempts < v_max
    order by n.created_at
    limit greatest(1, least(coalesce(p_limit, 50), 200))
    for update of n skip locked
  ), toks as (
    select x.id, coalesce(jsonb_agg(t.fcm_token) filter (where t.fcm_token is not null), '[]'::jsonb) as tokens
    from cand x
    left join app.members m on x.recipient_kind = 'member' and m.id = x.recipient_id and m.status = 'DA_THAM_GIA'
    left join app.device_bindings b on x.recipient_kind = 'device' and b.id = x.recipient_id and b.state = 'HIEU_LUC'
    left join private.push_tokens t on (t.member_id = m.id) or (t.binding_id = b.id)
    group by x.id
  ), none as (
    update app.notifications n set state = 'HUY', last_error_code = 'NO_TOKEN'
    from toks where toks.id = n.id and jsonb_array_length(toks.tokens) = 0
    returning n.id
  ), leased as (
    update app.notifications n set attempts = n.attempts + 1, send_after = now() + make_interval(secs => v_lease)
    from toks where toks.id = n.id and jsonb_array_length(toks.tokens) > 0
    returning n.id, n.type, n.payload_min, toks.tokens
  )
  select coalesce(jsonb_agg(jsonb_build_object('notification_id', l.id, 'type', l.type, 'payload', l.payload_min, 'tokens', l.tokens)), '[]'::jsonb)
  into v_out from leased l;
  return v_out;
end $$;

-- CHỈ service_role. p_results: [{notification_id, ok, error_code?, bad_tokens?: [..]}].
-- ok -> DA_GUI. Lỗi -> giữ CHO_GUI để lần sau thử lại; hết lượt thử -> LOI. Token FCM báo không còn hiệu lực thì xóa.
create function app.notify_report(p_results jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_max int := private.param_int('notify_max_attempts');
  v_r   jsonb;
  v_ok  int := 0;
  v_bad int := 0;
begin
  if coalesce((select auth.jwt()) ->> 'role', '') <> 'service_role' then perform app.fail('FORBIDDEN', 'F04-G07', 'Chỉ máy chủ gọi.'); end if;
  if jsonb_typeof(coalesce(p_results, '[]'::jsonb)) <> 'array' then perform app.fail('VALIDATION', 'F04-G07', 'Kết quả không hợp lệ.'); end if;
  for v_r in select * from jsonb_array_elements(coalesce(p_results, '[]'::jsonb)) loop
    if (v_r ->> 'ok')::boolean then
      update app.notifications set state = 'DA_GUI', last_error_code = null
      where id = (v_r ->> 'notification_id')::uuid and state = 'CHO_GUI';
      v_ok := v_ok + 1;
    else
      update app.notifications
         set state = case when attempts >= v_max then 'LOI' else 'CHO_GUI' end,
             last_error_code = left(private.audit_code(coalesce(v_r ->> 'error_code', 'KHAC')), 30),
             send_after = now()
       where id = (v_r ->> 'notification_id')::uuid and state = 'CHO_GUI';
    end if;
    if jsonb_typeof(v_r -> 'bad_tokens') = 'array' then
      delete from private.push_tokens t where t.fcm_token in (select jsonb_array_elements_text(v_r -> 'bad_tokens'));
      v_bad := v_bad + (select jsonb_array_length(v_r -> 'bad_tokens'));
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'sent', v_ok, 'bad_tokens', v_bad);
end $$;

-- ============================================================ quyền gọi
revoke all on function app.push_register(text, text), app.push_unregister(text), app.notify_scope(),
  app.notify_claim(uuid, int), app.notify_report(jsonb) from public, anon, authenticated;
grant execute on function app.push_register(text, text), app.push_unregister(text), app.notify_scope() to authenticated, service_role;
grant execute on function app.notify_claim(uuid, int), app.notify_report(jsonb) to service_role;
revoke all on function app.tg_push_tokens_member(), app.tg_push_tokens_binding() from public, anon, authenticated;

-- ============================================================ purge: xóa token của hộ, của con (khóa ngoại cascade cũng xóa; ghi rõ cho TRIAL-FK)
do $$
declare
  d text;
  a text;
begin
  d := pg_get_functiondef('app.purge_child(uuid, text)'::regprocedure);
  a := 'delete from app.grants t where t.child_id = p_child;';
  if position(a in d) = 0 then raise exception 'purge_child: không thấy đoạn cần sửa'; end if;
  execute replace(d, a, 'delete from private.push_tokens t where t.binding_id in (select b.id from app.device_bindings b where b.child_id = p_child);' || chr(10) || '  ' || a);

  d := pg_get_functiondef('app.purge_household(uuid, text)'::regprocedure);
  a := 'delete from app.grants t where t.child_id in (select c.id from app.children c where c.household_id = p_household);';
  if position(a in d) = 0 then raise exception 'purge_household: không thấy đoạn cần sửa'; end if;
  execute replace(d, a, 'delete from private.push_tokens t where t.member_id in (select m.id from app.members m where m.household_id = p_household)'
    || ' or t.binding_id in (select b.id from app.device_bindings b join app.children c on c.id = b.child_id where c.household_id = p_household);'
    || chr(10) || '  ' || a);
end $$;
