-- expect: PUSH-05
-- Lỗi: thu hồi máy con không xóa token FCM: máy đã bị gỡ vẫn nhận thông báo đẩy.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.tg_push_tokens_binding()'::regprocedure);
  n := replace(d, $f$delete from private.push_tokens t where t.binding_id = new.id;$f$, $t$null;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
