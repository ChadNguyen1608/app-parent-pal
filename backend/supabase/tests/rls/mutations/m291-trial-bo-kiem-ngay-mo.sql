-- expect: LIC-TRIAL-OPEN-01
-- Lỗi: bỏ kiểm "ngày thứ 3 kể từ khi tạo FamilySpace" (D-82): hộ mới tạo bật dùng thử ngay.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.trial_start(text, uuid)'::regprocedure);
  n := replace(d, $f$if (now() at time zone 'Asia/Ho_Chi_Minh')::date < v_open then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
