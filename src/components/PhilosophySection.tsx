"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const STATEMENT_WORDS = [
  "We",
  "spent",
  "our",
  "energy",
  "taking",
  "things",
  "away.",
  "Visible",
  "fasteners,",
  "hollow",
  "cavity",
  "ring,",
  "harsh",
  "RGB,",
  "soft",
  "plate",
  "flex.",
  "What",
  "remains",
  "is",
  "6063",
  "aluminum,",
  "solid",
  "brass,",
  "and",
  "a",
  "tool",
  "you",
  "keep.",
];

export function PhilosophySection() {
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);

    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    const anim = gsap.fromTo(
      words,
      { opacity: 0.22 },
      {
        opacity: 1,
        stagger: 0.06,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 78%",
          end: "bottom 82%",
          scrub: true,
        },
      }
    );

    return () => {
      anim.scrollTrigger?.kill();
      anim.kill();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative z-10 border-t border-line bg-ground py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className="eyebrow text-ink-soft">Why it exists</p>
            <p className="mt-3 max-w-[220px] text-xs leading-relaxed text-ink-muted">
              Every structural line inside DATUM 65 exists for acoustic isolation or mechanical longevity.
            </p>
          </div>

          <div className="lg:col-span-9">
            <p className="font-display text-[clamp(1.75rem,3.4vw,3.1rem)] font-normal leading-[1.15] tracking-[-0.03em] text-ink">
              {STATEMENT_WORDS.map((w, i) => (
                <span key={`${w}-${i}`} data-word className="inline-block mr-[0.26em]">
                  {w}
                </span>
              ))}
            </p>

            <div className="mt-14 grid grid-cols-2 gap-6 border-t border-line pt-8 sm:grid-cols-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Footprint
                </span>
                <p className="mt-1 font-display text-lg font-medium text-ink tabular-nums">
                  326 × 116.8 mm
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Typing Angle
                </span>
                <p className="mt-1 font-display text-lg font-medium text-ink tabular-nums">
                  6.5° Solid Wedge
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Acoustic Suspension
                </span>
                <p className="mt-1 font-display text-lg font-medium text-ink tabular-nums">
                  14× C-Gaskets
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Unibody Weight
                </span>
                <p className="mt-1 font-display text-lg font-medium text-ink tabular-nums">
                  1.72 kg Balanced
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
