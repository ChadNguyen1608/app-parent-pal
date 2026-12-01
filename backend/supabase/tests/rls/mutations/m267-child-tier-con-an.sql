-- expect: LIC-TIER-02
-- Lỗi: child_tier tính cả con đã ẩn (Remove Child) là Subscribed.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.child_tier(uuid)'::regprocedure);
  n := replace(d, $f$and c.hidden_at is null) then 'SUBSCRIBED'$f$, $t$) then 'SUBSCRIBED'$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
