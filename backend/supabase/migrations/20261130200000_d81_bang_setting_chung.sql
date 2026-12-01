-- D-81 (30/11/2026): MỘT bảng setting chung cho mọi tham số chỉnh được (thay private.params và private.terms_version).
-- Người soạn: AI, chưa kiểm chứng độc lập. KHÔNG áp lên đám mây.
--
-- Thiết kế:
--   * private.settings (key, value_int, value_text, grp, status, note, updated_at). Một khóa có kiểu số (value_int) HOẶC chữ (value_text).
--     `grp` chia nhóm cho dễ tìm: ghep_may, pin, pal, goi, license, thiet_bi, dieu_khoan, vong_doi, thu_noi_bo, khac.
--     status CHUA_CHOT | DA_CHOT như cũ. Chủ sản phẩm chỉnh bằng SQL editor (update private.settings ...) hoặc app.setting_set (chỉ hệ thống).
--   * private.params đổi tên thành private.settings (dữ liệu cũ được giữ nguyên). private.param_int đọc từ bảng mới, giữ nguyên chữ ký
--     nên mọi hàm cũ không đổi. Không có view tương thích: hai hàm còn ghi vào private.params (pal_check_usage, pal_set_enabled) được tạo lại.
--   * private.terms_version (một dòng) gộp vào khóa 'terms_version' (value_text); private.terms_current_version đọc từ đây.
--   * Pal theo D-81: lượt hỏi mỗi ngày FREE 10, TRIAL 20, SUBSCRIBED 30 (DA_CHOT); trần token mỗi ngày mỗi hộ 30k/60k/90k (CHUA_CHOT).
--     Bỏ tự khóa theo từng hộ khi đột biến (chỉ ghi cảnh báo, mỗi ngày một dòng). GIỮ tự tắt toàn hệ thống khi vượt ngưỡng token 1 giờ.
--     Khóa tay (private.pal_locks) và app.pal_unlock vẫn còn cho chủ sản phẩm.

alter table private.params rename to settings;
alter table private.settings rename constraint params_pkey to settings_pkey;
alter table private.settings
  add column value_text text,
  add column grp        text not null default 'khac',
  add column updated_at timestamptz not null default now();
alter table private.settings alter column value_int drop not null;
alter table private.settings
  add constraint settings_has_value check (value_int is not null or value_text is not null),
  add constraint settings_one_kind  check (value_int is null or value_text is null),
  add constraint settings_key_fmt   check (key ~ '^[a-z][a-z0-9_]{1,63}$'),
  add constraint settings_grp_fmt   check (grp in ('ghep_may', 'pin', 'pal', 'goi', 'license', 'thiet_bi', 'dieu_khoan', 'vong_doi', 'thu_noi_bo', 'khac')),
  add constraint settings_terms_fmt check (key <> 'terms_version' or (value_text ~ '^[A-Za-z0-9_.:-]{1,40}$' and value_text !~ '^[0-9]{4,}$'));
comment on table private.settings is 'D-81: mọi tham số chỉnh được (số hoặc chữ). Chỉnh bằng SQL editor hoặc app.setting_set (service_role).';

update private.settings set grp = case
  when key like 'pair\_%' then 'ghep_may'
  when key like 'pin\_%' then 'pin'
  when key like 'pal\_%' or key like 'ai\_%' then 'pal'
  when key in ('trial_days', 'trial_plans_max', 'trial_edits_max', 'trial_device_keys') then 'goi'
  when key like 'trial\_%' then 'thu_noi_bo'
  when key in ('freeze_idle_days', 'withdraw_confirm_ttl_minutes', 'purge_delete_auth_users') then 'vong_doi'
  else 'khac' end;

create function private.tg_settings_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger settings_touch before update on private.settings
  for each row execute function private.tg_settings_touch();
revoke all on function private.tg_settings_touch() from public, anon, authenticated;

create or replace function private.param_int(p_key text) returns int
language plpgsql stable security definer set search_path = '' as $$
declare
  v int;
begin
  select p.value_int into v from private.settings p where p.key = p_key;
  if v is null then
    raise exception using errcode = 'PT500', message = 'INTERNAL', detail = 'param_missing:' || p_key,
      hint = 'Thiếu tham số cấu hình.';
  end if;
  return v;
