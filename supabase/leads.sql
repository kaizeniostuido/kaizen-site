-- Kaizen website leads. Run once in Supabase → SQL Editor.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null check (source in ('fit_check','lead_check','quote_count','growth_assessment')),
  name text not null check (char_length(name) between 1 and 120),
  business text check (char_length(business) <= 160),
  email text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (char_length(phone) <= 40),
  consent boolean not null check (consent = true),
  recommended text check (char_length(recommended) <= 60),
  details jsonb not null default '{}'::jsonb check (pg_column_size(details) < 8000),
  page text check (char_length(page) <= 200),
  status text not null default 'new'
);
alter table public.leads enable row level security;
-- The website (anon key) may only ADD leads. Nobody can read, change or delete them without logging in to Supabase.
drop policy if exists "website can add leads" on public.leads;
create policy "website can add leads" on public.leads for insert to anon with check (consent = true and status = 'new');
revoke all on public.leads from anon;
grant insert (source,name,business,email,phone,consent,recommended,details,page) on public.leads to anon;
create index if not exists leads_created_at_idx on public.leads (created_at desc);
