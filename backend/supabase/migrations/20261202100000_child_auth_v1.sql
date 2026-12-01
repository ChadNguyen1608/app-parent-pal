-- Child App Authentication & Device Management Rules V1.0 (chủ sản phẩm chốt 02/12/2026, D-83).
-- Người soạn: AI, chưa kiểm chứng độc lập.
--
-- 1. DEC-10: số máy tối đa theo gói CỦA CON: Free 1 máy, có Child License còn hạn (trả phí hoặc dùng thử) 2 máy.
--    Hạ gói KHÔNG thu hồi máy đang ghép (mục 9 của tài liệu: Downgrade License -> thu hồi thiết bị: Không); chỉ chặn ghép thêm
--    khi số máy đang ghép >= mức mới. Setting cũ device_max_child giữ làm mức của gói trả phí (đổi tên ghi chú), thêm device_max_child_free.
-- 2. Mục 6: thông tin máy cho Owner chọn máy cần gỡ: tên mẫu máy (không lưu tên máy do người dùng đặt, vì hay chứa tên thật của trẻ),
--    hệ điều hành, phiên bản hệ điều hành, phiên bản app, lần dùng gần nhất. Máy con tự báo qua app.device_report.

-- ============================================================ 1. giới hạn máy theo gói của con
update private.settings set note = 'DEV-01, DEC-10 (D-83): số máy tối đa của một Child có Child License còn hạn (trả phí hoặc dùng thử)'
where key = 'device_max_child';
insert into private.settings (key, value_int, grp, status, note) values
  ('device_max_child_free', 1, 'thiet_bi', 'DA_CHOT', 'DEV-01, DEC-10 (D-83): số máy tối đa của một Child ở gói Free');

create function private.device_max_for_child(p_child uuid) returns int
language sql stable security definer set search_path = '' as $$
  select case when private.child_tier(p_child) = 'SUBSCRIBED' then private.param_int('device_max_child')
              else private.param_int('device_max_child_free') end
$$;
revoke all on function private.device_max_for_child(uuid) from public, anon, authenticated;

-- Thay mức chung bằng mức theo con trong các hàm ghép máy. Sửa thân hàm bằng thay chuỗi; không khớp thì dừng migration.
do $p$
declare
  r record; d text; n text;
begin
  for r in select * from (values
      ('app.pair_confirm(uuid, text, text)', 'p_child'),
      ('app.pair_accept()', 'v_b.child_id'),
      ('app.pair_qr_create(uuid, text)', 'p_child'),
      ('app.pair_qr_redeem(text)', 'v_child.id')) v(fn, child_expr)
  loop
    d := pg_get_functiondef(r.fn::regprocedure);
    n := replace(d, $f$private.param_int('device_max_child')$f$, format('private.device_max_for_child(%s)', r.child_expr));
    if n = d then raise exception 'D-83: không sửa được %', r.fn; end if;
    execute n;
  end loop;

  -- my_space: mỗi con có device_max riêng; device_max_child ở gốc giữ nghĩa mức của gói trả phí (để app cũ không vỡ).
  d := pg_get_functiondef('app.my_space()'::regprocedure);
  n := replace(d, $f$jsonb_build_object('child_id', c.id, 'tier', private.child_tier(c.id),$f$,
                  $f$jsonb_build_object('child_id', c.id, 'tier', private.child_tier(c.id), 'device_max', private.device_max_for_child(c.id),$f$);
  if n = d then raise exception 'D-83: không sửa được my_space'; end if;
  execute n;
end $p$;

-- ============================================================ 2. thông tin máy (mục 6)
alter table app.device_bindings
  add column device_model    text check (device_model is null or char_length(device_model) between 1 and 60),
  add column os_name         text check (os_name is null or char_length(os_name) between 1 and 20),
  add column os_version      text check (os_version is null or char_length(os_version) between 1 and 20),
  add column app_version     text check (app_version is null or char_length(app_version) between 1 and 20),
  add column last_active_at  timestamptz;

-- Chuẩn hóa một trường do máy báo: bỏ ký tự điều khiển, gộp khoảng trắng, cắt độ dài; rỗng thành null.
create function private.device_text(p text, p_max int) returns text
language sql immutable set search_path = '' as $$
  select nullif(left(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g')), p_max), '')
$$;
revoke all on function private.device_text(text, int) from public, anon, authenticated;

-- Máy con báo thông tin máy và "đang dùng". Gọi khi mở app (app tự giãn cách). Máy chủ chỉ ghi lần dùng gần nhất tối đa 10 phút một lần.
create function app.device_report(p_model text, p_os_name text, p_os_version text, p_app_version text, p_binding_epoch int default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_b   app.device_bindings;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if not app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'DEV-02', 'Chỉ máy của con báo thông tin máy.'); end if;
  select * into v_b from app.device_bindings b where b.device_user_id = v_uid and b.state = 'HIEU_LUC' for update;
  if not found then perform app.fail('NOT_FOUND', 'RMV-05', 'Máy này không còn được ghép.'); end if;
  if p_binding_epoch is not null and p_binding_epoch <> v_b.epoch then
    perform app.fail('CONFLICT_REV', 'RMV-05', 'Máy này không còn là máy đã ghép.');
  end if;
  update app.device_bindings b set
    device_model = coalesce(private.device_text(p_model, 60), b.device_model),
    os_name = coalesce(private.device_text(p_os_name, 20), b.os_name),
    os_version = coalesce(private.device_text(p_os_version, 20), b.os_version),
    app_version = coalesce(private.device_text(p_app_version, 20), b.app_version),
    last_active_at = case when b.last_active_at is null or b.last_active_at < now() - interval '10 minutes' then now() else b.last_active_at end
  where b.id = v_b.id;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function app.device_report(text, text, text, text, int) from public, anon, authenticated;
grant execute on function app.device_report(text, text, text, text, int) to authenticated;

-- child_devices trả thêm thông tin máy (viết lại cả hàm; mức máy theo con).
create or replace function app.child_devices(p_child uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_state text;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'DEV-02', 'Chỉ bố mẹ xem danh sách máy của con.'); end if;
  v_state := app.access_state(v_uid, 'child.pair', p_child, null);
  if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, p_child); end if;
  return jsonb_build_object('ok', true, 'child_id', p_child, 'device_max', private.device_max_for_child(p_child),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('binding_id', b.id, 'epoch', b.epoch, 'paired_at', b.paired_at,
                                  'device_model', b.device_model, 'os_name', b.os_name, 'os_version', b.os_version,
                                  'app_version', b.app_version, 'last_active_at', b.last_active_at) order by b.paired_at, b.id)
                         from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC'), '[]'::jsonb));
end $$;
