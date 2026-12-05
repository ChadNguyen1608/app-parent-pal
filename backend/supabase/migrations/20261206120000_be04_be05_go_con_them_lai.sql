-- BE-04, BE-05 (D-88, chủ sản phẩm 06/12/2026): gỡ con khỏi FamilySpace và thêm lại.
-- Người soạn: AI, chưa kiểm chứng độc lập. Căn cứ: FamilySpace V1.0 mục 1 (Remove Child, Reactivate), LIC-03, D-77, D-80.
--
--   * Gỡ (Owner): con ẩn khỏi gia đình (hidden_reason GO_KHOI_GIA_DINH), Seat trống; Child License về Pool,
--     HẠN KHÔNG ĐỔI (kể cả không dùng) và giữ mốc cooldown (trigger children_release_license, LIC-03).
--     Mọi máy của con bị thu hồi (revoke_reason GO_KHOI_GIA_DINH): máy con xóa dữ liệu trên máy. Dữ liệu chỉ còn ở máy chủ, phía bố mẹ.
--     Đề xuất đang chờ của con bị hủy.
--   * Giữ hồ sơ, cài đặt, lịch của con trên máy chủ để thêm lại KHÔNG phải nhập lại hồ sơ.
--   * Thêm lại (Owner): khi gia đình còn Seat trống theo gói; con về trạng thái Free (chưa có license), máy con ghép lại từ đầu.
--   * Khác "xóa hồ sơ con" (deletion_request HO_SO_CON): xóa thật sau thời hạn, không thêm lại được.

insert into private.audit_events (event_code, allowed_meta_keys, note) values
  ('child.restored', '{}', 'BE-05: Owner thêm lại con đã gỡ khỏi gia đình');

-- ============================================================ BE-04: gỡ con
create function app.child_remove(p_child uuid, p_confirm boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_state text;
  v_c     app.children;
  v_lic   uuid;
  v_n     int;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  select * into v_c from app.children c where c.id = p_child;
  -- Gửi lặp: con đã gỡ và người gọi là Owner của gia đình đó.
  if v_c.hidden_reason = 'GO_KHOI_GIA_DINH' and v_c.state = 'HOAT_DONG' and exists (
       select 1 from app.members m where m.household_id = v_c.household_id and m.user_id = v_uid and m.role = 'PRIMARY' and m.status = 'DA_THAM_GIA') then
    return jsonb_build_object('ok', true, 'replay', true, 'child_id', p_child, 'bindings_revoked', 0, 'license_id', null);
  end if;
  v_state := app.access_state(v_uid, 'child.delete', p_child, null);
  if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, p_child); end if;
  if p_confirm is distinct from true then
    perform app.fail('VALIDATION', 'BE-04', 'Cần xác nhận lần hai để gỡ con khỏi gia đình.');
  end if;

  perform 1 from app.households h where h.id = v_c.household_id for update;
  select l.id into v_lic from app.licenses l where l.child_id = p_child and l.kind = 'CHILD';
  update app.children set hidden_at = now(), hidden_reason = 'GO_KHOI_GIA_DINH' where id = p_child;   -- trigger trả license về Pool
  update app.device_bindings
     set state = 'DA_HUY', revoked_at = now(), revoke_reason = 'GO_KHOI_GIA_DINH', epoch = epoch + 1
   where child_id = p_child and state in ('CHO_XAC_NHAN_MAY_CON', 'HIEU_LUC', 'CHO_XAC_MINH');
  get diagnostics v_n = row_count;
  update private.child_proposals set state = 'DA_HUY' where child_id = p_child and state = 'CHO_DUYET';
  return jsonb_build_object('ok', true, 'replay', false, 'child_id', p_child, 'bindings_revoked', v_n, 'license_id', v_lic);
end $$;

-- ============================================================ BE-05: danh sách con đã gỡ (Owner)
create function app.children_removed() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_m   app.members;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  select m.* into v_m from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA' and m.role = 'PRIMARY';
  if v_m.id is null or app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'BE-05', 'Chỉ Owner xem con đã gỡ.'); end if;
  return jsonb_build_object('ok', true, 'capacity', private.capacity(v_m.household_id), 'items', coalesce((
    select jsonb_agg(jsonb_build_object('child_id', c.id, 'call_name', c.call_name, 'grade', c.grade, 'age_years', c.age_years,
             'has_device', c.has_device, 'removed_at', c.hidden_at,
             'has_schedule', exists (select 1 from app.schedule_state s where s.child_id = c.id and s.effective_version_id is not null))
           order by c.hidden_at desc)
    from app.children c
    where c.household_id = v_m.household_id and c.hidden_reason = 'GO_KHOI_GIA_DINH' and c.hidden_at is not null and c.state = 'HOAT_DONG'), '[]'::jsonb));
end $$;

-- ============================================================ BE-05: thêm lại
create function app.child_restore(p_child uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_c     app.children;
  v_state text;
  v_cap   jsonb;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  select * into v_c from app.children c where c.id = p_child;
  if v_c.id is null or app.is_anonymous_caller() or not exists (
       select 1 from app.members m where m.household_id = v_c.household_id and m.user_id = v_uid and m.status = 'DA_THAM_GIA') then
    perform app.fail('NOT_FOUND');
  end if;
  if v_c.hidden_at is null then return app.child_json(p_child) || jsonb_build_object('ok', true, 'replay', true); end if;
  if v_c.hidden_reason is distinct from 'GO_KHOI_GIA_DINH' or v_c.state <> 'HOAT_DONG' then perform app.fail('NOT_FOUND'); end if;
  v_state := app.household_access_state(v_uid, 'child.create', v_c.household_id);
  if v_state <> 'ALLOW' then perform app.reject_household(v_uid, v_state, v_c.household_id); end if;

  perform 1 from app.households h where h.id = v_c.household_id for update;
  v_cap := private.capacity(v_c.household_id);
  if (v_cap ->> 'child_used')::int >= (v_cap ->> 'child_max')::int then
    perform app.fail('PLAN_REQUIRED', 'FS-CAP.child',
      format('Gói hiện tại của gia đình có tối đa %s con. Gỡ bớt con hoặc cần Owner License còn hạn để thêm lại.', v_cap ->> 'child_max'));
  end if;
  update app.children set hidden_at = null, hidden_reason = null where id = p_child;
  perform private.audit_write_auto(v_c.household_id, 'child.restored', 'child:' || p_child);
  return app.child_json(p_child) || jsonb_build_object('ok', true, 'replay', false);
end $$;

revoke all on function app.child_remove(uuid, boolean), app.children_removed(), app.child_restore(uuid) from public, anon;
grant execute on function app.child_remove(uuid, boolean), app.children_removed(), app.child_restore(uuid) to authenticated, service_role;
