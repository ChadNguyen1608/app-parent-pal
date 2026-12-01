-- expect: CA-DEV-INFO-04
-- Lỗi: máy báo thông tin với epoch cũ vẫn được ghi.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.device_report(text, text, text, text, integer)'::regprocedure);
  n := replace(d, $f$if p_binding_epoch is not null and p_binding_epoch <> v_b.epoch then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
