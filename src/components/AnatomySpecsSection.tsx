"use client";

import React, { useState } from "react";
import Image from "next/image";
import { EXPLODED_LAYERS, SPECS_TABLE } from "@/lib/keyboard-data";

export function AnatomySpecsSection() {
  const [selectedLayerId, setSelectedLayerId] = useState(EXPLODED_LAYERS[0].id);
  const [diagramView, setDiagramView] = useState<"exploded" | "top">("exploded");

  const activeLayer =
    EXPLODED_LAYERS.find((l) => l.id === selectedLayerId) ?? EXPLODED_LAYERS[0];

  return (
    <section id="specs" className="relative z-10 scroll-mt-14 border-t border-line bg-ground py-20 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Part 1: 8-Layer Interactive Anatomy */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-accent-deep">04 · Anatomy</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.8vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-ink">
              Every layer earns its millimetre.
            </h2>
          </div>

          <div className="inline-flex self-start w-fit md:self-auto rounded-full border border-line bg-ground-elevated p-1">
            <button
              type="button"
              onClick={() => setDiagramView("exploded")}
              className={`min-h-[38px] rounded-full px-3.5 sm:px-4 py-1.5 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                diagramView === "exploded"
                  ? "bg-ink text-ground-elevated"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              Exploded Stack
            </button>
            <button
              type="button"
              onClick={() => setDiagramView("top")}
              className={`min-h-[38px] rounded-full px-3.5 sm:px-4 py-1.5 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                diagramView === "top"
                  ? "bg-ink text-ground-elevated"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              ANSI 68-Key Top
            </button>
          </div>
        </div>

        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Visual Architecture Plate */}
          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-line bg-ground-elevated">
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <Image
                src="/renders/08_exploded_view.webp"
                alt="DATUM 65 eight-layer isometric disassembly"
                width={2400}
                height={1350}
                loading="eager"
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-400 ease-out ${
                  diagramView === "exploded" ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              />
              <Image
                src="/renders/02_top_view.webp"
                alt="DATUM 65 ANSI 68-key orthographic top view"
                width={2400}
                height={1350}
                loading="eager"
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-400 ease-out ${
                  diagramView === "top" ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 sm:px-6 py-4">
              <div>
                <span className="eyebrow text-accent-deep">
                  Layer {activeLayer.indexLabel} · {activeLayer.rootName}
                </span>
                <p className="mt-1 font-display text-lg font-medium text-ink">
                  {activeLayer.title}
                </p>
              </div>
              <div className="flex gap-6 font-mono text-xs text-ink-soft tabular-nums">
                <div>
                  <span className="block text-[9.5px] uppercase text-ink-muted">Deck Z</span>
                  <span>{activeLayer.zDeckMm}</span>
                </div>
                <div>
                  <span className="block text-[9.5px] uppercase text-ink-muted">Section</span>
                  <span>{activeLayer.thicknessMm}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Layer Selector Accordion List */}
          <div className="lg:col-span-5 divide-y divide-line border-y border-line">
            {EXPLODED_LAYERS.map((layer) => {
              const active = layer.id === selectedLayerId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  aria-expanded={active}
                  onClick={() => setSelectedLayerId(layer.id)}
                  className={`flex w-full items-start gap-3.5 sm:gap-4 py-4 px-3 text-left transition-colors duration-250 cursor-pointer ${
                    active ? "bg-ground-elevated" : "hover:bg-ground-elevated/50"
                  }`}
                >
                  <span
                    className={`mt-0.5 font-mono text-xs tabular-nums shrink-0 transition-colors duration-250 ${
                      active ? "text-accent font-semibold" : "text-ink-muted"
                    }`}
                  >
                    {layer.indexLabel}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display text-sm sm:text-base font-medium text-ink">
                        {layer.title}
                      </span>
                      <span className="font-mono text-[10.5px] text-ink-muted tabular-nums whitespace-nowrap shrink-0 mt-0.5">
                        {layer.thicknessMm}
                      </span>
                    </div>
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pt-2 space-y-1.5">
                          <p className="text-xs leading-relaxed text-ink-soft">{layer.sentence}</p>
                          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent-deep">
                            {layer.material}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Part 2: Complete Technical Specification Grid */}
        <div className="mt-20 sm:mt-24 border-t border-line pt-14 sm:pt-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-ink-soft">Full Specification</p>
              <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.02em] text-ink">
                Machined tolerances & electronics.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Open hardware QMK and VIA compatibility from day one. Every switch socket, gasket
                strip, and stabilizer wire can be serviced with one hex driver.
              </p>
            </div>

            <div className="lg:col-span-8">
              <dl className="grid grid-cols-1 border-t border-line sm:grid-cols-2 sm:gap-x-8">
                {SPECS_TABLE.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-col justify-between border-b border-line py-4 sm:py-4.5"
                  >
                    <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
                      {row.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
