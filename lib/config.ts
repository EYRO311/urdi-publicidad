// Datos que el negocio puede querer cambiar: textos, contacto, IVA, promo.
// Todo configurable aquí para no tocar componentes cuando cambien (CLAUDE.md §13).

export const IVA_RATE = 0.16;
export const IVA_MODE: "add" | "included" = "add"; // pendiente confirmar con el cliente (CLAUDE.md §5 y §12)

export const siteConfig = {
  name: "Urdi",
  tagline: "Tu marca en todo. Cotiza en minutos.",
  description:
    "Sellos, pulseras, cintas, botones, bordados y reconocimientos personalizados. Elige opciones, ve el precio al momento y recibe tu propuesta por WhatsApp o correo.",
  // Texto pedido por el dueño (27 nov 2026) específicamente para el pie de página.
  footerDescription:
    "Fabricamos artículos publicitarios y personalizados: sellos, stickers, bordados, lanyards, reconocimientos, grabados láser, pulseras. ¡Calidad y creatividad para destacar tu marca!",
  promoText: "Diseño gratis en tu primer pedido · Te enviamos una prueba digital antes de producir",
};

// Columna "Explora" del pie de página (pedido del dueño, 27 nov 2026).
// Lanyard aún no tiene categoría propia en el catálogo (ver memoria
// "Catálogo real de Urdi": pendiente de resolver precio "bajo
// cotización"), así que por ahora enlaza a la sección de categorías.
export const footerExplore = [
  { label: "Sticker", href: "/categoria/stickers" },
  { label: "Lanyard", href: "/#categorias" },
  { label: "Pulsera Tyvek", href: "/categoria/pulseras" },
  { label: "Bordados", href: "/categoria/bordados" },
  { label: "Categorías", href: "/#categorias" },
];

export const contact = {
  whatsapp: process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP ?? "5544780372",
  phone: "55 5519 2497",
  email: "fer0207@hotmail.com",
  emails: ["fer0207@hotmail.com", "urdi-digitaluv@hotmail.com"],
  location: "Ciudad de México",
  schedule: "Lun a sáb, 10:00 a 19:00",
  mapsUrl: "https://maps.google.com/?q=Ciudad+de+M%C3%A9xico",
};

export const benefits = [
  "Diseño gratis al adaptar tu logo",
  "Prueba digital antes de producir",
  "Descuentos automáticos por volumen",
  "Cotización al momento",
  "Entrega en CDMX",
  "Asesoría directa por WhatsApp",
];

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
    title: "Producción local en CDMX",
    description: "Tiempos claros de 3 a 7 días hábiles tras aprobar tu diseño, con atención directa en la ciudad.",
  },
] as const;

export const howItWorks = [
  { title: "Elige", description: "Escoge la categoría y los productos que necesitas." },
  { title: "Personaliza", description: "Ajusta tamaño, acabado, color y cantidad. Ves el total al momento." },
  { title: "Recibe tu propuesta", description: "Envía tu cotización y recíbela por WhatsApp o correo al instante." },
  { title: "Aprobamos y producimos", description: "Te mandamos prueba digital; al aprobarla fabricamos tu pedido." },
];

export const faq = [
  {
    question: "¿Tienen pedido mínimo?",
    answer:
      "Depende del producto. En pulseras, cintas y botones publicitarios el mínimo empieza desde 10 o 20 piezas; sellos, bordados y placas se hacen desde una pieza.",
  },
  {
    question: "¿El diseño tiene costo?",
    answer: "Si ya tienes tu logo o arte, lo adaptamos sin costo. Si lo necesitas desde cero, te lo cotizamos aparte.",
  },
  {
    question: "¿Veo cómo quedará antes de producir?",
    answer: "Sí. Te enviamos una prueba digital y solo producimos cuando la apruebas.",
  },
  {
    question: "¿Cómo funcionan los descuentos por volumen?",
    answer: "Al aumentar la cantidad de piezas en cualquier producto, el descuento por mayoreo se aplica automáticamente en tu cotización.",
  },
  {
    question: "¿Cuánto tarda mi pedido?",
    answer: "Normalmente de 3 a 7 días hábiles después de aprobar el diseño, según el producto y la cantidad.",
  },
  {
    question: "¿Cómo pago?",
    answer: "Con transferencia o en el local. Se pide un anticipo para iniciar la producción.",
  },
];
