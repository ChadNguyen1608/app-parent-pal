-- expect: LIC-MOVE-04,LIC-TIER-02
-- Lỗi: Remove Child không trả license về Pool: license vẫn gắn với con đã ẩn.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.tg_child_release_license()'::regprocedure);
  n := replace(d, $f$update app.licenses set child_id = null, updated_at = now() where child_id = new.id;$f$, $t$null;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
