-- expect: PAL-Q-03,PAL-Q-04
-- Lỗi: pal_limit trả hạn mức SUBSCRIBED cho mọi gói.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.pal_limit(text)'::regprocedure);
  n := replace(d, $f$when 'FREE'  then private.param_int('pal_questions_per_day_free')$f$, $t$when 'FREE'  then private.param_int('pal_questions_per_day_subscribed')$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
