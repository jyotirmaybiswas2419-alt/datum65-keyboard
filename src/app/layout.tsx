import type { Metadata } from "next";
import "@fontsource-variable/geologica";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "DATUM 65 — Milled 65% Gasket Mechanical Keyboard",
  description:
    "CNC-machined from 6063 aluminum and inlaid C360 brass. An exploded-65% ANSI mechanical keyboard engineered across eight serviceable layers.",
  openGraph: {
    title: "DATUM 65 — Milled 65% Gasket Mechanical Keyboard",
    description:
      "Scroll to take apart every machined layer: double-shot Cherry PBT, translucent PC switches, 14 silicone gaskets, ENIG FR4 PCB, and C360 brass weight.",
    images: ["/renders/01_hero_assembled.webp"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="min-h-full antialiased">
      <body className="min-h-full bg-ground text-ink font-sans">{children}</body>
    </html>
  );
}
