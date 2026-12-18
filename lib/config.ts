// Datos que el negocio puede querer cambiar: textos, contacto, IVA, promo.
// Todo configurable aquí para no tocar componentes cuando cambien (CLAUDE.md §13).

export const IVA_RATE = 0.16;
export const IVA_MODE: "add" | "included" = "add"; // pendiente confirmar con el cliente (CLAUDE.md §5 y §12)

export const siteConfig = {
  name: "Urdi",
  tagline: "Tu marca en cada detalle. Cotiza al instante.",
  description:
    "Sellos, stickers, bordados, lanyards, pulseras y reconocimientos personalizados. Elige tus opciones y cotiza al momento.",
  heroProofTitle: "Enviamos boceto digital antes de producción",
  heroProofDescription:
    "Revisas tu diseño en línea y solicitas cambios antes de imprimir o fabricar.",
  // Texto del pie de página según el boceto oficial del cliente.
  footerDescription:
    "Somos una empresa de artículos publicitarios con más de 20 años de experiencia, ofreciendo calidad e innovación que facilitan tu imagen.",
  promoText: "30% Descuento en Diseño en tu Primer Compra · Enviamos boceto digital antes de producción",
};

// Cinta intermedia debajo del Hero según boceto ("Materiales Premium · Asesoría en tus Proyectos").
export const heroTrustStrip = [
  "Materiales Premium",
  "Descuentos por Mayoreo",
  "Asesoría en tus Proyectos",
  "Boceto Digital Gratis",
  "Tintas Originales Epson y Mimaki",
] as const;

// Columna "Productos" del pie de página (2 subcolumnas según boceto).
// Cada entrada se resuelve contra las categorías activas en la base en SiteFooter
// para caer a /#categorias si un slug aún no está activo y nunca romper con 404.
export const footerProductsColumns = [
  [
    { label: "Lanyards", slug: "lanyards" },
    { label: "Stickers", slug: "stickers" },
    { label: "Bordados", slug: "bordados" },
    { label: "Sellos", slug: "sellos" },
  ],
  [
    { label: "Pulseras sublimadas", slug: "pulseras" },
    { label: "Pulseras Tyvek", slug: "pulsera-tyvek" },
  ],
] as const;

// Mantiene compatibilidad si otro módulo importa footerExplore.
export const footerExplore = [
  ...footerProductsColumns[0],
  ...footerProductsColumns[1],
  { label: "Categorías", slug: null },
];

export const contact = {
  whatsapp: process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP ?? "5544780372",
  whatsappFormatted: "55 44 78 03 72",
  instagramHandle: "urdipublicidad",
  phone: "55 55 19 24 97",
  email: "fer0207@hotmail.com",
  emails: ["fer0207@hotmail.com", "urdi-digitaluv@hotmail.com"],
  address: "Isabel la Católica #454, Local 3",
  location: "Isabel la Católica #454, Local 3 · CDMX",
  schedule: "Lun a sáb, 10:00 a 19:00",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Isabel+la+Cat%C3%B3lica+454+Ciudad+de+M%C3%A9xico",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=Isabel%20la%20Cat%C3%B3lica%20454%2C%20Ciudad%20de%20M%C3%A9xico&t=&z=16&ie=UTF8&iwloc=&output=embed",
};

export const benefits = [
  "Descuento en tu diseño en tu primera compra",
  "Boceto digital antes de producción",
  "Tienda física en CDMX",
  "Tintas originales Epson y Mimaki",
  "Descuentos automáticos por volumen",
  "Asesoría directa por WhatsApp",
];

// 4 pilares del boceto: Bocetos en línea, Tienda física CDMX, Materiales de calidad y Asesoría.
export const valuePillars = [
  {
    id: "bocetos",
    icon: "monitor",
    title: "Bocetos en línea",
    description:
      "Enviamos tu prueba digital una vez realizado el pedido. Revísala y solicita cambios antes de producir.",
    bullets: [] as string[],
  },
  {
    id: "tienda",
    icon: "map-pin",
    title: "Tienda física CDMX",
    description: contact.address,
    bullets: [] as string[],
  },
  {
    id: "materiales",
    icon: "award",
    title: "Materiales de calidad",
    description:
      "Manejamos los mejores materiales y tintas. Dibuja, imprime y personaliza tus productos.",
    bullets: ["Tintas originales", "Epson", "Mimaki"],
  },
  {
    id: "asesoria",
    icon: "lightbulb",
    title: "Asesoría",
    description:
      "Te ayudamos a elegir las mejores técnicas y materiales para tu proyecto.",
    bullets: [] as string[],
  },
] as const;

