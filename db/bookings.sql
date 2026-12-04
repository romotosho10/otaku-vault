-- Otaku Vault booking desk.
--
-- Run this once in the Supabase SQL editor, then add SUPABASE_URL and
-- SUPABASE_SERVICE_ROLE_KEY to the deployment. The app needs exactly one row:
-- the whole booking document, written with compare-and-swap on `version`, so
-- two execs approving the same claim cannot both mint a ticket.
--
-- RLS is on and no policies are granted, so only the service-role key (server
-- only) can touch this table. The browser never gets that key.

create table if not exists public.vault_state (
  id text primary key,
  version bigint not null default 1,
  doc jsonb not null default '{"bookings":[],"push":[],"nextTicketNo":1}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.vault_state enable row level security;

-- RLS keeps the anon/browser roles out; these grants let the server's
-- service-role key through. Without them PostgREST answers
-- 42501 "permission denied for table vault_state" even with the right key.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.vault_state to service_role;

-- Keep updated_at honest without the client having to send it.
create or replace function public.touch_vault_state()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists vault_state_touch on public.vault_state;
create trigger vault_state_touch
before update on public.vault_state
for each row execute function public.touch_vault_state();
