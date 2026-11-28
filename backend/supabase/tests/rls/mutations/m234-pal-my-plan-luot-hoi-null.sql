-- expect: PAL-Q-05,PLAN-MY-01
-- Lỗi: app.my_plan trả pal_questions_left = null thay vì số lượt hỏi Pal còn lại.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.my_plan()'::regprocedure);
  n := replace(d, $f$'pal_questions_left', (v_pal -> 'remaining')$f$, $t$'pal_questions_left', null$t$);
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
