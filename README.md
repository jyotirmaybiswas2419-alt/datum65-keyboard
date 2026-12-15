# DATUM 65 — Interactive 3D Mechanical Keyboard Experience

Scroll-driven, photorealistic 3D product showcase and acoustic lab built for the **DATUM 65** CNC-machined 65% gasket-mounted mechanical keyboard.

## Architecture & Highlights

- **Real-Time 3D Disassembly (`Three.js` + `GSAP ScrollTrigger` + `Lenis`):** Scrubs the unified 8-layer glTF animation (`L01` Cherry PBT Keycaps → `L08` 6063 Billet Bottom Case & C360 Brass Weight) synced with smooth page scrolling and a layer navigation rail.
- **Interactive Finish Studio:** OrbitControls 3D inspection turntable with camera presets (`Hero 3/4`, `Top Ortho`, `6.5° Side`, `Exploded`, `USB-C Recess`, `Brass Weight`) and live material + UV keycap atlas swapping (`Graphite / Ivory`, `Obsidian / Basalt`, `Raw Silver / Sandstone`).
- **Procedural Acoustic Chamber (`Web Audio API`):** Real-time synthesized switch acoustics across `Linear · Stock`, `Tactile · Crisp`, and `Silent · Studio` profiles with 6.25u stabilizer mass variation, live oscilloscope canvas, and clickable/typeable 68-key ANSI layout.
- **Zero External Runtime Dependencies:** Self-hosted Draco WASM decoders (`public/draco/`), compressed glTF geometry (`public/models/keyboard.glb`), 2400×1350 WebP Cycles renders (`public/renders/`), and `@fontsource-variable/*` fonts.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **3D Engine:** Vanilla `three` (`AgXToneMapping`, `PMREMGenerator`, `RoomEnvironment`, `DRACOLoader`)
- **Motion & UI:** `gsap` ScrollTrigger, `lenis`, `tailwindcss` v4, `lucide-react`
- **Typography:** `@fontsource-variable/geologica`, `@fontsource-variable/hanken-grotesk`, `@fontsource-variable/jetbrains-mono`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

```bash
npm run lint    # ESLint validation
npm run build   # Production Next.js build
npm run start   # Serve production build
```
