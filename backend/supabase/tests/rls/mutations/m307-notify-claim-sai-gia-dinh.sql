-- expect: NOTI-02
-- Lỗi: notify_claim bỏ lọc theo gia đình: lần đẩy hàng đợi của một gia đình lấy cả thông báo (kèm token) của gia đình khác.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.notify_claim(uuid, integer)'::regprocedure);
  n := replace(d, $f$where c.household_id = p_household and n.state = 'CHO_GUI' and n.send_after <= now()$f$, $t$where n.state = 'CHO_GUI' and n.send_after <= now()$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
