create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('viewer', 'admin', 'super_admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_submissions (
  id uuid primary key default extensions.gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  organization text,
  project_type text not null,
  budget text,
  timeline text,
  contact_method text,
  description text not null,
  status text not null default 'new',
  internal_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_rate_limits (
  key_hash text primary key,
  window_started_at timestamptz not null,
  request_count integer not null
);

alter table public.admin_users
  add column if not exists role text,
  add column if not exists created_at timestamptz not null default now();

alter table public.contact_submissions
  add column if not exists status text not null default 'new',
  add column if not exists internal_notes text,
  add column if not exists created_at timestamptz not null default now();

alter table public.admin_users
  alter column role set not null,
  drop constraint if exists admin_users_role_check,
  add constraint admin_users_role_check check (role in ('viewer', 'admin', 'super_admin'));

alter table public.contact_submissions
  drop constraint if exists contact_submissions_status_check,
  add constraint contact_submissions_status_check check (status in ('new', 'contacted', 'qualified', 'closed'));

alter table public.admin_users enable row level security;
alter table public.contact_submissions enable row level security;
alter table public.contact_rate_limits enable row level security;

revoke all on table public.admin_users from anon, authenticated;
revoke all on table public.contact_submissions from anon, authenticated;
revoke all on table public.contact_rate_limits from anon, authenticated;

grant select on table public.admin_users to authenticated;
grant select, update (status, internal_notes) on table public.contact_submissions to authenticated;
grant all on table public.admin_users, public.contact_submissions, public.contact_rate_limits to service_role;

-- Replace every pre-existing policy so this migration is the complete,
-- auditable authorization source rather than an additive partial override.
do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('admin_users', 'contact_submissions', 'contact_rate_limits')
  loop
    execute format(
      'drop policy if exists %I on %I.%I',
      existing_policy.policyname,
      existing_policy.schemaname,
      existing_policy.tablename
    );
  end loop;
end;
$$;

create policy "Administrators can read their own role"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()));

create policy "Administrators can read enquiries"
on public.contact_submissions
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
      and role in ('viewer', 'admin', 'super_admin')
  )
);

create policy "Editors can update enquiries"
on public.contact_submissions
for update
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
      and role in ('admin', 'super_admin')
  )
)
with check (
  exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
      and role in ('admin', 'super_admin')
  )
);

create or replace function public.check_contact_rate_limit(
  p_key_hash text,
  p_window_seconds integer default 3600,
  p_max_requests integer default 5
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  if p_key_hash is null
    or length(p_key_hash) < 32
    or p_window_seconds < 1
    or p_max_requests < 1 then
    return false;
  end if;

  insert into public.contact_rate_limits as limits (
    key_hash,
    window_started_at,
    request_count
  )
  values (p_key_hash, now(), 1)
  on conflict (key_hash) do update
  set
    window_started_at = case
      when limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
        then now()
      else limits.window_started_at
    end,
    request_count = case
      when limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
        then 1
      else limits.request_count + 1
    end
  returning request_count into current_count;

  return current_count <= p_max_requests;
end;
$$;

revoke all on function public.check_contact_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_contact_rate_limit(text, integer, integer) to service_role;

comment on table public.admin_users is 'Server-managed administrator roles. Clients can only read their own row.';
comment on table public.contact_submissions is 'Contact requests written by the submit-contact Edge Function and protected by RLS.';
comment on table public.contact_rate_limits is 'Hashed request identifiers used for atomic Edge Function rate limiting.';
