-- BE-03 (D-88, chủ sản phẩm 06/12/2026): đề xuất của con.
-- Người soạn: AI, chưa kiểm chứng độc lập. Căn cứ: spec tab của con §3, §4 ("Con muốn đề xuất"); D-10 (app không tự đổi lịch); D-79; D-86.
--
--   * Con (máy đã ghép, Child License còn hạn, D-79) gửi đề xuất đổi hoạt động trong lịch:
--     XIN_NGHI (xin nghỉ), DOI_MON (xin học môn khác), BOT_LICH (xin bớt lịch học), KHAC (khác, bắt buộc ghi chú).
--     Phạm vi NGAY (một hoặc vài ngày, tối đa proposal_day_span_max ngày) hoặc THANG (từ ngày bắt đầu, áp cho lịch tháng).
--   * Người duyệt: Owner; Guardian duyệt thay khi gia đình có gói (SUBSCRIBED hoặc TRIAL, không phải FREE).
--   * Từ chối không cần lý do; người duyệt có thể để lại lời nhắn (cả khi duyệt). Con thấy lời nhắn.
--   * Duyệt xong: đề xuất ở DA_DUYET; Owner mở Lên lịch có điền sẵn đề xuất, Pal/bộ xếp lịch vẽ lịch mới (schedule-preview),
--     Owner duyệt và lưu (schedule-commit), rồi gọi app.proposal_mark_applied để gắn phiên bản lịch -> DA_AP_DUNG.
--     Lưu lịch vẫn là quyền của Owner (Guardian không sửa lịch, D-86).
--   * Con hủy được đề xuất đang chờ. Thông báo đẩy: de_xuat_moi (người duyệt), de_xuat_ket_qua (máy con).

insert into private.settings (key, value_int, grp, status, note) values
  ('proposal_pending_max', 5, 'khac', 'CHUA_CHOT', 'BE-03: số đề xuất đang chờ tối đa của một con; đề xuất nội bộ'),
  ('proposal_per_day', 10, 'khac', 'CHUA_CHOT', 'BE-03: số đề xuất một con gửi tối đa trong một ngày (RATE_LIMITED); đề xuất nội bộ'),
  ('proposal_day_span_max', 14, 'khac', 'CHUA_CHOT', 'BE-03: đề xuất phạm vi NGAY dài tối đa bao nhiêu ngày; đề xuất nội bộ');

insert into private.audit_events (event_code, allowed_meta_keys, note) values
  ('proposal.decided', '{result}', 'BE-03: người lớn duyệt hoặc từ chối đề xuất của con (result DA_DUYET|TU_CHOI); không ghi nội dung'),
  ('proposal.applied', '{}', 'BE-03: Owner gắn lịch mới vào đề xuất đã duyệt');

alter table app.notifications drop constraint notifications_type_check;
alter table app.notifications add constraint notifications_type_check
  check (type in ('lich_moi', 'con_bao', 'goi_doi', 'de_xuat_moi', 'de_xuat_ket_qua'));

create table private.child_proposals (
  id                 uuid primary key default gen_random_uuid(),
  child_id           uuid not null references app.children (id) on delete cascade,
  binding_id         uuid references app.device_bindings (id) on delete set null,
  kind               text not null check (kind in ('XIN_NGHI', 'DOI_MON', 'BOT_LICH', 'KHAC')),
  scope              text not null check (scope in ('NGAY', 'THANG')),
  date_from          date not null,
  date_to            date,
  activity_id        uuid references app.activity_cards (id) on delete set null,
  block_key          text check (block_key is null or char_length(block_key) between 3 and 80),
  note               text check (note is null or char_length(note) between 1 and 300),
  state              text not null default 'CHO_DUYET' check (state in ('CHO_DUYET', 'DA_DUYET', 'TU_CHOI', 'DA_AP_DUNG', 'DA_HUY')),
  decided_by         uuid references app.members (id) on delete set null,
  decided_at         timestamptz,
  comment            text check (comment is null or char_length(comment) between 1 and 300),
  applied_version_id uuid references app.schedule_versions (id) on delete set null,
  applied_at         timestamptz,
  idempotency_key    uuid not null unique,
  created_at         timestamptz not null default clock_timestamp(),
  check (date_to is null or date_to >= date_from)
);
create index child_proposals_child_idx on private.child_proposals (child_id, created_at desc);
alter table private.child_proposals enable row level security;
revoke all on private.child_proposals from public, anon, authenticated;
grant all on private.child_proposals to service_role;

