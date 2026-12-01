-- expect: LIC-MOVE-03
-- Lỗi: cấp cho con khác qua Pool không tính là chuyển (D-82): trả về kho rồi cấp con khác để né cooldown.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_assign(uuid, uuid)'::regprocedure);
  n := replace(d, $f$v_move := v_l.child_id is not null or (v_l.last_child_id is not null and v_l.last_child_id <> p_child);$f$, $t$v_move := v_l.child_id is not null;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