export const trustHighlights = [
  {
    icon: "sparkles",
    title: "Prueba digital sin costo",
    description: "Ves cómo queda tu logo o texto antes de pasar a producción. Nada se fabrica sin tu visto bueno.",
  },
  {
    icon: "percent",
    title: "Descuentos por volumen",
    description: "El precio baja automáticamente según la cantidad de piezas que elijas en tu cotización.",
  },
  {
    icon: "message-circle",
    title: "Asesoría real por WhatsApp",
    description: "Si tienes dudas con medidas, tintas o archivos, un asesor de Urdi te acompaña paso a paso.",
  },
  {
    icon: "map-pin",
    title: "Tienda física en CDMX",
    description: `${contact.address}. Tiempos claros de 3 a 7 días hábiles tras aprobar tu diseño.`,
  },
] as const;

// 5 pasos de "Cómo ordenar con nosotros" (según boceto: ① ② ③ ④ ⑤).
export const howItWorks = [
  { title: "Elige", description: "Escoge categoría y productos." },
  { title: "Personaliza", description: "Ajusta opciones y cantidad." },
  { title: "Cotiza", description: "Envía tu pedido y recibe folio." },
  { title: "Aprueba boceto", description: "Revisa tu prueba digital en línea." },
  { title: "Producimos", description: "Fabricamos y entregamos tu pedido." },
];

// 4 columnas de la sección "Video - técnicas" solicitadas por el cliente: Bordado, Sellos, Stickers y Botón.
export const workShowcaseItems = [
  {
    title: "Bordado",
    slug: "bordados",
    icon: "shirt",
    caption: "Máquinas bordadoras y acabados de alta densidad en gorras, playeras y parches.",
    accent: "cyan",
    videoFile: "bordado.mp4",
  },
  {
    title: "Sellos",
    slug: "sellos",
    icon: "stamp",
    caption: "Grabado láser de precisión en sellos autoentintables, madera y acrílico.",
    accent: "deep",
    videoFile: "sellos.mp4",
  },
  {
    title: "Stickers",
    slug: "stickers",
    icon: "sticker",
    caption: "Impresión con tintas originales y corte troquelado al contorno.",
    accent: "brand",
    videoFile: "stickers.mp4",
  },
  {
    title: "Botón",
    slug: "fotoboton",
    icon: "circle-dot",
    caption: "Armado y prensado de fotobotones publicitarios con alfiler o imán.",
    accent: "coral",
    videoFile: "boton.mp4",
  },
] as const;

export const faq = [
  {
    question: "¿Tienen pedido mínimo?",
    answer:
      "Sí, manejamos cantidades mínimas dependiendo del producto. Mándanos tu cotización y con gusto te asesoramos.",
  },
  {
    question: "¿Cómo debo mandar mis archivos?",
    answer:
      "El archivo debe venir en formato PDF vectorizado, Illustrator, CorelDRAW o PNG/JPG. Esto depende de cada producto, revisa la categoría o producto para ver el detalle.",
  },
  {
    question: "¿Cuál es el tiempo de entrega?",
    answer:
      "Va desde 1 hora en el caso de sellos hasta 7 días hábiles en otros productos. Te indicamos el tiempo exacto en tu nota o cotización y buscamos ser lo más rápido posible.",
  },
  {
    question: "¿Pueden ayudarme si no tengo diseño?",
    answer:
      "¡Por supuesto! Podemos apoyarte con la preparación de tu diseño. Contamos con 30% de descuento en diseño en tu primera compra.",
  },
  {
    question: "¿Cómo puedo realizar mi pago?",
    answer:
      "Puedes pagar directo en la página con Mercado Pago, o también por transferencia o pago directo en sucursal.",
  },
  {
    question: "¿Cuáles son las opciones de entrega o recogida de pedido?",
    answer:
      "Contamos con entrega en sucursal, cotizamos tu envío a cualquier parte de México, o puedes pedir un servicio de entrega (Uber, Didi o Indrive).",
  },
  {
    question: "¿Cómo puedo facturar?",
    answer:
      "Para facturar mándanos tu número de folio, constancia de situación fiscal, correo electrónico y uso de CFDI.",
  },
  {
    question: "¿Aún tienes dudas?",
    answer: "Escríbenos por WhatsApp.",
  },
];
