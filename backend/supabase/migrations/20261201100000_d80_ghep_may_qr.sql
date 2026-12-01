-- D-80 (30/11/2026), FamilySpace V1.0 mục 4 (ID-01, DEV-01, DEV-02): ghép máy con bằng QR dùng một lần; mã 6 số giữ làm đường dự phòng.
-- Người soạn: AI, chưa kiểm chứng độc lập.
--
-- Luồng QR (ngược chiều với mã 6 số):
--   Owner (app bố mẹ)   app.pair_qr_create(child[, pin])  -> mã QR thô (trả đúng một lần), hạn ngắn; chỉ lưu HMAC.
--   Máy con (ẩn danh)   app.pair_qr_redeem(token)         -> binding CHO_XAC_NHAN_MAY_CON (hoặc CHO_XAC_MINH như pair_confirm)
--   Máy con             app.pair_pending() / app.pair_accept() như cũ (con vẫn bấm "Đồng ý", AD-11).
--   Owner               app.child_devices(child)          -> danh sách máy đang ghép để chọn máy cần gỡ (DEV-02);
--                       gỡ bằng app.unlink_device(child, pin, epoch, binding) có sẵn (cần Parent PIN).
--
-- Quy tắc:
--   * Chỉ Owner (PRIMARY) của hộ; con có máy riêng; hộ không tạm dừng (access_state 'child.pair' đã xét).
--   * Con đủ `device_max_child` máy: DEVICE_LIMIT khi tạo QR và khi quét (DEV-02: gỡ máy cũ trước).
--   * Parent PIN: như pair_confirm. Chưa có PIN thì phải gửi p_pin (lưu ngay khi tạo QR, vì đây là thao tác của bố mẹ).
--   * Mỗi con chỉ một QR còn hạn: tạo QR mới làm QR cũ HET_HAN. Giới hạn số QR mỗi giờ theo con.
--   * Mã QR 128 bit ngẫu nhiên (base64url, 22 ký tự), chỉ lưu HMAC (khóa pairing_secret, tiền tố 'qr:'). Nội dung QR: 'ppal:pair:v1:<mã>'.
--   * Quét sai (không có, hết hạn, đã dùng) trả CÙNG một lỗi {"ok": false} (HTTP 200) và đếm lần sai theo máy (bảng pair_throttle, scope USER);
--     vượt ngưỡng thì RATE_LIMITED. Máy đã có liên kết hiệu lực: VALIDATION BR-FAM-036 (như pair_code_create).

-- ============================================================ setting
insert into private.settings (key, value_int, grp, status, note) values
  ('pair_qr_ttl_minutes', 10, 'ghep_may', 'CHUA_CHOT', 'D-80, ID-01: hạn của QR ghép máy (phút). V1.0 chỉ nói "thời hạn ngắn"; đề xuất nội bộ 10 phút'),
  ('pair_qr_create_per_hour', 10, 'ghep_may', 'CHUA_CHOT', 'D-80: số QR tối đa tạo cho một con trong một giờ (RATE_LIMITED); đề xuất nội bộ');

-- ============================================================ bảng
create table private.pair_qr_invites (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references app.households (id),
  child_id     uuid not null references app.children (id),
  created_by   uuid not null references app.members (id),
  token_hmac   text not null unique check (token_hmac ~ '^[0-9a-f]{64}$'),
  state        text not null default 'CON_HAN' check (state in ('CON_HAN', 'DA_DUNG', 'HET_HAN')),
  expires_at   timestamptz not null,
  used_by      uuid references auth.users (id) on delete set null,     -- máy con đã quét (người dùng ẩn danh)
  used_at      timestamptz,
  created_at   timestamptz not null default now()
);
create index pair_qr_invites_child_idx on private.pair_qr_invites (child_id, created_at);
create index pair_qr_invites_household_idx on private.pair_qr_invites (household_id);
alter table private.pair_qr_invites enable row level security;
revoke all on private.pair_qr_invites from public, anon, authenticated;
grant all on private.pair_qr_invites to service_role;

