-- expect: PAL-Q-03
-- Lỗi: pal_limit tính TRIAL như FREE (10 lượt thay vì 20).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.pal_limit(text)'::regprocedure);
  n := replace(d, $f$when 'TRIAL' then private.param_int('pal_questions_per_day_trial')$f$, $t$when 'TRIAL' then private.param_int('pal_questions_per_day_free')$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
