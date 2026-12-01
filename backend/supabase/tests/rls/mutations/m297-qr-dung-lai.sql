-- expect: QR-REDEEM-02
-- Lỗi: QR đã dùng vẫn quét lại được (không dùng một lần).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.pair_qr_redeem(text)'::regprocedure);
  n := replace(d, $f$where i.token_hmac = private.pair_qr_hmac(p_token) and i.state = 'CON_HAN' for update;$f$, $t$where i.token_hmac = private.pair_qr_hmac(p_token) and i.state in ('CON_HAN', 'DA_DUNG') for update;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
