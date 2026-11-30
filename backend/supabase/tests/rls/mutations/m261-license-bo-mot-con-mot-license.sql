-- expect: LIC-MOVE-05
-- Lỗi: license_assign bỏ kiểm LIC-02: con đã có license vẫn được cấp thêm.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_assign(uuid,uuid)'::regprocedure);
  n := replace(d, $f$if exists (select 1 from app.licenses l where l.child_id = p_child and l.id <> p_license) then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
