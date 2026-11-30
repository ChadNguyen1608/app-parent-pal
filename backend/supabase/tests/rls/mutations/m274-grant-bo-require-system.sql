-- expect: LIC-DB-02
-- Lỗi: license_grant bỏ require_system: cấp nhầm EXECUTE là người dùng tự cấp license.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_grant(uuid,text,text,timestamptz,uuid,text,text)'::regprocedure);
  n := replace(d, $f$perform private.require_system();$f$, $t$$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