end $$;

create function private.setting_text(p_key text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare
  v text;
begin
  select p.value_text into v from private.settings p where p.key = p_key;
  if v is null then
    raise exception using errcode = 'PT500', message = 'INTERNAL', detail = 'param_missing:' || p_key,
      hint = 'Thiếu tham số cấu hình.';
  end if;
  return v;
end $$;
revoke all on function private.setting_text(text) from public, anon, authenticated;

-- Hàm đặt giá trị (chỉ hệ thống). Khóa phải có sẵn; khóa số chỉ nhận p_int, khóa chữ chỉ nhận p_text.
create function app.setting_set(p_key text, p_int int default null, p_text text default null,
                                p_status text default null, p_note text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_old private.settings;
  v_new private.settings;
begin
  perform private.require_system();
  select * into v_old from private.settings s where s.key = p_key for update;
  if not found then perform app.fail('NOT_FOUND', 'D-81', 'Không có tham số này.'); end if;
  if p_status is not null and p_status not in ('CHUA_CHOT', 'DA_CHOT') then perform app.fail('VALIDATION', 'D-81', 'Trạng thái không hợp lệ.'); end if;
  if v_old.value_int is not null and (p_int is null or p_text is not null) then perform app.fail('VALIDATION', 'D-81', 'Tham số này là số.'); end if;
  if v_old.value_text is not null and (p_text is null or p_int is not null) then perform app.fail('VALIDATION', 'D-81', 'Tham số này là chữ.'); end if;
  begin
    update private.settings s set value_int = coalesce(p_int, s.value_int), value_text = coalesce(p_text, s.value_text),
           status = coalesce(p_status, s.status), note = coalesce(p_note, s.note)
     where s.key = p_key returning * into v_new;
  exception when check_violation then
    perform app.fail('VALIDATION', 'D-81', 'Giá trị không hợp lệ.');
  end;
  return jsonb_build_object('ok', true, 'key', p_key, 'old', coalesce(v_old.value_int::text, v_old.value_text),
                            'new', coalesce(v_new.value_int::text, v_new.value_text), 'status', v_new.status);
end $$;
revoke all on function app.setting_set(text, int, text, text, text) from public, anon, authenticated;
grant execute on function app.setting_set(text, int, text, text, text) to service_role;

-- ============================================================ gộp phiên bản điều khoản (D-76)
insert into private.settings (key, value_text, grp, status, note)
select 'terms_version', t.version, 'dieu_khoan', t.status, t.note from private.terms_version t where t.id;
drop function private.terms_current_version();
drop table private.terms_version;
create function private.terms_current_version() returns text
language sql stable security definer set search_path = '' as $$
  select private.setting_text('terms_version')
$$;
revoke all on function private.terms_current_version() from public, anon, authenticated;

-- ============================================================ Pal theo D-81
update private.settings set value_int = 10, status = 'DA_CHOT',
  note = 'D-81: số lượt hỏi Pal mỗi ngày (giờ VN) mỗi hộ, Owner gói FREE' where key = 'pal_questions_per_day_free';
update private.settings set value_int = 20, status = 'DA_CHOT',
  note = 'D-81: như trên, gói TRIAL (Owner License dùng thử còn hạn)' where key = 'pal_questions_per_day_trial';
insert into private.settings (key, value_int, grp, status, note)
select 'pal_questions_per_day_subscribed', 30, 'pal', 'DA_CHOT', 'D-81: như trên, gói SUBSCRIBED (Owner License trả phí hoặc cấp tay còn hạn)';
delete from private.settings where key = 'pal_questions_per_day_premium';
insert into private.settings (key, value_int, grp, status, note) values
  ('pal_tokens_per_day_free', 30000, 'pal', 'CHUA_CHOT', 'D-81: trần token (vào + ra) mỗi ngày giờ VN mỗi hộ, FREE. Chờ chủ sản phẩm chốt'),
  ('pal_tokens_per_day_trial', 60000, 'pal', 'CHUA_CHOT', 'D-81: như trên, TRIAL'),
  ('pal_tokens_per_day_subscribed', 90000, 'pal', 'CHUA_CHOT', 'D-81: như trên, SUBSCRIBED');
delete from private.settings where key = 'pal_household_tokens_per_day';
update private.settings set note = 'Theo dõi token: hộ có token 1 giờ gần nhất > hệ số này x trung bình giờ của chính hộ trong 7 ngày thì ghi CẢNH BÁO (D-81: không còn tự khóa hộ)'
 where key = 'pal_spike_factor';

create or replace function private.pal_limit(p_tier text) returns int
language sql stable security definer set search_path = '' as $$
  select case p_tier
    when 'FREE'  then private.param_int('pal_questions_per_day_free')
    when 'TRIAL' then private.param_int('pal_questions_per_day_trial')
    else private.param_int('pal_questions_per_day_subscribed')
  end
$$;

create function private.pal_token_cap(p_tier text) returns int
language sql stable security definer set search_path = '' as $$
  select case p_tier
    when 'FREE'  then private.param_int('pal_tokens_per_day_free')
    when 'TRIAL' then private.param_int('pal_tokens_per_day_trial')
    else private.param_int('pal_tokens_per_day_subscribed')
  end
$$;
revoke all on function private.pal_token_cap(text) from public, anon, authenticated;

create or replace function private.pal_state(p_uid uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_m     app.members;
  v_h     app.households;
  v_tier  text;
  v_limit int;
  v_used  int;
  v_state text;
  v_kids  uuid[];
  v_day0  timestamptz := private.vn_day_start();
  v_htok  bigint;
  v_stok  bigint;
  v_rate  int;
begin
  select m.* into v_m from app.members m where m.user_id = p_uid and m.status = 'DA_THAM_GIA';
  if v_m.id is null then return jsonb_build_object('state', 'NO_HOUSEHOLD'); end if;
  select h.* into v_h from app.households h where h.id = v_m.household_id and h.hidden_at is null;
  if v_h.id is null then return jsonb_build_object('state', 'NO_HOUSEHOLD'); end if;

  v_tier := private.household_tier(v_h.id);
  v_limit := private.pal_limit(v_tier);
  select count(*)::int into v_used from app.pal_messages x
   where x.household_id = v_h.id and x.role = 'user' and x.counted and x.created_at >= v_day0;
  select count(*)::int into v_rate from app.pal_messages x
   where x.member_id = v_m.id and x.role = 'user' and x.created_at >= clock_timestamp() - interval '1 minute';
  select coalesce(sum(u.input_tokens + u.output_tokens), 0) into v_htok from private.ai_usage u where u.household_id = v_h.id and u.at >= v_day0;
  select coalesce(sum(u.input_tokens + u.output_tokens), 0) into v_stok from private.ai_usage u where u.at >= v_day0;
  select coalesce(array_agg(c.id order by c.created_at, c.id), '{}') into v_kids from app.children c
   where c.household_id = v_h.id and c.hidden_at is null and c.state = 'HOAT_DONG'
     and app.access_state(p_uid, 'child.view', c.id, 'MD-LICH') = 'ALLOW';

  v_state := case
    when private.param_int('pal_enabled') <> 1 then 'OFF'
    when exists (select 1 from private.pal_locks l where l.household_id = v_h.id) then 'LOCKED'
    when v_h.state <> 'HOAT_DONG' or v_h.frozen_at is not null then 'FROZEN'
    when cardinality(v_kids) = 0 then 'NO_CONSENT'
    when v_stok >= private.param_int('pal_system_tokens_per_day') then 'BUSY'
    when v_htok >= private.pal_token_cap(v_tier) then 'TOKENS'
    when v_used >= v_limit then 'QUOTA'
    when v_rate >= private.param_int('pal_max_per_minute') then 'RATE'
    else 'OK' end;
  return jsonb_build_object('state', v_state, 'tier', v_tier, 'limit', v_limit, 'used', v_used,
    'remaining', greatest(v_limit - v_used, 0), 'household_id', v_h.id, 'member_id', v_m.id, 'child_ids', to_jsonb(v_kids),
    'tokens_today', v_htok, 'tokens_cap', private.pal_token_cap(v_tier),
    'system_tokens_today', v_stok, 'system_budget', private.param_int('pal_system_tokens_per_day'),
    'max_output_tokens', private.param_int('pal_max_output_tokens'), 'max_question_chars', private.param_int('pal_max_question_chars'));
end $$;

create or replace function private.pal_check_usage(p_household uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_day0   timestamptz := private.vn_day_start();
  v_h1     bigint;
  v_avg    numeric;
  v_sys1   bigint;
  v_hday   bigint;
  v_sday   bigint;
  v_cap    int := private.pal_token_cap(private.household_tier(p_household));
  v_budget int := private.param_int('pal_system_tokens_per_day');
  v_soft   int := private.param_int('pal_soft_warn_pct');
  v_factor int := private.param_int('pal_spike_factor');
  v_floor  int := private.param_int('pal_spike_floor_tokens_per_hour');
begin
  select coalesce(sum(u.input_tokens + u.output_tokens), 0) into v_h1 from private.ai_usage u
   where u.household_id = p_household and u.at >= now() - interval '1 hour';
  select coalesce(sum(u.input_tokens + u.output_tokens), 0) / 168.0 into v_avg from private.ai_usage u
   where u.household_id = p_household and u.at >= now() - interval '7 days' and u.at < now() - interval '1 hour';
  select coalesce(sum(u.input_tokens + u.output_tokens), 0) into v_sys1 from private.ai_usage u where u.at >= now() - interval '1 hour';
  select coalesce(sum(u.input_tokens + u.output_tokens), 0) into v_hday from private.ai_usage u where u.household_id = p_household and u.at >= v_day0;
  select coalesce(sum(u.input_tokens + u.output_tokens), 0) into v_sday from private.ai_usage u where u.at >= v_day0;

  if v_hday * 100 >= v_cap::bigint * v_soft then
    perform private.ops_alert_add('SOFT_HOUSEHOLD_DAY', 'HOUSEHOLD', p_household, jsonb_build_object('tokens_today', v_hday, 'cap', v_cap), 'NONE', true);
  end if;
  if v_hday >= v_cap then
    perform private.ops_alert_add('CAP_HOUSEHOLD_DAY', 'HOUSEHOLD', p_household, jsonb_build_object('tokens_today', v_hday, 'cap', v_cap), 'NONE', true);
  end if;
  if v_sday * 100 >= v_budget::bigint * v_soft then
    perform private.ops_alert_add('SOFT_SYSTEM_DAY', 'SYSTEM', null, jsonb_build_object('tokens_today', v_sday, 'budget', v_budget), 'NONE', true);
  end if;
  if v_sday >= v_budget then
    perform private.ops_alert_add('CAP_SYSTEM_DAY', 'SYSTEM', null, jsonb_build_object('tokens_today', v_sday, 'budget', v_budget), 'NONE', true);
  end if;

  -- D-81: KHÔNG tự khóa hộ khi đột biến, chỉ ghi cảnh báo (một lần mỗi ngày). Khóa tay (private.pal_locks) và app.pal_unlock vẫn có.
  if v_h1 > greatest(v_floor, v_factor * v_avg) then
    perform private.ops_alert_add('SPIKE_HOUSEHOLD', 'HOUSEHOLD', p_household,
      jsonb_build_object('tokens_1h', v_h1, 'avg_per_hour_7d', round(v_avg, 2), 'factor', v_factor, 'floor', v_floor), 'NONE', true);
  end if;
  if v_sys1 > private.param_int('pal_system_tokens_per_hour') and private.param_int('pal_enabled') = 1 then
    update private.settings set value_int = 0 where key = 'pal_enabled';
    perform private.ops_alert_add('SPIKE_SYSTEM', 'SYSTEM', null,
      jsonb_build_object('tokens_1h', v_sys1, 'limit', private.param_int('pal_system_tokens_per_hour')), 'DISABLE_ALL', false);
  end if;
end $$;

create or replace function app.pal_set_enabled(p_enabled boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_system();
  if p_enabled is null then perform app.fail('VALIDATION', 'PAL-FLAG', 'Cần true hoặc false.'); end if;
  update private.settings set value_int = case when p_enabled then 1 else 0 end where key = 'pal_enabled';
  perform private.ops_alert_add('ENABLED_CHANGED', 'SYSTEM', null, jsonb_build_object('enabled', p_enabled), 'SET_ENABLED', false);
  return jsonb_build_object('ok', true, 'enabled', p_enabled);
end $$;
