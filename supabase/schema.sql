-- Du'a Coach: optional sign-in. Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once.

-- 1) One row of progress per learner. Nothing else about them is stored here.
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint progress_data_size check (pg_column_size(data) < 200000)
);

alter table public.progress enable row level security;

-- Each signed-in learner can only see and change their own row.
drop policy if exists "read own progress" on public.progress;
create policy "read own progress" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "insert own progress" on public.progress;
create policy "insert own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "update own progress" on public.progress;
create policy "update own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon;

-- 2) "Delete my account": removes the account; its progress row goes with it (on delete cascade).
--    Runs as the database owner but only ever deletes the caller's own account, so no secret key is needed.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- 3) Keep only what sign-in needs. Google sends a name and photo by default; drop them on arrival.
create or replace function public.strip_profile_details()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  extra text[] := array['name', 'full_name', 'avatar_url', 'picture', 'given_name', 'family_name',
                        'nickname', 'preferred_username', 'user_name', 'locale', 'custom_claims'];
begin
  if tg_table_name = 'users' then
    new.raw_user_meta_data := coalesce(new.raw_user_meta_data, '{}'::jsonb) - extra;
  elsif tg_table_name = 'identities' then
    new.identity_data := coalesce(new.identity_data, '{}'::jsonb) - extra;
  end if;
  return new;
end;
$$;

drop trigger if exists strip_profile_details on auth.users;
create trigger strip_profile_details
  before insert or update of raw_user_meta_data on auth.users
  for each row execute function public.strip_profile_details();

-- Also strip the copy kept on the sign-in identity, where the project allows it.
do $$
begin
  execute 'drop trigger if exists strip_profile_details on auth.identities';
  execute 'create trigger strip_profile_details before insert or update of identity_data on auth.identities
           for each row execute function public.strip_profile_details()';
exception when others then
  raise notice 'Skipped the auth.identities trigger: %', sqlerrm;
end;
$$;

-- Clear any name or photo already stored (for example from testing before this file was run).
update auth.users set raw_user_meta_data = raw_user_meta_data
  - array['name', 'full_name', 'avatar_url', 'picture', 'given_name', 'family_name', 'nickname', 'preferred_username', 'user_name', 'locale', 'custom_claims']
  where raw_user_meta_data ?| array['name', 'full_name', 'avatar_url', 'picture'];
