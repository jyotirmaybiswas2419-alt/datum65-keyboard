"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface HeaderProps {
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
  { id: "specs", label: "Anatomy" },
  { id: "feel", label: "Feel" },
];

export function Header({ priceLabel, onJumpTo, onOpenReserve }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 24);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const handleMobileJump = (id: string) => {
    setMenuOpen(false);
    onJumpTo(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || menuOpen
          ? "bg-ground/95 backdrop-blur-md border-b border-line shadow-[0_1px_0_rgba(22,23,26,0.08)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            onJumpTo("overview");
          }}
          className="group flex min-h-[44px] shrink-0 items-center gap-2.5 pr-2 text-left focus:outline-none cursor-pointer"
        >
          <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-[2px] bg-accent transition-transform duration-300 group-hover:scale-110" />
          <span className="font-display text-sm font-medium tracking-[-0.02em] text-ink whitespace-nowrap">
            DATUM 65
          </span>
          <span className="hidden lg:inline-block font-mono text-[10px] tracking-[0.16em] text-ink-muted uppercase whitespace-nowrap">
            · Rev 1.2
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onJumpTo(item.id)}
              className="inline-flex min-h-[40px] items-center px-1 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink cursor-pointer whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenReserve();
            }}
            className="inline-flex min-h-[32px] sm:min-h-[38px] items-center gap-1 sm:gap-1.5 rounded-full bg-ink px-3 sm:px-4 py-1 sm:py-1.5 text-[11px] sm:text-xs font-medium text-ground-elevated transition-colors hover:bg-accent cursor-pointer whitespace-nowrap"
          >
            <span>Reserve · {priceLabel}</span>
            <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Close section menu" : "Open section menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-ground-elevated/80 text-ink lg:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile sections"
          className="border-t border-line bg-ground/98 px-4 pb-4 pt-2 backdrop-blur-md lg:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMobileJump(item.id)}
                className="flex min-h-[44px] items-center justify-between rounded-xl border border-line bg-ground-elevated/80 px-3.5 py-2.5 text-left text-xs font-medium text-ink transition-colors active:bg-ground cursor-pointer"
              >
                <span>{item.label}</span>
                <span className="font-mono text-[10px] text-ink-muted">
                  0{idx + 1}
                </span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
