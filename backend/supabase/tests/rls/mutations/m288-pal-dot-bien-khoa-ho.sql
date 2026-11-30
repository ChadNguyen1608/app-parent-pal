-- expect: PAL-SPIKE-01,PAL-SPIKE-03
-- Lỗi: pal_check_usage khóa hộ khi đột biến (trái D-81: chỉ cảnh báo).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.pal_check_usage(uuid)'::regprocedure);
  n := replace(d, $f$if v_h1 > greatest(v_floor, v_factor * v_avg) then$f$, $t$if v_h1 > greatest(v_floor, v_factor * v_avg) then insert into private.pal_locks (household_id, reason) values (p_household, 'SPIKE') on conflict do nothing;$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
