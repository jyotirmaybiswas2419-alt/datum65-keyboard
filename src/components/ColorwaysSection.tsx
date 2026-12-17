"use client";

import React from "react";
import Image from "next/image";
import type { FinishSpec } from "@/lib/keyboard-data";

interface ColorwaysSectionProps {
  selectedFinishId: FinishSpec["id"];
  onSelectFinish: (id: FinishSpec["id"]) => void;
}

const FEATURED_WAYS: {
  finishId: FinishSpec["id"];
  title: string;
  summary: string;
  src: string;
}[] = [
  {
    finishId: "graphite",
    title: "Graphite / Chalk",
    summary: "Anodised graphite billet, chalk ivory caps, burnt-orange escape.",
    src: "/renders/16_way_graphite.webp",
  },
  {
    finishId: "obsidian",
    title: "Obsidian / Amber",
    summary: "Matte hard-coat black case, dark slate caps, muted amber escape.",
    src: "/renders/17_way_obsidian.webp",
  },
  {
    finishId: "champagne",
    title: "Champagne / Espresso",
    summary: "Brushed titanium-champagne case, cream caps, espresso modifiers.",
    src: "/renders/18_way_champagne.webp",
  },
];

export function ColorwaysSection({
  selectedFinishId,
  onSelectFinish,
}: ColorwaysSectionProps) {
  return (
    <section
      id="colorways"
      className="relative z-10 scroll-mt-14 bg-ground py-[clamp(6rem,14vh,11rem)]"
    >
      <div className="mx-auto w-[min(100%-clamp(2.5rem,8.4vw,9rem),90rem)]">
        <header className="mb-[clamp(3rem,7vh,5rem)] max-w-[46rem]">
          <p className="mb-5 font-display text-[0.78rem] font-medium uppercase leading-[1.6] tracking-[0.2em] text-ink-soft">
            Three ways
          </p>
          <h2 className="max-w-[16ch] font-display text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em] text-ink text-balance">
            Pick the one you won&apos;t get bored of.
          </h2>
        </header>

        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-3">
          {FEATURED_WAYS.map((way) => {
            const active = selectedFinishId === way.finishId;
            return (
              <button
                key={way.finishId}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectFinish(way.finishId)}
                className="group block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-[4px] cursor-pointer"
              >
                <figure>
                  <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[3px] bg-ground-sunken">
                    <Image
                      src={way.src}
                      alt={`${way.title} — DATUM 65 overhead desk photograph`}
                      width={1600}
                      height={1200}
                      loading="eager"
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]"
                    />
                  </div>
                </figure>

                <div className="mt-5">
                  <h3 className="flex items-center gap-2 font-display text-[1.15rem] font-medium tracking-[-0.02em] text-ink">
                    <span>{way.title}</span>
                    {active && (
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                  </h3>
                  <p className="mt-2 max-w-[30ch] text-[0.9rem] leading-[1.55] text-ink-soft">
                    {way.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
