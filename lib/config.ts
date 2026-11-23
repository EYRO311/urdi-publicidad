// Datos que el negocio puede querer cambiar: textos, contacto, IVA, promo.
// Todo configurable aquí para no tocar componentes cuando cambien (CLAUDE.md §13).

export const IVA_RATE = 0.16;
export const IVA_MODE: "add" | "included" = "add"; // pendiente confirmar con el cliente (CLAUDE.md §5 y §12)

export const siteConfig = {
  name: "Urdi",
  tagline: "Tu marca en todo. Cotiza en minutos.",
  description:
    "Stickers, sellos, bordados, pulseras y reconocimientos. Elige, arma tu pedido y recibe tu propuesta por WhatsApp o correo.",
  promoText: "Diseño gratis en tu primer pedido · Te enviamos una prueba digital antes de producir",
};

export const contact = {
  whatsapp: process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP ?? "5544780372",
  phone: "55 5519 2497",
  email: "fer0207@hotmail.com",
  location: "Ciudad de México",
  schedule: "Lun a sáb, 10:00 a 19:00",
  mapsUrl: "https://maps.google.com/?q=Ciudad+de+M%C3%A9xico",
};

export const benefits = [
  "Diseño gratis",
  "Prueba digital antes de producir",
  "Cotización al momento",
  "Entrega en CDMX",
  "Pedidos desde 10 piezas",
  "Envío de propuesta por WhatsApp",
];

export const howItWorks = [
  { title: "Elige", description: "Escoge la categoría y los productos que necesitas." },
  { title: "Arma", description: "Ajusta opciones y cantidades. Ves el total al momento." },
  { title: "Recibe tu propuesta", description: "Te llega una liga con la cotización por WhatsApp o correo." },
  { title: "Producimos", description: "Aprobada la prueba digital, fabricamos y te avisamos al terminar." },
];

export const faq = [
  {
    question: "¿Tienen pedido mínimo?",
    answer:
      "Depende del producto. En pulseras y productos por volumen recomendamos desde 10 piezas; sellos y placas se hacen desde una pieza.",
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
    question: "¿Cuánto tarda mi pedido?",
    answer: "Normalmente de 3 a 7 días hábiles después de aprobar el diseño, según el producto y la cantidad.",
  },
  {
    question: "¿Cómo pago?",
    answer: "Con transferencia o en el local. Se pide un anticipo para iniciar la producción.",
  },
];
