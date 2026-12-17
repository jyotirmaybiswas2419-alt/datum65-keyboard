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
    <section
      id="reserve"
      className="relative z-10 scroll-mt-14 border-t border-line bg-ground py-[clamp(6rem,14vh,11rem)]"
    >
      <div className="mx-auto w-[min(100%-clamp(2.5rem,8.4vw,9rem),90rem)]">
        <div className="mb-[clamp(3.5rem,8vh,6rem)] grid items-end gap-x-8 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="mb-6 font-display text-[0.78rem] font-medium uppercase leading-[1.6] tracking-[0.2em] text-ink-soft">
              Batch 01 · Serialized Run of 500
            </p>
            <h2 className="max-w-[16ch] font-display text-[clamp(1.85rem,6vw,5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-ink">
              Buy it once.
              <br />
              Keep it for life.
            </h2>
          </div>

          <div className="md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
            <p className="max-w-[38ch] text-sm sm:text-[1rem] leading-[1.6] text-ink-soft">
              Ships in {finish.name}, tuned by hand with pre-lubed linear switches and double-shot
              Cherry PBT keycaps—or choose the barebones CNC kit to bring your own switch recipe.
            </p>
            <div className="mt-6 sm:mt-8 flex flex-nowrap items-center gap-3 sm:gap-6">
              <button
                type="button"
                onClick={onOpenReserve}
                className="inline-flex min-h-[40px] sm:min-h-[52px] items-center gap-1.5 sm:gap-2 whitespace-nowrap rounded-full bg-ink px-4 py-2 sm:px-7 sm:py-3 text-xs sm:text-[0.95rem] font-medium text-ground transition-colors hover:bg-accent cursor-pointer"
              >
                <span>Reserve · From {formatInr(getBarebonesPriceInr(finish))}</span>
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => onJumpTo("specs")}
                className="inline-flex min-h-[40px] sm:min-h-[44px] items-center whitespace-nowrap text-xs sm:text-[0.95rem] font-medium text-ink underline decoration-line-strong decoration-1 underline-offset-[6px] transition-colors hover:decoration-ink cursor-pointer"
              >
                Review Full Specs
              </button>
            </div>
          </div>
        </div>

        <figure>
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[3px] bg-ground-sunken">
            <Image
              src="/renders/19_reserve_hero.webp"
              alt="DATUM 65 three-quarter architectural hero illuminated in warm low-angle studio light"
              width={2560}
              height={1440}
              loading="eager"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </figure>
      </div>
    </section>
  );
}
