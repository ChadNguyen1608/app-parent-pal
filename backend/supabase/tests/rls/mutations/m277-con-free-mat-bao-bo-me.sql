-- expect: LIC-GATE-03
-- Lỗi: con Free mất nút "Báo bố mẹ ngay" (trái D-79).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.my_family_state()'::regprocedure);
  n := replace(d, $f$'can_alert', true$f$, $t$'can_alert', v_tier = 'SUBSCRIBED'$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
