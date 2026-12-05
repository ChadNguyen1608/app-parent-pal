-- BE-01, BE-02 (handoff UI 05/12/2026; D-88): đọc lịch đã chốt theo ngày/tuần, nhật ký Xong/Hoàn tác, tiến độ hôm nay.
-- Người soạn: AI, chưa kiểm chứng độc lập. Căn cứ: F04-G01-M01, F04-G04-M01, F06-G02-M01/M02; spec tab của con §4; UI-Q6.
--
-- Lịch đã chốt: app.schedule_state.effective_version_id -> app.schedule_versions.output (Plan: ngay[T2..CN], ngoai_le[YYYY-MM-DD]).
-- Khối được tính là "việc" khi cách xác nhận là "Con bấm Xong", "Ảnh" hoặc "Bố mẹ xác nhận"; khối "Không cần", "Tự động" không tính.
-- Tiến độ là con tự báo, không phải năng lực; chỉ "x/y việc", không phần trăm, không điểm (UI-Q6).
--
-- Ai đọc: người lớn có quyền xem lịch của con (Owner; Guardian có grant MD-LICH, D-86), máy con đã ghép đọc lịch của chính mình.
-- Ai bấm Xong/Hoàn tác: máy con (con có Child License còn hạn, D-79) cho khối "Con bấm Xong"/"Ảnh"; Owner cho khối "Bố mẹ xác nhận". Chỉ trong ngày hôm nay (giờ Việt Nam).
-- Khóa khối: "HH:MM|tên khối" (đổi lịch mà khối giữ giờ và tên thì dấu Xong vẫn đúng).

insert into private.settings (key, value_int, grp, status, note) values
  ('schedule_read_max_days', 42, 'khac', 'CHUA_CHOT', 'BE-01: số ngày tối đa một lần đọc lịch (6 tuần); đề xuất nội bộ');

-- ============================================================ nhật ký Xong/Hoàn tác (chỉ thêm dòng; trạng thái hiện tại = dòng mới nhất)
create table private.task_checks (
  id          uuid primary key default gen_random_uuid(),
  child_id    uuid not null references app.children (id) on delete cascade,
  day         date not null,
  block_key   text not null check (char_length(block_key) between 3 and 80),
  version_id  uuid references app.schedule_versions (id) on delete set null,
  done        boolean not null,
  actor_kind  text not null check (actor_kind in ('device', 'member')),
  actor_id    uuid not null,
  created_at  timestamptz not null default clock_timestamp()
);
create index task_checks_child_day_idx on private.task_checks (child_id, day, block_key, created_at desc);
alter table private.task_checks enable row level security;
revoke all on private.task_checks from public, anon, authenticated;
grant all on private.task_checks to service_role;

-- Ngày hôm nay theo giờ Việt Nam.
create function private.vn_today() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date $$;

create function private.weekday_code(p_day date) returns text
language sql immutable set search_path = '' as $$
  select (array['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'])[extract(isodow from p_day)::int]
$$;

