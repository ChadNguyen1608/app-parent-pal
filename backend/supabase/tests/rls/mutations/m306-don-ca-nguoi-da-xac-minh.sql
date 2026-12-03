-- expect: CLEAN-01
-- Lỗi: job dọn tài khoản bỏ điều kiện "chưa nhập đúng OTP": xóa cả người lớn đã xác minh.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.job_auth_cleanup(timestamptz)'::regprocedure);
  n := replace(d, $f$and u.email_confirmed_at is null$f$, $t$$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
