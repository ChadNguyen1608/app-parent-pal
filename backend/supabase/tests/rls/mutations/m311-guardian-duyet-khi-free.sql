-- expect: PROP-06
-- Lỗi: Guardian duyệt đề xuất cả khi gia đình ở gói FREE.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.can_decide_proposal(uuid)'::regprocedure);
  n := replace(d, $f$and private.plan_tier(c.household_id) <> 'FREE'$f$, $t$and true$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
