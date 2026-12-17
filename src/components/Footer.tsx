"use client";

import React from "react";
import { ArrowUp } from "lucide-react";

interface FooterProps {
  onJumpTo: (id: string) => void;
}

export function Footer({ onJumpTo }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-line-on-dark bg-graphite text-ink-on-dark py-16 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-accent" />
              <span className="font-display text-base font-medium tracking-[-0.02em]">
                DATUM 65
              </span>
            </div>
            <p className="mt-4 max-w-sm font-display text-xl font-normal leading-snug tracking-[-0.02em] text-ink-on-dark-soft">
              A keyboard milled from 6063 aluminum and inlaid brass—designed to be taken apart,
              maintained, and kept.
            </p>
            <button
              type="button"
              onClick={() => onJumpTo("overview")}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-dark-soft transition-colors hover:text-ink-on-dark cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5 text-accent" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-5 md:col-start-8">
            <div>
              <p className="eyebrow text-ink-on-dark-soft">Product</p>
              <ul className="mt-3 space-y-0.5 text-sm">
                {[
                  ["overview", "Overview"],
                  ["exploded", "Exploded Disassembly"],
                  ["craft", "Macro Details"],
                  ["sound", "Acoustic Lab"],
                  ["finishes", "Six Finishes"],
                  ["specs", "Anatomy & Specs"],
                  ["feel", "The Sound · Feel"],
                  ["colorways", "Three Ways · Editions"],
                ].map(([id, label]) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => onJumpTo(id)}
                      className="inline-flex min-h-[38px] items-center text-ink-on-dark-soft transition-colors hover:text-ink-on-dark cursor-pointer text-left"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="eyebrow text-ink-on-dark-soft">Architecture</p>
              <ul className="mt-4 space-y-2.5 font-mono text-xs text-ink-on-dark-soft">
                <li>6063-AL Billet</li>
                <li>C360 Satin Brass</li>
                <li>6.5° Wedge</li>
                <li>14× C-Gaskets</li>
                <li>QMK / VIA Firmware</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line-on-dark pt-6 text-xs text-ink-on-dark-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>DATUM 65 · Batch 01 · Engineered Hardware Showcase</span>
            <span className="hidden sm:inline text-ink-on-dark-soft/45">·</span>
            <span className="font-medium text-ink-on-dark">Created by Jyotirmay Biswas</span>
          </div>
          <span className="font-mono text-[11px]">326.0 × 116.8 mm · 1.72 kg · Rev 1.2</span>
        </div>

        <div
          aria-hidden="true"
          className="mt-10 select-none overflow-hidden text-center font-display text-[clamp(2.15rem,9.8vw,9.75rem)] font-semibold uppercase leading-[0.88] tracking-[-0.045em] text-ink-on-dark/[0.08] whitespace-nowrap"
        >
          JYOTIRMAY BISWAS
        </div>
      </div>
    </footer>
  );
}
