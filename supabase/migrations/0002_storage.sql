-- Storage para imágenes de producto (CLAUDE.md §2 y §8: admin sube imágenes).
-- Bucket público de solo-lectura; la escritura queda restringida a admin vía RLS.

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_select_public" on storage.objects;
create policy "product_images_select_public" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product_images_write_admin" on storage.objects;
create policy "product_images_write_admin" on storage.objects
  for all using (bucket_id = 'product-images' and urdi.is_admin())
  with check (bucket_id = 'product-images' and urdi.is_admin());
