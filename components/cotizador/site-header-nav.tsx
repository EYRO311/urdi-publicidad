"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wand2 } from "lucide-react";

const HOME_SECTION_IDS = ["categorias", "como", "trabajos", "catalogo", "preguntas"] as const;
type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

type NavItem = {
  href: string;
  label: string;
  shortLabel?: string;
  sectionId?: HomeSectionId;
  isPersonalizer?: boolean;
};

const LEFT_NAV_ITEMS: NavItem[] = [
  { href: "/personalizar", label: "Personalizar", isPersonalizer: true },
  { href: "/#categorias", label: "Categorías", sectionId: "categorias" },
  { href: "/#como", label: "Cómo ordenar", sectionId: "como" },
  { href: "/#trabajos", label: "Trabajos", sectionId: "trabajos" },
];

const RIGHT_NAV_ITEMS: NavItem[] = [
  { href: "/#catalogo", label: "Más vendidos", sectionId: "catalogo" },
  {
    href: "/#preguntas",
    label: "Preguntas frecuentes",
    shortLabel: "Preguntas",
    sectionId: "preguntas",
  },
  { href: "/mis-cotizaciones", label: "Mis cotizaciones" },
];

function detectVisibleHomeSection(): HomeSectionId | null {
  const triggerLine = 170;
  let current: HomeSectionId | null = null;

  for (const id of HOME_SECTION_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= triggerLine && rect.bottom > 96) {
      current = id;
    } else if (rect.top <= triggerLine) {
      current = id;
    }
  }

  const firstEl = document.getElementById(HOME_SECTION_IDS[0]);
  if (firstEl && firstEl.getBoundingClientRect().top > triggerLine) {
    return null;
  }

  const lastEl = document.getElementById(HOME_SECTION_IDS[HOME_SECTION_IDS.length - 1]);
  if (lastEl && lastEl.getBoundingClientRect().bottom < 96) {
    return null;
  }

  return current;
}

function readHashSection(): HomeSectionId | null {
  const hash = window.location.hash.replace(/^#/, "");
  return HOME_SECTION_IDS.includes(hash as HomeSectionId) ? (hash as HomeSectionId) : null;
}

export function SiteHeaderNav({ side }: { side: "left" | "right" }) {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<HomeSectionId | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;

    let rafId = 0;

    const updateFromViewport = () => {
      rafId = 0;
      setActiveSection(detectVisibleHomeSection());
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateFromViewport);
    };

    const handleHashChange = () => {
      const fromHash = readHashSection();
      setActiveSection(fromHash ?? detectVisibleHomeSection());
    };

    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      const fromHash = readHashSection();
      setActiveSection(fromHash ?? detectVisibleHomeSection());
    });

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [pathname]);

  function getActiveHref(): string | null {
    if (pathname.startsWith("/mis-cotizaciones")) return "/mis-cotizaciones";
    if (pathname.startsWith("/categoria")) return "/#categorias";
    if (pathname === "/" && activeSection) return `/#${activeSection}`;
    return null;
  }

  const activeHref = getActiveHref();
  const items = side === "left" ? LEFT_NAV_ITEMS : RIGHT_NAV_ITEMS;

  return (
    <nav
      aria-label={side === "left" ? "Navegación izquierda" : "Navegación derecha"}
      className="hidden items-center gap-1 text-[13px] font-semibold text-muted-foreground lg:flex"
    >
      {items.map((item) => {
        if (item.isPersonalizer) {
          return (
            <Link
              key={item.href}
              href={item.href}
              className="mr-1 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#00dd00] px-3 py-1.5 font-extrabold whitespace-nowrap text-[#081c08] shadow-xs transition hover:bg-[#00c200]"
            >
              <Wand2 className="size-3.5" />
              {item.label}
            </Link>
          );
        }

        const isActive = activeHref === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? (item.sectionId ? "location" : "page") : undefined}
            onClick={() => {
              if (pathname === "/" && item.sectionId) {
                setActiveSection(item.sectionId);
              }
            }}
            className={
              isActive
                ? "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#111612] px-3 py-1.5 font-bold whitespace-nowrap text-white shadow-2xs transition"
                : "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 whitespace-nowrap text-muted-foreground transition hover:bg-soft/80 hover:text-foreground"
            }
          >
            {isActive && (
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-[#00dd00]" />
            )}
            {item.shortLabel ? (
              <>
                <span className="xl:hidden">{item.shortLabel}</span>
                <span className="hidden xl:inline">{item.label}</span>
              </>
            ) : (
              item.label
            )}
          </Link>
        );
      })}
    </nav>
  );
}
