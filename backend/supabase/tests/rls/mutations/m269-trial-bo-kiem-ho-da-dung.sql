-- expect: LIC-TRIAL-03
-- Lỗi: trial_start bỏ kiểm hộ đã có Owner License: dùng thử lặp được.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.trial_start(text,uuid)'::regprocedure);
  n := replace(d, $f$if exists (select 1 from app.licenses l where l.household_id = v_h.id and l.kind = 'OWNER') then$f$, $t$if false then$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
