-- Ejecuta este archivo en Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 160),
  token text not null unique,
  max_people integer not null default 1 check (max_people between 1 and 20),
  rsvp_status text check (rsvp_status in ('yes','no')),
  attendee_count integer not null default 0 check (attendee_count >= 0 and attendee_count <= max_people),
  companion_names text[] not null default '{}',
  notes text,
  responded_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
alter table public.guests enable row level security;

-- Solo usuarios incluidos manualmente en admin_users pueden administrar invitados.
create policy "Admins can view admin list" on public.admin_users for select to authenticated
using (user_id = auth.uid());
create policy "Admins manage guests" on public.guests for all to authenticated
using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));

-- No se habilita acceso anónimo directo a guests. Los invitados usan la Edge Function.
revoke all on public.guests from anon;
revoke all on public.guests from authenticated;
grant select, insert, update, delete on public.guests to authenticated;
