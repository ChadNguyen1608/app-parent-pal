-- expect: SCHED-R-04
-- Lỗi: người lớn hộ khác đọc được lịch (bỏ kiểm quyền xem MD-LICH).
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('private.schedule_reader(uuid)'::regprocedure);
  n := replace(d, $f$in ('ALLOW', 'FROZEN') then return 'ADULT'$f$, $t$is not null then return 'ADULT'$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