create function private.block_counts(p_block jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(p_block ->> 'xac_nhan', '') in ('Con bấm Xong', 'Ảnh', 'Bố mẹ xác nhận')
$$;

-- Người gọi được đọc lịch của con? 'ADULT' | 'DEVICE' | null. Ném lỗi khi con không tồn tại hoặc đã ẩn.
create function private.schedule_reader(p_child uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_c   app.children;
begin
  if v_uid is null then perform app.fail('UNAUTHENTICATED'); end if;
  select * into v_c from app.children c where c.id = p_child;
  if v_c.id is null or v_c.hidden_at is not null then perform app.fail('NOT_FOUND'); end if;
  if app.is_anonymous_caller() then
    if app.is_bound_device(p_child) then return 'DEVICE'; end if;
    perform app.fail('NOT_FOUND');
  end if;
  if app.access_state(v_uid, 'child.view', p_child, 'MD-LICH') in ('ALLOW', 'FROZEN') then return 'ADULT'; end if;   -- đóng băng: vẫn xem, không ghi
  perform app.fail('NOT_FOUND');
  return null;
end $$;

-- Lịch của một ngày từ một phiên bản: ngoại lệ của ngày đó nếu có, không thì lịch theo thứ.
create function private.blocks_of_day(p_output jsonb, p_day date) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(p_output -> 'ngoai_le' -> to_char(p_day, 'YYYY-MM-DD') -> 'khoi',
                  p_output -> 'ngay' -> private.weekday_code(p_day), '[]'::jsonb)
$$;

-- Một ngày đã gắn trạng thái Xong: {date, weekday, exception, done, total, items:[...]}.
create function private.day_view(p_child uuid, p_version uuid, p_output jsonb, p_day date) returns jsonb
language sql stable security definer set search_path = '' as $$
  with b as (
    select x.ord, x.blk, (x.blk ->> 'bat_dau') || '|' || (x.blk ->> 'khoi') as key, private.block_counts(x.blk) as counts
    from jsonb_array_elements(private.blocks_of_day(p_output, p_day)) with ordinality as x(blk, ord)
  ), last as (
    select distinct on (t.block_key) t.block_key, t.done, t.created_at
    from private.task_checks t where t.child_id = p_child and t.day = p_day
    order by t.block_key, t.created_at desc
  ), j as (
    select b.ord, b.counts, coalesce(l.done, false) as done, jsonb_build_object(
      'key', b.key, 'start', b.blk ->> 'bat_dau', 'end', b.blk ->> 'ket_thuc', 'title', b.blk ->> 'khoi',
      'tasks', coalesce(b.blk -> 'viec', '[]'::jsonb), 'group', b.blk ->> 'nhom', 'kind', b.blk ->> 'kind',
      'load', b.blk ->> 'tai', 'confirm', b.blk ->> 'xac_nhan', 'counts', b.counts,
      'mark_by', case when b.blk ->> 'xac_nhan' in ('Con bấm Xong', 'Ảnh') then 'CHILD' when b.blk ->> 'xac_nhan' = 'Bố mẹ xác nhận' then 'PARENT' end,
      'done', b.counts and coalesce(l.done, false), 'done_at', case when b.counts and coalesce(l.done, false) then l.created_at end) as item
    from b left join last l on l.block_key = b.key
  )
  select jsonb_build_object(
    'date', to_char(p_day, 'YYYY-MM-DD'), 'weekday', private.weekday_code(p_day),
    'exception', p_output -> 'ngoai_le' ? to_char(p_day, 'YYYY-MM-DD'),
    'done', (select count(*) from j where j.counts and j.done),
    'total', (select count(*) from j where j.counts),
    'items', coalesce((select jsonb_agg(j.item order by j.ord) from j), '[]'::jsonb))
$$;

-- ============================================================ BE-01: đọc lịch theo khoảng ngày
create function app.child_schedule(p_child uuid, p_from date default null, p_to date default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_from  date := coalesce(p_from, private.vn_today());
  v_to    date := coalesce(p_to, coalesce(p_from, private.vn_today()));
  v_max   int := private.param_int('schedule_read_max_days');
  v_st    app.schedule_state;
  v_v     app.schedule_versions;
  v_days  jsonb := '[]'::jsonb;
  v_d     date;
begin
  perform private.schedule_reader(p_child);
  if v_to < v_from then perform app.fail('VALIDATION', 'BE-01', 'Ngày kết thúc phải sau ngày bắt đầu.'); end if;
  if v_to - v_from + 1 > v_max then perform app.fail('VALIDATION', 'BE-01', format('Mỗi lần đọc tối đa %s ngày.', v_max)); end if;

  select * into v_st from app.schedule_state s where s.child_id = p_child;
  if v_st.effective_version_id is not null then
    select * into v_v from app.schedule_versions v where v.id = v_st.effective_version_id;
  end if;
  if v_v.id is null or not app_internal.purpose_visible(p_child, 'MD-LICH', v_v.committed_at) then
    return jsonb_build_object('ok', true, 'child_id', p_child, 'has_schedule', false, 'today', to_char(private.vn_today(), 'YYYY-MM-DD'), 'days', '[]'::jsonb);
  end if;

  v_d := v_from;
  while v_d <= v_to loop
    v_days := v_days || jsonb_build_array(private.day_view(p_child, v_v.id, v_v.output, v_d));
    v_d := v_d + 1;
  end loop;
  return jsonb_build_object('ok', true, 'child_id', p_child, 'has_schedule', true, 'version_id', v_v.id, 'rev', v_v.rev,
    'committed_at', v_v.committed_at, 'today', to_char(private.vn_today(), 'YYYY-MM-DD'), 'days', v_days);
end $$;

-- ============================================================ BE-02: tiến độ hôm nay
create function app.child_today_progress(p_child uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_s jsonb;
begin
  v_s := app.child_schedule(p_child, private.vn_today(), private.vn_today());
  if not (v_s ->> 'has_schedule')::boolean then
    return jsonb_build_object('ok', true, 'child_id', p_child, 'has_schedule', false, 'date', v_s ->> 'today', 'done', 0, 'total', 0);
  end if;
  return jsonb_build_object('ok', true, 'child_id', p_child, 'has_schedule', true, 'date', v_s ->> 'today',
    'done', (v_s -> 'days' -> 0 ->> 'done')::int, 'total', (v_s -> 'days' -> 0 ->> 'total')::int);
end $$;

-- ============================================================ BE-02: bấm Xong / Hoàn tác
create function app.task_check(p_child uuid, p_block_key text, p_done boolean, p_day date default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid    uuid := (select auth.uid());
  v_who    text;
  v_day    date := coalesce(p_day, private.vn_today());
  v_st     app.schedule_state;
  v_v      app.schedule_versions;
  v_blk    jsonb;
  v_actor  uuid;
  v_last   boolean;
begin
  v_who := private.schedule_reader(p_child);
  if p_done is null or p_block_key is null then perform app.fail('VALIDATION', 'BE-02', 'Thiếu khối hoặc trạng thái.'); end if;
  if v_day <> private.vn_today() then perform app.fail('VALIDATION', 'BE-02', 'Chỉ đánh dấu việc của hôm nay.'); end if;
  if app.household_frozen(p_child) then perform app.fail('FROZEN', 'BR-FAM-054', 'Gia đình đang tạm dừng.'); end if;

  select * into v_st from app.schedule_state s where s.child_id = p_child;
  select * into v_v from app.schedule_versions v where v.id = v_st.effective_version_id;
  if v_v.id is null then perform app.fail('NOT_FOUND', 'BE-02', 'Con chưa có lịch.'); end if;
  select x.blk into v_blk from jsonb_array_elements(private.blocks_of_day(v_v.output, v_day)) x(blk)
  where (x.blk ->> 'bat_dau') || '|' || (x.blk ->> 'khoi') = p_block_key limit 1;
  if v_blk is null then perform app.fail('NOT_FOUND', 'BE-02', 'Không có việc này trong lịch hôm nay.'); end if;

  if v_who = 'DEVICE' then
    if coalesce(v_blk ->> 'xac_nhan', '') not in ('Con bấm Xong', 'Ảnh') then
      perform app.fail('FORBIDDEN', 'BE-02', 'Việc này không do con tự đánh dấu.');
    end if;
    select b.id into v_actor from app.device_bindings b where b.child_id = p_child and b.device_user_id = v_uid and b.state = 'HIEU_LUC' limit 1;
    if private.child_tier(p_child) <> 'SUBSCRIBED' then   -- D-79: con gói Free xem lịch, chưa đánh dấu Xong
      perform app.fail('FORBIDDEN', 'D-79', 'Đánh dấu Xong cần Child License còn hạn.');
    end if;
  else
    if coalesce(v_blk ->> 'xac_nhan', '') <> 'Bố mẹ xác nhận' then
      perform app.fail('FORBIDDEN', 'BE-02', 'Việc này do con tự đánh dấu.');
    end if;
    select m.id into v_actor from app.members m join app.children c on c.household_id = m.household_id
    where c.id = p_child and m.user_id = v_uid and m.status = 'DA_THAM_GIA' and m.role = 'PRIMARY';
    if v_actor is null then perform app.fail('FORBIDDEN', 'BE-02', 'Chỉ người quản lý gia đình xác nhận việc này.'); end if;
  end if;

  select t.done into v_last from private.task_checks t
  where t.child_id = p_child and t.day = v_day and t.block_key = p_block_key order by t.created_at desc limit 1;
  if coalesce(v_last, false) is distinct from p_done then   -- bấm lặp cùng trạng thái: không ghi thêm
    insert into private.task_checks (child_id, day, block_key, version_id, done, actor_kind, actor_id)
    values (p_child, v_day, p_block_key, v_v.id, p_done, case when v_who = 'DEVICE' then 'device' else 'member' end, v_actor);
  end if;
  return jsonb_build_object('ok', true, 'child_id', p_child, 'date', to_char(v_day, 'YYYY-MM-DD'), 'key', p_block_key, 'done', p_done,
    'progress', app.child_today_progress(p_child));
end $$;

-- ============================================================ purge: xóa nhật ký Xong theo con, theo hộ (cascade cũng xóa; ghi rõ cho TRIAL-FK)
do $$
declare
  d text;
  a text;
begin
  d := pg_get_functiondef('app.purge_child(uuid, text)'::regprocedure);
  a := 'delete from app.grants t where t.child_id = p_child;';
  if position(a in d) = 0 then raise exception 'purge_child: không thấy đoạn cần sửa'; end if;
  execute replace(d, a, 'delete from private.task_checks t where t.child_id = p_child;' || chr(10) || '  ' || a);

  d := pg_get_functiondef('app.purge_household(uuid, text)'::regprocedure);
  a := 'delete from app.grants t where t.child_id in (select c.id from app.children c where c.household_id = p_household);';
  if position(a in d) = 0 then raise exception 'purge_household: không thấy đoạn cần sửa'; end if;
  execute replace(d, a, 'delete from private.task_checks t where t.child_id in (select c.id from app.children c where c.household_id = p_household);'
    || chr(10) || '  ' || a);
end $$;

revoke all on function private.vn_today(), private.weekday_code(date), private.block_counts(jsonb), private.schedule_reader(uuid),
  private.blocks_of_day(jsonb, date), private.day_view(uuid, uuid, jsonb, date) from public, anon, authenticated;
revoke all on function app.child_schedule(uuid, date, date), app.child_today_progress(uuid), app.task_check(uuid, text, boolean, date)
  from public, anon;
grant execute on function app.child_schedule(uuid, date, date), app.child_today_progress(uuid), app.task_check(uuid, text, boolean, date)
  to authenticated, service_role;
