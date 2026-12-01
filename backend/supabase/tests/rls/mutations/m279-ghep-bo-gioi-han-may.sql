-- expect: LIC-DEV-01
-- Lỗi: pair_confirm bỏ giới hạn máy DEV-01: ghép vô hạn máy cho một con.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.pair_confirm(uuid,text,text)'::regprocedure);
  n := replace(d, $f$if (select count(*) from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC') >= private.param_int('device_max_child') then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
