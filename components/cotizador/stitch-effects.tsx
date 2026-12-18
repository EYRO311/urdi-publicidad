/**
 * Elementos decorativos tipo bordado (puntada corrida, punto de cruz y parche textil)
 * con animaciones puramente CSS que respetan `prefers-reduced-motion`.
 */

/** Borde rectangular cosido animado (se coloca dentro de un contenedor `relative`). */
export function StitchRectOverlay({
  color = "currentColor",
  radius = 12,
  inset = 4,
  strokeWidth = 2,
  dash = "7 5",
  className = "",
}: {
  color?: string;
  radius?: number;
  inset?: number;
  strokeWidth?: number;
  dash?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      style={{
        top: `${inset}px`,
        left: `${inset}px`,
        width: `calc(100% - ${inset * 2}px)`,
        height: `calc(100% - ${inset * 2}px)`,
      }}
      className={`pointer-events-none absolute overflow-visible ${className}`}
    >
      <rect
        x="0"
        y="0"
        width="100%"
        height="100%"
        rx={radius}
        ry={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dash}
        className="urdi-stitch-march"
      />
    </svg>
  );
}

/** Anillo circular bordado para sellos y parches redondos. */
export function StitchCircleOverlay({
  color = "currentColor",
  strokeWidth = 2.2,
  dash = "6 6",
  className = "",
}: {
  color?: string;
  strokeWidth?: number;
  dash?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    >
      <circle
        cx="50"
        cy="50"
        r="43"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dash}
        className="urdi-stitch-march"
      />
    </svg>
  );
}

/** Punto de cruz bordado animado (`×`) que se cose trazo a trazo en bucle suave. */
export function CrossStitchPoint({
  color = "var(--brand)",
  size = 16,
  delay = "0s",
  className = "",
}: {
  color?: string;
  size?: number;
  delay?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      className={`shrink-0 overflow-visible ${className}`}
    >
      {/* Puntada diagonal 1 */}
      <path
        d="M4 4 L16 16"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={1}
        style={{ animationDelay: delay }}
        className="urdi-cross-stitch-a"
      />
      {/* Puntada diagonal 2 (cruza por encima un instante después) */}
      <path
        d="M16 4 L4 16"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={1}
        style={{ animationDelay: delay }}
        className="urdi-cross-stitch-b"
      />
      {/* Nudo central sutil de hilo */}
      <circle
        cx="10"
        cy="10"
        r="1.4"
        fill="var(--surface)"
        opacity="0.7"
      />
    </svg>
  );
}

/** Cadena de puntos de cruz bordados (ideal como acento artesanal en encabezados o tarjetas). */
export function CrossStitchStrip({
  colors = ["var(--brand)", "var(--cyan)", "var(--coral)", "var(--deep)"],
  size = 13,
  className = "",
}: {
  colors?: string[];
  size?: number;
  className?: string;
}) {
  return (
    <span aria-hidden className={`inline-flex items-center gap-1.5 ${className}`}>
      {colors.map((color, idx) => (
        <CrossStitchPoint
          key={`${color}-${idx}`}
          color={color}
          size={size}
          delay={`${idx * 0.45}s`}
        />
      ))}
    </span>
  );
}

/** Línea conectora de hilo bordado animado (puntada corrida + nudos). */
export function StitchThreadLine({
  color = "var(--brand)",
  accentColor = "var(--coral)",
  className = "",
}: {
  color?: string;
  accentColor?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 600 18"
      preserveAspectRatio="none"
      className={`pointer-events-none h-4.5 w-full overflow-visible ${className}`}
    >
      {/* Hilo base ondulado suave tipo costura a máquina */}
      <path
        d="M0 9 Q 37.5 3, 75 9 T 150 9 T 225 9 T 300 9 T 375 9 T 450 9 T 525 9 T 600 9"
        fill="none"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeDasharray="10 6"
        className="urdi-stitch-march-slow"
      />
      {/* Pespunte secundario cruzado en contraste */}
      <path
        d="M0 9 Q 37.5 15, 75 9 T 150 9 T 225 9 T 300 9 T 375 9 T 450 9 T 525 9 T 600 9"
        fill="none"
        stroke={accentColor}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="4 12"
        opacity="0.85"
        className="urdi-stitch-march-reverse"
      />
    </svg>
  );
}

