"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X, CheckCircle2 } from "lucide-react";
import {
  FINISHES,
  SOUND_PROFILES,
  formatInr,
  getAssembledPriceInr,
  getBarebonesPriceInr,
  type FinishSpec,
  type SoundProfile,
} from "@/lib/keyboard-data";

interface ReserveDrawerProps {
  open: boolean;
  finish: FinishSpec;
  soundId: SoundProfile["id"];
  onSelectFinish: (id: FinishSpec["id"]) => void;
  onSelectSound: (id: SoundProfile["id"]) => void;
  onClose: () => void;
}

export function ReserveDrawer({
  open,
  finish,
  soundId,
  onSelectFinish,
  onSelectSound,
  onClose,
}: ReserveDrawerProps) {
  const [buildType, setBuildType] = useState<"assembled" | "barebones">("assembled");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const prev = returnFocusRef.current;
      if (prev) {
        requestAnimationFrame(() => prev.focus());
      }
    };
  }, [open, onClose]);

  const totalInr =
    buildType === "assembled" ? getAssembledPriceInr(finish) : getBarebonesPriceInr(finish);

  const selectedSound = SOUND_PROFILES.find((s) => s.id === soundId) ?? SOUND_PROFILES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      inert={!open}
      aria-label="Configure and reserve DATUM 65"
      onClick={onClose}
      className={`fixed inset-0 z-50 flex justify-end bg-graphite/60 backdrop-blur-sm transition-opacity duration-300 ease-out ${
        open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className={`flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto overscroll-contain bg-ground-elevated p-5 sm:p-7 text-ink shadow-2xl border-l border-line-strong transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-line pb-3.5">
            <div>
              <span className="eyebrow text-accent-deep">Batch 01 · Serialized 500 Units</span>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-medium tracking-[-0.02em]">
                Configure DATUM 65
              </h2>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              aria-label="Close configurator"
              onClick={onClose}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong hover:bg-ink hover:text-ground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {submitted ? (
            <div className="mt-6 rounded-2xl border border-line-strong bg-ground p-6">
              <div className="mb-4 overflow-hidden rounded-xl border border-line bg-ground-elevated">
                <div className="relative aspect-[16/9] max-h-[160px] w-full">
                  <Image
                    src={finish.previewImage}
                    alt={`${finish.name} — DATUM 65 preview`}
                    fill
                    sizes="(max-width: 512px) 100vw, 440px"
                    className="object-cover object-center"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 text-accent-deep">
                <CheckCircle2 className="h-5 w-5" />
                <span className="eyebrow">Reservation Request Recorded</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-medium">
                Batch 01 priority slot reserved
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                A build summary for{" "}
                <strong className="font-medium text-ink">
                  {finish.name} ({buildType === "assembled" ? "Pre-Built Edition" : "Barebones Kit"})
                </strong>{" "}
                has been queued for <span className="font-mono text-xs">{email}</span>.
              </p>
              <div className="mt-5 space-y-2 border-t border-line pt-4 font-mono text-xs text-ink-soft">
                <div className="flex justify-between">
                  <span>Finish</span>
                  <span className="text-ink">{finish.caseLabel}</span>
                </div>
                {buildType === "assembled" && (
                  <div className="flex justify-between">
                    <span>Switch Tuning</span>
                    <span className="text-ink">{selectedSound.shortName}</span>
                  </div>
                )}
                <div className="flex justify-between font-medium text-ink pt-2 border-t border-line">
                  <span>Allocation Total</span>
                  <span className="tabular-nums">{formatInr(totalInr)} INR</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
                className="mt-6 min-h-[44px] w-full rounded-full bg-ink py-2.5 text-xs font-medium text-ground-elevated hover:bg-accent cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Dynamic Finish Product Preview Card */}
              <div className="overflow-hidden rounded-2xl border border-line bg-ground">
                <div className="relative aspect-[16/9] max-h-[168px] w-full overflow-hidden bg-ground-elevated">
                  <Image
                    key={finish.id}
                    src={finish.previewImage}
                    alt={`${finish.name} — DATUM 65 mechanical keyboard`}
                    fill
                    sizes="(max-width: 512px) 100vw, 460px"
                    priority
                    className="object-cover object-center transition-opacity duration-300"
                  />
                  <span className="absolute left-3 top-2.5 rounded-full border border-line-strong/70 bg-ground/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink backdrop-blur-sm">
                    {finish.name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-line px-3.5 py-2 text-[11px] text-ink-soft">
                  <span className="truncate">
                    {finish.caseLabel} · {finish.weightLabel}
                  </span>
                  <span className="font-mono font-medium text-ink shrink-0 tabular-nums">
                    {formatInr(totalInr)}
                  </span>
                </div>
              </div>

              {/* Edition Toggle */}
              <div>
                <label className="eyebrow text-ink-muted block mb-2.5">01 · Kit Format</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setBuildType("assembled")}
                    className={`rounded-xl border p-3.5 sm:p-4 text-left transition-all cursor-pointer ${
                      buildType === "assembled"
                        ? "border-ink bg-ground shadow-sm"
                        : "border-line hover:border-line-strong"
                    }`}
                  >
                    <span className="font-display text-sm font-medium block">
                      Fully Built & Tuned
                    </span>
                    <span className="mt-1 block text-xs text-ink-soft">
                      Switches + Cherry PBT caps
                    </span>
                    <span className="mt-2 block font-mono text-xs font-medium text-ink tabular-nums">
                      {formatInr(getAssembledPriceInr(finish))}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuildType("barebones")}
                    className={`rounded-xl border p-3.5 sm:p-4 text-left transition-all cursor-pointer ${
                      buildType === "barebones"
                        ? "border-ink bg-ground shadow-sm"
                        : "border-line hover:border-line-strong"
                    }`}
                  >
                    <span className="font-display text-sm font-medium block">Barebones Kit</span>
                    <span className="mt-1 block text-xs text-ink-soft">
                      Case, weight, PC plate, PCB
                    </span>
                    <span className="mt-2 block font-mono text-xs font-medium text-ink tabular-nums">
                      {formatInr(getBarebonesPriceInr(finish))}
                    </span>
                  </button>
                </div>
              </div>

              {/* Colorway Selector */}
              <div>
                <label className="eyebrow text-ink-muted block mb-2.5">02 · Colorway</label>
                <div className="grid grid-cols-2 gap-2">
                  {FINISHES.map((f) => {
                    const active = f.id === finish.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onSelectFinish(f.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? "border-ink bg-ground"
                            : "border-line hover:border-line-strong"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-4 w-4 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: f.swatchCase }}
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-medium block truncate">{f.name}</span>
                            <span className="text-[10px] text-ink-soft block truncate tabular-nums">
                              {formatInr(f.basePriceInr)}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Switch Selector (assembled only) */}
              {buildType === "assembled" && (
                <div>
                  <label className="eyebrow text-ink-muted block mb-2.5">
                    03 · Pre-Lubed Switch Pairing
                  </label>
                  <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
                    {SOUND_PROFILES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onSelectSound(s.id)}
                        className={`flex min-[420px]:block items-center justify-between rounded-xl border p-3 text-left cursor-pointer ${
                          s.id === soundId
                            ? "border-ink bg-ground"
                            : "border-line hover:border-line-strong"
                        }`}
                      >
                        <span className="block text-xs font-medium">{s.shortName}</span>
                        <span className="min-[420px]:mt-1 block text-[10.5px] text-ink-soft leading-tight">
                          {s.force.split("/")[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="reserve-email" className="eyebrow text-ink-muted block mb-2">
                  Batch Notification Email
                </label>
                <input
                  id="reserve-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@studio.com"
                  className="w-full rounded-xl border border-line-strong bg-ground px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
              </div>

              <div className="border-t border-line pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-ink-soft">Estimated Allocation</span>
                  <span className="font-display text-2xl font-medium tabular-nums">
                    {formatInr(totalInr)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="mt-4 min-h-[44px] w-full rounded-full bg-ink py-3 text-xs font-medium uppercase tracking-[0.14em] text-ground-elevated transition-colors hover:bg-accent cursor-pointer"
                >
                  Request Batch 01 Slot · {formatInr(totalInr)}
                </button>
                <p className="mt-2.5 text-center text-[11px] text-ink-muted">
                  No immediate charge · Ships Q3 · 30-day desk trial · 2-year hardware warranty
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
