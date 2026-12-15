"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

interface HeaderProps {
  activeSection?: string;
  priceLabel: string;
  onJumpTo: (id: string) => void;
  onOpenReserve: () => void;
}

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "exploded", label: "Disassembly" },
  { id: "craft", label: "Craft" },
  { id: "sound", label: "Sound" },
  { id: "finishes", label: "Finishes" },
  { id: "specs", label: "Specs" },
];

export function Header({ priceLabel, onJumpTo, onOpenReserve }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 24);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    const id = window.setInterval(sync, 250);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.clearInterval(id);
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? "bg-[#d9d2c7]/95 backdrop-blur-md border-b border-line shadow-[0_1px_0_rgba(22,23,26,0.08)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={() => onJumpTo("overview")}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="inline-flex h-2.5 w-2.5 rounded-[2px] bg-accent transition-transform duration-300 group-hover:scale-110" />
          <span className="font-display text-sm font-medium tracking-[-0.02em] text-ink">
            DATUM 65
          </span>
          <span className="hidden sm:inline-block font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase">
            · Rev 1.2
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onJumpTo(item.id)}
              className="text-[13px] font-medium text-ink-soft transition-colors hover:text-ink cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={onOpenReserve}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-ground-elevated transition-all hover:bg-accent cursor-pointer"
        >
          <span>Reserve · {priceLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
