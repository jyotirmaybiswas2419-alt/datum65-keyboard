"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Rotate3d, Check, ZoomIn, ZoomOut } from "lucide-react";
import { FINISHES, formatInr, type FinishSpec } from "@/lib/keyboard-data";
import { KeyboardStageController, type StudioCameraPreset } from "@/lib/keyboard-scene";

function subscribeCoarsePointer(onChange: () => void) {
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getCoarsePointer = () => window.matchMedia("(pointer: coarse)").matches;
const getServerCoarsePointer = () => false;

interface FinishStudioSectionProps {
  finish: FinishSpec;
  onSelectFinish: (id: FinishSpec["id"]) => void;
  onOpenReserve: () => void;
}

const CAMERA_TABS: { id: StudioCameraPreset; label: string }[] = [
  { id: "hero", label: "Hero 3/4" },
  { id: "top", label: "Top Ortho" },
  { id: "side", label: "6.5° Side" },
  { id: "exploded", label: "Exploded" },
  { id: "usbc", label: "USB-C Recess" },
  { id: "bottom", label: "Brass Weight" },
];

export function FinishStudioSection({
  finish,
  onSelectFinish,
  onOpenReserve,
}: FinishStudioSectionProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<KeyboardStageController | null>(null);
  const initialFinishRef = useRef(finish);
  const [ready, setReady] = useState(false);
  const [camPreset, setCamPreset] = useState<StudioCameraPreset>("hero");
  const isTouchDevice = useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarsePointer,
    getServerCoarsePointer
  );
  const [touchOrbitActive, setTouchOrbitActive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const ctrl = new KeyboardStageController({
      container: host,
      mode: "studio",
      initialFinish: initialFinishRef.current,
      onLoaded: () => {
        setReady(true);
        ctrl.setOrbitEnabled(!getCoarsePointer());
      },
    });
    ctrlRef.current = ctrl;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          ctrl.setPaused(!e.isIntersecting);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    return () => {
      io.disconnect();
      ctrl.dispose();
      ctrlRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready && ctrlRef.current) {
      ctrlRef.current.applyFinish(finish);
    }
  }, [finish, ready]);

  useEffect(() => {
    if (!ready || !ctrlRef.current) return;
    ctrlRef.current.setOrbitEnabled(!isTouchDevice || touchOrbitActive);
  }, [isTouchDevice, touchOrbitActive, ready]);

  const handlePreset = (id: StudioCameraPreset) => {
    setCamPreset(id);
    ctrlRef.current?.setCameraPreset(id);
  };

  return (
    <section
      id="finishes"
      className="relative z-10 scroll-mt-14 border-t border-line bg-ground py-20 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-accent-deep">03 · Six Anodized Finishes</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.8vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-ink">
              One billet chassis.
              <br />
              Six curated colorways.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
            Select a colorway below to re-anodize the 6063 billet enclosure, double-shot keycap
            legends, and inlaid C360 brass weight directly inside the live 3D studio.
          </p>
        </div>

        {/* Interactive 3D Inspection Stage */}
        <div className="mt-10 sm:mt-12 overflow-hidden rounded-3xl border border-line-strong/60 bg-ground-elevated shadow-[0_30px_90px_rgba(22,23,26,0.08)]">
          <div className="relative h-[360px] sm:h-[500px] w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 70% 60% at 50% 54%, rgba(229,223,213,0.26) 0%, rgba(218,211,199,0) 72%)",
              }}
            />
            <div
              ref={hostRef}
              className={`h-full w-full cursor-grab active:cursor-grabbing transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                ready ? "opacity-100 scale-100" : "opacity-0 scale-[0.985]"
              }`}
            />

            {/* Top Overlay Controls (Flex row prevents 360px badge/toggle overlap) */}
            <div className="pointer-events-none absolute inset-x-3 top-3 sm:inset-x-5 sm:top-5 flex items-center justify-between gap-2">
              <div className="inline-flex min-w-0 items-center gap-2 rounded-full border border-line bg-ground/88 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft backdrop-blur-sm">
                <Rotate3d className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span className="truncate">
                  {isTouchDevice
                    ? touchOrbitActive
                      ? "Drag to orbit"
                      : "Swipe scrolls"
                    : "Drag to orbit · Use +/− to zoom"}
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Zoom in 3D view"
                  onClick={() => ctrlRef.current?.zoomStudio(0.84)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-ground/90 text-ink backdrop-blur-sm transition-colors hover:bg-ink hover:text-ground cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom out 3D view"
                  onClick={() => ctrlRef.current?.zoomStudio(1.18)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-ground/90 text-ink backdrop-blur-sm transition-colors hover:bg-ink hover:text-ground cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>

                {/* Touch-Screen Orbit Toggle (Prevents Accidental Page Scroll Hijacking) */}
                {isTouchDevice && (
                  <button
                    type="button"
                    aria-pressed={touchOrbitActive}
                    onClick={() => setTouchOrbitActive((v) => !v)}
                    className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] backdrop-blur-sm transition-colors cursor-pointer ${
                      touchOrbitActive
                        ? "bg-accent text-white"
                        : "border border-line-strong bg-ground/92 text-ink"
                    }`}
                  >
                    <Rotate3d className="h-3.5 w-3.5" />
                    <span>{touchOrbitActive ? "Scroll Page" : "Orbit 3D"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Dedicated Docked Camera Waypoint Bar (Never overlaps 3D model on mobile) */}
          <div className="border-t border-line bg-ground/45 px-3 py-3 sm:px-5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:justify-center sm:overflow-visible">
              {CAMERA_TABS.map((tab) => {
                const active = camPreset === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handlePreset(tab.id)}
                    className={`shrink-0 min-h-[38px] rounded-full px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      active
                        ? "bg-ink text-ground-elevated"
                        : "border border-line bg-ground-elevated text-ink-soft hover:bg-ground hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6 Finish Selection Cards (horizontal snap carousel on mobile, grid on sm+) */}
          <div className="flex items-center justify-between border-t border-line bg-ground/60 px-4 pt-3 font-mono text-[10px] uppercase tracking-[0.13em] text-ink-muted sm:hidden">
            <span>{FINISHES.length} Colorways</span>
            <span>Swipe →</span>
          </div>
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 bg-ground-elevated px-4 py-3.5 overscroll-x-contain sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-px sm:bg-line sm:p-0 sm:border-t sm:border-line">
            {FINISHES.map((item) => {
              const selected = item.id === finish.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectFinish(item.id)}
                  className={`group flex flex-col justify-between w-[76vw] max-w-[285px] shrink-0 snap-start rounded-2xl border p-5 text-left transition-colors duration-200 cursor-pointer sm:w-auto sm:max-w-none sm:rounded-none sm:border-0 sm:p-7 ${
                    selected
                      ? "border-ink/40 bg-ground sm:bg-ground"
                      : "border-line bg-ground-elevated hover:bg-ground/65"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="eyebrow text-ink-muted">{item.editionNote}</span>
                      {selected ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white shrink-0">
                          <Check className="h-3 w-3" />
                        </span>
                      ) : (
                        <span className="h-5 w-5 rounded-full border border-line-strong group-hover:border-ink shrink-0" />
                      )}
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      {[item.swatchCase, item.swatchAlpha, item.swatchMod, item.swatchAccent, item.swatchWeight].map(
                        (hex, idx) => (
                          <span
                            key={`${item.id}-${idx}`}
                            className="h-4 w-6 rounded-[3px] border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        )
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-ink">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.tagline}</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-line pt-4 font-mono text-[11px] uppercase tracking-[0.12em]">
                    <span className="text-ink-muted">{item.weightLabel}</span>
                    <span className="text-ink font-medium tabular-nums">
                      {formatInr(item.basePriceInr)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start gap-3 border-t border-line pt-6 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <span>
            Active configuration: <strong className="font-medium text-ink">{finish.name}</strong> ({finish.caseLabel} · {finish.keycapLabel})
          </span>
          <button
            type="button"
            onClick={onOpenReserve}
            className="inline-flex min-h-[40px] shrink-0 items-center font-mono text-xs uppercase tracking-[0.14em] text-accent-deep hover:underline cursor-pointer"
          >
            Reserve this finish →
          </button>
        </div>
      </div>
    </section>
  );
}
