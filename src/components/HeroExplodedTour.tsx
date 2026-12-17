"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Layers } from "lucide-react";
import {
  EXPLODED_LAYERS,
  FINISHES,
  formatInr,
  getBarebonesPriceInr,
  type FinishSpec,
} from "@/lib/keyboard-data";
import { KeyboardStageController, type LayerAnchorPoint } from "@/lib/keyboard-scene";

interface HeroExplodedTourProps {
  finish: FinishSpec;
  onSelectFinish: (id: FinishSpec["id"]) => void;
  onJumpTo: (id: string) => void;
  onScrollToY: (y: number) => void;
  onOpenReserve: () => void;
}

export function HeroExplodedTour({
  finish,
  onSelectFinish,
  onJumpTo,
  onScrollToY,
  onOpenReserve,
}: HeroExplodedTourProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<KeyboardStageController | null>(null);
  const initialFinishRef = useRef(finish);
  const lastProgressRef = useRef(0);

  const latestAnchorsRef = useRef<LayerAnchorPoint[]>([]);
  const desktopBadgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mobileBadgeRef = useRef<HTMLSpanElement | null>(null);
  const lineGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const lineElRefs = useRef<(SVGLineElement | null)[]>([]);
  const haloElRefs = useRef<(SVGCircleElement | null)[]>([]);
  const dotElRefs = useRef<(SVGCircleElement | null)[]>([]);

  const [webglReady, setWebglReady] = useState(false);
  const [heroEntered, setHeroEntered] = useState(false);
  const [progress, setProgress] = useState(0);

  // Determine which exploded layer step (0..7) is active at current scroll progress
  const activeLayerIdx = EXPLODED_LAYERS.findIndex(
    (l) => progress >= l.scrollRange[0] && progress <= l.scrollRange[1]
  );
  const displayLayerIdx =
    activeLayerIdx >= 0 ? activeLayerIdx : progress > 0.5 ? EXPLODED_LAYERS.length - 1 : 0;
  const displayLayer = EXPLODED_LAYERS[displayLayerIdx];

  // Aligned seamlessly with EXPLODED_LAYERS[0].scrollRange[0] = 0.07 to eliminate any blank dead zone
  const inHeroMode = progress < 0.07;
  const showDisassembly = !inHeroMode;

  const stateRef = useRef({
    progress: 0,
    activeIdx: 0,
    showDisassembly: false,
    webglReady: false,
  });

  const syncLeaderLines = useCallback(() => {
    const stageEl = stageRef.current;
    const anchors = latestAnchorsRef.current;
    const { activeIdx, showDisassembly: show, webglReady: ready } = stateRef.current;

    if (!stageEl || !show || !ready || anchors.length === 0) {
      for (let i = 0; i < EXPLODED_LAYERS.length; i++) {
        lineGroupRefs.current[i]?.setAttribute("opacity", "0");
      }
      return;
    }

    // Batch all DOM geometry reads before SVG attribute writes to prevent layout thrash
    const stageRect = stageEl.getBoundingClientRect();
    const isDesktopSide =
      stageRect.width >= 1024 && stageRect.width / Math.max(1, stageRect.height) >= 1.05;
    const desktopBadgeRects = isDesktopSide
      ? EXPLODED_LAYERS.map((_, i) => desktopBadgeRefs.current[i]?.getBoundingClientRect() ?? null)
      : null;
    const mobileBadgeRect = !isDesktopSide
      ? mobileBadgeRef.current?.getBoundingClientRect() ?? null
      : null;

    for (let i = 0; i < EXPLODED_LAYERS.length; i++) {
      const g = lineGroupRefs.current[i];
      const line = lineElRefs.current[i];
      const halo = haloElRefs.current[i];
      const dot = dotElRefs.current[i];
      const anchor = anchors[i];
      if (!g || !line || !halo || !dot || !anchor || !anchor.visible) {
        g?.setAttribute("opacity", "0");
        continue;
      }

      const isActive = i === activeIdx;

      if (isDesktopSide && desktopBadgeRects) {
        const badgeRect = desktopBadgeRects[i];
        const isRevealed = i <= activeIdx;

        if (!badgeRect || !isRevealed) {
          g.setAttribute("opacity", "0");
          continue;
        }

        const x1 = anchor.x;
        const y1 = anchor.y;
        const x2 = badgeRect.left - stageRect.left;
        const y2 = badgeRect.top + badgeRect.height * 0.5 - stageRect.top;

        if (x2 <= x1 + 6) {
          g.setAttribute("opacity", "0");
          continue;
        }

        line.setAttribute("x1", x1.toFixed(1));
        line.setAttribute("y1", y1.toFixed(1));
        line.setAttribute("x2", x2.toFixed(1));
        line.setAttribute("y2", y2.toFixed(1));
        line.setAttribute("stroke", isActive ? "#c66a28" : "rgba(34, 29, 25, 0.34)");
        line.setAttribute("stroke-width", isActive ? "1.35" : "1");

        halo.setAttribute("cx", x1.toFixed(1));
        halo.setAttribute("cy", y1.toFixed(1));
        halo.setAttribute("r", isActive ? "9" : "6");
        halo.setAttribute(
          "fill",
          isActive ? "rgba(198, 106, 40, 0.16)" : "rgba(34, 29, 25, 0.06)"
        );
        halo.setAttribute(
          "stroke",
          isActive ? "rgba(198, 106, 40, 0.55)" : "rgba(34, 29, 25, 0.28)"
        );

        dot.setAttribute("cx", x1.toFixed(1));
        dot.setAttribute("cy", y1.toFixed(1));
        dot.setAttribute("r", isActive ? "3.4" : "2.3");
        dot.setAttribute("fill", isActive ? "#c66a28" : "#443d37");

        g.setAttribute("opacity", isActive ? "1" : "0.82");
      } else if (!isDesktopSide && mobileBadgeRect && isActive) {
        const x1 = anchor.x;
        const y1 = anchor.y;
        const x2 = mobileBadgeRect.left + mobileBadgeRect.width * 0.5 - stageRect.left;
        const y2 =
          y1 < mobileBadgeRect.top - stageRect.top
            ? mobileBadgeRect.top - stageRect.top - 2
            : mobileBadgeRect.bottom - stageRect.top + 2;

        line.setAttribute("x1", x1.toFixed(1));
        line.setAttribute("y1", y1.toFixed(1));
        line.setAttribute("x2", x2.toFixed(1));
        line.setAttribute("y2", y2.toFixed(1));
        line.setAttribute("stroke", "#c66a28");
        line.setAttribute("stroke-width", "1.3");

        halo.setAttribute("cx", x1.toFixed(1));
        halo.setAttribute("cy", y1.toFixed(1));
        halo.setAttribute("r", "8.5");
        halo.setAttribute("fill", "rgba(198, 106, 40, 0.16)");
        halo.setAttribute("stroke", "rgba(198, 106, 40, 0.55)");

        dot.setAttribute("cx", x1.toFixed(1));
        dot.setAttribute("cy", y1.toFixed(1));
        dot.setAttribute("r", "3.2");
        dot.setAttribute("fill", "#c66a28");

        g.setAttribute("opacity", "1");
      } else {
        g.setAttribute("opacity", "0");
      }
    }
  }, []);

  // Smooth entrance trigger for hero typography on initial page mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Initialize Three.js Hero + Scroll Disassembly controller once
  useEffect(() => {
    const host = canvasHostRef.current;
    const sec = sectionRef.current;
    if (!host || !sec) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctrl = new KeyboardStageController({
      container: host,
      mode: "tour",
      initialFinish: initialFinishRef.current,
      onLoaded: () => {
        stateRef.current.webglReady = true;
        setWebglReady(true);
      },
      onError: () => {
        stateRef.current.webglReady = false;
        setWebglReady(false);
      },
      onLayerAnchorsUpdate: (anchors) => {
        latestAnchorsRef.current = anchors;
        syncLeaderLines();
      },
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
        const nextActive = EXPLODED_LAYERS.findIndex(
          (l) => p >= l.scrollRange[0] && p <= l.scrollRange[1]
        );
        stateRef.current.progress = p;
        stateRef.current.activeIdx =
          nextActive >= 0 ? nextActive : p > 0.5 ? EXPLODED_LAYERS.length - 1 : 0;
        stateRef.current.showDisassembly = p >= 0.07;

        if (Math.abs(p - lastProgressRef.current) >= 0.002 || p === 0 || p === 1) {
          lastProgressRef.current = p;
          setProgress(p);
        }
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
  }, [syncLeaderLines]);

  // Sync finish swatch selection into the hero 3D canvas cleanly
  useEffect(() => {
    if (webglReady && controllerRef.current) {
      controllerRef.current.applyFinish(finish);
    }
  }, [finish, webglReady]);

  // Re-sync SVG leader lines immediately when active layer or disassembly visibility shifts
  useEffect(() => {
    stateRef.current = {
      progress,
      activeIdx: displayLayerIdx,
      showDisassembly,
      webglReady,
    };
    syncLeaderLines();
  }, [progress, displayLayerIdx, showDisassembly, webglReady, syncLeaderLines]);

  const scrollToProgress = (targetP: number) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const rect = sec.getBoundingClientRect();
    const secTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight);
    const y = secTop + scrollable * targetP;
    onScrollToY(y);
  };

  const stepLayer = (delta: -1 | 1) => {
    const currentIdx = activeLayerIdx >= 0 ? activeLayerIdx : 0;
    const nextIdx = currentIdx + delta;
    if (nextIdx < 0) {
      scrollToProgress(0);
    } else if (nextIdx < EXPLODED_LAYERS.length) {
      scrollToProgress(EXPLODED_LAYERS[nextIdx].focusProgress);
    }
  };

  return (
    <section
      id="overview"
      ref={sectionRef}
      className="relative h-[560svh] w-full bg-ground select-none"
    >
      {/* Anchor marker for Nav link "Disassembly" (~12% into the tour) */}
      <div id="exploded" className="pointer-events-none absolute top-[12%] h-px w-px scroll-mt-14" />

      <div ref={stageRef} className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Subtle radial warm gallery glow behind keyboard silhouette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 54%, rgba(224,218,207,0.28) 0%, rgba(211,204,192,0) 70%)",
          }}
        />

        {/* Interactive Three.js WebGL Stage with smooth opening fade & scale settle */}
        <div
          ref={canvasHostRef}
          className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            webglReady ? "opacity-100 scale-100" : "opacity-0 scale-[0.982]"
          }`}
        />

        {/* Live 3D-Projected SVG Leader Lines & Anchor Dots */}
        <svg
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 h-full w-full transition-opacity duration-400 ${
            showDisassembly ? "opacity-100" : "opacity-0"
          }`}
        >
          {EXPLODED_LAYERS.map((layer, idx) => (
            <g
              key={layer.id}
              ref={(el) => {
                lineGroupRefs.current[idx] = el;
              }}
              opacity={0}
            >
              <line
                ref={(el) => {
                  lineElRefs.current[idx] = el;
                }}
                strokeLinecap="round"
              />
              <circle
                ref={(el) => {
                  haloElRefs.current[idx] = el;
                }}
                strokeWidth={1}
              />
              <circle
                ref={(el) => {
                  dotElRefs.current[idx] = el;
                }}
              />
            </g>
          ))}
        </svg>

        {/* Top-left Hero Arrival Copy (smooth opening reveal + fades cleanly once disassembly begins) */}
        <div
          aria-hidden={!inHeroMode}
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto max-w-[1440px] px-5 pt-16 sm:px-8 sm:pt-24 lg:px-12 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            inHeroMode && heroEntered
              ? "opacity-100 translate-y-0"
              : inHeroMode
              ? "opacity-0 translate-y-3"
              : "opacity-0 -translate-y-4"
          }`}
        >
          <div className="max-w-lg">
            <p className="eyebrow text-accent-deep mb-1.5 sm:mb-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] sm:text-[11.5px]">
              <span>DATUM 65 · BATCH 01</span>
              <span className="hidden sm:inline text-ink-muted">/</span>
              <span className="text-ink-soft">6063-AL · C360 BRASS</span>
            </p>
            <h1 className="font-display text-[clamp(1.85rem,4.5vw,4.1rem)] font-medium leading-[0.98] tracking-[-0.035em] text-ink">
              Milled to stay.
              <br />
              Built to come apart.
            </h1>
            <p className="mt-2 sm:mt-3.5 max-w-md text-[13.5px] sm:text-[15.5px] leading-relaxed text-ink-soft">
              An exploded-65% mechanical keyboard machined from solid billet around fourteen silicone
              gaskets, frosted polycarbonate, and serviceable hot-swap brass.
            </p>
            <div
              className={`mt-3.5 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-3 ${
                inHeroMode ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <button
                type="button"
                tabIndex={inHeroMode ? 0 : -1}
                onClick={() => scrollToProgress(0.14)}
                className="inline-flex min-h-[40px] sm:min-h-[38px] items-center gap-2 rounded-full bg-ink px-4 sm:px-5 py-2 text-xs font-medium tracking-wide text-ground-elevated transition-all hover:bg-accent cursor-pointer"
              >
                <span>Disassemble in 3D</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                tabIndex={inHeroMode ? 0 : -1}
                onClick={() => onJumpTo("finishes")}
                className="inline-flex min-h-[40px] sm:min-h-[38px] items-center gap-2 rounded-full border border-line-strong bg-ground-elevated/70 px-3.5 sm:px-4 py-2 text-xs font-medium text-ink backdrop-blur-sm transition-colors hover:bg-ground-elevated cursor-pointer"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: finish.swatchCase }}
                />
                <span>{finish.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-ink-soft" />
              </button>
              <button
                type="button"
                tabIndex={inHeroMode ? 0 : -1}
                onClick={onOpenReserve}
                className="inline-flex min-h-[38px] items-center gap-1.5 px-2 py-1.5 text-xs font-mono uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-accent cursor-pointer"
              >
                <span>From {formatInr(getBarebonesPriceInr(finish))}</span>
              </button>
            </div>

            {/* Inline Quick Colorway Switcher right on Hero */}
            <div
              className={`mt-2.5 sm:mt-3.5 flex items-center gap-2 ${
                inHeroMode ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mr-0.5">
                Finish
              </span>
              {FINISHES.map((item) => {
                const active = item.id === finish.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={inHeroMode ? 0 : -1}
                    title={item.name}
                    aria-label={`Select ${item.name} finish`}
                    aria-pressed={active}
                    onClick={() => onSelectFinish(item.id)}
                    className={`group relative h-6 w-6 rounded-full border transition-all duration-200 cursor-pointer flex items-center justify-center ${
                      active
                        ? "border-ink scale-110 shadow-[0_0_0_2px_rgba(22,23,26,0.12)]"
                        : "border-black/20 opacity-85 hover:opacity-100 hover:scale-105"
                    }`}
                    style={{ backgroundColor: item.swatchCase }}
                  >
                    <span
                      className="h-2 w-2 rounded-full border border-black/15"
                      style={{ backgroundColor: item.swatchAlpha }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Hero Bottom Telemetry Strip & Scroll Prompt */}
        <div
          aria-hidden={!inHeroMode}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1440px] items-end justify-between px-5 pb-5 sm:px-8 sm:pb-7 lg:px-12 transition-[opacity,transform] duration-400 ${
            inHeroMode ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          <div className="hidden sm:flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
            <div>
              <span className="text-ink-muted block text-[10px]">Layout</span>
              <span className="text-ink tabular-nums">65% · 68 Keys</span>
            </div>
            <div className="h-5 w-px bg-line-strong" />
            <div>
              <span className="text-ink-muted block text-[10px]">Incline</span>
              <span className="text-ink tabular-nums">6.5° Wedge</span>
            </div>
            <div className="h-5 w-px bg-line-strong" />
            <div>
              <span className="text-ink-muted block text-[10px]">Isolation</span>
              <span className="text-ink tabular-nums">14 Silicone Gaskets</span>
            </div>
            <div className="h-5 w-px bg-line-strong" />
            <div>
              <span className="text-ink-muted block text-[10px]">Weight</span>
              <span className="text-ink tabular-nums">1.72 kg Billet</span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft animate-pulse-subtle">
            <span>Scroll to disassemble</span>
            <ArrowDown className="h-3.5 w-3.5 text-accent" />
          </div>
        </div>

        {/* Desktop Top-Left Borderless CAD Indicator & Quick Explode Trigger */}
        <div
          aria-hidden={!showDisassembly}
          className={`pointer-events-none absolute inset-x-0 top-20 z-20 mx-auto hidden max-w-[1440px] px-5 sm:px-8 lg:flex lg:px-12 items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft transition-opacity duration-300 ${
            showDisassembly ? "opacity-100" : "opacity-0"
          }`}
        >
          <Layers className="h-3.5 w-3.5 text-accent" />
          <span className="tabular-nums">
            {displayLayer.indexLabel} / 08 · Live CAD Explode
          </span>
          {progress < 0.85 && (
            <>
              <span className="text-ink-muted">·</span>
              <button
                type="button"
                tabIndex={showDisassembly ? 0 : -1}
                onClick={() => scrollToProgress(0.96)}
                className={`underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent cursor-pointer ${
                  showDisassembly ? "pointer-events-auto" : "pointer-events-none"
                }`}
              >
                Explode all 08
              </button>
            </>
          )}
        </div>

        {/* Desktop Bottom-Left Borderless Telemetry Readout */}
        <div
          aria-hidden={!showDisassembly}
          className={`pointer-events-none absolute inset-x-0 bottom-7 z-20 mx-auto hidden max-w-[1440px] px-5 sm:px-8 lg:flex lg:px-12 items-center gap-6 font-mono text-[11.5px] uppercase tracking-[0.13em] text-ink-soft transition-opacity duration-300 ${
            showDisassembly ? "opacity-100" : "opacity-0"
          }`}
        >
          <div>
            <span className="text-ink-muted block text-[10px]">Separation</span>
            <span className="text-ink tabular-nums">{Math.round(progress * 100)}%</span>
          </div>
          <div className="h-5 w-px bg-line-strong" />
          <div>
            <span className="text-ink-muted block text-[10px]">Deck Z</span>
            <span className="text-ink tabular-nums">{displayLayer.zDeckMm}</span>
          </div>
          <div className="h-5 w-px bg-line-strong" />
          <div>
            <span className="text-ink-muted block text-[10px]">Section</span>
            <span className="text-ink tabular-nums">{displayLayer.thicknessMm}</span>
          </div>
        </div>

        {/* Desktop Right-Side Borderless 8-Part Leader-Line Callout Stack */}
        <aside
          aria-label="Exploded keyboard layers"
          aria-hidden={!showDisassembly}
          className={`pointer-events-none absolute right-6 xl:right-12 top-16 bottom-6 z-20 hidden lg:flex w-[370px] xl:w-[430px] flex-col justify-center transition-opacity duration-300 ${
            showDisassembly ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex flex-col gap-2 xl:gap-2.5">
            {EXPLODED_LAYERS.map((layer, idx) => {
              const isActive = idx === displayLayerIdx;
              const isRevealed = idx <= displayLayerIdx;

              return (
                <button
                  key={layer.id}
                  type="button"
                  aria-hidden={!isRevealed}
                  tabIndex={showDisassembly && isRevealed ? 0 : -1}
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => scrollToProgress(layer.focusProgress)}
                  className={`group flex items-start gap-3.5 py-1 text-left transition-[opacity,transform] duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg ${
                    showDisassembly && isRevealed
                      ? "pointer-events-auto cursor-pointer opacity-100 translate-y-0"
                      : "pointer-events-none opacity-0 translate-y-2"
                  }`}
                >
                  <span
                    ref={(el) => {
                      desktopBadgeRefs.current[idx] = el;
                    }}
                    className={`mt-0.5 inline-flex h-7 w-7 xl:h-8 xl:w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] tabular-nums transition-all duration-200 ${
                      isActive
                        ? "border-accent bg-accent text-ground-elevated shadow-[0_0_0_4px_rgba(200,75,34,0.16)]"
                        : "border-ink/40 bg-ground text-ink group-hover:border-ink"
                    }`}
                  >
                    {layer.indexLabel}
                  </span>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`font-display text-[15.5px] xl:text-[17px] font-medium leading-tight tracking-[-0.02em] transition-colors ${
                          isActive ? "text-ink" : "text-ink/85 group-hover:text-ink"
                        }`}
                      >
                        {layer.title}
                      </span>
                      {isActive && (
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.11em] text-accent-deep tabular-nums whitespace-nowrap shrink-0">
                          {layer.thicknessMm}
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 text-[12.5px] xl:text-[13px] leading-snug text-ink-soft">
                      {layer.shortSpec}
                    </p>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="mt-1.5 space-y-1">
                          <p className="text-[13px] leading-relaxed text-ink-soft">
                            {layer.sentence}
                          </p>
                          <p className="font-mono text-[10.5px] uppercase tracking-[0.11em] text-accent-deep">
                            {layer.specBadge}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Mobile & Portrait Tablet Borderless Active-Layer Callout (with Live 3D Leader Line & Smooth Layer Reveal) */}
        <div
          aria-hidden={!showDisassembly}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 lg:hidden bg-gradient-to-t from-ground via-ground/92 to-transparent px-5 pt-10 pb-5 sm:px-8 sm:pb-8 transition-opacity duration-300 ${
            showDisassembly ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="mx-auto max-w-xl">
            <div className="flex items-start justify-between gap-3.5">
              <div key={displayLayer.id} className="min-w-0 flex-1 animate-layer-reveal">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                  <span className="eyebrow text-accent-deep tabular-nums text-[10.5px]">
                    {displayLayer.indexLabel} / 08 · {displayLayer.title}
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-muted tabular-nums whitespace-nowrap">
                    {displayLayer.thicknessMm}
                  </span>
                </div>

                <h2 className="mt-1 font-display text-xl sm:text-2xl font-medium leading-[1.12] tracking-[-0.025em] text-ink">
                  {displayLayer.headline}
                </h2>
                <p className="mt-1.5 text-[13.5px] sm:text-sm leading-relaxed text-ink-soft">
                  {displayLayer.sentence}
                </p>
              </div>

              <span
                ref={mobileBadgeRef}
                className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent bg-accent font-mono text-[11px] font-medium text-ground-elevated tabular-nums shadow-[0_0_0_4px_rgba(200,75,34,0.14)] transition-transform duration-300"
              >
                {displayLayer.indexLabel}
              </span>
            </div>

            {/* 8-Layer Step Indicator + Smooth Prev/Next Controls */}
            <div
              className={`mt-3 flex items-center justify-between gap-3 border-t border-line pt-2.5 ${
                showDisassembly ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  {EXPLODED_LAYERS.map((l, idx) => (
                    <button
                      key={l.id}
                      type="button"
                      aria-label={`Jump to ${l.title}`}
                      tabIndex={showDisassembly ? 0 : -1}
                      onClick={() => scrollToProgress(l.focusProgress)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === displayLayerIdx
                          ? "w-5 bg-accent"
                          : idx < displayLayerIdx
                          ? "w-2 bg-ink/45"
                          : "w-1.5 bg-ink/20"
                      }`}
                    />
                  ))}
                </div>
                <span className="block font-mono text-[10px] uppercase leading-snug tracking-[0.1em] text-ink-muted">
                  {displayLayer.specBadge}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Previous disassembly layer"
                  tabIndex={showDisassembly ? 0 : -1}
                  onClick={() => stepLayer(-1)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink transition-all duration-150 active:scale-95 active:bg-ink active:text-ground cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next disassembly layer"
                  tabIndex={showDisassembly ? 0 : -1}
                  disabled={displayLayerIdx >= EXPLODED_LAYERS.length - 1}
                  onClick={() => stepLayer(1)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink disabled:opacity-35 transition-all duration-150 active:scale-95 active:bg-ink active:text-ground cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

