-- BE-06 (D-88, chủ sản phẩm 06/12/2026): chuyển Owner.
-- Người soạn: AI, chưa kiểm chứng độc lập. Căn cứ: UI-Q9; D-86 (Guardian); D-77 (gói, license theo FamilySpace).
--
--   * Chỉ chuyển cho một Guardian đang tham gia gia đình.
--   * Owner gửi yêu cầu; người nhận đồng ý thì đổi vai ngay (Owner cũ thành Guardian thấy mọi con, Owner mới thành PRIMARY).
--     Người nhận từ chối, Owner hủy, hoặc hết hạn (owner_transfer_ttl_hours) thì không đổi gì. Mỗi gia đình một yêu cầu đang chờ.
--   * Gói, Owner License, Child License, Pool đi theo FamilySpace: không đổi gì ở app.licenses.
--   * Parent PIN thuộc từng người: Owner mới chưa có PIN thì đặt PIN ở lần ghép máy đầu (như pair_confirm hiện nay).
--   * Trò chuyện Pal là riêng của từng người: Owner cũ không còn hỏi Pal (Guardian, D-86); lịch sử không chuyển sang Owner mới.
--   * Lời mời Guardian còn hạn của Owner cũ bị hủy khi đổi.

insert into private.settings (key, value_int, grp, status, note) values
  ('owner_transfer_ttl_hours', 72, 'nguoi_lon', 'CHUA_CHOT', 'BE-06: yêu cầu chuyển Owner hết hạn sau bao nhiêu giờ nếu người nhận chưa trả lời; đề xuất nội bộ');

insert into private.audit_events (event_code, allowed_meta_keys, note) values
  ('owner.transfer_requested', '{}', 'BE-06: Owner gửi yêu cầu chuyển Owner cho một Guardian'),
  ('owner.transferred', '{}', 'BE-06: Guardian đồng ý; đổi vai Owner/Guardian');

alter table app.notifications drop constraint notifications_type_check;
alter table app.notifications add constraint notifications_type_check
  check (type in ('lich_moi', 'con_bao', 'goi_doi', 'de_xuat_moi', 'de_xuat_ket_qua', 'owner_chuyen'));

create table private.owner_transfers (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references app.households (id) on delete cascade,
  from_member  uuid not null references app.members (id) on delete cascade,
  to_member    uuid not null references app.members (id) on delete cascade,
  state        text not null default 'CHO' check (state in ('CHO', 'DONG_Y', 'TU_CHOI', 'HUY', 'HET_HAN')),
  created_at   timestamptz not null default clock_timestamp(),
  expires_at   timestamptz not null,
  decided_at   timestamptz
);
create unique index owner_transfers_one_pending on private.owner_transfers (household_id) where state = 'CHO';
alter table private.owner_transfers enable row level security;
revoke all on private.owner_transfers from public, anon, authenticated;
grant all on private.owner_transfers to service_role;

create function private.owner_transfer_json(t private.owner_transfers) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', t.id, 'state', case when t.state = 'CHO' and t.expires_at <= now() then 'HET_HAN' else t.state end,
    'from_member_id', t.from_member, 'from_call_name', (select m.call_name from app.members m where m.id = t.from_member),
    'to_member_id', t.to_member, 'to_call_name', (select m.call_name from app.members m where m.id = t.to_member),
    'created_at', t.created_at, 'expires_at', t.expires_at, 'decided_at', t.decided_at)
$$;

create function private.owner_me() returns app.members
language plpgsql stable security definer set search_path = '' as $$
declare
  v_m app.members;
begin
  if (select auth.uid()) is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'BE-06', 'Máy của con không làm được việc này.'); end if;
  select * into v_m from app.members m where m.user_id = (select auth.uid()) and m.status = 'DA_THAM_GIA';
  if v_m.id is null then perform app.fail('NOT_FOUND'); end if;
  return v_m;
end $$;

