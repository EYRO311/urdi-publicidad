-- Personalización en vivo de productos (texto, tipografía, colores, logo y notas)
-- guardada como snapshot en cada partida de la cotización, más bucket para logos
-- subidos por clientes desde el personalizador web.

alter table urdi.quote_items
  add column if not exists customization jsonb;

insert into storage.buckets (id, name, public)
values ('quote-designs', 'quote-designs', true)
on conflict (id) do nothing;

drop policy if exists "quote_designs_select_public" on storage.objects;
create policy "quote_designs_select_public" on storage.objects
  for select using (bucket_id = 'quote-designs');
