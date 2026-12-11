-- Beam — paid access, plan details and device limits.
-- Run after 0001_init.sql (Supabase SQL editor, or `supabase db push`).

-- ---------------------------------------------------------------------------
-- profiles: what the account has paid for. Written by the server only.
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists plan               text,
  add column if not exists device_limit       integer not null default 1,
  add column if not exists current_period_end timestamptz;

-- Before this migration a signed-in user could update their own profile row,
-- which let anyone set subscription_status = 'active' from the browser.
-- Profiles are created by the signup trigger and updated only by the server
-- (service role), so the browser gets read access and nothing else.
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;

-- True while the signed-in user has a subscription in good standing.
create or replace function public.has_active_subscription()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.subscription_status in ('active', 'trialing')
  );
$$;

revoke all on function public.has_active_subscription() from public;
grant execute on function public.has_active_subscription() to authenticated;

-- ---------------------------------------------------------------------------
-- notes, todos, messages: reading and deleting your own rows is always
-- allowed, so a lapsed account can still export and delete its data.
-- Creating and changing rows needs an active subscription.
-- ---------------------------------------------------------------------------
drop policy if exists "Users manage their own notes" on public.notes;

create policy "Users read their own notes"
  on public.notes for select
  using (auth.uid() = user_id);

create policy "Users delete their own notes"
  on public.notes for delete
  using (auth.uid() = user_id);

create policy "Subscribers add their own notes"
  on public.notes for insert
  with check (auth.uid() = user_id and public.has_active_subscription());

create policy "Subscribers edit their own notes"
  on public.notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and public.has_active_subscription());

drop policy if exists "Users manage their own todos" on public.todos;

create policy "Users read their own todos"
  on public.todos for select
  using (auth.uid() = user_id);

create policy "Users delete their own todos"
  on public.todos for delete
  using (auth.uid() = user_id);

create policy "Subscribers add their own todos"
  on public.todos for insert
  with check (auth.uid() = user_id and public.has_active_subscription());

create policy "Subscribers edit their own todos"
  on public.todos for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and public.has_active_subscription());

drop policy if exists "Users manage their own messages" on public.messages;

create policy "Users read their own messages"
  on public.messages for select
  using (auth.uid() = user_id);

create policy "Users delete their own messages"
  on public.messages for delete
  using (auth.uid() = user_id);

create policy "Subscribers add their own messages"
  on public.messages for insert
  with check (auth.uid() = user_id and public.has_active_subscription());

-- Counting recent messages for the assistant's rate limit.
create index if not exists messages_user_role_created_idx
  on public.messages (user_id, role, created_at desc);

-- ---------------------------------------------------------------------------
-- devices: one row per browser signed in to an account. A plan allows a set
-- number of them (profiles.device_limit). The server registers and removes
-- devices with the service role, which is where the limit is enforced; the
-- browser can only read its own list.
-- ---------------------------------------------------------------------------
create table if not exists public.devices (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  label        text not null default 'Unknown device',
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists devices_user_created_idx
  on public.devices (user_id, created_at);

alter table public.devices enable row level security;

create policy "Users see their own devices"
  on public.devices for select
  using (auth.uid() = user_id);
