begin;

do $$
begin
  create type public.admin_role as enum ('owner', 'admin', 'support');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.admin_users (
  user_id uuid primary key references public.users(id) on delete cascade,
  role public.admin_role not null default 'admin',
  is_active boolean not null default true,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.security_audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.users(id) on delete set null,
  event_type text not null,
  target_user_id uuid references public.users(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin(check_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_users admin_user
    where admin_user.user_id = check_user_id
      and admin_user.is_active = true
  );
$$;

create or replace function public.is_owner(check_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_users admin_user
    where admin_user.user_id = check_user_id
      and admin_user.role = 'owner'
      and admin_user.is_active = true
  );
$$;

drop trigger if exists admin_users_set_updated_at on public.admin_users;
create trigger admin_users_set_updated_at before update on public.admin_users for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;
alter table public.security_audit_events enable row level security;

drop policy if exists "Admins can read admin users" on public.admin_users;
drop policy if exists "Owners can manage admin users" on public.admin_users;
drop policy if exists "Admins can read security audit events" on public.security_audit_events;

create policy "Admins can read admin users"
on public.admin_users for select to authenticated
using (public.is_admin(auth.uid()));

create policy "Owners can manage admin users"
on public.admin_users for all to authenticated
using (public.is_owner(auth.uid()))
with check (public.is_owner(auth.uid()));

create policy "Admins can read security audit events"
on public.security_audit_events for select to authenticated
using (public.is_admin(auth.uid()));

commit;