create function private.pair_qr_hmac(p_token text) returns text
language sql stable security definer set search_path = '' as $$
  select encode(extensions.hmac(convert_to('qr:' || p_token, 'UTF8'),
                                convert_to(private.secret('pairing_secret'), 'UTF8'), 'sha256'), 'hex')
$$;
revoke all on function private.pair_qr_hmac(text) from public, anon, authenticated;

-- Quét sai: đếm theo máy (scope USER), dùng chung ngưỡng và cửa sổ với nhập mã sai (pair_confirm_*).
create function private.pair_qr_fail(p_device uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_max  int := private.param_int('pair_confirm_max_fails');
  v_win  int := private.param_int('pair_confirm_window_minutes');
  v_lock int := private.param_int('pair_confirm_lock_minutes');
begin
  insert into private.pair_throttle as t (scope, key, failed_count, window_start)
  values ('USER', p_device, 1, now())
  on conflict (scope, key) do update set
    failed_count = case when t.window_start <= now() - make_interval(mins => v_win) then 1 else t.failed_count + 1 end,
    window_start = case when t.window_start <= now() - make_interval(mins => v_win) then now() else t.window_start end,
    locked_until = null;
  update private.pair_throttle t set locked_until = now() + make_interval(mins => v_lock)
  where t.scope = 'USER' and t.key = p_device and t.failed_count >= v_max;
  return jsonb_build_object('ok', false, 'error', jsonb_build_object(
    'code', 'NOT_FOUND', 'rule', 'ID-01', 'message_vi', 'Mã QR không đúng hoặc đã hết hạn. Hãy nhờ bố mẹ tạo mã mới.'));
end $$;
revoke all on function private.pair_qr_fail(uuid) from public, anon, authenticated;

-- ============================================================ app.pair_qr_create (Owner)
create function app.pair_qr_create(p_child uuid, p_pin text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid     uuid := (select auth.uid());
  v_state   text;
  v_child   app.children;
  v_member  app.members;
  v_has_pin boolean;
  v_ttl     int := private.param_int('pair_qr_ttl_minutes');
  v_per_h   int := private.param_int('pair_qr_create_per_hour');
  v_max     int := private.param_int('device_max_child');
  v_token   text;
  v_exp     timestamptz;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'ID-01', 'Máy của con không tạo mã QR ghép máy.'); end if;
  v_state := app.access_state(v_uid, 'child.pair', p_child, null);
  if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, p_child); end if;
  select * into v_child from app.children c where c.id = p_child for update;     -- tuần tự hóa theo con
  select * into v_member from app.members m
  where m.household_id = v_child.household_id and m.user_id = v_uid and m.status = 'DA_THAM_GIA' and m.role = 'PRIMARY';
  if v_member.id is null then perform app.fail('FORBIDDEN', 'ID-01', 'Chỉ Owner của gia đình tạo mã QR ghép máy.'); end if;
  if not v_child.has_device then
    perform app.fail('VALIDATION', 'BR-FAM-037', 'Con chưa có máy riêng. Chưa ghép được.');
  end if;
  if (select count(*) from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC') >= v_max then
    perform app.fail('DEVICE_LIMIT', 'DEV-01', format('Con này đã ghép đủ %s máy. Hãy gỡ một máy cũ trước khi ghép máy mới.', v_max));
  end if;

  v_has_pin := exists (select 1 from private.parent_pins p where p.member_id = v_member.id);
  if not v_has_pin and p_pin is null then
    perform app.fail('VALIDATION', 'FR-01', 'Cần đặt Parent PIN khi ghép lần đầu.');
  end if;
  if v_has_pin and p_pin is not null then
    perform app.fail('VALIDATION', 'FR-01', 'Đã có PIN. Muốn đổi PIN, hãy dùng chức năng đổi PIN.');
  end if;
  if p_pin is not null then perform private.pin_check_format(p_pin); end if;

  if (select count(*) from private.pair_qr_invites i where i.child_id = p_child and i.created_at > now() - interval '1 hour') >= v_per_h then
    perform app.fail('RATE_LIMITED', 'ID-01', 'Tạo mã QR quá nhiều lần. Hãy thử lại sau.');
  end if;

  if p_pin is not null then perform private.pin_store(v_member.id, p_pin); end if;
  update private.pair_qr_invites i set state = 'HET_HAN' where i.child_id = p_child and i.state = 'CON_HAN';
  v_token := translate(rtrim(encode(extensions.gen_random_bytes(16), 'base64'), '='), '+/', '-_');     -- 22 ký tự base64url
  v_exp := now() + make_interval(mins => v_ttl);
  insert into private.pair_qr_invites (household_id, child_id, created_by, token_hmac, expires_at)
  values (v_child.household_id, p_child, v_member.id, private.pair_qr_hmac(v_token), v_exp);

  return jsonb_build_object('ok', true, 'token', v_token, 'payload', 'ppal:pair:v1:' || v_token,
                            'expires_at', v_exp, 'ttl_minutes', v_ttl, 'pin_set', p_pin is not null);
end $$;

-- ============================================================ app.pair_qr_redeem (máy con quét)
create function app.pair_qr_redeem(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid    uuid := (select auth.uid());
  v_until  timestamptz;
  v_inv    private.pair_qr_invites;
  v_child  app.children;
  v_hh     app.households;
  v_other  boolean;
  v_epoch  int;
  v_bstate text;
  v_bid    uuid;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if not app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'ID-01', 'Chỉ máy của con quét mã QR ghép máy.'); end if;
  if exists (select 1 from app.device_bindings b where b.device_user_id = v_uid and b.state = 'HIEU_LUC') then
    perform app.fail('VALIDATION', 'BR-FAM-036', 'Máy này đã ghép. Hãy hủy liên kết trước khi ghép lại.');
  end if;
  select max(t.locked_until) into v_until from private.pair_throttle t
  where t.scope = 'USER' and t.key = v_uid and t.locked_until > now();
  if v_until is not null then
    perform app.fail('RATE_LIMITED', 'ID-01', 'Đã thử quá nhiều lần. Hãy thử lại sau ít phút.');
  end if;

  -- Nhận cả nội dung QR đầy đủ ('ppal:pair:v1:<mã>') hoặc chỉ mã. Sai khuôn vẫn tính một lần sai.
  if p_token is not null then p_token := regexp_replace(btrim(p_token), '^ppal:pair:v1:', ''); end if;
  if p_token is not null and p_token ~ '^[A-Za-z0-9_-]{22}$' then
    select * into v_inv from private.pair_qr_invites i where i.token_hmac = private.pair_qr_hmac(p_token) and i.state = 'CON_HAN' for update;
  end if;
  if v_inv.id is null then return private.pair_qr_fail(v_uid); end if;
  if v_inv.expires_at <= now() then
    update private.pair_qr_invites i set state = 'HET_HAN' where i.id = v_inv.id;
    return private.pair_qr_fail(v_uid);
  end if;

  -- Mã đúng: kiểm lại con, hộ, người tạo (có thể đã đổi từ lúc tạo QR). Các lỗi này raise: không tính là đoán mã.
  select * into v_child from app.children c where c.id = v_inv.child_id for update;
  select * into v_hh from app.households h where h.id = v_child.household_id;
  if v_child.hidden_at is not null or v_hh.hidden_at is not null or not v_child.has_device
     or not exists (select 1 from app.members m where m.id = v_inv.created_by and m.household_id = v_child.household_id
                    and m.role = 'PRIMARY' and m.status = 'DA_THAM_GIA') then
    perform app.fail('NOT_FOUND', 'ID-01', 'Mã QR không còn hiệu lực. Hãy nhờ bố mẹ tạo mã mới.');
  end if;
  if v_hh.state <> 'HOAT_DONG' or v_hh.frozen_at is not null then
    perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng, chưa ghép được.');
  end if;
  if (select count(*) from app.device_bindings b where b.child_id = v_child.id and b.state = 'HIEU_LUC') >= private.param_int('device_max_child') then
    perform app.fail('DEVICE_LIMIT', 'DEV-01', format('Con này đã ghép đủ %s máy. Hãy nhờ bố mẹ gỡ một máy cũ trước.', private.param_int('device_max_child')));
  end if;

  -- Như pair_confirm: máy từng ghép hiệu lực ở hộ khác thì CHO_XAC_MINH (không quyền gì); hủy yêu cầu chờ cũ; epoch mới.
  v_other := exists (
    select 1 from app.device_bindings b join app.children c on c.id = b.child_id
    where b.device_user_id = v_uid and b.paired_at is not null
      and b.state in ('HIEU_LUC', 'DA_HUY') and c.household_id <> v_child.household_id);
  update app.device_bindings b set state = 'DA_HUY', revoked_at = now(), revoke_reason = 'THAY_THE'
  where b.state in ('CHO_XAC_NHAN_MAY_CON', 'CHO_XAC_MINH') and (b.child_id = v_child.id or b.device_user_id = v_uid);
  select coalesce(max(b.epoch), 0) + 1 into v_epoch from app.device_bindings b where b.child_id = v_child.id;
  v_bstate := case when v_other then 'CHO_XAC_MINH' else 'CHO_XAC_NHAN_MAY_CON' end;
  insert into app.device_bindings (child_id, device_user_id, epoch, state, paired_by_member_id)
  values (v_child.id, v_uid, v_epoch, v_bstate, v_inv.created_by)
  returning id into v_bid;

  update private.pair_qr_invites i set state = 'DA_DUNG', used_by = v_uid, used_at = now() where i.id = v_inv.id;
  update private.pairing_codes c set state = 'HET_HAN' where c.device_user_id = v_uid and c.state = 'CON_HAN';     -- mã 6 số đang chờ của máy này không còn cần
  delete from private.pair_throttle t where t.scope = 'USER' and t.key = v_uid;
  return jsonb_build_object('ok', true, 'binding_id', v_bid, 'state', v_bstate, 'epoch', v_epoch);
end $$;

-- ============================================================ app.child_devices (Owner chọn máy cần gỡ, DEV-02)
create function app.child_devices(p_child uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_state text;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'DEV-02', 'Chỉ bố mẹ xem danh sách máy của con.'); end if;
  v_state := app.access_state(v_uid, 'child.pair', p_child, null);
  if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, p_child); end if;
  return jsonb_build_object('ok', true, 'child_id', p_child, 'device_max', private.param_int('device_max_child'),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('binding_id', b.id, 'epoch', b.epoch, 'paired_at', b.paired_at) order by b.paired_at, b.id)
                         from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC'), '[]'::jsonb));
