# Cotizador Urdi Publicidad — Especificación para desarrollo

> Documento de arranque para Claude Code. Léelo completo antes de escribir código.
> Fecha: 19 de noviembre de 2026 · Desarrollador: Emiliano Ruiz · Entrega: 9 de diciembre de 2026

---

## 1. Contexto

Urdi Publicidad es un local pequeño en la Ciudad de México que hace productos personalizados: sellos, pulseras Tyvek, cintas, botones, tintas para sello, bordados y reconocimientos. Hoy tiene una página muy simple en `marea.pro/urdipublicidad` que solo manda a WhatsApp.

Vamos a construir un sitio web donde el cliente:

1. Da clic en **Cotizar** y ve las categorías.
2. Entra a una categoría, elige productos, opciones (tamaño, material, color) y cantidad.
3. Ve el precio recalculado al momento, con descuento por volumen e IVA.
4. Envía su cotización: se guarda con un **folio** y una **liga pública** donde puede consultarla después (su historial).
5. Recibe el folio y la liga por **WhatsApp** y por **correo**.

El negocio tiene un panel para administrar el catálogo y otro para que los empleados vean y den seguimiento a las cotizaciones.

**Restricciones importantes:**

- El proyecto se cobró a precio de amigo. **No agregues funciones fuera del alcance** (sección 3). Si algo parece útil pero no está en la lista, propónlo como fase 2 y no lo construyas.
- Presupuesto de operación casi cero: todo debe caber en los planes gratuitos de Vercel, Supabase y Resend.
- El desarrollador trabaja 15–20 h por semana. Prioriza lo que desbloquea la siguiente revisión con el cliente.

---

## 2. Stack

| Capa | Elección |
|---|---|
| Framework | Next.js (App Router) + TypeScript en modo `strict` |
| Estilos | Tailwind CSS + shadcn/ui, con los tokens de color de la sección 7 |
| Base de datos | Supabase (PostgreSQL) |
| Autenticación | Supabase Auth (correo y contraseña) solo para el panel |
| Imágenes | Supabase Storage, bucket público `product-images` |
| Correo | Resend (plan gratuito: 3,000/mes, 100/día) |
| WhatsApp | Botón `wa.me` + respuesta automática por WhatsApp Cloud API de Meta (sección 6) |
| Hosting | Vercel |
| Validación | Zod |
| Pruebas | Vitest para la lógica de precios |

Convenciones:

- Toda la interfaz en **español de México**. Moneda MXN con `Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })`.
- Migraciones SQL versionadas en `supabase/migrations/`. Datos de ejemplo en `supabase/seed.sql`.
- Server Actions o Route Handlers para escribir en la base. **Los precios se calculan siempre en el servidor**; el cálculo del cliente es solo para mostrar.
- La llave `service_role` de Supabase solo se usa en el servidor, nunca en código de cliente.

---

## 3. Alcance

> **Ampliación de alcance (29 nov 2026):** el dueño/desarrollador pidió explícitamente pagos
> (Mercado Pago + registro manual), seguimiento del pedido por etapas de producción y descarga
> de la cotización en PDF — puntos que esta sección marcaba como "fuera de alcance, fase 2". Se
> autorizó ampliar el alcance de v1 para incluirlos; el resto de la lista de "fuera de alcance"
> sigue vigente.

### Incluido (versión 1)

- Sitio público: portada, categorías, productos con opciones y cantidad, cotización lateral (carrito), envío de la cotización.
- Tres tipos de precio combinables: fijo por pieza, variantes que suman al precio y descuento por volumen.
- Cotización guardada con folio y liga pública única con su historial de estados.
- Seguimiento del pedido por etapas de producción, visible para el cliente en `/q/[token]`:
  `nueva → enviada → aceptada → en_produccion → lista_para_entregar → entregada` (`rechazada` es
  una rama aparte desde `nueva`/`enviada`).
- Pago de la cotización una vez `aceptada`: en línea con Mercado Pago (Checkout Pro) o registro
  manual desde el panel (efectivo, transferencia, terminal). Ver `lib/mercadopago.ts` y
  `app/api/mercadopago/webhook/route.ts`.
