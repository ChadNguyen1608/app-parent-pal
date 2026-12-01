-- expect: LIC-MOVE-06
-- Lỗi: license_assign bỏ kiểm quyền Owner: người lớn khác trong hộ cũng chuyển được.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_assign(uuid,uuid)'::regprocedure);
  n := replace(d, $f$if v_state <> 'ALLOW' then perform app.reject_child(v_uid, v_state, p_child); end if;$f$, $t$$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
