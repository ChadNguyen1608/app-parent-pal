-- expect: LIC-GATE-03
-- Lỗi: my_family_state cho con Free đánh dấu Xong (quyền chỉ của Child License).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.my_family_state()'::regprocedure);
  n := replace(d, $f$'can_mark_done', v_tier = 'SUBSCRIBED'$f$, $t$'can_mark_done', true$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