- Consulta de cotizaciones por correo en `/mis-cotizaciones` (liga firmada de un solo uso, 15
  min, enviada por Resend), además de la liga pública por token.
- Descarga de la cotización en PDF desde `/q/[token]/pdf` (botón "Descargar PDF" en la liga
  pública y en el detalle de admin), generado en el servidor con `@react-pdf/renderer` (sin
  navegador headless).
- WhatsApp: botón `wa.me` con el folio prellenado y respuesta automática con la liga (sección 6).
- Correo con la propuesta (plantilla con el logo).
- Panel de empleado: lista, búsqueda, filtros, detalle, cambio de estado y registro de pago.
- Panel de administración: CRUD de categorías, productos, opciones, escalas de volumen y
  empleados; además, "Crear propuesta" (`/admin/cotizaciones/nueva`) para armar una cotización
  en nombre de un cliente que acude al local, con el mismo catálogo visual del sitio público.
- Puesta en línea en Vercel con dominio del cliente.

### Fuera de alcance (fase 2, NO construir)

- Plantillas de WhatsApp para avisos con la ventana de 24 h cerrada (cuestan dinero por mensaje).
- Paquetes de precio fijo (kits).
- Galería de pedidos de clientes.
- Reportes, estadísticas o permisos distintos por empleado.
- Pagos parciales/abonos o conciliación contable más allá de "pagado/pendiente" por cotización.

El prototipo HTML incluye paquetes y galería. **Esas secciones no se implementan**; quedan fuera del sitio.

---

## 4. Modelo de datos

Crea esto como migración inicial. Ajusta tipos o índices si lo ves necesario, pero conserva la idea.

```sql
-- Roles del panel
create type user_role as enum ('admin', 'empleado');
create type quote_status as enum (
  'nueva', 'enviada', 'aceptada', 'rechazada',
  'en_produccion', 'lista_para_entregar', 'entregada' -- ampliación 29 nov 2026
);
create type payment_method as enum ('efectivo', 'transferencia', 'terminal', 'mercado_pago');
create type payment_status as enum ('pendiente', 'aprobado', 'rechazado');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role user_role not null default 'empleado',
  created_at timestamptz not null default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,                -- nombre del ícono (lucide-react)
  badge text,               -- ej. "Más pedido", "Para eventos"
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete restrict,
  name text not null,
  slug text not null,
  description text,
  base_price numeric(10,2) not null check (base_price >= 0),
  unit text not null default 'pza',      -- pza, hoja, metro, rollo...
  min_qty int not null default 1 check (min_qty >= 1),
  image_path text,                        -- ruta en Storage
  badge text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (category_id, slug)
);

-- Grupos de opciones: "Tamaño", "Material", "Color"
create table option_groups (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null,
  required boolean not null default true,
  sort_order int not null default 0
);

-- Cada opción suma o resta al precio base
create table options (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references option_groups(id) on delete cascade,
  name text not null,
  price_delta numeric(10,2) not null default 0,
  sort_order int not null default 0,
  active boolean not null default true
);

-- Escalas de volumen. product_id null = escala general de la tienda
create table volume_tiers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  min_qty int not null check (min_qty >= 1),
  discount_pct numeric(5,2) not null check (discount_pct >= 0 and discount_pct < 100)
);

create sequence quote_folio_seq start 1;

create table quotes (
  id uuid primary key default gen_random_uuid(),
  folio text not null unique default ('URD-' || lpad(nextval('quote_folio_seq')::text, 5, '0')),
  public_token text not null unique default encode(gen_random_bytes(16), 'hex'),
  customer_name text not null,
  customer_phone text not null,           -- 10 dígitos, sin lada de país
  customer_email text,
  status quote_status not null default 'nueva',
  payment_status payment_status not null default 'pendiente',
  subtotal numeric(12,2) not null,
  iva numeric(12,2) not null,
  total numeric(12,2) not null,
  notes text,
  last_inbound_wa_at timestamptz,         -- último mensaje del cliente por WhatsApp (ventana de 24 h)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Copia congelada de cada partida: si el catálogo cambia, la cotización no
create table quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references quotes(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  category_name text not null,
  options jsonb not null default '[]',    -- [{group, option, price_delta}]
  qty int not null check (qty >= 1),
  unit text not null,
  unit_price numeric(10,2) not null,      -- base + deltas, antes de descuento
  discount_pct numeric(5,2) not null default 0,
  line_total numeric(12,2) not null
);

-- Historial que ve el cliente en su liga y el empleado en el panel
create table quote_events (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references quotes(id) on delete cascade,
  type text not null,                     -- creada, estado_cambiado, whatsapp_enviado, correo_enviado
  data jsonb not null default '{}',
  actor_id uuid references profiles(id),
  created_at timestamptz not null default now()
);

-- Pagos (ampliación 29 nov 2026): uno o más intentos/registros por cotización
create table quote_payments (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references quotes(id) on delete cascade,
  method payment_method not null,
  status payment_status not null default 'pendiente',
  amount numeric(12,2) not null check (amount >= 0),
  mp_payment_id text,                     -- id de pago de Mercado Pago (único si no es null)
  mp_preference_id text,
  reference text,                         -- folio de transferencia, nota del empleado, etc.
  raw_payload jsonb,                      -- respuesta cruda del webhook de Mercado Pago
  recorded_by uuid references profiles(id), -- null si vino del webhook, no de un empleado
  created_at timestamptz not null default now()
);

create table wa_messages (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid references quotes(id) on delete set null,
  direction text not null check (direction in ('in', 'out')),
  wa_from text,
  wamid text unique,
  body text,
  status text,                            -- sent, delivered, read, failed
  pricing jsonb,
  created_at timestamptz not null default now()
);
```

