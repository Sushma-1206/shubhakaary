-- Shubhakaary starter schema. Run in Supabase SQL Editor before enabling sign-in.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  role text not null default 'customer' check (role in ('customer', 'vendor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users create own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create table if not exists public.vendor_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  business_name text not null default '', owner_name text not null default '', email text not null default '',
  phone text not null default '', address text not null default '', service_locations text not null default '',
  category text not null default 'Photography', experience text not null default '', description text not null default '',
  image_url text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.vendor_profiles enable row level security;
create policy "Vendor manages own profile" on public.vendor_profiles for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

-- App workspace snapshot used by this starter UI for vendor-owned operational data.
create table if not exists public.vendor_workspaces (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{"services":[],"bookings":[],"blocked":[],"offers":[],"portfolio":[],"messages":[]}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.vendor_workspaces enable row level security;
create policy "Vendors manage own workspace" on public.vendor_workspaces for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

create table if not exists public.vendor_services (
  id uuid primary key default gen_random_uuid(), vendor_id uuid not null references public.vendor_profiles(id) on delete cascade,
  name text not null, description text not null default '', price numeric(12,2) not null default 0, unit text not null default 'event',
  package text not null default '', additional_charges text not null default '', available boolean not null default true,
  image_url text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.vendor_services enable row level security;
create policy "Vendors manage own services" on public.vendor_services for all to authenticated using (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid()))) with check (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid())));
create policy "Customers read available services" on public.vendor_services for select to authenticated using (available = true);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(), vendor_id uuid not null references public.vendor_profiles(id) on delete cascade,
  customer_id uuid references auth.users(id) on delete set null, customer_name text not null default '', event_type text not null default '',
  event_date date, event_time time, location text not null default '', service text not null default '', budget numeric(12,2) not null default 0,
  amount numeric(12,2) not null default 0, paid numeric(12,2) not null default 0,
  status text not null default 'Pending' check(status in ('Pending','Confirmed','Completed','Rejected','Cancelled')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.bookings enable row level security;
create policy "Vendor reads and updates own bookings" on public.bookings for select to authenticated using (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid())) or customer_id = (select auth.uid()));
create policy "Vendor updates own bookings" on public.bookings for update to authenticated using (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid()))) with check (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid())));
create policy "Customers request bookings" on public.bookings for insert to authenticated with check (customer_id = (select auth.uid()));

create table if not exists public.vendor_blocked_dates (
  id uuid primary key default gen_random_uuid(), vendor_id uuid not null references public.vendor_profiles(id) on delete cascade,
  blocked_date date not null, created_at timestamptz not null default now(), unique(vendor_id, blocked_date)
);
alter table public.vendor_blocked_dates enable row level security;
create policy "Vendors manage own blocked dates" on public.vendor_blocked_dates for all to authenticated using (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid()))) with check (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid())));

create table if not exists public.vendor_offers (
  id uuid primary key default gen_random_uuid(), vendor_id uuid not null references public.vendor_profiles(id) on delete cascade,
  title text not null, description text not null default '', offer_type text not null default 'Seasonal', discount text not null default '', valid_until date,
  created_at timestamptz not null default now()
);
alter table public.vendor_offers enable row level security;
create policy "Vendors manage own offers" on public.vendor_offers for all to authenticated using (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid()))) with check (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid())));

create table if not exists public.vendor_portfolio (
  id uuid primary key default gen_random_uuid(), vendor_id uuid not null references public.vendor_profiles(id) on delete cascade,
  storage_path text not null, caption text not null default '', created_at timestamptz not null default now()
);
alter table public.vendor_portfolio enable row level security;
create policy "Vendors manage own portfolio" on public.vendor_portfolio for all to authenticated using (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid()))) with check (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid())));

create table if not exists public.vendor_reviews (
  id uuid primary key default gen_random_uuid(), vendor_id uuid not null references public.vendor_profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null, customer_id uuid references auth.users(id) on delete set null,
  rating smallint not null check(rating between 1 and 5), review text not null default '', vendor_response text not null default '', created_at timestamptz not null default now()
);
alter table public.vendor_reviews enable row level security;
create policy "Vendor reads own reviews" on public.vendor_reviews for select to authenticated using (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid())) or customer_id = (select auth.uid()));
create policy "Customer writes own review" on public.vendor_reviews for insert to authenticated with check (customer_id = (select auth.uid()));
create policy "Vendor responds to own review" on public.vendor_reviews for update to authenticated using (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid()))) with check (exists(select 1 from public.vendor_profiles v where v.id = vendor_id and v.owner_id = (select auth.uid())));

-- Enable Google provider in Supabase Auth and register local and deployed redirect URLs.
