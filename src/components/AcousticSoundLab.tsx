"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Volume2, VolumeX, Keyboard as KeyboardIcon, RotateCcw } from "lucide-react";
import {
  ANSI_KEYS,
  SOUND_PROFILES,
  type FinishSpec,
  type SoundProfile,
} from "@/lib/keyboard-data";
import { soundEngine } from "@/lib/sound-engine";

interface AcousticSoundLabProps {
  finish: FinishSpec;
  soundId: SoundProfile["id"];
  onSelectSound: (id: SoundProfile["id"]) => void;
}

const ROW_NUMS = [1, 2, 3, 4, 5] as const;
const SEED_PROMPT = "datum 65 · milled in aluminum";

export function AcousticSoundLab({ finish, soundId, onSelectSound }: AcousticSoundLabProps) {
  const [soundOn, setSoundOn] = useState(true);
  const [captureActive, setCaptureActive] = useState(false);
  const [pressedIds, setPressedIds] = useState<Set<string>>(() => new Set());
  const [typedText, setTypedText] = useState(SEED_PROMPT);
  const [keyCount, setKeyCount] = useState(0);
  const [lastKeyName, setLastKeyName] = useState<string>("READY");

  const canvasWaveRef = useRef<HTMLCanvasElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const activeProfile = useMemo(
    () => SOUND_PROFILES.find((p) => p.id === soundId) ?? SOUND_PROFILES[0],
    [soundId]
  );

  // Sync audio toggle cleanly
  useEffect(() => {
    soundEngine.setEnabled(soundOn);
  }, [soundOn]);

  // Code lookup table for instant physical keyboard mapping
  const codeMap = useMemo(() => {
    const map = new Map<string, (typeof ANSI_KEYS)[number]>();
    for (const k of ANSI_KEYS) {
      for (const c of k.codes) map.set(c, k);
    }
    return map;
  }, []);

  const triggerKeyPress = useCallback(
    (keyDef: (typeof ANSI_KEYS)[number], down: boolean) => {
      if (down) {
        soundEngine.triggerDown(soundId, keyDef.id === "K_SPC", keyDef.stab);
        setPressedIds((prev) => {
          if (prev.has(keyDef.id)) return prev;
          const next = new Set(prev);
          next.add(keyDef.id);
          return next;
        });
        setKeyCount((c) => c + 1);
        setLastKeyName(keyDef.id === "K_SPC" ? "SPACE · 6.25U" : `${keyDef.main} · ${keyDef.id}`);

        setTypedText((curr) => {
          const base = curr === SEED_PROMPT ? "" : curr;
          if (keyDef.id === "K_BSPC") return base.slice(0, -1);
          if (keyDef.id === "K_SPC") return (base + " ").slice(-44);
          if (keyDef.id === "K_ENT") return "";
          if (keyDef.main.length === 1) {
            return (base + keyDef.main.toLowerCase()).slice(-44);
          }
          return base;
        });
      } else {
        soundEngine.triggerUp(soundId, keyDef.id === "K_SPC");
        setPressedIds((prev) => {
          if (!prev.has(keyDef.id)) return prev;
          const next = new Set(prev);
          next.delete(keyDef.id);
          return next;
        });
      }
    },
    [soundId]
  );

  // Physical keyboard listener while capture mode active inside section
  useEffect(() => {
    if (!captureActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) return;
      const match = codeMap.get(e.code);
      if (match) {
        if (e.code === "Space" || e.code.startsWith("Arrow") || e.code === "Tab") {
          e.preventDefault();
        }
        if (!e.repeat) {
          triggerKeyPress(match, true);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const match = codeMap.get(e.code);
      if (match) triggerKeyPress(match, false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      setPressedIds(new Set());
    };
  }, [captureActive, codeMap, triggerKeyPress]);

  // Real-time audio oscilloscope waveform loop paused when off-screen
  useEffect(() => {
    const canvas = canvasWaveRef.current;
    const sec = sectionRef.current;
    if (!canvas || !sec) return;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;

    let visible = false;
    let raf = 0;
    const buf = new Uint8Array(128);

    const draw = () => {
      if (!visible) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(draw);

      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);

      ctx2d.strokeStyle = "rgba(241, 236, 228, 0.14)";
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      ctx2d.moveTo(0, h * 0.5);
      ctx2d.lineTo(w, h * 0.5);
      ctx2d.stroke();

      const analyser = soundEngine.getAnalyser();
      if (analyser) {
        analyser.getByteTimeDomainData(buf);
      } else {
        buf.fill(128);
      }

      ctx2d.strokeStyle = "#C84B22";
      ctx2d.lineWidth = 1.8;
      ctx2d.beginPath();
      const step = w / (buf.length - 1);
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        const y = h * 0.5 + v * h * 1.45;
        if (i === 0) ctx2d.moveTo(0, y);
        else ctx2d.lineTo(i * step, y);
      }
      ctx2d.stroke();
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible && raf === 0) {
          raf = requestAnimationFrame(draw);
        } else if (!visible && raf !== 0) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(sec);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section
      id="sound"
      ref={sectionRef}
      className="relative z-10 scroll-mt-14 overflow-hidden bg-graphite py-20 sm:py-32 text-ink-on-dark"
    >
      {/* Subtle overhead charcoal mood light matching Dark_Studio Cycles setup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 55% at 50% 0%, rgba(255,248,236,0.06) 0%, rgba(16,17,20,0) 72%)",
        }}
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Header & Mood Photo Preview */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="eyebrow text-accent">02 · Acoustic Chamber</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.03em] text-ink-on-dark">
              Hear the gasket stack before you touch it.
            </h2>
            <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-ink-on-dark-soft">
              Every press below is synthesized live through Web Audio acoustics—calibrated across
              housing bottom-out resonance, plate damping, and 6.25u stabilizer mass. Click any key
              or activate live keyboard input to type directly.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-line-on-dark bg-graphite-surface">
              <Image
                src="/renders/04_dark_studio.webp"
                alt="DATUM 65 in dark industrial acoustic studio lighting"
                width={2400}
                height={1350}
                loading="eager"
                className="aspect-[16/9] w-full object-cover object-center opacity-95"
              />
            </div>
          </div>
        </div>

        {/* Interactive Synthesizer Controls */}
        <div className="mt-12 sm:mt-14 rounded-2xl border border-line-on-dark bg-graphite-surface/90 p-4 sm:p-7">
          <div className="flex flex-col gap-4 sm:gap-5 border-b border-line-on-dark pb-5 sm:pb-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Switch Profile Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              {SOUND_PROFILES.map((profile) => {
                const selected = profile.id === soundId;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      soundEngine.unlock();
                      onSelectSound(profile.id);
                    }}
                    className={`min-h-[38px] rounded-full border px-3.5 sm:px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                      selected
                        ? "border-transparent bg-accent text-white shadow-[0_0_24px_rgba(200,75,34,0.32)]"
                        : "border-line-on-dark bg-white/5 text-ink-on-dark-soft hover:bg-white/10 hover:text-ink-on-dark"
                    }`}
                  >
                    {profile.shortName}
                  </button>
                );
              })}
            </div>

            {/* Waveform & Live Controls */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <div className="flex items-center justify-between gap-2.5 sm:justify-start">
                <canvas
                  ref={canvasWaveRef}
                  width={180}
                  height={38}
                  aria-label="Live acoustic waveform"
                  className="h-[38px] min-w-[140px] flex-1 sm:w-[180px] sm:flex-none rounded-lg border border-line-on-dark bg-black/35"
                />

                <button
                  type="button"
                  aria-label={soundOn ? "Mute switch sound" : "Enable switch sound"}
                  aria-pressed={soundOn}
                  onClick={() => {
                    soundEngine.unlock();
                    setSoundOn((v) => !v);
                  }}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-on-dark bg-white/5 text-ink-on-dark hover:bg-white/10 cursor-pointer"
                >
                  {soundOn ? <Volume2 className="h-4 w-4 text-accent" /> : <VolumeX className="h-4 w-4" />}
                </button>
              </div>

              <button
                type="button"
                aria-pressed={captureActive}
                onClick={() => {
                  soundEngine.unlock();
                  setCaptureActive((v) => !v);
                }}
                className={`inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-mono uppercase tracking-[0.12em] transition-all cursor-pointer ${
                  captureActive
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-line-on-dark bg-white/5 text-ink-on-dark-soft hover:text-ink-on-dark"
                }`}
              >
                <KeyboardIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{captureActive ? "Physical Keys: Active" : "Use Physical Keyboard"}</span>
              </button>
            </div>
          </div>

          {/* Active Switch Metadata + Live Readout */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-base font-medium text-ink-on-dark">
                {activeProfile.name}
              </p>
              <p className="mt-0.5 text-xs text-ink-on-dark-soft">
                {activeProfile.force} · {activeProfile.plate} — {activeProfile.notes}
              </p>
            </div>

            <div className="flex min-w-0 items-center justify-between gap-2.5 rounded-xl border border-line-on-dark bg-black/40 px-3 sm:px-4 py-2 font-mono text-xs">
              <div className="flex min-w-0 flex-1 items-center sm:max-w-[260px]">
                <span className="truncate text-ink-on-dark-soft">
                  {typedText || <span className="opacity-40">type here...</span>}
                </span>
                <span className="ml-0.5 inline-block h-3.5 w-1.5 shrink-0 animate-pulse bg-accent" />
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="h-4 w-px bg-line-on-dark" />
                <span className="text-[10px] uppercase text-ink-on-dark-soft tabular-nums whitespace-nowrap">
                  {keyCount} hits · {lastKeyName}
                </span>
                <button
                  type="button"
                  aria-label="Reset text buffer"
                  onClick={() => {
                    setTypedText("");
                    setKeyCount(0);
                    setLastKeyName("READY");
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-on-dark-soft hover:bg-white/10 hover:text-ink-on-dark cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile swipe cue above horizontally scrollable 68-key deck */}
          <div className="mt-5 mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-ink-on-dark-soft md:hidden">
            <span>68-Key ANSI Deck · Tap to play</span>
            <span className="text-accent">Swipe →</span>
          </div>

          {/* Interactive 16.25u x 5.0u Exploded-65% Virtual Keyboard */}
          <div className="md:mt-7 overflow-x-auto pb-2 overscroll-x-contain">
            <div
              className="mx-auto min-w-[680px] max-w-[960px] rounded-2xl p-3 sm:p-4 border border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
              style={{ backgroundColor: finish.swatchCase }}
            >
              <div className="flex flex-col gap-1.5 rounded-xl bg-[#0b0c0e] p-2 sm:p-2.5">
                {ROW_NUMS.map((rowNum) => {
                  const rowKeys = ANSI_KEYS.filter((k) => k.row === rowNum);
                  return (
                    <div
                      key={rowNum}
                      className="relative grid gap-1.5"
                      style={{
                        gridTemplateColumns: "repeat(65, minmax(0, 1fr))",
                      }}
                    >
                      {rowKeys.map((k) => {
                        const colStart = Math.round(k.uStart * 4) + 1;
                        const colSpan = Math.round(k.uWidth * 4);
                        const isDown = pressedIds.has(k.id);

                        let bg = finish.swatchMod;
                        let fg = finish.id === "obsidian" ? "#dcd6ca" : "#18191c";
                        if (k.group === "alpha") {
                          bg = finish.swatchAlpha;
                          fg = finish.id === "obsidian" ? "#e5dfd3" : "#18191c";
                        } else if (k.group === "accent") {
                          bg = finish.swatchAccent;
                          fg = "#f4efe6";
                        }

                        return (
                          <button
                            key={k.id}
                            type="button"
                            onPointerDown={() => {
                              soundEngine.unlock();
                              triggerKeyPress(k, true);
                            }}
                            onPointerUp={() => triggerKeyPress(k, false)}
                            onPointerCancel={() => triggerKeyPress(k, false)}
                            onPointerLeave={() => triggerKeyPress(k, false)}
                            style={{
                              gridColumn: `${colStart} / span ${colSpan}`,
                              backgroundColor: bg,
                              color: fg,
                              transform: isDown ? "translateY(3px) scale(0.985)" : "translateY(0)",
                              boxShadow: isDown
                                ? "inset 0 2px 6px rgba(0,0,0,0.42), 0 0 0 1px rgba(200,75,34,0.85)"
                                : "inset 0 -3px 0 rgba(0,0,0,0.22), 0 1px 2px rgba(0,0,0,0.35)",
                            }}
                            className="relative flex h-11 sm:h-12 select-none flex-col justify-between rounded-[6px] px-1 sm:px-2 py-1.5 text-left transition-transform duration-75 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
                          >
                            {k.sub ? (
                              <>
                                <span className="font-sans text-[8px] sm:text-[9px] leading-none opacity-80">
                                  {k.sub}
                                </span>
                                <span className="font-sans text-[10px] sm:text-[11px] font-medium leading-none">
                                  {k.main}
                                </span>
                              </>
                            ) : (
                              <span className="font-sans text-[9px] sm:text-[11px] font-medium tracking-tighter sm:tracking-tight leading-none">
                                {k.main}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
