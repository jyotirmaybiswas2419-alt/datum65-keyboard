"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FINISHES,
  formatInr,
  getBarebonesPriceInr,
  type FinishSpec,
  type SoundProfile,
} from "@/lib/keyboard-data";
import { Header } from "./Header";
import { HeroExplodedTour } from "./HeroExplodedTour";
import { PhilosophySection } from "./PhilosophySection";
import { MacroCraftSection } from "./MacroCraftSection";
import { AcousticSoundLab } from "./AcousticSoundLab";
import { FinishStudioSection } from "./FinishStudioSection";
import { AnatomySpecsSection } from "./AnatomySpecsSection";
import { FeelSection } from "./FeelSection";
import { ColorwaysSection } from "./ColorwaysSection";
import { ReserveSection } from "./ReserveSection";
import { ReserveDrawer } from "./ReserveDrawer";
import { Footer } from "./Footer";

export function DatumExperience() {
  const [finishId, setFinishId] = useState<FinishSpec["id"]>("celadon");
  const [soundId, setSoundId] = useState<SoundProfile["id"]>("linear");
  const [reserveOpen, setReserveOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);

  const activeFinish = useMemo(
    () => FINISHES.find((f) => f.id === finishId) ?? FINISHES[0],
    [finishId]
  );

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.068,
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.3,
      respectReducedMotion: false,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const anyModalOpen = reserveOpen || lightboxOpen;

  useEffect(() => {
    const lenis = lenisRef.current;
    if (anyModalOpen) {
      lenis?.stop();
      document.documentElement.classList.add("lenis-stopped");
    } else {
      document.documentElement.classList.remove("lenis-stopped");
      lenis?.start();
    }
    return () => {
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, [anyModalOpen]);

  const handleJumpTo = useCallback((id: string) => {
    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
    if (id === "overview") {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.25, easing: easeOutQuart });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      // Target elements already declare scroll-mt-14 (56px fixed header clearance)
      lenisRef.current.scrollTo(el, { offset: 0, duration: 1.25, easing: easeOutQuart });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleScrollToY = useCallback((y: number) => {
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { duration: 0.85, easing: easeInOutCubic });
    } else {
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-ground text-ink">
      <Header
        priceLabel={`${formatInr(getBarebonesPriceInr(activeFinish))}+`}
        onJumpTo={handleJumpTo}
        onOpenReserve={() => setReserveOpen(true)}
      />

      <main>
        <HeroExplodedTour
          finish={activeFinish}
          onSelectFinish={setFinishId}
          onJumpTo={handleJumpTo}
          onScrollToY={handleScrollToY}
          onOpenReserve={() => setReserveOpen(true)}
        />
        <PhilosophySection />
        <MacroCraftSection onLightboxChange={setLightboxOpen} />
        <AcousticSoundLab
          finish={activeFinish}
          soundId={soundId}
          onSelectSound={setSoundId}
        />
        <FinishStudioSection
          finish={activeFinish}
          onSelectFinish={setFinishId}
          onOpenReserve={() => setReserveOpen(true)}
        />
        <AnatomySpecsSection />
        <FeelSection />
        <ColorwaysSection selectedFinishId={finishId} onSelectFinish={setFinishId} />
        <ReserveSection
          finish={activeFinish}
          onOpenReserve={() => setReserveOpen(true)}
          onJumpTo={handleJumpTo}
        />
      </main>

      <Footer onJumpTo={handleJumpTo} />

      <ReserveDrawer
        open={reserveOpen}
        finish={activeFinish}
        soundId={soundId}
        onSelectFinish={setFinishId}
        onSelectSound={setSoundId}
        onClose={() => setReserveOpen(false)}
      />
    </div>
  );
}
