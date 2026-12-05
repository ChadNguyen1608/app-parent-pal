-- expect: CHR-05
-- Lỗi: thêm lại con không kiểm Seat trống.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.child_restore(uuid)'::regprocedure);
  n := replace(d, $f$if (v_cap ->> 'child_used')::int >= (v_cap ->> 'child_max')::int then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
