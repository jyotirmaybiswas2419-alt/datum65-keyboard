"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Rotate3d, Check } from "lucide-react";
import { FINISHES, type FinishSpec } from "@/lib/keyboard-data";
import { KeyboardStageController, type StudioCameraPreset } from "@/lib/keyboard-scene";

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
  const [ready, setReady] = useState(false);
  const [camPreset, setCamPreset] = useState<StudioCameraPreset>("hero");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const ctrl = new KeyboardStageController({
      container: host,
      mode: "studio",
      onLoaded: () => setReady(true),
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

  const handlePreset = (id: StudioCameraPreset) => {
    setCamPreset(id);
    ctrlRef.current?.setCameraPreset(id);
  };

  return (
    <section id="finishes" className="relative z-10 scroll-mt-16 border-t border-line bg-ground py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-accent-deep">03 · Three Finishes</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.8vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.03em] text-ink">
              One billet chassis.
              <br />
              Three permanent finishes.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
            Select a colorway below to re-anodize the 6063 billet enclosure, double-shot keycap
            legends, and inlaid C360 brass weight directly inside the live 3D studio.
          </p>
        </div>

        {/* Interactive 3D Inspection Stage */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-line-strong/60 bg-ground-elevated shadow-[0_30px_90px_rgba(22,23,26,0.08)]">
          <div className="relative h-[420px] sm:h-[520px] w-full">
            <Image
              src="/renders/10_editorial_studio.webp"
              alt="DATUM 65 interactive finish turntable preview"
              fill
              loading="eager"
              className={`pointer-events-none object-cover transition-opacity duration-300 ${
                ready ? "opacity-0" : "opacity-100"
              }`}
            />
            <div
              ref={hostRef}
              className={`h-full w-full cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
                ready ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Orbit Prompt Badge */}
            <div className="pointer-events-none absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-line bg-ground/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft backdrop-blur-sm">
              <Rotate3d className="h-3.5 w-3.5 text-accent" />
              <span>Drag to orbit · Scroll to zoom</span>
            </div>

            {/* Camera Waypoint Bar */}
            <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-center gap-1.5">
              {CAMERA_TABS.map((tab) => {
                const active = camPreset === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handlePreset(tab.id)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-all cursor-pointer backdrop-blur-md ${
                      active
                        ? "bg-ink text-ground-elevated"
                        : "border border-line bg-ground/82 text-ink-soft hover:bg-ground hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Finish Selection Cards */}
          <div className="grid grid-cols-1 divide-y divide-line border-t border-line md:grid-cols-3 md:divide-x md:divide-y-0">
            {FINISHES.map((item) => {
              const selected = item.id === finish.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectFinish(item.id)}
                  className={`group flex flex-col justify-between p-6 sm:p-7 text-left transition-colors cursor-pointer ${
                    selected ? "bg-ground" : "bg-ground-elevated hover:bg-ground/60"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="eyebrow text-ink-muted">{item.editionNote}</span>
                      {selected ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      ) : (
                        <span className="h-5 w-5 rounded-full border border-line-strong group-hover:border-ink" />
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
                    <span className="text-ink font-medium tabular-nums">${item.basePriceUsd}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-line pt-6 text-sm text-ink-soft">
          <span>
            Active configuration: <strong className="font-medium text-ink">{finish.name}</strong> ({finish.caseLabel} · {finish.keycapLabel})
          </span>
          <button
            type="button"
            onClick={onOpenReserve}
            className="font-mono text-xs uppercase tracking-[0.14em] text-accent-deep hover:underline cursor-pointer"
          >
            Reserve this finish →
          </button>
        </div>
      </div>
    </section>
  );
}
