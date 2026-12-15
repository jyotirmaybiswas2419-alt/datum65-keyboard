"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, Layers } from "lucide-react";
import { EXPLODED_LAYERS, FINISHES, type FinishSpec } from "@/lib/keyboard-data";
import { KeyboardStageController } from "@/lib/keyboard-scene";

interface HeroExplodedTourProps {
  finish: FinishSpec;
  onJumpTo: (id: string) => void;
  onOpenReserve: () => void;
}

export function HeroExplodedTour({ finish, onJumpTo, onOpenReserve }: HeroExplodedTourProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<KeyboardStageController | null>(null);

  const [webglReady, setWebglReady] = useState(false);
  const [progress, setProgress] = useState(0);

  // Initialize Three.js Hero + Scroll Disassembly controller once
  useEffect(() => {
    const host = canvasHostRef.current;
    const sec = sectionRef.current;
    if (!host || !sec) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctrl = new KeyboardStageController({
      container: host,
      mode: "tour",
      onLoaded: () => setWebglReady(true),
      onError: () => setWebglReady(false),
    });
    controllerRef.current = ctrl;

    // Pause WebGL render loop cleanly when scrolled below the hero tour
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ctrl.setPaused(!entry.isIntersecting);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(sec);

    const st = ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        ctrl.setExplodeProgress(p);
        setProgress(p);
      },
    });

    const onPointerMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      ctrl.setPointer(nx, ny);
    };
    window.addEventListener("mousemove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onPointerMove);
      st.kill();
      io.disconnect();
      ctrl.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Sync finish swatch selection into the hero 3D canvas cleanly
  useEffect(() => {
    if (webglReady && controllerRef.current) {
      controllerRef.current.applyFinish(finish);
    }
  }, [finish, webglReady]);

  // Determine which exploded layer step (0..7) is active at current scroll progress
  const activeLayerIdx = EXPLODED_LAYERS.findIndex(
    (l) => progress >= l.scrollRange[0] && progress <= l.scrollRange[1]
  );
  const activeLayer = activeLayerIdx >= 0 ? EXPLODED_LAYERS[activeLayerIdx] : null;
  const inHeroMode = progress < 0.065;

  const scrollToProgress = (targetP: number) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const rect = sec.getBoundingClientRect();
    const secTop = window.scrollY + rect.top;
    const scrollable = sec.offsetHeight - window.innerHeight;
    const y = secTop + scrollable * targetP;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section
      id="overview"
      ref={sectionRef}
      className="relative h-[560svh] w-full bg-ground select-none"
    >
      {/* Anchor marker for Nav link "Disassembly" (~12% into the tour) */}
      <div id="exploded" className="pointer-events-none absolute top-[12%] h-px w-px" />

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Subtle radial warm gallery glow behind keyboard silhouette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 54%, rgba(255,250,242,0.52) 0%, rgba(217,210,199,0) 70%)",
          }}
        />

        {/* Instant First-Paint Poster behind WebGL (hides cleanly once GLB decodes to prevent double-exposure) */}
        <div
          className={`pointer-events-none absolute inset-0 ${
            webglReady ? "opacity-0 invisible" : "opacity-100 visible"
          }`}
        >
          <Image
            src="/renders/01_hero_assembled.webp"
            alt="DATUM 65 milled aluminum keyboard studio hero"
            fill
            priority
            className="object-cover object-center"
          />
        </div>

        {/* Interactive Three.js WebGL Stage */}
        <div
          ref={canvasHostRef}
          className={`absolute inset-0 transition-opacity duration-200 ${
            webglReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Top-left Hero Arrival Copy (fades cleanly once disassembly begins) */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto max-w-[1440px] px-5 pt-20 sm:px-8 sm:pt-24 lg:px-12 transition-all duration-300 ${
            inHeroMode ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
          }`}
        >
          <div className="max-w-lg">
            <p className="eyebrow text-accent-deep mb-2.5 flex items-center gap-2">
              <span>DATUM 65 · BATCH 01</span>
              <span className="text-ink-muted">/</span>
              <span className="text-ink-soft">6063-AL · C360 BRASS</span>
            </p>
            <h1 className="font-display text-[clamp(2.1rem,4.6vw,4.1rem)] font-medium leading-[0.98] tracking-[-0.035em] text-ink">
              Milled to stay.
              <br />
              Built to come apart.
            </h1>
            <p className="mt-3.5 max-w-md text-[14px] sm:text-[15px] leading-relaxed text-ink-soft">
              An exploded-65% mechanical keyboard machined from solid billet around fourteen silicone
              gaskets, frosted polycarbonate, and serviceable hot-swap brass.
            </p>
            <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToProgress(0.14)}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-medium tracking-wide text-ground-elevated transition-all hover:bg-accent cursor-pointer"
              >
                <span>Disassemble in 3D</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onJumpTo("finishes")}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-ground-elevated/70 px-4 py-2.5 text-xs font-medium text-ink backdrop-blur-sm transition-colors hover:bg-ground-elevated cursor-pointer"
              >
                <span>{finish.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-ink-soft" />
              </button>
              <button
                type="button"
                onClick={onOpenReserve}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-accent cursor-pointer"
              >
                <span>From ${FINISHES[0].basePriceUsd - 45}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero Bottom Telemetry Strip & Scroll Prompt */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1440px] items-end justify-between px-5 pb-7 sm:px-8 lg:px-12 transition-all duration-500 ${
            inHeroMode ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          <div className="hidden sm:flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
            <div>
              <span className="text-ink-muted block text-[9px]">Layout</span>
              <span className="text-ink tabular-nums">65% · 68 Keys</span>
            </div>
            <div className="h-5 w-px bg-line-strong" />
            <div>
              <span className="text-ink-muted block text-[9px]">Incline</span>
              <span className="text-ink tabular-nums">6.5° Wedge</span>
            </div>
            <div className="h-5 w-px bg-line-strong" />
            <div>
              <span className="text-ink-muted block text-[9px]">Isolation</span>
              <span className="text-ink tabular-nums">14 Silicone Gaskets</span>
            </div>
            <div className="h-5 w-px bg-line-strong" />
            <div>
              <span className="text-ink-muted block text-[9px]">Weight</span>
              <span className="text-ink tabular-nums">1.72 kg Billet</span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft animate-pulse-subtle">
            <span>Scroll to disassemble</span>
            <ArrowDown className="h-3.5 w-3.5 text-accent" />
          </div>
        </div>

        {/* Active Layer Story Overlay (during 0.07..1.0 scroll disassembly) */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto max-w-[1440px] px-5 pb-8 sm:px-8 sm:pb-10 lg:px-12 transition-all duration-400 ${
            !inHeroMode && activeLayer ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          {activeLayer && (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="pointer-events-auto max-w-md rounded-2xl border border-line-strong/80 bg-ground-elevated/88 p-5 sm:p-6 backdrop-blur-md shadow-[0_20px_50px_rgba(22,23,26,0.08)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow text-accent tabular-nums">
                    {activeLayer.indexLabel} / 08 · Layer Focus
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted tabular-nums">
                    {activeLayer.thicknessMm}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl sm:text-[1.75rem] font-medium leading-[1.1] tracking-[-0.025em] text-ink">
                  {activeLayer.headline}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {activeLayer.sentence}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-muted">
                  <span>{activeLayer.specBadge}</span>
                </div>
              </div>

              {/* Compact telemetry readout bottom-right */}
              <div className="hidden lg:flex flex-col items-end gap-1 rounded-xl border border-line bg-ground-elevated/75 px-4 py-3 backdrop-blur-sm">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Exploded Separation
                </span>
                <span className="font-mono text-lg font-medium text-ink tabular-nums">
                  {Math.round(progress * 100)}%
                </span>
                <span className="font-mono text-[10px] text-ink-soft tabular-nums">
                  Deck Z · {activeLayer.zDeckMm}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right-Side Interactive 8-Layer Scrubber Rail */}
        <aside
          aria-label="Exploded layers navigation"
          className={`fixed right-4 sm:right-7 top-1/2 z-30 -translate-y-1/2 hidden md:flex flex-col items-end gap-1.5 transition-opacity duration-400 ${
            progress > 0.04 && progress < 0.995 ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={() => scrollToProgress(0)}
            className="group flex items-center gap-2 py-1 text-right cursor-pointer"
            title="Assembled state"
          >
            <span
              className={`font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                inHeroMode ? "text-accent font-medium" : "text-ink-muted group-hover:text-ink"
              }`}
            >
              00 Assembled
            </span>
            <span
              className={`h-1.5 rounded-full transition-all ${
                inHeroMode ? "w-5 bg-accent" : "w-2 bg-ink/25 group-hover:bg-ink/60"
              }`}
            />
          </button>

          {EXPLODED_LAYERS.map((layer, idx) => {
            const isActive = activeLayerIdx === idx;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => scrollToProgress(layer.focusProgress)}
                className="group flex items-center gap-2 py-1 text-right cursor-pointer"
                title={layer.title}
              >
                <span
                  className={`font-mono text-[10px] tracking-[0.14em] uppercase transition-colors duration-100 ${
                    isActive
                      ? "text-accent font-medium"
                      : "text-ink-muted opacity-75 group-hover:opacity-100 group-hover:text-ink"
                  }`}
                >
                  {layer.indexLabel} · {layer.id.replace("-", " ")}
                </span>
                <span
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-150 ${
                    isActive ? "w-5 bg-accent" : "w-2 bg-ink/25 group-hover:bg-ink/60"
                  }`}
                />
              </button>
            );
          })}
        </aside>

        {/* Subtle interactive badge top-right during disassembly */}
        <div
          className={`pointer-events-none fixed right-6 top-20 z-20 hidden lg:flex items-center gap-2 rounded-full border border-line bg-ground-elevated/75 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft backdrop-blur-sm transition-opacity duration-300 ${
            !inHeroMode && progress < 0.99 ? "opacity-100" : "opacity-0"
          }`}
        >
          <Layers className="h-3 w-3 text-accent" />
          <span>8-Layer Live CAD Explode</span>
        </div>
      </div>
    </section>
  );
}
