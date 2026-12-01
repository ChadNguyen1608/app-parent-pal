-- expect: CA-DEV-INFO-04
-- Lỗi: máy đã bị gỡ vẫn ghi được thông tin (không lọc trạng thái HIEU_LUC).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.device_report(text, text, text, text, integer)'::regprocedure);
  n := replace(d, $f$where b.device_user_id = v_uid and b.state = 'HIEU_LUC' for update;$f$, $t$where b.device_user_id = v_uid order by b.state = 'HIEU_LUC' desc limit 1 for update;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
