-- Ampliación de alcance autorizada: pago en línea (Mercado Pago) y registro
-- manual de pagos. Ver CLAUDE.md secciones 3, 4 y 9 (actualizadas).

create type urdi.payment_method as enum ('efectivo', 'transferencia', 'terminal', 'mercado_pago');
create type urdi.payment_status as enum ('pendiente', 'aprobado', 'rechazado');

alter table urdi.quotes
  add column payment_status urdi.payment_status not null default 'pendiente';

create table urdi.quote_payments (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references urdi.quotes(id) on delete cascade,
  method urdi.payment_method not null,
  status urdi.payment_status not null default 'pendiente',
  amount numeric(12,2) not null check (amount >= 0),
  mp_payment_id text,
  mp_preference_id text,
  reference text,
  raw_payload jsonb,
  recorded_by uuid references urdi.profiles(id),
  created_at timestamptz not null default now()
);

create unique index quote_payments_mp_payment_id_key
  on urdi.quote_payments(mp_payment_id) where mp_payment_id is not null;
create index quote_payments_quote_id_idx on urdi.quote_payments(quote_id);

alter table urdi.quote_payments enable row level security;

create policy "quote_payments_staff_select" on urdi.quote_payments
  for select using (urdi.is_staff());

create policy "quote_payments_staff_insert" on urdi.quote_payments
  for insert with check (urdi.is_staff());

create policy "quote_payments_staff_update" on urdi.quote_payments
  for update using (urdi.is_staff()) with check (urdi.is_staff());
