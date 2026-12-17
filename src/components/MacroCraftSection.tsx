"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { MACRO_SHOTS, type MacroShot } from "@/lib/keyboard-data";

interface MacroCraftSectionProps {
  onLightboxChange?: (open: boolean) => void;
}

interface EditorialRowLayout {
  imageColClass: string;
  textColClass: string;
  aspectClass: string;
}

const EDITORIAL_ROW_LAYOUTS: EditorialRowLayout[] = [
  {
    imageColClass: "order-1 md:order-none md:row-start-1 md:col-span-7 md:col-start-1",
    textColClass: "order-2 md:order-none md:row-start-1 md:col-span-4 md:col-start-9",
    aspectClass: "aspect-[16/10]",
  },
  {
    imageColClass: "order-1 md:order-none md:row-start-1 md:col-span-5 md:col-start-8",
    textColClass: "order-2 md:order-none md:row-start-1 md:col-span-4 md:col-start-2",
    aspectClass: "aspect-[3/4]",
  },
  {
    imageColClass: "order-1 md:order-none md:row-start-1 md:col-span-6 md:col-start-1",
    textColClass: "order-2 md:order-none md:row-start-1 md:col-span-4 md:col-start-8",
    aspectClass: "aspect-square",
  },
  {
    imageColClass: "order-1 md:order-none md:row-start-1 md:col-span-7 md:col-start-6",
    textColClass: "order-2 md:order-none md:row-start-1 md:col-span-4 md:col-start-2",
    aspectClass: "aspect-[16/10]",
  },
];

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
      className="relative z-10 scroll-mt-14 border-t border-b border-line bg-ground py-14 sm:py-[clamp(6rem,14vh,11rem)]"
    >
      <div className="mx-auto w-[min(100%-clamp(2rem,8.4vw,9rem),90rem)]">
        {/* Left-aligned Editorial Section Header */}
        <header className="mb-10 sm:mb-[clamp(4rem,10vh,7rem)] max-w-[46rem]">
          <p className="mb-3 sm:mb-5 font-display text-[11px] sm:text-[0.78rem] font-medium uppercase leading-[1.6] tracking-[0.2em] text-ink-soft">
            Up close
          </p>
          <h2 className="max-w-[16ch] font-display text-[clamp(1.65rem,4.4vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.04em] text-ink text-balance">
            The parts you feel, not the ones you see.
          </h2>
        </header>

        {/* Alternating Split-Row Editorial Showcase */}
        <div className="flex flex-col gap-12 sm:gap-[clamp(4.5rem,12vh,9rem)]">
          {MACRO_SHOTS.map((shot, idx) => {
            const layout = EDITORIAL_ROW_LAYOUTS[idx % EDITORIAL_ROW_LAYOUTS.length];
            return (
              <article
                key={shot.id}
                className="grid grid-cols-1 items-center gap-x-8 gap-y-5 sm:gap-y-8 md:grid-cols-12"
              >
                <div className={layout.imageColClass}>
                  <button
                    type="button"
                    aria-label={`Inspect ${shot.title}`}
                    onClick={(e) => openShot(shot, e.currentTarget)}
                    className="group block w-full overflow-hidden rounded-[3px] bg-ground-sunken cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-ground"
                  >
                    <div className={`relative w-full max-h-[210px] sm:max-h-none overflow-hidden ${layout.aspectClass}`}>
                      <Image
                        src={shot.src}
                        alt={shot.title}
                        width={shot.width}
                        height={shot.height}
                        loading="eager"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      />
                    </div>
                  </button>
                </div>

                <div className={layout.textColClass}>
                  <span
                    aria-hidden="true"
                    className="block font-display text-[clamp(4.75rem,8.22vw,7.4rem)] font-light leading-none text-ink/55 tabular-nums"
                  >
                    {shot.index}
                  </span>
                  <h3 className="mt-5 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink">
                    {shot.title}
                  </h3>
                  <p className="mt-4 max-w-[36ch] text-[1rem] leading-[1.6] text-ink-soft">
                    {shot.caption}
                  </p>
                </div>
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
                  width={activeShot.width}
                  height={activeShot.height}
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
