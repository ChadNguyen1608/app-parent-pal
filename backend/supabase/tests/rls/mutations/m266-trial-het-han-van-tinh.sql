-- expect: LIC-TIER-01
-- Lỗi: plan_tier tính Owner TRIAL đã hết hạn vẫn là TRIAL.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.plan_tier(uuid)'::regprocedure);
  n := replace(d, $f$and l.starts_at <= now() and l.expires_at > now()) then 'TRIAL'$f$, $t$) then 'TRIAL'$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
