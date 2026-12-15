"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Expand, X, ChevronLeft, ChevronRight } from "lucide-react";
import { MACRO_SHOTS, type MacroShot } from "@/lib/keyboard-data";

export function MacroCraftSection() {
  const [activeShot, setActiveShot] = useState<MacroShot | null>(null);

  useEffect(() => {
    if (!activeShot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveShot(null);
      } else if (e.key === "ArrowRight") {
        const idx = MACRO_SHOTS.findIndex((s) => s.id === activeShot.id);
        setActiveShot(MACRO_SHOTS[(idx + 1) % MACRO_SHOTS.length]);
      } else if (e.key === "ArrowLeft") {
        const idx = MACRO_SHOTS.findIndex((s) => s.id === activeShot.id);
        setActiveShot(MACRO_SHOTS[(idx - 1 + MACRO_SHOTS.length) % MACRO_SHOTS.length]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeShot]);

  return (
    <section id="craft" className="relative z-10 scroll-mt-16 border-t border-line bg-ground py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Header Row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-accent-deep">Up Close</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.8vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-ink">
              The details you feel,
              <br />
              not the ones you notice first.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
            Photographed in Cycles directly from the CNC CAD geometry—matte PBT pebble grain,
            helical gold springs, ENIG traces, and stepped rear port pocket.
          </p>
        </div>

        {/* Architectural Craft Grid */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
          {MACRO_SHOTS.map((shot) => {
            return (
              <article
                key={shot.id}
                onClick={() => setActiveShot(shot)}
                className="md:col-span-6 group relative cursor-pointer overflow-hidden rounded-2xl border border-line bg-ground-elevated transition-all duration-300 hover:border-line-strong hover:shadow-[0_24px_60px_rgba(22,23,26,0.08)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-ground-sunken">
                  <Image
                    src={shot.src}
                    alt={shot.title}
                    width={2400}
                    height={1350}
                    loading="eager"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                  <div className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-ink/55 text-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-2">
                    <span className="eyebrow text-accent-deep">
                      {shot.index} · {shot.tag}
                    </span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                      {shot.callout}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-medium tracking-[-0.02em] text-ink">
                    {shot.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{shot.caption}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* High-Resolution Inspection Lightbox */}
      {activeShot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeShot.title}
          onClick={() => setActiveShot(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/92 p-4 sm:p-8 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-line-on-dark bg-graphite-surface text-ink-on-dark shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line-on-dark px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="eyebrow text-accent">{activeShot.index}</span>
                <span className="font-display text-sm font-medium">{activeShot.title}</span>
                <span className="hidden sm:inline font-mono text-[11px] text-ink-on-dark-soft">
                  — {activeShot.callout}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => {
                    const idx = MACRO_SHOTS.findIndex((s) => s.id === activeShot.id);
                    setActiveShot(MACRO_SHOTS[(idx - 1 + MACRO_SHOTS.length) % MACRO_SHOTS.length]);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-on-dark hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => {
                    const idx = MACRO_SHOTS.findIndex((s) => s.id === activeShot.id);
                    setActiveShot(MACRO_SHOTS[(idx + 1) % MACRO_SHOTS.length]);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-on-dark hover:bg-white/10 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Close lightbox"
                  onClick={() => setActiveShot(null)}
                  className="ml-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-on-dark hover:bg-accent cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 overflow-hidden bg-black">
              <Image
                src={activeShot.src}
                alt={activeShot.title}
                width={2400}
                height={1350}
                className="max-h-[74vh] w-full object-contain"
              />
            </div>

            <div className="border-t border-line-on-dark px-5 py-3 text-xs text-ink-on-dark-soft">
              {activeShot.caption}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
