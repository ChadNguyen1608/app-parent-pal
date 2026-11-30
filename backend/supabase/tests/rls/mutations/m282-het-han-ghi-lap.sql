-- expect: LIC-EXP-01
-- Lỗi: job_plan_expiry không đánh dấu đã ghi: ghi plan.expired và goi_doi lặp mỗi lần chạy.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.job_plan_expiry(timestamptz)'::regprocedure);
  n := replace(d, $f$update app.licenses set expired_noted_at = p_now where id = r.id;$f$, $t$$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
