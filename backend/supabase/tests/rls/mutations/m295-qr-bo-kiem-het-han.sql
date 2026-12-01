-- expect: QR-REDEEM-02
-- Lỗi: QR hết hạn vẫn quét được.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.pair_qr_redeem(text)'::regprocedure);
  n := replace(d, $f$if v_inv.expires_at <= now() then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
