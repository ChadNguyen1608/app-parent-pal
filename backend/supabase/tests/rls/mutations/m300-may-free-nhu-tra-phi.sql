-- expect: CA-DEV-MAX-01
-- Lỗi: con gói Free cũng được 2 máy (bỏ DEC-10).
create or replace function private.device_max_for_child(p_child uuid) returns int
language sql stable security definer set search_path = '' as $$ select private.param_int('device_max_child') $$;
