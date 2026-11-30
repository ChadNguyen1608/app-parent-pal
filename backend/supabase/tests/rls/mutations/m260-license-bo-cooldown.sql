-- expect: LIC-MOVE-02
-- Lỗi: license_assign bỏ kiểm cooldown 7 ngày: chuyển lại ngay được.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_assign(uuid,uuid)'::regprocedure);
  n := replace(d, $f$if v_until > now() then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
