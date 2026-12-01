-- expect: QR-CREATE-04
-- Lỗi: tạo QR khi con đã đủ máy (DEV-01).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.pair_qr_create(uuid, text)'::regprocedure);
  n := replace(d, $f$if (select count(*) from app.device_bindings b where b.child_id = p_child and b.state = 'HIEU_LUC') >= v_max then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