### Seguridad (RLS)

- Activa RLS en todas las tablas.
- **Público (anon):** solo `select` de `categories`, `products`, `option_groups`, `options` y `volume_tiers` con `active = true`. No puede leer `quotes` directamente.
- **Crear cotización:** por Server Action con `service_role`, después de validar con Zod y recalcular precios.
- **Liga pública `/q/[token]`:** se lee en el servidor con `service_role` filtrando por `public_token`. Nunca expongas el folio consecutivo como identificador de la liga.
- **Empleado:** lee y actualiza `quotes`, `quote_items`, `quote_events`, `quote_payments`.
- **Admin:** todo lo del empleado más escritura en catálogo y `profiles`.
- Helper SQL `is_admin()` / `is_staff()` basado en `profiles.role`.
- **Pagos:** el webhook de Mercado Pago y la creación de preferencias usan `service_role`
  (igual que crear una cotización), nunca la `anon key`. `/mis-cotizaciones` también lee con
  `service_role` después de verificar el token firmado (HMAC, `EMAIL_LOOKUP_SECRET`), nunca
  expone un endpoint de búsqueda libre por correo.

---

## 5. Lógica de precios

Implementa una función pura en `lib/pricing.ts` con pruebas en Vitest. La usa el cliente para mostrar y el servidor para guardar.

```
precio_unitario  = base_price + suma(price_delta de las opciones elegidas)
descuento_pct    = escala del producto con mayor min_qty <= qty;
                   si el producto no tiene escalas propias, usar las generales (product_id null)
total_partida    = redondear(precio_unitario × qty × (1 − descuento_pct / 100), 2)
subtotal         = suma de total_partida
iva              = redondear(subtotal × 0.16, 2)
total            = subtotal + iva
```

Casos de prueba mínimos:

- Producto sin opciones ni escalas.
- Opción con `price_delta` positivo y otra negativa.
- Cantidad justo en el límite de una escala (ej. 50 con escala `min_qty = 50`).
- Producto con escalas propias que ignora las generales.
- Cantidad menor a `min_qty` del producto → error de validación.
- Redondeo a centavos.

