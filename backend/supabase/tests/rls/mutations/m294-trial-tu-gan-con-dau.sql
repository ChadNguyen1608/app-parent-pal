-- expect: LIC-TRIAL-02
-- Lỗi: dùng thử tự gán license Child cho con đầu tiên (trái D-82: phụ huynh chọn Seat).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.trial_start(text, uuid)'::regprocedure);
  n := replace(d, $f$values (v_h.id, 'CHILD', 'TRIAL', now(), v_ends, v_child, v_child, 'self');$f$,
    $t$values (v_h.id, 'CHILD', 'TRIAL', now(), v_ends, coalesce(v_child, (select c.id from app.children c where c.household_id = v_h.id and c.hidden_at is null order by c.created_at limit 1)), v_child, 'self');$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