-- Người gọi được duyệt đề xuất của con? Owner; Guardian khi gói không phải FREE.
create function private.can_decide_proposal(p_child uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from app.children c join app.members m on m.household_id = c.household_id
    where c.id = p_child and c.hidden_at is null and m.user_id = (select auth.uid()) and m.status = 'DA_THAM_GIA'
      and (m.role = 'PRIMARY'
           or (m.role = 'SUPPORTER' and private.plan_tier(c.household_id) <> 'FREE'
               and app.access_state((select auth.uid()), 'child.view', p_child, 'MD-LICH') = 'ALLOW'))
  ) and not app.is_anonymous_caller()
$$;

create function private.proposal_json(p private.child_proposals, p_can_decide boolean) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'child_id', p.child_id, 'kind', p.kind, 'scope', p.scope,
    'date_from', p.date_from, 'date_to', p.date_to, 'activity_id', p.activity_id,
    'activity_name', (select a.name from app.activity_cards a where a.id = p.activity_id),
    'block_key', p.block_key, 'note', p.note, 'state', p.state, 'created_at', p.created_at,
    'decided_at', p.decided_at, 'decided_by_call_name', (select m.call_name from app.members m where m.id = p.decided_by),
    'decided_by_role', (select m.role from app.members m where m.id = p.decided_by),
    'comment', p.comment, 'applied_version_id', p.applied_version_id, 'applied_at', p.applied_at,
    'can_decide', p_can_decide and p.state = 'CHO_DUYET')
$$;

