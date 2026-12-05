-- expect: CHR-01
-- Lỗi: gỡ con nhưng máy con vẫn còn liên kết hiệu lực.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.child_remove(uuid, boolean)'::regprocedure);
  n := replace(d, $f$state in ('CHO_XAC_NHAN_MAY_CON', 'HIEU_LUC', 'CHO_XAC_MINH')$f$, $t$state in ('CHO_XAC_NHAN_MAY_CON', 'CHO_XAC_MINH')$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
