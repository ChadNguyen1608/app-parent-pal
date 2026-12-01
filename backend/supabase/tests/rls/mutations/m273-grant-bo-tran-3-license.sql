-- expect: LIC-DB-03
-- Lỗi: license_grant bỏ trần 3 Child License còn hạn (LIC-01).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_grant(uuid,text,text,timestamptz,uuid,text,text)'::regprocedure);
  n := replace(d, $f$>= v_cap then$f$, $t$>= v_cap + 100 then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
