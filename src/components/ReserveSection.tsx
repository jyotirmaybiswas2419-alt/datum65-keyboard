"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { formatInr, getBarebonesPriceInr, type FinishSpec } from "@/lib/keyboard-data";

interface ReserveSectionProps {
  finish: FinishSpec;
  onOpenReserve: () => void;
  onJumpTo: (id: string) => void;
}

export function ReserveSection({ finish, onOpenReserve, onJumpTo }: ReserveSectionProps) {
  return (
    <section className="relative z-10 border-t border-line bg-ground py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow text-accent-deep">Batch 01 · Serialized Run of 500</p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,4.4vw,3.85rem)] font-medium leading-[1.03] tracking-[-0.03em] text-ink">
              Buy it once.
              <br />
              Keep it on the same desk for a decade.
            </h2>
            <p className="mt-5 max-w-lg text-sm sm:text-base leading-relaxed text-ink-soft">
              Ships in {finish.name}, tuned by hand with pre-lubed linear switches and double-shot
              Cherry PBT keycaps—or choose the barebones CNC kit to bring your own switch recipe.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
              <button
                type="button"
                onClick={onOpenReserve}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-ground-elevated transition-colors hover:bg-accent cursor-pointer"
              >
                <span>Reserve · From {formatInr(getBarebonesPriceInr(finish))}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onJumpTo("specs")}
                className="inline-flex min-h-[44px] items-center rounded-full border border-line-strong px-5 py-3 text-xs font-medium text-ink transition-colors hover:bg-ground-elevated cursor-pointer"
              >
                Review Full Specs
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-line bg-ground-elevated">
              <Image
                src={finish.previewImage}
                alt={`${finish.name} DATUM 65 assembled studio shot`}
                width={1200}
                height={675}
                loading="eager"
                className="aspect-[16/10] w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
