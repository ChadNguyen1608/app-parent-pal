-- expect: LIC-TRIAL-04
-- Lỗi: trial_start không giới hạn cho Owner: người lớn khác cũng bắt đầu dùng thử được.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.trial_start(text,uuid)'::regprocedure);
  n := replace(d, $f$and m.role = 'PRIMARY';$f$, $t$;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
