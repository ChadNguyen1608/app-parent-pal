-- expect: LIC-DEV-03
-- Lỗi: unlink_device bỏ yêu cầu chọn máy khi con có nhiều máy.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.unlink_device(uuid,text,integer,uuid)'::regprocedure);
  n := replace(d, $f$if v_n > 1 then perform app.fail('VALIDATION', 'DEV-02', 'Con có nhiều máy. Hãy chọn máy cần hủy.'); end if;$f$, $t$$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
