-- Sarafan Car leads. Insert only after Send, from Vercel (service_role).

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (
    kind in ('calc_tks', 'calc_markup', 'question', 'engine', 'age')
  ),
  tg_id bigint,
  tg_name text,
  tg_username text,
  phone text,
  question text,
  city text,
  first_car boolean,
  currency text,
  price numeric,
  year int,
  month int,
  cc numeric,
  power numeric,
  power_unit text,
  engine text,
  total_rub numeric,
  payload jsonb not null default '{}'::jsonb
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_tg_id_idx on public.leads (tg_id);

alter table public.leads enable row level security;