-- ============================================================ con gửi đề xuất
create function app.proposal_create(p_kind text, p_scope text, p_date_from date, p_date_to date default null,
                                    p_activity uuid default null, p_block_key text default null, p_note text default null,
                                    p_idempotency_key uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_b     app.device_bindings;
  v_p     private.child_proposals;
  v_note  text := nullif(btrim(coalesce(p_note, '')), '');
  v_today date := private.vn_today();
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if not app.is_anonymous_caller() then perform app.fail('FORBIDDEN', 'BE-03', 'Chỉ máy của con gửi đề xuất.'); end if;
  select b.* into v_b from app.device_bindings b join app.children c on c.id = b.child_id
  where b.device_user_id = v_uid and b.state = 'HIEU_LUC' and c.hidden_at is null limit 1;
  if v_b.id is null then perform app.fail('NOT_FOUND'); end if;

  if p_idempotency_key is not null then
    select * into v_p from private.child_proposals p where p.idempotency_key = p_idempotency_key and p.child_id = v_b.child_id;
    if v_p.id is not null then return jsonb_build_object('ok', true, 'replay', true, 'proposal', private.proposal_json(v_p, false)); end if;
  end if;

  if app.household_frozen(v_b.child_id) then perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng.'); end if;
  if private.child_tier(v_b.child_id) <> 'SUBSCRIBED' then
    perform app.fail('FORBIDDEN', 'D-79', 'Gửi đề xuất cần Child License còn hạn.');
  end if;
  if p_kind is null or p_kind not in ('XIN_NGHI', 'DOI_MON', 'BOT_LICH', 'KHAC') or p_scope is null or p_scope not in ('NGAY', 'THANG') then
    perform app.fail('VALIDATION', 'BE-03', 'Loại hoặc phạm vi đề xuất không hợp lệ.');
  end if;
  if p_date_from is null or p_date_from < v_today or p_date_from > v_today + 90 then
    perform app.fail('VALIDATION', 'BE-03', 'Ngày bắt đầu phải từ hôm nay đến 90 ngày tới.');
  end if;
  if p_date_to is not null and (p_date_to < p_date_from or p_scope = 'THANG') then
    perform app.fail('VALIDATION', 'BE-03', 'Ngày kết thúc không hợp lệ.');
  end if;
  if p_scope = 'NGAY' and coalesce(p_date_to, p_date_from) - p_date_from + 1 > private.param_int('proposal_day_span_max') then
    perform app.fail('VALIDATION', 'BE-03', format('Đề xuất theo ngày dài tối đa %s ngày.', private.param_int('proposal_day_span_max')));
  end if;
  if p_kind = 'KHAC' and v_note is null then perform app.fail('VALIDATION', 'BE-03', 'Con ghi thêm mong muốn nhé.'); end if;
  if char_length(coalesce(v_note, '')) > 300 then perform app.fail('VALIDATION', 'BE-03', 'Ghi chú dài tối đa 300 ký tự.'); end if;
  if p_block_key is not null and char_length(p_block_key) not between 3 and 80 then perform app.fail('VALIDATION', 'BE-03', 'Khối lịch không hợp lệ.'); end if;
  if p_activity is not null and not exists (select 1 from app.activity_cards a where a.id = p_activity and a.child_id = v_b.child_id and a.state = 'ACTIVE') then
    perform app.fail('NOT_FOUND', 'BE-03', 'Không thấy hoạt động này.');
  end if;

  perform 1 from app.children c where c.id = v_b.child_id for update;
  if (select count(*) from private.child_proposals p where p.child_id = v_b.child_id and p.state = 'CHO_DUYET') >= private.param_int('proposal_pending_max') then
    perform app.fail('RATE_LIMITED', 'BE-03', 'Con đang có nhiều đề xuất chờ bố mẹ xem. Chờ bố mẹ trả lời nhé.');
  end if;
  if (select count(*) from private.child_proposals p where p.child_id = v_b.child_id and p.created_at > now() - interval '1 day') >= private.param_int('proposal_per_day') then
    perform app.fail('RATE_LIMITED', 'BE-03', 'Hôm nay con gửi nhiều đề xuất rồi. Mai thử lại nhé.');
  end if;

  insert into private.child_proposals (child_id, binding_id, kind, scope, date_from, date_to, activity_id, block_key, note, idempotency_key)
  values (v_b.child_id, v_b.id, p_kind, p_scope, p_date_from, p_date_to, p_activity, p_block_key, v_note, coalesce(p_idempotency_key, gen_random_uuid()))
  returning * into v_p;

  -- Thông báo người duyệt: Owner; Guardian còn quyền xem lịch khi gia đình có gói.
  insert into app.notifications (type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min)
  select 'de_xuat_moi', 'member', m.id, v_b.child_id, md5(v_p.id::text || m.id::text)::uuid, jsonb_build_object('type', 'de_xuat_moi', 'id', v_p.id)
  from app.members m join app.children c on c.household_id = m.household_id
  where c.id = v_b.child_id and m.status = 'DA_THAM_GIA'
    and (m.role = 'PRIMARY'
         or (m.role = 'SUPPORTER' and private.plan_tier(c.household_id) <> 'FREE'
             and exists (select 1 from app.grants g where g.member_id = m.id and g.child_id = c.id and g.purpose_code = 'MD-LICH' and g.state = 'ACTIVE')));

  return jsonb_build_object('ok', true, 'replay', false, 'proposal', private.proposal_json(v_p, false));
end $$;

-- ============================================================ con hủy đề xuất đang chờ
create function app.proposal_cancel(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_p   private.child_proposals;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  select p.* into v_p from private.child_proposals p
  where p.id = p_id and app.is_anonymous_caller() and app.is_bound_device(p.child_id) for update;
  if v_p.id is null then perform app.fail('NOT_FOUND'); end if;
  if v_p.state = 'DA_HUY' then return jsonb_build_object('ok', true, 'replay', true, 'state', 'DA_HUY'); end if;
  if v_p.state <> 'CHO_DUYET' then perform app.fail('VALIDATION', 'BE-03', 'Bố mẹ đã trả lời đề xuất này.'); end if;
  update private.child_proposals set state = 'DA_HUY' where id = p_id;
  update app.notifications set state = 'HUY' where type = 'de_xuat_moi' and payload_min ->> 'id' = p_id::text and state = 'CHO_GUI';
  return jsonb_build_object('ok', true, 'replay', false, 'state', 'DA_HUY');
end $$;

-- ============================================================ danh sách
-- Máy con: đề xuất của chính mình. Người lớn: con mình được xem lịch (p_child null = mọi con). p_state null = mọi trạng thái.
create function app.proposal_list(p_child uuid default null, p_state text default null, p_limit int default 50) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid  uuid := (select auth.uid());
  v_kids uuid[];
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if p_state is not null and p_state not in ('CHO_DUYET', 'DA_DUYET', 'TU_CHOI', 'DA_AP_DUNG', 'DA_HUY') then
    perform app.fail('VALIDATION', 'BE-03', 'Trạng thái không hợp lệ.');
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 100 then perform app.fail('VALIDATION', 'BE-03', 'Giới hạn từ 1 đến 100.'); end if;
  if p_child is not null then
    perform private.schedule_reader(p_child);
    v_kids := array[p_child];
  elsif app.is_anonymous_caller() then
    select array_agg(b.child_id) into v_kids from app.device_bindings b join app.children c on c.id = b.child_id
    where b.device_user_id = v_uid and b.state = 'HIEU_LUC' and c.hidden_at is null;
  else
    select array_agg(c.id) into v_kids from app.children c join app.members m on m.household_id = c.household_id
    where m.user_id = v_uid and m.status = 'DA_THAM_GIA' and c.hidden_at is null
      and app.access_state(v_uid, 'child.view', c.id, 'MD-LICH') in ('ALLOW', 'FROZEN');
  end if;
  return jsonb_build_object('ok', true, 'items', coalesce((
    select jsonb_agg(private.proposal_json(p, private.can_decide_proposal(p.child_id)) order by p.created_at desc)
    from (select * from private.child_proposals p
          where p.child_id = any (coalesce(v_kids, '{}')) and (p_state is null or p.state = p_state)
          order by p.created_at desc limit p_limit) p), '[]'::jsonb),
    'pending', (select count(*) from private.child_proposals p where p.child_id = any (coalesce(v_kids, '{}')) and p.state = 'CHO_DUYET'));
end $$;

-- ============================================================ duyệt / từ chối
create function app.proposal_decide(p_id uuid, p_approve boolean, p_comment text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_p   private.child_proposals;
  v_m   app.members;
  v_hh  uuid;
  v_cmt text := nullif(btrim(coalesce(p_comment, '')), '');
  v_new text;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  if app.is_anonymous_caller() then perform app.fail('NOT_FOUND'); end if;
  select p.* into v_p from private.child_proposals p where p.id = p_id;
  if v_p.id is null or app.access_state(v_uid, 'child.view', v_p.child_id, 'MD-LICH') not in ('ALLOW', 'FROZEN') then
    perform app.fail('NOT_FOUND');
  end if;
  if not private.can_decide_proposal(v_p.child_id) then
    perform app.fail('FORBIDDEN', 'BE-03', 'Guardian duyệt đề xuất khi gia đình có gói. Nhờ Owner duyệt nhé.');
  end if;
  if p_approve is null then perform app.fail('VALIDATION', 'BE-03', 'Thiếu quyết định.'); end if;
  if char_length(coalesce(v_cmt, '')) > 300 then perform app.fail('VALIDATION', 'BE-03', 'Lời nhắn dài tối đa 300 ký tự.'); end if;
  if app.household_frozen(v_p.child_id) then perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng.'); end if;

  select p.* into v_p from private.child_proposals p where p.id = p_id for update;
  v_new := case when p_approve then 'DA_DUYET' else 'TU_CHOI' end;
  if v_p.state = v_new then
    return jsonb_build_object('ok', true, 'replay', true, 'proposal', private.proposal_json(v_p, false));
  end if;
  if v_p.state <> 'CHO_DUYET' then perform app.fail('VALIDATION', 'BE-03', 'Đề xuất này đã được xử lý.'); end if;

  select m.* into v_m from app.members m join app.children c on c.household_id = m.household_id
  where c.id = v_p.child_id and m.user_id = v_uid and m.status = 'DA_THAM_GIA';
  v_hh := v_m.household_id;
  update private.child_proposals set state = v_new, decided_by = v_m.id, decided_at = now(), comment = v_cmt
  where id = p_id returning * into v_p;

  update app.notifications set state = 'HUY' where type = 'de_xuat_moi' and payload_min ->> 'id' = p_id::text and state = 'CHO_GUI';
  insert into app.notifications (type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min)
  select 'de_xuat_ket_qua', 'device', b.id, v_p.child_id, md5(p_id::text || b.id::text || v_new)::uuid, jsonb_build_object('type', 'de_xuat_ket_qua', 'id', p_id)
  from app.device_bindings b where b.child_id = v_p.child_id and b.state = 'HIEU_LUC';
  -- Guardian duyệt: báo Owner để cập nhật lịch (chỉ Owner lưu lịch).
  if p_approve and v_m.role <> 'PRIMARY' then
    insert into app.notifications (type, recipient_kind, recipient_id, child_id, idempotency_key, payload_min)
    select 'de_xuat_ket_qua', 'member', m.id, v_p.child_id, md5(p_id::text || m.id::text || v_new)::uuid, jsonb_build_object('type', 'de_xuat_ket_qua', 'id', p_id)
    from app.members m where m.household_id = v_hh and m.role = 'PRIMARY' and m.status = 'DA_THAM_GIA';
  end if;
  perform private.audit_write_auto(v_hh, 'proposal.decided', 'child:' || v_p.child_id, jsonb_build_object('result', v_new));
  return jsonb_build_object('ok', true, 'replay', false, 'proposal', private.proposal_json(v_p, false),
    'next', case when p_approve then 'LAP_LICH' end);
end $$;

-- ============================================================ gắn lịch mới vào đề xuất đã duyệt (Owner, sau schedule-commit)
create function app.proposal_mark_applied(p_id uuid, p_version uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_p   private.child_proposals;
  v_v   app.schedule_versions;
  v_st  text;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  select p.* into v_p from private.child_proposals p where p.id = p_id;
  if v_p.id is null or app.is_anonymous_caller() then perform app.fail('NOT_FOUND'); end if;
  v_st := app.access_state(v_uid, 'child.update', v_p.child_id, 'MD-LICH');
  if v_st <> 'ALLOW' then perform app.reject_child(v_uid, v_st, v_p.child_id); end if;
  select p.* into v_p from private.child_proposals p where p.id = p_id for update;
  if v_p.state = 'DA_AP_DUNG' and v_p.applied_version_id = p_version then
    return jsonb_build_object('ok', true, 'replay', true, 'proposal', private.proposal_json(v_p, false));
  end if;
  if v_p.state <> 'DA_DUYET' then perform app.fail('VALIDATION', 'BE-03', 'Chỉ gắn lịch cho đề xuất đã duyệt.'); end if;
  select * into v_v from app.schedule_versions v where v.id = p_version;
  if v_v.id is null or v_v.child_id <> v_p.child_id then perform app.fail('NOT_FOUND', 'BE-03', 'Không thấy phiên bản lịch này.'); end if;
  if v_v.committed_at < v_p.decided_at then perform app.fail('VALIDATION', 'BE-03', 'Lịch phải được lưu sau khi duyệt đề xuất.'); end if;
  update private.child_proposals set state = 'DA_AP_DUNG', applied_version_id = p_version, applied_at = now()
  where id = p_id returning * into v_p;
  perform private.audit_write_auto((select c.household_id from app.children c where c.id = v_p.child_id), 'proposal.applied', 'child:' || v_p.child_id);
  return jsonb_build_object('ok', true, 'replay', false, 'proposal', private.proposal_json(v_p, false));
end $$;

-- ============================================================ máy con biết có được gửi đề xuất không (D-79)
do $$
declare
  d text;
  a text := $a$'can_ai', v_tier = 'SUBSCRIBED');$a$;
begin
  d := pg_get_functiondef('app.my_family_state()'::regprocedure);
  if position(a in d) = 0 then raise exception 'my_family_state: không thấy đoạn cần sửa'; end if;
  execute replace(d, a, $b$'can_ai', v_tier = 'SUBSCRIBED',
    'can_propose', v_tier = 'SUBSCRIBED');$b$);
end $$;

-- ============================================================ purge
do $$
declare
  d text;
  a text;
begin
  d := pg_get_functiondef('app.purge_child(uuid, text)'::regprocedure);
  a := 'delete from private.task_checks t where t.child_id = p_child;';
  if position(a in d) = 0 then raise exception 'purge_child: không thấy đoạn cần sửa'; end if;
  execute replace(d, a, a || chr(10) || '  delete from private.child_proposals t where t.child_id = p_child;');

  d := pg_get_functiondef('app.purge_household(uuid, text)'::regprocedure);
  a := 'delete from private.task_checks t where t.child_id in (select c.id from app.children c where c.household_id = p_household);';
  if position(a in d) = 0 then raise exception 'purge_household: không thấy đoạn cần sửa'; end if;
  execute replace(d, a, a || chr(10)
    || '  delete from private.child_proposals t where t.child_id in (select c.id from app.children c where c.household_id = p_household);');
end $$;

revoke all on function private.can_decide_proposal(uuid), private.proposal_json(private.child_proposals, boolean) from public, anon, authenticated;
revoke all on function app.proposal_create(text, text, date, date, uuid, text, text, uuid), app.proposal_cancel(uuid),
  app.proposal_list(uuid, text, int), app.proposal_decide(uuid, boolean, text), app.proposal_mark_applied(uuid, uuid) from public, anon;
grant execute on function app.proposal_create(text, text, date, date, uuid, text, text, uuid), app.proposal_cancel(uuid),
  app.proposal_list(uuid, text, int), app.proposal_decide(uuid, boolean, text), app.proposal_mark_applied(uuid, uuid)
  to authenticated, service_role;
