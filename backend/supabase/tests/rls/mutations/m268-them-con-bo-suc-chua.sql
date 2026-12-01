-- expect: LIC-CAP-01,LIC-CAP-03
-- Lỗi: child_create bỏ kiểm sức chứa Child theo gói của Owner.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.child_create(uuid,text,integer,integer,boolean,uuid)'::regprocedure);
  n := replace(d, $f$if (v_cap ->> 'child_used')::int >= (v_cap ->> 'child_max')::int then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
