-- IT CRM Schema
-- Ejecutar en el SQL Editor de Supabase (proyecto nuevo o existente)

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Clients
create table if not exists public.clients (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  document text,
  address text,
  notes text,
  type text not null default 'individual' check (type in ('individual', 'business'))
);

-- Repairs
create table if not exists public.repairs (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  equipment text not null,
  brand text,
  model text,
  serial text,
  problem text not null,
  diagnosis text,
  status text not null default 'received' check (status in ('received','diagnosing','waiting_parts','in_progress','ready','delivered','cancelled')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  estimated_cost numeric,
  final_cost numeric,
  notes text,
  received_at timestamptz not null default now(),
  delivered_at timestamptz
);

-- Projects
create table if not exists public.projects (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  title text not null,
  description text,
  type text not null default 'website' check (type in ('website','app','pwa','automation','other')),
  status text not null default 'idea' check (status in ('idea','quoted','in_progress','review','completed','cancelled')),
  budget numeric,
  deadline date,
  notes text
);

-- Ideas
create table if not exists public.ideas (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text,
  status text not null default 'inbox' check (status in ('inbox','exploring','planned','in_progress','done','archived')),
  priority text not null default 'normal' check (priority in ('low','normal','high'))
);

-- Payments
create table if not exists public.payments (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  repair_id uuid references public.repairs(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  amount numeric not null,
  method text not null default 'transfer' check (method in ('cash','transfer','mercadopago','other')),
  status text not null default 'pending' check (status in ('pending','paid','partial','cancelled')),
  paid_at timestamptz,
  notes text,
  reference text
);

-- Indexes
create index if not exists idx_clients_user on public.clients(user_id);
create index if not exists idx_repairs_user on public.repairs(user_id);
create index if not exists idx_repairs_client on public.repairs(client_id);
create index if not exists idx_projects_user on public.projects(user_id);
create index if not exists idx_ideas_user on public.ideas(user_id);
create index if not exists idx_payments_user on public.payments(user_id);
create index if not exists idx_payments_client on public.payments(client_id);

-- Row Level Security
alter table public.clients enable row level security;
alter table public.repairs enable row level security;
alter table public.projects enable row level security;
alter table public.ideas enable row level security;
alter table public.payments enable row level security;

-- Policies: each user only sees/edits their own rows
create policy "Users manage own clients" on public.clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own repairs" on public.repairs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own projects" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own ideas" on public.ideas
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own payments" on public.payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
