-- expect: PAL-Q-01,PAL-Q-03
-- Lỗi: private.household_tier không đọc gói thật, coi mọi hộ là TRIAL (TODO cũ của D-69).
create or replace function private.household_tier(p_household uuid) returns text
language sql stable security definer set search_path = '' as $$ select 'TRIAL'::text $$;
