-----------------------------------------------------------------------
-- USERS TABLE (linked to auth.users)
-----------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Index for faster lookups
create index if not exists idx_users_email on public.users(email);

-----------------------------------------------------------------------
-- TRIGGER: auto insert user into public.users
-----------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-----------------------------------------------------------------------
-- SETTINGS TABLE
-----------------------------------------------------------------------
create table if not exists public.settings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid unique not null references public.users(id) on delete cascade,
  output_language text default 'English' not null,
  code_language text default 'TypeScript' not null,
  audio_language text default 'English' not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Index for faster user lookups
create index if not exists idx_settings_user_id on public.settings(user_id);

-----------------------------------------------------------------------
-- PROFILES TABLE (Student, Job, Professional, Curious data)
-----------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid unique not null references public.users(id) on delete cascade,
  role_type text not null check (role_type in ('student', 'job', 'professional', 'curious')),
  field1 text,
  field2 text,
  field3 text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Index for faster user lookups
create index if not exists idx_profiles_user_id on public.profiles(user_id);
create index if not exists idx_profiles_role_type on public.profiles(role_type);

-----------------------------------------------------------------------
-- PAYMENTS TABLE (PayU)
-----------------------------------------------------------------------
create table if not exists public.payments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  order_id text unique not null,
  payu_txn_id text unique,
  amount numeric(10,2) not null check (amount >= 0),
  currency text default 'INR' not null,
  status text default 'pending' not null check (status in ('pending', 'success', 'failed', 'cancelled')),
  plan text,
  payu_signature text,
  gateway_response jsonb,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Indexes for faster queries
create index if not exists idx_payments_user_id on public.payments(user_id);
create index if not exists idx_payments_order_id on public.payments(order_id);
create index if not exists idx_payments_status on public.payments(status);

-----------------------------------------------------------------------
-- UPDATE TRIGGER for updated_at
-----------------------------------------------------------------------
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists update_users_updated_at on public.users;
create trigger update_users_updated_at before update on public.users
  for each row execute procedure public.update_updated_at_column();

drop trigger if exists update_settings_updated_at on public.settings;
create trigger update_settings_updated_at before update on public.settings
  for each row execute procedure public.update_updated_at_column();

drop trigger if exists update_profiles_updated_at on public.profiles;
create trigger update_profiles_updated_at before update on public.profiles
  for each row execute procedure public.update_updated_at_column();

drop trigger if exists update_payments_updated_at on public.payments;
create trigger update_payments_updated_at before update on public.payments
  for each row execute procedure public.update_updated_at_column();

-----------------------------------------------------------------------
-- ENABLE RLS
-----------------------------------------------------------------------
alter table public.users enable row level security;
alter table public.settings enable row level security;
alter table public.payments enable row level security;
alter table public.profiles enable row level security;

-----------------------------------------------------------------------
-- RLS POLICIES
-----------------------------------------------------------------------

-- USERS
drop policy if exists "Users view own row" on public.users;
create policy "Users view own row" on public.users 
  for select using (auth.uid() = id);

drop policy if exists "Users update own row" on public.users;
create policy "Users update own row" on public.users 
  for update using (auth.uid() = id);

-- SETTINGS
drop policy if exists "Users read settings" on public.settings;
create policy "Users read settings" on public.settings 
  for select using (auth.uid() = user_id);

drop policy if exists "Users insert settings" on public.settings;
create policy "Users insert settings" on public.settings 
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users update settings" on public.settings;
create policy "Users update settings" on public.settings 
  for update using (auth.uid() = user_id);

drop policy if exists "Users delete settings" on public.settings;
create policy "Users delete settings" on public.settings 
  for delete using (auth.uid() = user_id);

-- PROFILES
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles 
  for select using (auth.uid() = user_id);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles 
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles 
  for update using (auth.uid() = user_id);

drop policy if exists "Users delete own profile" on public.profiles;
create policy "Users delete own profile" on public.profiles 
  for delete using (auth.uid() = user_id);

-- PAYMENTS
drop policy if exists "Users read own payments" on public.payments;
create policy "Users read own payments" on public.payments 
  for select using (auth.uid() = user_id);

drop policy if exists "Users insert own payments" on public.payments;
create policy "Users insert own payments" on public.payments 
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users update own payments" on public.payments;
create policy "Users update own payments" on public.payments 
  for update using (auth.uid() = user_id);