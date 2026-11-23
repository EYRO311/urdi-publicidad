-- Datos de ejemplo (CLAUDE.md sección 10). Categorías reales del negocio;
-- productos y precios son de ejemplo hasta que el cliente mande los suyos.

do $$
declare
  cat_id uuid;
  prod_id uuid;
  grp_id uuid;
begin

  -- ── Escalas generales (product_id null) ──────────────────────────────────
  insert into urdi.volume_tiers (product_id, min_qty, discount_pct) values
    (null, 50, 10),
    (null, 100, 15);

  -- ── Sellos ────────────────────────────────────────────────────────────────
  insert into urdi.categories (name, slug, description, icon, badge, sort_order)
  values ('Sellos', 'sellos', 'Sellos personalizados para negocio, empaques y escuela.', 'stamp', 'Más pedido', 10)
  returning id into cat_id;

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Sello autoentintable', 'autoentintable', 'Logo o texto, 4×2 cm', 280, 'pza', 1, 10)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Color', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Negro', 0, 10), (grp_id, 'Azul', 0, 20), (grp_id, 'Rojo', 0, 30);

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Sello de madera', 'madera', 'Para empaque kraft', 220, 'pza', 1, 20)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Tamaño', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, '3 cm', 0, 10), (grp_id, '5 cm', 30, 20);

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Sello para galletas', 'galletas', 'Acrílico, uso alimenticio', 180, 'pza', 1, 30)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Forma', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Redondo', 0, 10), (grp_id, 'Cuadrado', 0, 20);

  -- ── Tintas para sello ─────────────────────────────────────────────────────
  insert into urdi.categories (name, slug, description, icon, sort_order)
  values ('Tintas para sello', 'tintas', 'Tinta de repuesto para sello autoentintable.', 'droplet', 20)
  returning id into cat_id;

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Tinta 30 ml', 'tinta-30ml', 'Para sello autoentintable', 65, 'pza', 1, 10)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Color', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Negro', 0, 10), (grp_id, 'Azul', 0, 20), (grp_id, 'Rojo', 0, 30);

  -- ── Pulseras ──────────────────────────────────────────────────────────────
  insert into urdi.categories (name, slug, description, icon, badge, sort_order)
  values ('Pulseras', 'pulseras', 'Pulseras para eventos, recuerdos y control de acceso.', 'circle-dashed', 'Para eventos', 30)
  returning id into cat_id;

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Pulsera Tyvek', 'tyvek', 'Papel resistente al agua, numerada', 12, 'pza', 10, 10)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Color', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Rojo', 0, 10), (grp_id, 'Azul', 0, 20), (grp_id, 'Verde', 0, 30), (grp_id, 'Amarillo', 0, 40);

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Pulsera de tela sublimada', 'tela-sublimada', 'Cierre de seguridad', 18, 'pza', 10, 20)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Impresión', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, '1 color', 0, 10), (grp_id, 'Full color', 5, 20);

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Pulsera de silicón', 'silicon', 'Grabada o impresa', 15, 'pza', 10, 30)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Acabado', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Grabada', 0, 10), (grp_id, 'Impresa', 0, 20);

  -- ── Cintas ────────────────────────────────────────────────────────────────
  insert into urdi.categories (name, slug, description, icon, sort_order)
  values ('Cintas', 'cintas', 'Cinta impresa y listón personalizado por metro.', 'ribbon', 40)
  returning id into cat_id;

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Cinta impresa / listón personalizado', 'cinta-impresa', 'Logo o texto repetido', 8, 'metro', 10, 10)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Ancho', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, '1 cm', 0, 10), (grp_id, '2.5 cm', 3, 20);

  -- ── Botones ───────────────────────────────────────────────────────────────
  insert into urdi.categories (name, slug, description, icon, sort_order)
  values ('Botones', 'botones', 'Botón publicitario para negocios y eventos.', 'badge', 50)
  returning id into cat_id;

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Botón publicitario', 'publicitario', 'Con imán o seguro', 10, 'pza', 20, 10)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Cierre', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Imán', 0, 10), (grp_id, 'Seguro', 0, 20);

  -- ── Bordados ──────────────────────────────────────────────────────────────
  insert into urdi.categories (name, slug, description, icon, sort_order)
  values ('Bordados', 'bordados', 'Logos y nombres bordados en prendas y parches.', 'shirt', 60)
  returning id into cat_id;

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Bordado en playera', 'playera', 'Logo hasta 9 cm', 95, 'pza', 1, 10)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Ubicación', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Pecho', 0, 10), (grp_id, 'Espalda', 15, 20);

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Parche bordado', 'parche', 'Con termoadherible', 60, 'pza', 1, 20)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Tamaño', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, '5 cm', 0, 10), (grp_id, '8 cm', 20, 20);

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, badge, sort_order)
  values (cat_id, 'Gorra bordada', 'gorra', 'Gorra incluida', 220, 'pza', 1, 'Nuevo', 30)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Color de gorra', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Negra', 0, 10), (grp_id, 'Blanca', 0, 20), (grp_id, 'Beige', 0, 30);

  -- ── Reconocimientos ───────────────────────────────────────────────────────
  insert into urdi.categories (name, slug, description, icon, sort_order)
  values ('Reconocimientos', 'reconocimientos', 'Diplomas, medallas y placas para escuelas y empresas.', 'award', 70)
  returning id into cat_id;

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Diploma impreso', 'diploma', 'Papel opalina, carta', 25, 'pza', 1, 10)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Marco', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Sin marco', 0, 10), (grp_id, 'Con marco', 45, 20);

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Medalla con listón', 'medalla', 'Metal, grabado frontal', 65, 'pza', 1, 20)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Acabado', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Oro', 0, 10), (grp_id, 'Plata', 0, 20), (grp_id, 'Bronce', 0, 30);

  insert into urdi.products (category_id, name, slug, description, base_price, unit, min_qty, sort_order)
  values (cat_id, 'Placa de acrílico', 'placa', 'Grabado láser, 15×20 cm', 350, 'pza', 1, 30)
  returning id into prod_id;
  insert into urdi.option_groups (product_id, name, sort_order) values (prod_id, 'Acabado', 10) returning id into grp_id;
  insert into urdi.options (group_id, name, price_delta, sort_order) values
    (grp_id, 'Transparente', 0, 10), (grp_id, 'Espejo', 40, 20);

end $$;
