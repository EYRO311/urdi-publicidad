-- Cotizador Urdi Publicidad — esquema inicial
-- Ver CLAUDE.md secciones 4 y 5 para el contexto completo.
--
-- Este proyecto de Supabase es compartido con otras apps del desarrollador
-- (ya tiene tablas "profiles", "categories", "products" de otros proyectos
-- en el schema "public"). Para no chocar con esos nombres, todo lo de Urdi
-- vive en su propio schema "urdi". Hay que exponerlo en
-- Settings > API > Exposed schemas en el dashboard de Supabase, y el cliente
-- de Supabase en el código ya está configurado con { db: { schema: "urdi" } }
-- (ver lib/supabase/client.ts y lib/supabase/server.ts).

create schema if not exists urdi;

grant usage on schema urdi to anon, authenticated, service_role;
alter default privileges in schema urdi grant all on tables to anon, authenticated, service_role;
alter default privileges in schema urdi grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema urdi grant all on functions to anon, authenticated, service_role;

-- ── Tipos ──────────────────────────────────────────────────────────────────

create type urdi.user_role as enum ('admin', 'empleado');
create type urdi.quote_status as enum ('nueva', 'enviada', 'aceptada', 'rechazada');

-- ── Tablas ─────────────────────────────────────────────────────────────────

create table urdi.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role urdi.user_role not null default 'empleado',
  created_at timestamptz not null default now()
);

create table urdi.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  badge text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table urdi.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references urdi.categories(id) on delete restrict,
  name text not null,
  slug text not null,
  description text,
  base_price numeric(10,2) not null check (base_price >= 0),
  unit text not null default 'pza',
  min_qty int not null default 1 check (min_qty >= 1),
  image_path text,
  badge text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (category_id, slug)
);

create table urdi.option_groups (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references urdi.products(id) on delete cascade,
  name text not null,
  required boolean not null default true,
  sort_order int not null default 0
);

create table urdi.options (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references urdi.option_groups(id) on delete cascade,
  name text not null,
  price_delta numeric(10,2) not null default 0,
  sort_order int not null default 0,
  active boolean not null default true
);

create table urdi.volume_tiers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references urdi.products(id) on delete cascade,
  min_qty int not null check (min_qty >= 1),
  discount_pct numeric(5,2) not null check (discount_pct >= 0 and discount_pct < 100)
);

create sequence urdi.quote_folio_seq start 1;

create table urdi.quotes (
  id uuid primary key default gen_random_uuid(),
  folio text not null unique default ('URD-' || lpad(nextval('urdi.quote_folio_seq')::text, 5, '0')),
  public_token text not null unique default encode(gen_random_bytes(16), 'hex'),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  status urdi.quote_status not null default 'nueva',
  subtotal numeric(12,2) not null,
  iva numeric(12,2) not null,
  total numeric(12,2) not null,
  notes text,
  last_inbound_wa_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table urdi.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references urdi.quotes(id) on delete cascade,
  product_id uuid references urdi.products(id) on delete set null,
  product_name text not null,
  category_name text not null,
  options jsonb not null default '[]',
  qty int not null check (qty >= 1),
  unit text not null,
  unit_price numeric(10,2) not null,
  discount_pct numeric(5,2) not null default 0,
  line_total numeric(12,2) not null
);

create table urdi.quote_events (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references urdi.quotes(id) on delete cascade,
  type text not null,
  data jsonb not null default '{}',
  actor_id uuid references urdi.profiles(id),
  created_at timestamptz not null default now()
);

create table urdi.wa_messages (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid references urdi.quotes(id) on delete set null,
  direction text not null check (direction in ('in', 'out')),
  wa_from text,
  wamid text unique,
  body text,
  status text,
  pricing jsonb,
  created_at timestamptz not null default now()
);

-- Índices de apoyo para las listas/búsquedas del panel (secciones 6 y 8)
create index quotes_status_idx on urdi.quotes(status);
create index quotes_created_at_idx on urdi.quotes(created_at desc);
create index quote_items_quote_id_idx on urdi.quote_items(quote_id);
create index quote_events_quote_id_idx on urdi.quote_events(quote_id);
create index wa_messages_quote_id_idx on urdi.wa_messages(quote_id);
create index products_category_id_idx on urdi.products(category_id);
create index option_groups_product_id_idx on urdi.option_groups(product_id);
create index options_group_id_idx on urdi.options(group_id);
create index volume_tiers_product_id_idx on urdi.volume_tiers(product_id);

-- ── Helpers de rol (section 4, "Seguridad (RLS)") ───────────────────────────

create function urdi.is_staff()
returns boolean
language sql
security definer
set search_path = urdi
stable
as $$
  select exists (
    select 1 from urdi.profiles
    where id = auth.uid() and role in ('admin', 'empleado')
  );
$$;

create function urdi.is_admin()
returns boolean
language sql
security definer
set search_path = urdi
stable
as $$
  select exists (
    select 1 from urdi.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ── RLS ──────────────────────────────────────────────────────────────────

alter table urdi.profiles enable row level security;
alter table urdi.categories enable row level security;
alter table urdi.products enable row level security;
alter table urdi.option_groups enable row level security;
alter table urdi.options enable row level security;
alter table urdi.volume_tiers enable row level security;
alter table urdi.quotes enable row level security;
alter table urdi.quote_items enable row level security;
alter table urdi.quote_events enable row level security;
alter table urdi.wa_messages enable row level security;

-- profiles: cada usuario ve su propio perfil; el admin ve y administra todos
create policy "profiles_select_own" on urdi.profiles
  for select using (id = auth.uid());

create policy "profiles_select_admin" on urdi.profiles
  for select using (urdi.is_admin());

create policy "profiles_write_admin" on urdi.profiles
  for all using (urdi.is_admin()) with check (urdi.is_admin());

-- catálogo: lectura pública solo de lo activo; escritura solo admin
create policy "categories_select_public" on urdi.categories
  for select using (active = true);

create policy "categories_write_admin" on urdi.categories
  for all using (urdi.is_admin()) with check (urdi.is_admin());

create policy "products_select_public" on urdi.products
  for select using (active = true);

create policy "products_write_admin" on urdi.products
  for all using (urdi.is_admin()) with check (urdi.is_admin());

create policy "option_groups_select_public" on urdi.option_groups
  for select using (true);

create policy "option_groups_write_admin" on urdi.option_groups
  for all using (urdi.is_admin()) with check (urdi.is_admin());

create policy "options_select_public" on urdi.options
  for select using (active = true);

create policy "options_write_admin" on urdi.options
  for all using (urdi.is_admin()) with check (urdi.is_admin());

create policy "volume_tiers_select_public" on urdi.volume_tiers
  for select using (true);

create policy "volume_tiers_write_admin" on urdi.volume_tiers
  for all using (urdi.is_admin()) with check (urdi.is_admin());

-- cotizaciones: nada para anon (se crean/leen por liga pública vía service_role
-- desde el servidor, nunca directo con la anon key); el staff lee/actualiza
create policy "quotes_staff_select" on urdi.quotes
  for select using (urdi.is_staff());

create policy "quotes_staff_update" on urdi.quotes
  for update using (urdi.is_staff()) with check (urdi.is_staff());

create policy "quote_items_staff_select" on urdi.quote_items
  for select using (urdi.is_staff());

create policy "quote_events_staff_select" on urdi.quote_events
  for select using (urdi.is_staff());

create policy "quote_events_staff_insert" on urdi.quote_events
  for insert with check (urdi.is_staff());

create policy "wa_messages_staff_select" on urdi.wa_messages
  for select using (urdi.is_staff());
