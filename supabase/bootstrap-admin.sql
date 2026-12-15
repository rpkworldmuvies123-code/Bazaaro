-- After creating and confirming your merchant account, replace the email below
-- with that exact account email, then run this once in Supabase SQL Editor.
insert into public.admin_users (user_id)
select id
from auth.users
where lower(email) = lower('REPLACE_WITH_YOUR_LOGIN_EMAIL')
on conflict (user_id) do nothing;
