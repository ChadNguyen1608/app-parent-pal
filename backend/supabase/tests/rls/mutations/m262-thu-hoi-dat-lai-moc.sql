-- expect: LIC-MOVE-03
-- Lỗi: license_release đặt lại mốc cooldown: trả rồi cấp lại để né 7 ngày.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_release(uuid)'::regprocedure);
  n := replace(d, $f$update app.licenses l set child_id = null, updated_at = now() where l.id = p_license;$f$, $t$update app.licenses l set child_id = null, last_moved_at = now(), updated_at = now() where l.id = p_license;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
