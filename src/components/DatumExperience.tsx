"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FINISHES, type FinishSpec, type SoundProfile } from "@/lib/keyboard-data";
import { Header } from "./Header";
import { HeroExplodedTour } from "./HeroExplodedTour";
import { PhilosophySection } from "./PhilosophySection";
import { MacroCraftSection } from "./MacroCraftSection";
import { AcousticSoundLab } from "./AcousticSoundLab";
import { FinishStudioSection } from "./FinishStudioSection";
import { AnatomySpecsSection } from "./AnatomySpecsSection";
import { ReserveSection } from "./ReserveSection";
import { ReserveDrawer } from "./ReserveDrawer";
import { Footer } from "./Footer";

export function DatumExperience() {
  const [finishId, setFinishId] = useState<FinishSpec["id"]>("graphite");
  const [soundId, setSoundId] = useState<SoundProfile["id"]>("linear");
  const [reserveOpen, setReserveOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);

  const activeFinish = useMemo(
    () => FINISHES.find((f) => f.id === finishId) ?? FINISHES[0],
    [finishId]
  );

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (reserveOpen) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [reserveOpen]);

  const handleJumpTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: id === "overview" ? 0 : -24 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-ground text-ink">
      <Header
        priceLabel={`$${activeFinish.basePriceUsd - 45}+`}
        onJumpTo={handleJumpTo}
        onOpenReserve={() => setReserveOpen(true)}
      />

      <main>
        <HeroExplodedTour
          finish={activeFinish}
          onJumpTo={handleJumpTo}
          onOpenReserve={() => setReserveOpen(true)}
        />
        <PhilosophySection />
        <MacroCraftSection />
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