-- ============================================================ Owner gửi yêu cầu
create function app.owner_transfer_request(p_to_member uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_me app.members := private.owner_me();
  v_to app.members;
  v_h  app.households;
  v_t  private.owner_transfers;
begin
  if v_me.role <> 'PRIMARY' then perform app.fail('FORBIDDEN', 'BE-06', 'Chỉ Owner chuyển quyền Owner.'); end if;
  select * into v_h from app.households h where h.id = v_me.household_id for update;
  if v_h.state <> 'HOAT_DONG' or v_h.frozen_at is not null then perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng, chưa chuyển được.'); end if;
  select * into v_to from app.members m where m.id = p_to_member and m.household_id = v_me.household_id;
  if v_to.id is null then perform app.fail('NOT_FOUND'); end if;
  if v_to.role <> 'SUPPORTER' or v_to.status <> 'DA_THAM_GIA' then
    perform app.fail('VALIDATION', 'BE-06', 'Chỉ chuyển được cho Guardian đang tham gia gia đình.');
  end if;

  select * into v_t from private.owner_transfers t where t.household_id = v_h.id and t.state = 'CHO';
  if v_t.id is not null and v_t.to_member = p_to_member and v_t.expires_at > now() then
    return jsonb_build_object('ok', true, 'replay', true, 'transfer', private.owner_transfer_json(v_t));
  end if;
  update private.owner_transfers set state = case when expires_at <= now() then 'HET_HAN' else 'HUY' end, decided_at = now()
  where household_id = v_h.id and state = 'CHO';

  insert into private.owner_transfers (household_id, from_member, to_member, expires_at)
  values (v_h.id, v_me.id, p_to_member, now() + make_interval(hours => private.param_int('owner_transfer_ttl_hours')))
  returning * into v_t;
  insert into app.notifications (type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min)
  select 'owner_chuyen', 'member', p_to_member, c.id, md5(v_t.id::text || 'req')::uuid, jsonb_build_object('type', 'owner_chuyen', 'id', v_t.id)
  from app.children c where c.household_id = v_h.id and c.hidden_at is null order by c.created_at limit 1;   -- notifications cần child_id
  perform private.audit_write_auto(v_h.id, 'owner.transfer_requested', 'member:' || p_to_member);
  return jsonb_build_object('ok', true, 'replay', false, 'transfer', private.owner_transfer_json(v_t));
end $$;

-- ============================================================ Owner hủy yêu cầu
create function app.owner_transfer_cancel() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_me app.members := private.owner_me();
  v_n  int;
begin
  if v_me.role <> 'PRIMARY' then perform app.fail('FORBIDDEN', 'BE-06', 'Chỉ Owner hủy yêu cầu chuyển Owner.'); end if;
  update private.owner_transfers set state = 'HUY', decided_at = now() where household_id = v_me.household_id and state = 'CHO';
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', true, 'cancelled', v_n);
end $$;

-- ============================================================ yêu cầu đang chờ liên quan tới người gọi
-- Owner: yêu cầu mình gửi (direction OUT). Guardian được nhận: yêu cầu gửi cho mình (IN). Không có: transfer null.
create function app.owner_transfer_pending() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_me app.members := private.owner_me();
  v_t  private.owner_transfers;
begin
  select * into v_t from private.owner_transfers t
  where t.household_id = v_me.household_id and t.state = 'CHO' and t.expires_at > now()
    and (t.from_member = v_me.id or t.to_member = v_me.id);
  if v_t.id is null then return jsonb_build_object('ok', true, 'transfer', null, 'direction', null); end if;
  return jsonb_build_object('ok', true, 'transfer', private.owner_transfer_json(v_t),
    'direction', case when v_t.to_member = v_me.id then 'IN' else 'OUT' end);
end $$;

-- ============================================================ người nhận trả lời
create function app.owner_transfer_respond(p_id uuid, p_accept boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_me  app.members := private.owner_me();
  v_t   private.owner_transfers;
  v_old app.members;
  v_h   app.households;
begin
  if p_accept is null then perform app.fail('VALIDATION', 'BE-06', 'Thiếu câu trả lời.'); end if;
  select * into v_h from app.households h where h.id = v_me.household_id for update;
  select * into v_t from private.owner_transfers t where t.id = p_id and t.to_member = v_me.id for update;
  if v_t.id is null then perform app.fail('NOT_FOUND'); end if;
  if v_t.state = 'DONG_Y' and p_accept or v_t.state = 'TU_CHOI' and not p_accept then
    return jsonb_build_object('ok', true, 'replay', true, 'transfer', private.owner_transfer_json(v_t), 'role', v_me.role);
  end if;
  if v_t.state <> 'CHO' or v_t.expires_at <= now() then
    perform app.fail('VALIDATION', 'BE-06', 'Yêu cầu này không còn hiệu lực.');
  end if;

  if not p_accept then
    update private.owner_transfers set state = 'TU_CHOI', decided_at = now() where id = p_id returning * into v_t;
    return jsonb_build_object('ok', true, 'replay', false, 'transfer', private.owner_transfer_json(v_t), 'role', v_me.role);
  end if;

  if v_h.state <> 'HOAT_DONG' or v_h.frozen_at is not null then perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng, chưa chuyển được.'); end if;
  select * into v_old from app.members m where m.id = v_t.from_member for update;
  if v_old.role <> 'PRIMARY' or v_old.status <> 'DA_THAM_GIA' or v_me.role <> 'SUPPORTER' then
    update private.owner_transfers set state = 'HUY', decided_at = now() where id = p_id;
    perform app.fail('VALIDATION', 'BE-06', 'Vai trong gia đình đã thay đổi, yêu cầu không còn hiệu lực.');
  end if;

  -- Đổi vai: hạ Owner cũ trước (chỉ một PRIMARY mỗi hộ), rồi nâng người nhận.
  update app.members set role = 'SUPPORTER', sees_all_children = true where id = v_old.id;
  perform private.guardian_grant(v_old.id, c.id) from app.children c where c.household_id = v_h.id and c.hidden_at is null;
  update app.members set role = 'PRIMARY', sees_all_children = false where id = v_me.id;
  update private.owner_transfers set state = 'DONG_Y', decided_at = now() where id = p_id returning * into v_t;
  perform private.guardian_invite_close(v_h.id, 'DA_HUY');

  insert into app.notifications (type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min)
  select 'owner_chuyen', 'member', v_old.id, c.id, md5(v_t.id::text || 'ok')::uuid, jsonb_build_object('type', 'owner_chuyen', 'id', v_t.id)
  from app.children c where c.household_id = v_h.id and c.hidden_at is null order by c.created_at limit 1;
  perform private.audit_write_auto(v_h.id, 'owner.transferred', 'member:' || v_me.id);
  return jsonb_build_object('ok', true, 'replay', false, 'transfer', private.owner_transfer_json(v_t), 'role', 'PRIMARY');
end $$;

-- ============================================================ người rời/bị gỡ: hủy yêu cầu liên quan
create function app.tg_owner_transfer_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status <> 'DA_THAM_GIA' and old.status = 'DA_THAM_GIA' then
    update private.owner_transfers set state = 'HUY', decided_at = now()
    where state = 'CHO' and (from_member = new.id or to_member = new.id);
  end if;
  return null;
end $$;
create trigger members_owner_transfer after update of status on app.members
  for each row execute function app.tg_owner_transfer_member();

-- ============================================================ purge hộ
do $$
declare
  d text;
  a text := 'delete from private.task_checks t where t.child_id in (select c.id from app.children c where c.household_id = p_household);';
begin
  d := pg_get_functiondef('app.purge_household(uuid, text)'::regprocedure);
  if position(a in d) = 0 then raise exception 'purge_household: không thấy đoạn cần sửa'; end if;
  execute replace(d, a, a || chr(10) || '  delete from private.owner_transfers t where t.household_id = p_household;');
end $$;

revoke all on function private.owner_transfer_json(private.owner_transfers), private.owner_me(), app.tg_owner_transfer_member()
  from public, anon, authenticated;
revoke all on function app.owner_transfer_request(uuid), app.owner_transfer_cancel(), app.owner_transfer_pending(),
  app.owner_transfer_respond(uuid, boolean) from public, anon;
grant execute on function app.owner_transfer_request(uuid), app.owner_transfer_cancel(), app.owner_transfer_pending(),
  app.owner_transfer_respond(uuid, boolean) to authenticated, service_role;
