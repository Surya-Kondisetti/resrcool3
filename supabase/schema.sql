-- RestCool Supabase Database Schema (Direct Email/Password Login — No Supabase Auth Emails)
-- Run this SQL once in Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. User Profiles (standalone, no dependency on auth.users or Supabase email confirmation)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  email text not null default '',
  phone text default '',
  password_hash text not null default '',
  created_at timestamptz not null default now()
);

alter table public.users drop constraint if exists users_id_fkey;
alter table public.users alter column id set default gen_random_uuid();
alter table public.users add column if not exists password_hash text not null default '';
create unique index if not exists idx_users_email_unique on public.users (lower(email));

alter table public.users enable row level security;

drop policy if exists "Users can read own profile" on public.users;
drop policy if exists "Users can insert own profile" on public.users;
drop policy if exists "Users can update own profile" on public.users;
drop policy if exists "Allow app user operations" on public.users;
create policy "Allow app user operations"
  on public.users for all
  to anon, authenticated
  using (true)
  with check (true);

-- Drop legacy auth.users trigger if it existed
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- 2. Orders (supports both logged-in users and guest checkout)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_id text unique not null,
  user_id uuid,
  customer_email text not null default '',
  payment_id text default '',
  status text not null default 'confirmed',
  total_price numeric not null default 0,
  delivery_address text default '',
  tracking_number text default '',
  customer jsonb not null default '{}'::jsonb,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.orders drop constraint if exists orders_user_id_fkey;
create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_customer_email on public.orders(customer_email);

alter table public.orders enable row level security;

drop policy if exists "Users can read own orders" on public.orders;
drop policy if exists "Anyone can insert order after checkout" on public.orders;
drop policy if exists "Allow app order select" on public.orders;
drop policy if exists "Allow app order insert" on public.orders;

create policy "Allow app order select"
  on public.orders for select
  to anon, authenticated
  using (true);

create policy "Allow app order insert"
  on public.orders for insert
  to anon, authenticated
  with check (true);

-- 3. Saved User Addresses
create table if not exists public.user_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  address text not null default '',
  pincode text default '',
  state text default '',
  country text default 'India',
  secondary_phone text default '',
  created_at timestamptz not null default now()
);

alter table public.user_addresses drop constraint if exists user_addresses_user_id_fkey;
alter table public.user_addresses enable row level security;

drop policy if exists "Users manage own addresses" on public.user_addresses;
drop policy if exists "Allow app user addresses" on public.user_addresses;
create policy "Allow app user addresses"
  on public.user_addresses for all
  to anon, authenticated
  using (true)
  with check (true);

-- 4. Supporting Storefront Tables
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id integer not null,
  review jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.product_reviews enable row level security;

drop policy if exists "Anyone can read product_reviews" on public.product_reviews;
create policy "Anyone can read product_reviews"
  on public.product_reviews for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can add product_reviews" on public.product_reviews;
create policy "Authenticated can add product_reviews"
  on public.product_reviews for insert
  to anon, authenticated
  with check (true);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

drop policy if exists "Anyone can submit inquiry" on public.inquiries;
create policy "Anyone can submit inquiry"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);

create table if not exists public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  subscribed_at timestamptz not null default now()
);

alter table public.newsletter enable row level security;

drop policy if exists "Anyone can subscribe newsletter" on public.newsletter;
create policy "Anyone can subscribe newsletter"
  on public.newsletter for insert
  to anon, authenticated
  with check (true);

create table if not exists public.user_carts (
  user_id uuid primary key,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_carts drop constraint if exists user_carts_user_id_fkey;
alter table public.user_carts enable row level security;

drop policy if exists "Users manage own cart" on public.user_carts;
create policy "Users manage own cart"
  on public.user_carts for all
  to anon, authenticated
  using (true)
  with check (true);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  product_id integer not null,
  added_at timestamptz not null default now()
);

alter table public.wishlists drop constraint if exists wishlists_user_id_fkey;
alter table public.wishlists enable row level security;

drop policy if exists "Users manage own wishlists" on public.wishlists;
create policy "Users manage own wishlists"
  on public.wishlists for all
  to anon, authenticated
  using (true)
  with check (true);
