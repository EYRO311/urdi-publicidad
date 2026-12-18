-- Ampliación solicitada por el dueño (30 nov 2026): evidencia dentro de una
-- cotización, visible solo en el panel de empleados (no en /q/[token]).
--   - Comprobante de pago: se adjunta al registrar un pago manual.
--   - Evidencia de producción/entrega: fotos sueltas que el empleado sube y
--     quedan como un evento más en el historial (quote_events).
-- Bucket privado: a diferencia de product-images, aquí no hay necesidad de
-- que el cliente lo vea, así que no se expone con una URL pública fija.

insert into storage.buckets (id, name, public)
values ('quote-evidence', 'quote-evidence', false)
on conflict (id) do nothing;

drop policy if exists "quote_evidence_staff_select" on storage.objects;
create policy "quote_evidence_staff_select" on storage.objects
  for select using (bucket_id = 'quote-evidence' and urdi.is_staff());

drop policy if exists "quote_evidence_staff_write" on storage.objects;
create policy "quote_evidence_staff_write" on storage.objects
  for all using (bucket_id = 'quote-evidence' and urdi.is_staff())
  with check (bucket_id = 'quote-evidence' and urdi.is_staff());

alter table urdi.quote_payments
  add column if not exists evidence_path text;
