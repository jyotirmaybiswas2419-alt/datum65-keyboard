import React from "react";
import Image from "next/image";

export function FeelSection() {
  return (
    <section
      id="feel"
      className="relative z-10 scroll-mt-14 overflow-hidden bg-graphite text-ink-on-dark"
    >
      {/* Full-bleed atmospheric desk scene */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/renders/15_feel_desk_scene.webp"
          alt="DATUM 65 resting on a dark felt desk mat under warm studio lamp light"
          width={2560}
          height={1440}
          loading="eager"
          className="h-full w-full object-cover object-center opacity-[0.82] contrast-[1.04]"
        />
      </div>

      {/* Directional vignette keeping left typography legible against the warm desk light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(20, 17, 13, 0.80) 0%, rgba(20, 17, 13, 0.48) 32%, rgba(20, 17, 13, 0.12) 58%, transparent 80%), linear-gradient(180deg, rgba(20, 17, 13, 0.40) 0%, transparent 26%), linear-gradient(0deg, rgba(20, 17, 13, 0.45) 0%, transparent 26%)",
        }}
      />

      <div className="relative mx-auto flex min-h-[82svh] sm:min-h-[92svh] w-[min(100%-clamp(2.5rem,8.4vw,9rem),90rem)] items-start py-[clamp(6rem,14vh,11rem)]">
        <div className="max-w-[44ch]">
          <p className="mb-6 font-display text-[0.78rem] font-medium uppercase leading-[1.6] tracking-[0.2em] text-ink-on-dark/60">
            The sound
          </p>
          <h2 className="font-display text-[clamp(2.6rem,6vw,5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-ink-on-dark">
            A soft,
            <br />
            low thock.
            <br />
            And then
            <br />
            nothing.
          </h2>
        </div>
      </div>
    </section>
  );
}
