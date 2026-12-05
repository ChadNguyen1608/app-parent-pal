-- expect: OWN-04
-- Lỗi: chuyển Owner cho người không phải Guardian đang tham gia.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.owner_transfer_request(uuid)'::regprocedure);
  n := replace(d, $f$if v_to.role <> 'SUPPORTER' or v_to.status <> 'DA_THAM_GIA' then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
