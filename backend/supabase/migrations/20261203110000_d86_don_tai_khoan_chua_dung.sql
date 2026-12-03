-- D-86 (03/12/2026): dọn tài khoản đăng nhập không dùng tới. Người soạn: AI, chưa kiểm chứng độc lập.
-- Chủ sản phẩm duyệt hai con số (03/12/2026):
--   * Người lớn đăng ký mà chưa nhập đúng OTP (email_confirmed_at rỗng) quá 24 giờ: xóa bản ghi đăng nhập (V1.1 ID-P04).
--   * Máy con có định danh ẩn danh nhưng chưa từng ghép (không có dòng device_bindings nào) quá 7 ngày: xóa (V1.1 ID-C05, AUTH-TR-10).
-- Chỉ xóa người dùng không dính dữ liệu nào của app: không là thành viên (mọi trạng thái), chưa đồng ý điều khoản, chưa từng ghép.
-- Chạy trong private.job_daily. Tắt được bằng purge_delete_auth_users = 0 (khi đó chỉ đếm, không xóa).

insert into private.settings (key, value_int, grp, status, note) values
  ('auth_unverified_purge_hours', 24, 'vong_doi', 'DA_CHOT', 'D-86: xóa tài khoản người lớn chưa nhập đúng OTP sau số giờ này'),
  ('anon_unpaired_purge_days', 7, 'vong_doi', 'DA_CHOT', 'D-86: xóa định danh ẩn danh của máy con chưa từng ghép sau số ngày này');

create function private.job_auth_cleanup(p_now timestamptz default clock_timestamp()) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_drop  boolean := private.param_int('purge_delete_auth_users') = 1;
  v_adult uuid[];
  v_anon  uuid[];
begin
  select coalesce(array_agg(u.id), '{}') into v_adult from auth.users u
  where not u.is_anonymous and u.email_confirmed_at is null
    and u.created_at < p_now - make_interval(hours => private.param_int('auth_unverified_purge_hours'))
    and not exists (select 1 from app.members m where m.user_id = u.id)
    and not exists (select 1 from app.terms_acceptances t where t.user_id = u.id);

  select coalesce(array_agg(u.id), '{}') into v_anon from auth.users u
  where u.is_anonymous
    and u.created_at < p_now - make_interval(days => private.param_int('anon_unpaired_purge_days'))
    and not exists (select 1 from app.device_bindings b where b.device_user_id = u.id)
    and not exists (select 1 from app.members m where m.user_id = u.id);

  if v_drop then
    delete from private.pairing_codes c where c.device_user_id = any (v_anon);
    delete from private.pair_throttle t where t.scope = 'USER' and t.key = any (v_adult || v_anon);
    delete from auth.users u where u.id = any (v_adult || v_anon);
  end if;
  return jsonb_build_object('unverified_adults', cardinality(v_adult), 'unpaired_devices', cardinality(v_anon), 'deleted', v_drop);
end $$;
revoke all on function private.job_auth_cleanup(timestamptz) from public, anon, authenticated;
grant execute on function private.job_auth_cleanup(timestamptz) to service_role;

do $$
declare
  d text;
begin
  d := pg_get_functiondef('private.job_daily(timestamptz)'::regprocedure);
  if position($f$'plan_expiry', private.job_plan_expiry(p_now))$f$ in d) = 0 then raise exception 'job_daily: không thấy đoạn cần sửa'; end if;
  execute replace(d, $f$'plan_expiry', private.job_plan_expiry(p_now))$f$,
                     $f$'plan_expiry', private.job_plan_expiry(p_now), 'auth_cleanup', private.job_auth_cleanup(p_now))$f$);
end $$;
