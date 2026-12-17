import React from "react";
import Image from "next/image";
import { ANATOMY_SPECS } from "@/lib/keyboard-data";

export function AnatomySpecsSection() {
  return (
    <section
      id="specs"
      className="relative z-10 scroll-mt-14 border-t border-line bg-ground py-[clamp(6rem,14vh,11rem)]"
    >
      <div className="mx-auto w-[min(100%-clamp(2.5rem,8.4vw,9rem),90rem)]">
        {/* Two-column Editorial Header */}
        <header className="mb-[clamp(3rem,7vh,5rem)] grid items-end gap-x-8 gap-y-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="mb-5 font-display text-[0.78rem] font-medium uppercase leading-[1.6] tracking-[0.2em] text-ink-soft">
              Anatomy
            </p>
            <h2 className="max-w-[16ch] font-display text-[clamp(2rem,4.4vw,3.6rem)] font-medium leading-[1.0] tracking-[-0.04em] text-ink text-balance">
              Every layer earns its place.
            </h2>
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <p className="max-w-[36ch] text-[0.98rem] leading-[1.6] text-ink-soft">
              Keycaps, switches, plate, dampening, PCB, and solid brass. Eight layers cut to a
              tenth of a millimetre so the whole board reads as one solid object.
            </p>
          </div>
        </header>

        {/* Full-Width Exploded Architectural Plate */}
        <figure className="mb-[clamp(3.5rem,8vh,6rem)]">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-ground-sunken">
            <Image
              src="/renders/14_anatomy_exploded_43.webp"
              alt="DATUM 65 eight-layer exploded disassembly: keycaps, switches, top case, frosted polycarbonate plate, Poron and IXPE dampening, matte black PCB, case foam, and brass-weighted enclosure"
              width={2400}
              height={1800}
              loading="eager"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </figure>

        {/* 2-Column Numbered Specification Grid */}
        <div className="grid gap-x-14 md:grid-cols-2">
          {ANATOMY_SPECS.map((item) => (
            <div
              key={item.index}
              className="grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-x-4 border-b border-line py-6"
            >
              <span className="font-display text-sm tabular-nums text-ink-muted">
                {item.index}
              </span>
              <div>
                <p className="font-display text-[clamp(1.3rem,2.2vw,1.65rem)] font-medium tracking-[-0.03em] text-ink">
                  {item.headline}
                </p>
                <p className="mt-1 text-[0.88rem] leading-snug text-ink-soft">
                  {item.detail}
                </p>
              </div>
              <span className="text-[0.72rem] uppercase tracking-[0.14em] text-ink-muted">
                {item.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
