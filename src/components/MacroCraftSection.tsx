"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Expand, X, ChevronLeft, ChevronRight } from "lucide-react";
import { MACRO_SHOTS, type MacroShot } from "@/lib/keyboard-data";

interface MacroCraftSectionProps {
  onLightboxChange?: (open: boolean) => void;
}

export function MacroCraftSection({ onLightboxChange }: MacroCraftSectionProps) {
  const [activeShot, setActiveShot] = useState<MacroShot | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const openShot = (shot: MacroShot, triggerEl: HTMLButtonElement) => {
    lastTriggerRef.current = triggerEl;
    setActiveShot(shot);
  };

  const closeLightbox = () => {
    setActiveShot(null);
    const prev = lastTriggerRef.current;
    if (prev) {
      requestAnimationFrame(() => prev.focus());
    }
  };

  useEffect(() => {
    onLightboxChange?.(Boolean(activeShot));
  }, [activeShot, onLightboxChange]);

  useEffect(() => {
    if (!activeShot) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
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
    <section
      id="craft"
      className="relative z-10 scroll-mt-14 border-t border-line bg-ground py-20 sm:py-32"
    >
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
        <div className="mt-12 sm:mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
          {MACRO_SHOTS.map((shot) => {
            return (
              <article
                key={shot.id}
                className="md:col-span-6 group relative overflow-hidden rounded-2xl border border-line bg-ground-elevated transition-all duration-300 hover:border-line-strong hover:shadow-[0_24px_60px_rgba(22,23,26,0.08)]"
              >
                <button
                  type="button"
                  onClick={(e) => openShot(shot, e.currentTarget)}
                  className="block w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                    <span
                      aria-hidden="true"
                      className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-ink/55 text-white opacity-90 md:opacity-0 backdrop-blur-md transition-opacity duration-300 md:group-hover:opacity-100"
                    >
                      <Expand className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="p-5 sm:p-7">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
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
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* High-Resolution Inspection Lightbox (Portaled to body above z-40 Header) */}
      {activeShot &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeShot.title}
            data-lenis-prevent
            onClick={closeLightbox}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-graphite/92 p-2.5 sm:p-8 backdrop-blur-md overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-line-on-dark bg-graphite-surface text-ink-on-dark shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line-on-dark px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="eyebrow text-accent shrink-0">{activeShot.index}</span>
                    <span className="font-display text-sm font-medium truncate">
                      {activeShot.title}
                    </span>
                    <span className="hidden md:inline font-mono text-[11px] text-ink-on-dark-soft truncate">
                      — {activeShot.callout}
                    </span>
                  </div>
                  <p className="mt-0.5 md:hidden font-mono text-[10px] uppercase tracking-[0.12em] text-ink-on-dark-soft truncate">
                    {activeShot.callout}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => {
                      const idx = MACRO_SHOTS.findIndex((s) => s.id === activeShot.id);
                      setActiveShot(MACRO_SHOTS[(idx - 1 + MACRO_SHOTS.length) % MACRO_SHOTS.length]);
                    }}
                    className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-line-on-dark hover:bg-white/10 cursor-pointer"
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
                    className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-line-on-dark hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    aria-label="Close lightbox"
                    onClick={closeLightbox}
                    className="ml-1 inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-line-on-dark hover:bg-accent cursor-pointer"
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
                  className="max-h-[70dvh] sm:max-h-[74dvh] w-full object-contain"
                />
              </div>

              <div className="border-t border-line-on-dark px-4 py-3 sm:px-5 text-xs leading-relaxed text-ink-on-dark-soft">
                {activeShot.caption}
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
