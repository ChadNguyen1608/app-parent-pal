-- expect: LIC-MOVE-04
-- Lỗi: Remove Child đặt lại mốc cooldown: xóa con rồi cấp lại ngay.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.tg_child_release_license()'::regprocedure);
  n := replace(d, $f$update app.licenses set child_id = null, updated_at = now() where child_id = new.id;$f$, $t$update app.licenses set child_id = null, last_moved_at = null, updated_at = now() where child_id = new.id;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
