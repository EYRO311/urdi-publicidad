/**
 * Separadores curvos estilo olas en SVG con estética limpia y moderna
 * (sin contornos gruesos) para suavizar la transición entre bloques de color.
 */

/** Ola suave colgante debajo de una barra superior (ej. barra promo verde o encabezado). */
export function BannerWaveBottom({
  fill = "var(--deep)",
  stroke,
  strokeWidth = 1.6,
  height = 12,
  flip = false,
  className = "",
}: {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  height?: number;
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 40"
      preserveAspectRatio="none"
      style={{ height: `${height}px` }}
      className={`pointer-events-none block w-full overflow-visible ${
        flip ? "-scale-x-100" : ""
      } ${className}`}
    >
      <path
        d="M0,-2 L1440,-2 L1440,18 C1240,36 1060,6 880,20 C700,34 520,6 340,22 C170,36 80,10 0,20 Z"
        fill={fill}
      />
      {stroke && (
        <path
          d="M0,20 C80,10 170,36 340,22 C520,6 700,34 880,20 C1060,6 1240,36 1440,18"
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}

/** Transición ondulada elegante entre el fondo beige y el footer verde Urdi. */
export function FooterWaveTop() {
  return (
    <div aria-hidden className="pointer-events-none relative -mb-px w-full overflow-hidden leading-none">
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        className="block h-10 w-full sm:h-13 md:h-15"
      >
        <defs>
          <linearGradient id="urdi-footer-wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#007d00" />
            <stop offset="50%" stopColor="#009400" />
            <stop offset="100%" stopColor="#008400" />
          </linearGradient>
        </defs>

        {/* Cresta trasera luminosa en verde eléctrico Lime */}
        <path
          d="M0,48 C240,14 460,64 720,34 C980,4 1200,56 1440,24 L1440,86 L0,86 Z"
          fill="#00dd00"
          fillOpacity="0.28"
        />

        {/* Ola principal continua del footer verde */}
        <path
          d="M0,38 C210,70 420,16 680,44 C940,72 1160,18 1440,46 L1440,88 L0,88 Z"
          fill="url(#urdi-footer-wave-grad)"
        />
      </svg>
    </div>
  );
}

/** Ola sutil inferior para unir la zona visual/color de una tarjeta con su cuerpo blanco. */
export function CardMediaWave({
  fill = "var(--card)",
  flip = false,
  className = "",
}: {
  fill?: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 24"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute right-0 -bottom-px left-0 z-10 block h-4 w-full ${
        flip ? "-scale-x-100" : ""
      } ${className}`}
    >
      <path
        d="M0,12 C75,24 145,2 215,12 C285,22 340,4 400,13 L400,26 L0,26 Z"
        fill={fill}
      />
    </svg>
  );
}

/** Separador ondulado fino entre secciones del inicio. */
export function SectionWaveDivider({
  accent = "var(--brand)",
  flip = false,
  className = "",
}: {
  accent?: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none w-full overflow-hidden py-1 ${className}`}
    >
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className={`block h-4 w-full ${flip ? "-scale-x-100" : ""}`}
      >
        <path
          d="M0,13 C120,4 240,22 360,12 C480,2 600,22 720,12 C840,2 960,22 1080,12 C1140,7 1175,10 1200,12"
          fill="none"
          stroke={accent}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.28"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
