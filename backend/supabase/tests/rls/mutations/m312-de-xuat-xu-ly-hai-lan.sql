-- expect: PROP-05
-- Lỗi: đề xuất đã từ chối vẫn duyệt lại được.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('app.proposal_decide(uuid, boolean, text)'::regprocedure);
  n := replace(d, $f$if v_p.state <> 'CHO_DUYET' then perform app.fail('VALIDATION', 'BE-03', 'Đề xuất này đã được xử lý.'); end if;$f$, '');
  if n = d then raise exception 'đột biến không áp được'; end if;
  execute n;
end $m$;