**Pendiente del cliente:** si sus precios ya incluyen IVA. Deja la tasa y el modo (`IVA_MODE=add|included`) como configuración en `lib/config.ts`; por defecto `add`.

---

## 6. WhatsApp (decisión tomada)

Investigamos opciones en noviembre de 2026. La decisión es la opción de **costo cero y oficial**:

1. El cliente envía su cotización en el sitio.
2. La pantalla de éxito muestra el folio, la liga y un botón **"Recibir por WhatsApp"** que abre:
   `https://wa.me/52{NUMERO_NEGOCIO}?text=Hola,%20quiero%20mi%20cotización%20%23{FOLIO}`
3. El cliente envía ese mensaje al número del negocio. Eso abre la ventana de servicio de 24 h.
4. Un webhook en Vercel recibe el mensaje, extrae el folio y responde con **texto libre** (no plantilla) con la liga.

Por qué así:

- Meta da **1,000 mensajes de servicio gratis al mes por número** (vigente desde el 1 de octubre de 2026). Con el volumen esperado, el costo es MXN 0.
- Desde esa misma fecha, una **plantilla** enviada dentro de la ventana **sí se cobra** (MXN 0.1565 en México). Por eso la respuesta debe ser `type: "text"`.
- Es oficial: sin riesgo de baneo. **Prohibido** usar librerías no oficiales (Baileys, whatsapp-web.js, Evolution API en modo Baileys, Green API, UltraMsg): violan los términos de WhatsApp y no corren en Vercel serverless.

### Modo manual mientras no exista la cuenta de Meta

El negocio todavía no tiene configurada la Cloud API. Implementa un interruptor:

```
WHATSAPP_MODE=manual     # solo botón wa.me; un empleado responde a mano
WHATSAPP_MODE=cloud_api  # además, el webhook responde automáticamente
```

En modo `manual` todo el sitio funciona igual; el webhook simplemente no se registra en Meta.

### Webhook `app/api/whatsapp/route.ts`

- `GET`: verificación de Meta. Si `hub.mode === 'subscribe'` y `hub.verify_token === WA_VERIFY_TOKEN`, responde `hub.challenge` con 200.
- `POST`:
  1. Valida la firma `X-Hub-Signature-256` con `META_APP_SECRET` (HMAC SHA-256 sobre el cuerpo crudo). Si falla, 401.
  2. Para cada mensaje en `entry[].changes[].value.messages[]`:
     - Guarda en `wa_messages` (direction `in`).
     - Extrae el folio con `/URD-\d{5}/i`.
     - Busca la cotización. Si existe, actualiza `last_inbound_wa_at` y responde:
       `Hola {nombre}, tu cotización {FOLIO} está lista: {SITE_URL}/q/{public_token}`
     - Si no hay folio o no existe, responde un texto corto pidiendo el folio o indicando que un asesor contestará.
  3. Para cada estado en `value.statuses[]`: actualiza `wa_messages.status` y guarda `pricing`.
  4. Responde 200 rápido.
- Responde al `from` exacto que llega del webhook. En México puede venir como `521XXXXXXXXXX`; para comparar con el teléfono del cliente, normaliza a los últimos 10 dígitos.
- Envío: `POST https://graph.facebook.com/{version}/{WA_PHONE_NUMBER_ID}/messages` con
  `{ messaging_product: "whatsapp", to, type: "text", text: { preview_url: true, body } }`.
- Registra el envío en `wa_messages` (direction `out`) y un `quote_event` `whatsapp_enviado`.

Pasos que hará el desarrollador en Meta (no automatizar, solo documentar en el README): crear portafolio de Meta Business, app tipo Business con producto WhatsApp, registrar número (dedicado o en modo coexistencia), System User con token permanente, elegir **MXN** como moneda (no se puede cambiar después), configurar la URL del webhook y suscribirse al campo `messages`.

### Correo (respaldo automático)

Al crear la cotización, si el cliente dio correo, envía con Resend la propuesta: folio, partidas, total y botón a la liga. Registra un `quote_event` `correo_enviado`. Además, envía una copia al correo del negocio.