end $$;

revoke all on function app.pair_qr_create(uuid, text), app.pair_qr_redeem(text), app.child_devices(uuid) from public, anon, authenticated;
grant execute on function app.pair_qr_create(uuid, text), app.pair_qr_redeem(text), app.child_devices(uuid) to authenticated;

-- ============================================================ purge: xóa QR của hộ / của con (có đếm vào bằng chứng)
-- Sửa thân hàm hiện có bằng thay chuỗi; không khớp thì dừng migration (không âm thầm bỏ qua).
do $p$
declare d text; n text;
begin
  d := pg_get_functiondef('app.purge_household(uuid, text)'::regprocedure);
  n := replace(d, $f$  delete from private.pairing_codes t where t.device_user_id = any (v_del);$f$,
$t$  delete from private.pair_qr_invites t where t.household_id = p_household;
  get diagnostics v_n = row_count; v_counts := v_counts || jsonb_build_object('private.pair_qr_invites', v_n);
  delete from private.pairing_codes t where t.device_user_id = any (v_del);$t$);
  if n = d then raise exception 'D-80: không sửa được purge_household'; end if;
  execute n;

  d := pg_get_functiondef('app.purge_child(uuid, text)'::regprocedure);
  n := replace(d, $f$  delete from private.pairing_codes t where t.device_user_id = any (v_del);$f$,
$t$  delete from private.pair_qr_invites t where t.child_id = p_child;
  get diagnostics v_n = row_count; v_counts := v_counts || jsonb_build_object('private.pair_qr_invites', v_n);
  delete from private.pairing_codes t where t.device_user_id = any (v_del);$t$);
  if n = d then raise exception 'D-80: không sửa được purge_child'; end if;
  execute n;
end $p$;
