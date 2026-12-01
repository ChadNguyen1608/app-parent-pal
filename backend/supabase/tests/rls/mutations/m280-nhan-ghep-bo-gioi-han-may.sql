-- expect: LIC-DEV-02
-- Lỗi: pair_accept bỏ giới hạn máy DEV-01.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.pair_accept()'::regprocedure);
  n := replace(d, $f$if (select count(*) from app.device_bindings b where b.child_id = v_b.child_id and b.state = 'HIEU_LUC') >= private.param_int('device_max_child') then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