---

## 6B. Pagos (ampliación 29 nov 2026)

El botón de pago solo aparece cuando la cotización ya está `aceptada` (o en una etapa
posterior) y `payment_status = pendiente`.

- **Mercado Pago (Checkout Pro):** `lib/mercadopago.ts` crea una preferencia (monto = `total`,
  `external_reference = quote.id`) y redirige al `init_point` que regresa la API. El negocio
  todavía no tiene cuenta de Mercado Pago en producción, así que se trabaja con credenciales de
  prueba (sandbox); si `MERCADOPAGO_ACCESS_TOKEN` no está configurado, el botón simplemente no
  se muestra (no hace falta un interruptor de modo como el de WhatsApp).
- **Webhook `app/api/mercadopago/webhook/route.ts`:** valida la firma `x-signature` (HMAC-SHA256
  con `MERCADOPAGO_WEBHOOK_SECRET` sobre el manifiesto `id:...;request-id:...;ts:...;`, igual de
  estricto que la validación del webhook de WhatsApp) antes de procesar cualquier notificación.
  Si el pago queda `approved`, marca `quotes.payment_status = 'aprobado'` y registra el
  `quote_event` `pago_registrado`.
- **Registro manual:** desde el detalle de la cotización en el panel, un empleado puede
  registrar un pago en efectivo, transferencia o terminal física. Queda como `aprobado` de
  inmediato (el empleado ya lo verificó en persona).
- Pasos pendientes del negocio (documentar en el README, no automatizar): crear cuenta de
  Mercado Pago, obtener Access Token y Public Key de producción, y configurar la URL del
  webhook en su panel de desarrolladores.

---

## 7. Diseño

El diseño aprobado es el prototipo `docs/prototipo.html` (archivo `cotizador-urdi-v2.html`). Cópialo a `docs/` y úsalo como referencia visual: estructura, espaciados, tarjetas, cotización lateral y comportamiento en celular. Se diseña **primero para celular**: la mayoría de clientes llega desde Instagram y WhatsApp.

### Tokens de color

Defínelos como variables CSS en `globals.css` y mapéalos en `tailwind.config`. Incluye modo oscuro con `prefers-color-scheme`.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | `#F3F8F2` | `#0E1712` | Fondo |
| `--surface` | `#FFFFFF` | `#16231B` | Tarjetas |
| `--ink` | `#12291C` | `#EAF5EC` | Texto |
| `--muted` | `#5D7466` | `#9DB8A6` | Texto secundario |
| `--line` | `#DBE9DC` | `#25382C` | Bordes |
| `--brand` | `#1F8A4C` | `#4CC983` | Botones, acentos |
| `--brand-ink` | `#FFFFFF` | `#0E1712` | Texto sobre `--brand` |
| `--deep` | `#0F3D26` | `#0A2A1A` | Secciones destacadas, pie |
| `--deep-ink` | `#E8F6EC` | `#E8F6EC` | Texto sobre `--deep` |
| `--accent` | `#0F6B47` | `#7FDCAB` | Enlaces |
| `--soft` | `#E2F3E5` | `#1B3326` | Fondos suaves, etiquetas |
| `--lime` | `#C7F07A` | `#B4E36A` | Resaltados, badges |
| `--ok` | `#2FB36A` | `#4CC983` | Confirmaciones |

El botón de WhatsApp conserva el verde de la marca WhatsApp (`#25D366`).

Si más adelante llegan el logo y colores oficiales de Urdi, solo se cambian estos tokens.

### Tipografía

- Títulos: **Bricolage Grotesque** (500, 700, 800) con `next/font/google`.
- Texto: **Inter** (400, 500, 600, 700).

### Secciones del sitio público (versión 1)

