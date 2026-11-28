-- D-69 x D-72 (28/11/2026): app.my_plan trả `pal_questions_left` là số lượt hỏi Pal còn lại trong ngày (giờ VN) theo gói hiệu lực
-- (FREE 5, TRIAL 20, PREMIUM 100 mặc định; TRIAL hết hạn tính FREE). Chép nguyên my_plan của D-74, chỉ đổi dòng này (trước là null).
-- Số này chỉ đếm hạn mức theo ngày; trạng thái khác (tắt, khóa, chưa đồng ý) xem app.pal_quota. Người soạn: AI, chưa kiểm chứng độc lập.
-- Quy tắc D-72: gói FREE được hỏi Pal (gợi ý hoạt động theo đặc điểm con); lịch cụ thể theo giờ chỉ có ở gói dùng thử/PREMIUM (xem system prompt pal-chat).

create or replace function app.my_plan() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid  uuid := (select auth.uid());
  v_hh   uuid;
  v_tier text;
  v_p    app.household_plans;
  v_pmax int := private.param_int('trial_plans_max');
  v_emax int := private.param_int('trial_edits_max');
  v_kids jsonb;
  v_pal  jsonb;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'D-68', 'Chỉ người lớn trong gia đình xem gói.'); end if;
  select m.household_id into v_hh from app.members m where m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  if v_hh is null then perform app.fail('FORBIDDEN', 'D-68', 'Chỉ người lớn trong gia đình xem gói.'); end if;
  v_tier := private.plan_tier(v_hh);
  select * into v_p from app.household_plans p where p.household_id = v_hh;
  v_pal := private.pal_state(v_uid);
  select coalesce(jsonb_agg(jsonb_build_object('child_id', c.id, 'plans_used', u.plans_used, 'edits_used', u.edits_used,
           'edits_left', case v_tier when 'PREMIUM' then null when 'TRIAL' then greatest(0, v_emax - u.edits_used) else 0 end)
           order by c.created_at, c.id), '[]'::jsonb)
    into v_kids
  from app.children c cross join lateral private.plan_child_usage(c.id) u
  where c.household_id = v_hh and c.hidden_at is null and app.access_state(v_uid, 'child.view', c.id, null) = 'ALLOW';
  return jsonb_build_object('ok', true, 'tier', v_tier,
    'expired', coalesce(v_p.tier = 'TRIAL', false) and v_tier = 'FREE',
    'plans_max', case v_tier when 'PREMIUM' then null when 'TRIAL' then v_pmax else 0 end,
    'edits_max', case v_tier when 'PREMIUM' then null when 'TRIAL' then v_emax else 0 end,
    'children', v_kids,
    'pal_questions_left', (v_pal -> 'remaining'),
    'trial_ends_at', case when v_tier = 'TRIAL' then v_p.trial_ends_at end,
    'trial_available', v_tier = 'FREE' and (v_p.household_id is null or (v_p.trial_started_at is null and not v_p.had_premium)),
    'trial_days', private.param_int('trial_days'),
    'device_keys', private.device_keys(v_hh),
    'device_keys_used', private.device_keys_used(v_hh));
end $$;

revoke all on function app.my_plan() from public, anon, authenticated;
grant execute on function app.my_plan() to authenticated;
