"use client";

import { useEffect, useState } from "react";
import {
  Check,
  FileCheck2,
  MonitorCheck,
  MousePointerClick,
  PackageCheck,
  SlidersHorizontal,
} from "lucide-react";
import { howItWorks } from "@/lib/config";

const STEP_ICONS = [
  MousePointerClick,
  SlidersHorizontal,
  FileCheck2,
  MonitorCheck,
  PackageCheck,
] as const;

export function HowItWorks() {
  const [activeStep, setActiveStep] = useState(2);
  const [paused, setPaused] = useState(false);

  // Avance suave automático etapa por etapa (respetando prefers-reduced-motion).
  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % howItWorks.length);
    }, 2400);

    return () => window.clearInterval(timer);
  }, [paused]);

  const currentStep = howItWorks[activeStep] ?? howItWorks[0];
  const progressPct = (activeStep / Math.max(1, howItWorks.length - 1)) * 100;

  return (
    <section id="como" className="py-10 sm:py-12">
      {/* Banner horizontal estilo tracker de referencia: fondo carbón, contorno verde fino #00DD00 y línea de 5 etapas */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative overflow-hidden rounded-[26px] border-[1.5px] border-[#00dd00] bg-[#141715] px-6 py-8 text-white shadow-[0_22px_50px_-26px_rgba(0,0,0,0.6)] sm:px-10 sm:py-10"
      >
        {/* Brillo sutil verde Lime en la esquina */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 size-64 rounded-full bg-[#00dd00]/10 blur-3xl"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
          {/* Izquierda: Eyebrow + Título condensado grande en verde + Subtítulo */}
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-white/60 uppercase sm:text-xs">
              PROCESO EN 5 PASOS
            </p>
            <h2
              style={{ fontFamily: "var(--font-display-custom), var(--font-heading), sans-serif" }}
              className="mt-1 text-[2.35rem] leading-[0.96] font-bold tracking-[0.02em] text-[#00dd00] uppercase sm:text-[3.1rem]"
            >
              CÓMO ORDENAR
            </h2>
            <p className="mt-3 text-sm font-bold text-white sm:text-base">
              Tu pedido a la vista en cada etapa.
            </p>
            <p className="mt-1.5 text-xs font-medium text-white/65 sm:text-sm">
              <span className="font-bold text-[#00dd00]">
                {activeStep + 1}. {currentStep.title}:
              </span>{" "}
              {currentStep.description}
            </p>
          </div>

          {/* Derecha: Línea horizontal de progreso con 5 nodos circulares interactivos */}
          <div className="relative pt-2 pb-1">
            {/* Carril base + barra de progreso verde animada */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-[30px] right-[10%] left-[10%] h-[3px] rounded-full bg-white/15"
            >
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-[#00dd00] transition-all duration-500 ease-out"
              />
            </div>

            <ol className="relative grid grid-cols-5 gap-2">
              {howItWorks.map((step, i) => {
                const Icon = STEP_ICONS[i % STEP_ICONS.length];
                const isDone = i < activeStep;
                const isCurrent = i === activeStep;

                return (
                  <li key={step.title} className="flex flex-col items-center text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setPaused(true);
                        setActiveStep(i);
                      }}
                      aria-current={isCurrent ? "step" : undefined}
                      aria-label={`Paso ${i + 1}: ${step.title}`}
                      className={`relative z-10 grid size-12 place-items-center rounded-full transition-all duration-300 sm:size-13 ${
                        isDone
                          ? "bg-[#00dd00] text-[#081c08] shadow-[0_0_18px_-4px_rgba(0,221,0,0.65)]"
                          : isCurrent
                            ? "scale-110 bg-white text-[#111612] shadow-[0_0_0_4px_rgba(0,221,0,0.3)]"
                            : "border border-white/15 bg-[#202421] text-white/65 hover:border-[#00dd00]/50 hover:text-white"
                      }`}
                    >
                      {isDone ? (
                        <Check className="size-5 stroke-[2.75]" />
                      ) : (
                        <Icon className="size-5" />
                      )}
                    </button>

                    <span
                      className={`mt-3 text-[11px] leading-tight font-bold transition sm:text-xs ${
                        isCurrent || isDone ? "text-white" : "text-white/55"
                      }`}
                    >
                      {step.title}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
