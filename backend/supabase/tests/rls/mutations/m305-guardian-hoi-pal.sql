-- expect: GRD-PAL-01
-- Lỗi: bỏ chặn Pal cho người không phải Owner (Guardian hỏi được Pal).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.pal_state(uuid)'::regprocedure);
  n := replace(d, $f$when v_m.role <> 'PRIMARY' then 'NOT_OWNER'$f$, $t$when false then 'NOT_OWNER'$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
