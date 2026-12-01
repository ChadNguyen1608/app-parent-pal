-- expect: LIC-MOVE-02
-- Lỗi: cấp lần đầu cũng đặt mốc cooldown (trái D-82: chỉ tính từ lần chuyển).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.license_assign(uuid, uuid)'::regprocedure);
  n := replace(d, $f$v_mark := case when v_move then now() else v_l.last_moved_at end;$f$, $t$v_mark := now();$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
