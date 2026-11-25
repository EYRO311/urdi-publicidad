-- Opciones por temporada y vigencia opcional para productos del catálogo.
-- Permite etiquetar productos para campañas específicas (Navidad, Día de Muertos,
-- San Valentín, Regreso a clases, etc.) y definir fechas opcionales de visibilidad
-- automática en el sitio público.

alter table urdi.products
  add column if not exists season text,
  add column if not exists season_start date,
  add column if not exists season_end date;

alter table urdi.products
  drop constraint if exists products_season_dates_check;

alter table urdi.products
  add constraint products_season_dates_check
  check (season_start is null or season_end is null or season_end >= season_start);

create index if not exists products_season_idx on urdi.products(season)
  where season is not null;
