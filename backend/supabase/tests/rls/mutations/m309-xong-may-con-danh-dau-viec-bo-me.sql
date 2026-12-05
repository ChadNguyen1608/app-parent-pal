-- expect: TASK-03
-- Lỗi: máy con được bấm Xong cả khối "Bố mẹ xác nhận".
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.task_check(uuid, text, boolean, date)'::regprocedure);
  n := replace(d, $f$not in ('Con bấm Xong', 'Ảnh')$f$, $t$not in ('Con bấm Xong', 'Ảnh', 'Bố mẹ xác nhận')$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
