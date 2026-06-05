-- ── EXTENSIONS ──────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── PROFILES ─────────────────────────────────────────────────
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  role text not null default 'salesperson' check (role in ('admin', 'salesperson')),
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;

create policy "Users can view all profiles" on public.profiles
  for select using (auth.role() = 'authenticated');

create policy "Admins can update roles" on public.profiles
  for update using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.email)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── REPORTS ──────────────────────────────────────────────────
create table public.reports (
  id uuid default uuid_generate_v4() primary key,
  created_by uuid references public.profiles(id) not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  -- vehicle identity
  year_make_model_trim text,
  color_ext text,
  color_int text,
  odometer integer,
  vin text,
  stock_number text,
  date_inspected date default current_date,
  inspected_by text,

  -- overall
  overall_condition text check (overall_condition in ('retail-ready','minor-recon','major-recon','wholesale')),
  est_recon_cost numeric(10,2),

  -- all 70 inspection items stored as JSONB
  -- each item: { rating: 'G'|'Y'|'R'|'NA', note: string }
  inspection_data jsonb not null default '{}'::jsonb,

  -- tire data per corner: { LF: { depth: 8, dot: '2224' }, ... }
  tire_data jsonb default '{}'::jsonb,

  -- brake data per corner (mm)
  brake_data jsonb default '{}'::jsonb,

  -- fuel level (0-8 index)
  fuel_level integer
);

alter table public.reports enable row level security;

create policy "Authenticated users can view reports" on public.reports
  for select using (auth.role() = 'authenticated');

create policy "Admins can insert reports" on public.reports
  for insert with check (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can update reports" on public.reports
  for update using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can delete reports" on public.reports
  for delete using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger reports_updated_at before update on public.reports
  for each row execute function public.set_updated_at();

-- ── COMMENTS ─────────────────────────────────────────────────
create table public.comments (
  id uuid default uuid_generate_v4() primary key,
  report_id uuid references public.reports(id) on delete cascade not null,
  author_id uuid references public.profiles(id) not null,
  body text not null,
  created_at timestamptz default now()
);

alter table public.comments enable row level security;

create policy "Authenticated users can view comments" on public.comments
  for select using (auth.role() = 'authenticated');

create policy "Authenticated users can insert comments" on public.comments
  for insert with check (auth.uid() = author_id);

create policy "Authors and admins can delete comments" on public.comments
  for delete using (
    auth.uid() = author_id or
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ── INDEXES ───────────────────────────────────────────────────
create index reports_vin_idx on public.reports(vin);
create index reports_stock_idx on public.reports(stock_number);
create index reports_created_at_idx on public.reports(created_at desc);
create index reports_overall_idx on public.reports(overall_condition);
