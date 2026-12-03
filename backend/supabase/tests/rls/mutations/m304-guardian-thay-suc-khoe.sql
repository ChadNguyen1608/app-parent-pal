-- expect: GRD-SEE-02
-- Lỗi: Guardian được grant cả MD-SUCKHOE (thấy ghi chú sức khỏe của con).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.guardian_grant(uuid, uuid)'::regprocedure);
  n := replace(d, $f$('MD-LICH'), ('MD-CONBAO')$f$, $t$('MD-LICH'), ('MD-CONBAO'), ('MD-SUCKHOE')$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
