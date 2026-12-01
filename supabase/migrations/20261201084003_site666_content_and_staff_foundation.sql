create extension if not exists pgcrypto;

create type public.visibility_level as enum ('public', 'restricted', 'confidential');
create type public.mission_status as enum ('pending', 'successful', 'failed', 'refused');
create type public.report_kind as enum ('intermediate', 'final', 'incident', 'debrief');
create type public.staff_role as enum ('editor', 'admin');

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.staff_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.staff_role not null default 'editor',
  display_name text,
  created_at timestamptz not null default now()
);

create or replace function private.is_staff()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_members sm
    where sm.user_id = (select auth.uid())
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_members sm
    where sm.user_id = (select auth.uid())
      and sm.role = 'admin'::public.staff_role
  );
$$;

revoke all on function private.is_staff() from public;
revoke all on function private.is_admin() from public;
grant execute on function private.is_staff() to authenticated;
grant execute on function private.is_admin() to authenticated;

create table public.site_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  eyebrow text,
  lead text,
  body text not null default '',
  is_published boolean not null default false,
  visibility public.visibility_level not null default 'restricted',
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.divisions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  code text,
  title text not null,
  summary text not null default '',
  body text not null default '',
  is_published boolean not null default false,
  visibility public.visibility_level not null default 'restricted',
  sort_order integer not null default 0,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.dossiers (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  title text not null,
  category text,
  summary text not null default '',
  body text not null default '',
  classification text,
  is_published boolean not null default false,
  visibility public.visibility_level not null default 'restricted',
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.missions (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  title text not null,
  objective text not null default '',
  area text,
  status public.mission_status not null default 'pending',
  conclusion text not null default '',
  mia_count integer not null default 0 check (mia_count >= 0),
  kia_count integer not null default 0 check (kia_count >= 0),
  is_published boolean not null default false,
  visibility public.visibility_level not null default 'restricted',
  started_at timestamptz,
  ended_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.mission_reports (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions(id) on delete cascade,
  title text not null,
  kind public.report_kind not null default 'intermediate',
  content text not null default '',
  is_published boolean not null default false,
  visibility public.visibility_level not null default 'restricted',
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.staff_members enable row level security;
alter table public.site_pages enable row level security;
alter table public.divisions enable row level security;
alter table public.dossiers enable row level security;
alter table public.missions enable row level security;
alter table public.mission_reports enable row level security;
alter table public.audit_logs enable row level security;

create policy "staff can read own membership" on public.staff_members
for select to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "admins manage staff" on public.staff_members
for all to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "public reads published pages" on public.site_pages
for select to anon, authenticated
using (is_published and visibility = 'public');
create policy "staff read all pages" on public.site_pages
for select to authenticated using ((select private.is_staff()));
create policy "staff manage pages" on public.site_pages
for all to authenticated using ((select private.is_staff()))
with check ((select private.is_staff()));

create policy "public reads published divisions" on public.divisions
for select to anon, authenticated
using (is_published and visibility = 'public');
create policy "staff read all divisions" on public.divisions
for select to authenticated using ((select private.is_staff()));
create policy "staff manage divisions" on public.divisions
for all to authenticated using ((select private.is_staff()))
with check ((select private.is_staff()));

create policy "public reads published dossiers" on public.dossiers
for select to anon, authenticated
using (is_published and visibility = 'public');
create policy "staff read all dossiers" on public.dossiers
for select to authenticated using ((select private.is_staff()));
create policy "staff manage dossiers" on public.dossiers
for all to authenticated using ((select private.is_staff()))
with check ((select private.is_staff()));

create policy "public reads published missions" on public.missions
for select to anon, authenticated
using (is_published and visibility = 'public');
create policy "staff reads all missions" on public.missions
for select to authenticated using ((select private.is_staff()));
create policy "staff manages missions" on public.missions
for all to authenticated using ((select private.is_staff()))
with check ((select private.is_staff()));

create policy "public reads published reports" on public.mission_reports
for select to anon, authenticated
using (
  is_published and visibility = 'public'
  and exists (
    select 1 from public.missions m
    where m.id = mission_id and m.is_published and m.visibility = 'public'
  )
);
create policy "staff reads all reports" on public.mission_reports
for select to authenticated using ((select private.is_staff()));
create policy "staff manages reports" on public.mission_reports
for all to authenticated using ((select private.is_staff()))
with check ((select private.is_staff()));

create policy "staff reads audit logs" on public.audit_logs
for select to authenticated using ((select private.is_staff()));
create policy "staff inserts audit logs" on public.audit_logs
for insert to authenticated
with check ((select private.is_staff()) and actor_id = (select auth.uid()));

grant select on public.site_pages, public.divisions, public.dossiers, public.missions, public.mission_reports to anon;
grant select, insert, update, delete on public.site_pages, public.divisions, public.dossiers, public.missions, public.mission_reports to authenticated;
grant select on public.staff_members to authenticated;
grant insert, select on public.audit_logs to authenticated;
grant usage, select on all sequences in schema public to authenticated;