1. Barra de promoción superior (texto editable en config).
2. Encabezado con logo, navegación y botón "Mi cotización" con contador.
3. Portada: titular, subtítulo, botón **Cotizar ahora** y collage de categorías.
4. Franja de beneficios en movimiento (respeta `prefers-reduced-motion`).
5. Categorías con ícono, descripción, precio "desde" y badge opcional.
6. Página de categoría: productos con imagen, descripción, opciones, precio y selector de cantidad.
7. Cómo funciona (4 pasos). **Sin** el bloque de seguimiento de pedido.
8. Preguntas frecuentes (acordeón con `<details>`).
9. Pie con contacto y botón flotante de WhatsApp.

La cotización en curso vive en un panel lateral y se guarda en `localStorage` (con `try/catch`) para no perderla al recargar.

---

## 8. Rutas

| Ruta | Acceso | Descripción |
|---|---|---|
| `/` | Público | Portada y categorías |
| `/categoria/[slug]` | Público | Productos de la categoría |
| `/cotizacion/enviada/[token]` | Público | Éxito: folio, liga, botón WhatsApp |
| `/q/[token]` | Público | Propuesta: partidas, totales, etapa actual (stepper) e historial (`quote_events`), botón de pago, contacto |
| `/q/[token]/pdf` | Público | Descarga la cotización como PDF (`@react-pdf/renderer`) |
| `/mis-cotizaciones` | Público | Pide correo y envía liga firmada para ver el historial de cotizaciones de ese correo |
| `/mis-cotizaciones/ver` | Público | Lista de cotizaciones del correo verificado (token firmado, vence en 15 min) |
| `/admin/login` | Público | Inicio de sesión |
| `/admin` | Empleado | Redirige a cotizaciones |
| `/admin/cotizaciones` | Empleado | Lista con búsqueda (folio, nombre, teléfono) y filtros (estado, fechas) |
| `/admin/cotizaciones/nueva` | Empleado | Crear propuesta para un cliente que acude al local (mismo catálogo visual del sitio público) |
| `/admin/cotizaciones/[id]` | Empleado | Detalle, cambio de estado, registro de pago manual, botón "Abrir WhatsApp del cliente", historial |
| `/admin/catalogo` | Admin | Categorías (ordenar, activar/desactivar) |
| `/admin/catalogo/[categoria]` | Admin | Productos, opciones y escalas |
| `/admin/escalas` | Admin | Escalas de volumen generales |
| `/admin/usuarios` | Admin | Alta y baja de empleados |
| `/api/whatsapp` | Meta | Webhook |
| `/api/mercadopago/webhook` | Mercado Pago | Webhook de notificaciones de pago |

Protege `/admin/*` con middleware de Supabase (`@supabase/ssr`).

Cada cambio de estado en el panel crea un `quote_event`. La liga `/q/[token]` muestra ese historial al cliente.

---

## 9. Variables de entorno

```
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

RESEND_API_KEY=
EMAIL_FROM=
BUSINESS_EMAIL=

NEXT_PUBLIC_BUSINESS_WHATSAPP=   # 10 dígitos, sin 52
WHATSAPP_MODE=manual             # manual | cloud_api
WA_TOKEN=
WA_PHONE_NUMBER_ID=
WA_VERIFY_TOKEN=
META_APP_SECRET=
WA_GRAPH_VERSION=

MERCADOPAGO_ACCESS_TOKEN=        # sandbox mientras el negocio no tenga cuenta de producción
MERCADOPAGO_PUBLIC_KEY=
MERCADOPAGO_WEBHOOK_SECRET=

EMAIL_LOOKUP_SECRET=             # firma los enlaces de /mis-cotizaciones (HMAC, sin tabla propia)
```

Incluye `.env.example` con estas llaves vacías. Nunca escribas valores reales en el repositorio.

---

## 10. Datos iniciales (seed)

Categorías según la página actual del negocio y lo que pidió el dueño. Productos y precios son **de ejemplo** hasta que el cliente mande los reales:

| Categoría | Ejemplos de productos |
|---|---|
| Sellos | Autoentintable, de madera, para galletas |
| Tintas para sello | Tinta 30 ml (negro, azul, rojo) |
| Pulseras | Tyvek, tela sublimada, silicón |
| Cintas | Cinta impresa / listón personalizado |
| Botones | Botón publicitario con imán o seguro |
| Bordados | En playera, parche, gorra |
| Reconocimientos | Diploma, medalla con listón, placa de acrílico |

