-- expect: LIC-TRIAL-01,LIC-TRIAL-04
-- Lỗi: trial_start cố định 7 ngày thay vì đọc setting trial_days (D-78: 10 ngày).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.trial_start(text,uuid)'::regprocedure);
  n := replace(d, $f$v_ends := now() + make_interval(days => v_days);$f$, $t$v_ends := now() + make_interval(days => 7);$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
