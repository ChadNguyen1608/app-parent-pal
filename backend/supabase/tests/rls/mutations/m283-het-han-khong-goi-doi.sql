-- expect: LIC-EXP-01
-- Lỗi: job_plan_expiry không ghi goi_doi khi Child License hết hạn (máy con không biết).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.job_plan_expiry(timestamptz)'::regprocedure);
  n := replace(d, $f$from app.device_bindings b where b.child_id = r.child_id and b.state = 'HIEU_LUC';$f$, $t$from app.device_bindings b where b.child_id = r.child_id and b.state = 'HIEU_LUC' and false;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
