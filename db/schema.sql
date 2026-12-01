-- Otaku Vault — ticket orders.
-- Run in the Supabase SQL editor (or `psql`) before deploying.

create table if not exists public.orders (
  reference             text primary key,
  event_id              text        not null,
  name                  text        not null,
  email                 text        not null,
  phone                 text        not null,
  quantity              integer     not null check (quantity between 1 and 10),
  amount                integer     not null check (amount > 0),
  code                  text        not null,
  status                text        not null default 'pending'
                        check (status in ('pending', 'paid', 'failed')),
  provider              text        not null default 'monnify',
  transaction_reference text,
  checkout_url          text,
  created_at            timestamptz not null default now(),
  paid_at               timestamptz
);

create index if not exists orders_email_idx      on public.orders (email);
create index if not exists orders_status_idx     on public.orders (status);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- The table is only ever read and written with the service-role key from the
-- server. RLS with no policies means the anon/public key cannot see a single row.
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant all on public.orders to service_role;
