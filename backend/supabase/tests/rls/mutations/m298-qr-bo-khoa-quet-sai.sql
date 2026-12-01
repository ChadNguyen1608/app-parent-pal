-- expect: QR-REDEEM-03
-- Lỗi: quét sai bao nhiêu lần cũng không bị khóa.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.pair_qr_redeem(text)'::regprocedure);
  n := replace(d, $f$if v_until is not null then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
