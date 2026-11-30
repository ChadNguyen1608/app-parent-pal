-- expect: LIC-DB-02,RLS-GEN-04
-- Lỗi: cấp EXECUTE license_grant cho authenticated (và bỏ require_system): người dùng tự cấp license.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_grant(uuid,text,text,timestamptz,uuid,text,text)'::regprocedure);
  n := replace(d, $f$perform private.require_system();$f$, '');
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
grant execute on function app.license_grant(uuid, text, text, timestamptz, uuid, text, text) to authenticated;