/** Sello circular de goma/tinta con animación de estampado y halo sutil de tinta. */
export function RubberStampBadge({
  topText = "URDI",
  centerText = "APROBADO",
  bottomText = "CDMX",
  color = "var(--coral)",
  size = 86,
  rotate = "-12deg",
  delay = "0s",
  className = "",
}: {
  topText?: string;
  centerText?: string;
  bottomText?: string;
  color?: string;
  size?: number;
  rotate?: string;
  delay?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      style={
        {
          width: `${size}px`,
          height: `${size}px`,
          "--stamp-rot": rotate,
        } as React.CSSProperties
      }
      className={`pointer-events-none relative select-none ${className}`}
    >
      {/* Halo expansivo de tinta al golpear el sello */}
      <svg
        viewBox="0 0 120 120"
        style={{ animationDelay: delay }}
        className="urdi-stamp-ink-ring absolute inset-0 size-full overflow-visible"
      >
        <circle
          cx="60"
          cy="60"
          r="53"
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
      </svg>

      {/* Cuerpo del sello de goma con acabado tinta de estudio */}
      <svg
        viewBox="0 0 120 120"
        style={
          {
            "--stamp-rot": rotate,
            animationDelay: delay,
          } as React.CSSProperties
        }
        className="urdi-stamp-press relative size-full"
      >
        {/* Doble anillo clásico de sello */}
        <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="2.4" />
        <circle
          cx="60"
          cy="60"
          r="47"
          fill="none"
          stroke={color}
          strokeWidth="1.15"
          strokeDasharray="3 2.5"
        />

        {/* Banda central rectangular del sello */}
        <rect
          x="12"
          y="45"
          width="96"
          height="30"
          rx="4"
          fill="var(--surface)"
          fillOpacity="0.9"
          stroke={color}
          strokeWidth="1.9"
        />

        {/* Texto superior + estrellas */}
        <text
          x="60"
          y="33"
          textAnchor="middle"
          fill={color}
          fontSize="9.5"
          fontWeight="800"
          letterSpacing="1.8"
        >
          ★ {topText} ★
        </text>

        {/* Texto principal en el centro */}
        <text
          x="60"
          y="64"
          textAnchor="middle"
          fill={color}
          fontSize="12.5"
          fontWeight="800"
          letterSpacing="1.3"
        >
          {centerText}
        </text>

        {/* Texto inferior */}
        <text
          x="60"
          y="96"
          textAnchor="middle"
          fill={color}
          fontSize="9"
          fontWeight="800"
          letterSpacing="1.6"
        >
          • {bottomText} •
        </text>
      </svg>
    </div>
  );
}

/** Sello rectangular de estudio ("APROBADO / LOCAL 3 / EXPRESS") con golpe de tinta sutil. */
export function RubberStampRect({
  label,
  sublabel,
  color = "var(--deep)",
  rotate = "-4deg",
  delay = "0s",
  className = "",
}: {
  label: string;
  sublabel?: string;
  color?: string;
  rotate?: string;
  delay?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      style={
        {
          "--stamp-rot": rotate,
          color,
          borderColor: color,
          animationDelay: delay,
        } as React.CSSProperties
      }
      className={`urdi-stamp-press pointer-events-none inline-flex flex-col items-center rounded-md border-[1.8px] bg-card/90 px-2.5 py-1 text-center font-heading uppercase select-none ${className}`}
    >
      <span
        style={{ borderColor: color }}
        className="w-full rounded-[3px] border border-dashed px-2 py-0.5 text-[10px] leading-none font-extrabold tracking-[0.14em]"
      >
        {label}
      </span>
      {sublabel && (
        <span className="mt-0.5 text-[8.5px] leading-none font-bold tracking-[0.16em] opacity-85">
          {sublabel}
        </span>
      )}
    </span>
  );
}

