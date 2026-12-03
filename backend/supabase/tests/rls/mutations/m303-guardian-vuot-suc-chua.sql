-- expect: GRD-JOIN-05
-- Lỗi: guardian_join bỏ kiểm sức chứa Guardian lúc quét (gia đình vượt FS-01).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.guardian_join(text, text)'::regprocedure);
  n := replace(d, $f$if (v_cap ->> 'guardian_used')::int >= (v_cap ->> 'guardian_max')::int then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
