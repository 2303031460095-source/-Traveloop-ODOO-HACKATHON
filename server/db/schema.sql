-- Traveloop schema for Supabase Postgres
-- Includes tables: users, trips, stops, activities, budgets, packing_items, notes

create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password text not null,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  description text,
  start_date date,
  end_date date,
  cover_image text,
  is_public boolean not null default false,
  public_token text unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_trips_user_id on trips(user_id);
create index if not exists idx_trips_public_token on trips(public_token);

create table if not exists stops (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  city_name text not null,
  country text not null,
  arrival_date date,
  departure_date date,
  stop_order integer not null,
  created_at timestamptz not null default now(),
  unique(trip_id, stop_order)
);

create index if not exists idx_stops_trip_id on stops(trip_id);

create table if not exists activities (
  id uuid primary key default gen_random_uuid(),
  stop_id uuid not null references stops(id) on delete cascade,
  title text not null,
  category text not null default 'general',
  cost numeric(12,2) not null default 0,
  duration integer, -- minutes
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_activities_stop_id on activities(stop_id);

create table if not exists budgets (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  hotel_cost numeric(12,2) not null default 0,
  transport_cost numeric(12,2) not null default 0,
  activity_cost numeric(12,2) not null default 0,
  food_cost numeric(12,2) not null default 0,
  total_cost numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  unique(trip_id)
);

create index if not exists idx_budgets_trip_id on budgets(trip_id);

create table if not exists packing_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  item_name text not null,
  category text not null default 'general',
  packed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_packing_items_trip_id on packing_items(trip_id);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_notes_trip_id on notes(trip_id);

-- (Optional) RLS policies are recommended for Supabase.
-- For now, API server uses SUPABASE_DB_URL and pg directly.