Agrega escalas generales de ejemplo: 1–49 pzas 0%, 50–99 10%, 100+ 15%.

Datos de contacto de su página actual (por confirmar con el cliente; ponlos en `lib/config.ts`, no en duro en componentes):

- WhatsApp: 55 4478 0372
- Teléfono: 55 5519 2497
- Correo: fer0207@hotmail.com
- Ubicación: Ciudad de México (enlace a Google Maps)

---

## 11. Plan de trabajo

Trabaja por fases. Al terminar cada una, para, resume qué quedó y qué falta, y espera confirmación.

### Fase 0 — Preparación (antes de codificar)
- Revisa este documento y `docs/prototipo.html`.
- Lista dudas bloqueantes. No inventes respuestas a las preguntas de la sección 12.
- Propón la estructura de carpetas.

### Fase 1 — Semana 1 (19–25 nov): base y diseño
- Proyecto Next.js + Tailwind + shadcn/ui con los tokens y fuentes.
- Supabase: migración inicial, RLS, seed.
- `lib/pricing.ts` con pruebas en verde.
- Sitio público con datos del seed: portada, categorías, página de categoría, cotización lateral (aún sin guardar).
- Deploy de vista previa en Vercel.
- **Criterio:** el cliente puede navegar y armar una cotización en su celular.

### Fase 2 — Semana 2 (26 nov–2 dic): cotizaciones y catálogo
- Guardar cotización (Server Action), folio, liga `/q/[token]`, pantalla de éxito con botón `wa.me`.
- Correo con Resend.
- Panel admin de catálogo con subida de imágenes.
- **Criterio:** el cliente carga sus productos reales y recibe una cotización completa por correo y liga.

### Fase 3 — Semana 3 (3–9 dic): panel y entrega
- Panel de empleado: lista, filtros, detalle, cambio de estado, historial.
- Webhook de WhatsApp detrás de `WHATSAPP_MODE=cloud_api`, probado con el número de prueba de Meta.
- Revisión de accesibilidad básica, rendimiento en celular y textos.
- README con despliegue, variables y pasos de Meta.
- **Criterio:** entrega en producción el 9 de diciembre.

---

## 12. Preguntas abiertas al cliente

No las resuelvas por tu cuenta; usa valores de ejemplo configurables.

- [ ] Logo en buena calidad (SVG o PNG transparente) y colores oficiales.
- [ ] Lista definitiva de categorías y productos con foto, descripción y precio base.
- [ ] Variantes que cambian el precio y cuánto suma cada una.
- [ ] Escalas de volumen: por producto o generales.
- [ ] ¿Los precios incluyen IVA?
- [ ] Número de WhatsApp para la Cloud API: ¿uno nuevo o el actual en modo coexistencia?
- [ ] Correo que recibe las cotizaciones.
- [ ] Nombres y correos de los empleados.
- [ ] Dominio: ¿tiene uno o se compra?
- [ ] Textos fijos: horario, dirección, tiempos de entrega, formas de pago, preguntas frecuentes.
- [ ] Cuenta de Mercado Pago del negocio en producción (Access Token y Public Key reales;
      hoy se usan credenciales de prueba/sandbox).

---

## 13. Reglas de trabajo para Claude Code

- No construyas nada de la sección "Fuera de alcance".
- Commits pequeños y descriptivos, uno por tarea.
- Antes de instalar una dependencia nueva, justifica por qué no basta con lo que ya hay.
- Cualquier dato que el negocio pueda querer cambiar (textos, contacto, IVA, promo) va en configuración o en la base, no en duro.
- Valida todas las entradas con Zod en el servidor.
- Si una decisión de este documento choca con algo que descubras (por ejemplo, un límite de Supabase o Meta), detente y explícalo antes de cambiar de rumbo.
