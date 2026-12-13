-- Bons cadeaux / liens de réservation
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  session_id text not null,            -- id du pack (sessions.id)
  participants int not null default 1,
  recipient_name text,                 -- optionnel : bénéficiaire / acheteur
  note text,
  status text not null default 'active', -- active | used
  booking_id text,
  expires_at date,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists vouchers_code_idx on public.vouchers (code);
alter table public.vouchers enable row level security; -- accès uniquement via la clé serveur
