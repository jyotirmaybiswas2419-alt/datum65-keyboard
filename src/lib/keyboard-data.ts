export interface LayerSpec {
  id: string;
  indexLabel: string;
  rootName: string;
  title: string;
  headline: string;
  sentence: string;
  shortSpec: string;
  specBadge: string;
  thicknessMm: string;
  zDeckMm: string;
  material: string;
  /** Local 3D anchor coordinates inside the layer's glTF root node (meters) */
  anchorLocal: [number, number, number];
  /** Scroll range [start, end] inside the 0..1 exploded tour */
  scrollRange: [number, number];
  /** Center progress inside Exploded_Assembly animation */
  focusProgress: number;
  side: "left" | "right";
}

export interface MacroShot {
  id: string;
  index: string;
  src: string;
  tag: string;
  title: string;
  caption: string;
  aspect: "wide" | "tall" | "square";
  callout: string;
}

export interface FinishSpec {
  id: "celadon" | "navy" | "burgundy" | "graphite" | "obsidian" | "champagne";
  name: string;
  tagline: string;
  caseLabel: string;
  keycapLabel: string;
  weightLabel: string;
  editionNote: string;
  basePriceInr: number;
  previewImage: string;
  atlasUrl: string;
  /** Three.js PBR material values */
  caseColorHex: string;
  caseRoughness: number;
  caseMetalness: number;
  brassColorHex: string;
  swatchCase: string;
  swatchAlpha: string;
  swatchMod: string;
  swatchAccent: string;
  swatchWeight: string;
  legendAlphaColor: string;
  legendModColor: string;
}

export const BAREBONES_DISCOUNT_INR = 4000;
export const ASSEMBLED_PREMIUM_INR = 1500;

export function getBarebonesPriceInr(finish: FinishSpec): number {
  return finish.basePriceInr - BAREBONES_DISCOUNT_INR;
}

export function getAssembledPriceInr(finish: FinishSpec): number {
  return finish.basePriceInr + ASSEMBLED_PREMIUM_INR;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export interface SoundProfile {
  id: "linear" | "tactile" | "silent";
  name: string;
  shortName: string;
  force: string;
  plate: string;
  notes: string;
}

export interface AnsiKeyDef {
  id: string;
  row: number;
  uStart: number;
  uWidth: number;
  main: string;
  sub: string;
  group: "alpha" | "mod" | "accent";
  stab: boolean;
  codes: string[];
}

export const EXPLODED_LAYERS: LayerSpec[] = [
  {
    id: "keycaps",
    indexLabel: "01",
    rootName: "L01_Keycaps_Root",
    title: "Double-Shot Cherry PBT Keycaps",
    headline: "Molded to age well.",
    sentence:
      "68 sculpted Cherry-profile caps with 1.45 mm walls and fused double-shot legends that never wear slick.",
    shortSpec: "1.45 mm walls · legends that never wear",
    specBadge: "PBT · R1–R5 Cherry · Convex 6.25u Space",
    thicknessMm: "7.4–11.5 mm",
    zDeckMm: "+9.6 mm skirt",
    material: "Matte Textured Double-Shot PBT",
    anchorLocal: [0.145, 0.017, -0.01],
    scrollRange: [0.07, 0.2],
    focusProgress: 0.14,
    side: "left",
  },
  {
    id: "switches",
    indexLabel: "02",
    rootName: "L02_Switches_Root",
    title: "Translucent MX Mechanical Switches",
    headline: "Smoothness you can see through.",
    sentence:
      "Factory-lubed terracotta POM stems gliding inside smoky polycarbonate housings over gold helical springs.",
    shortSpec: "Factory-lubed 45 g · smoky PC & gold coil",
    specBadge: "68× 5-Pin Linear · 45 g · Gold Spring",
    thicknessMm: "18.5 mm total",
    zDeckMm: "+6.6 mm flange",
    material: "Smoky PC Top / PA66 Nylon / POM Stem",
    anchorLocal: [0.145, 0.0115, 0.006],
    scrollRange: [0.2, 0.33],
    focusProgress: 0.27,
    side: "right",
  },
  {
    id: "top-case",
    indexLabel: "03",
    rootName: "L03_TopCase_Root",
    title: "CNC Anodized Aluminum Top Case",
    headline: "One block of 6063 aluminum.",
    sentence:
      "Machined from solid billet with a single 0.25u peninsular island framing the arrow and navigation keys.",
    shortSpec: "6063-T6 billet · bead-blasted anodized",
    specBadge: "6063-T6 Billet · Bead-Blasted Anodized",
    thicknessMm: "7.35 mm bezel",
    zDeckMm: "+5.85 to +13.20 mm",
    material: "Bead-Blasted Anodized 6063 Aluminum",
    anchorLocal: [0.16, 0.011, 0.01],
    scrollRange: [0.33, 0.45],
    focusProgress: 0.39,
    side: "left",
  },
  {
    id: "plate",
    indexLabel: "04",
    rootName: "L04_SwitchPlate_Root",
    title: "Frosted Polycarbonate Switch Plate",
    headline: "It yields, just slightly.",
    sentence:
      "A 1.5 mm bead-blasted polycarbonate plate with fourteen integral ears softens bottom-out without flex wobble.",
    shortSpec: "1.5 mm frosted PC · 14 gasket ears",
    specBadge: "1.50 mm Frosted PC · 14 Gasket Tabs",
    thicknessMm: "1.50 mm",
    zDeckMm: "+5.10 to +6.60 mm",
    material: "Translucent Bead-Blasted Polycarbonate",
    anchorLocal: [0.154, 0.006, 0.012],
    scrollRange: [0.45, 0.57],
    focusProgress: 0.51,
    side: "right",
  },
  {
    id: "dampening",
    indexLabel: "05",
    rootName: "L05_Dampening_Root",
    title: "Poron Plate Foam, IXPE & 14 Gaskets",
    headline: "Muted ping, isolated mass.",
    sentence:
      "Fourteen silicone C-channel compression gaskets isolate the plate from metal while dual Poron and IXPE layers filter cavity resonance.",
    shortSpec: "3.0 mm Poron · IXPE pad · 14× silicone",
    specBadge: "3.0 mm Poron · 0.5 mm IXPE · 14× Silicone",
    thicknessMm: "3.50 mm stack",
    zDeckMm: "+1.60 to +5.10 mm",
    material: "Open-Cell Poron + IXPE + Molded Silicone",
    anchorLocal: [0.1535, 0.0038, 0.022],
    scrollRange: [0.57, 0.69],
    focusProgress: 0.63,
    side: "left",
  },
  {
    id: "pcb",
    indexLabel: "06",
    rootName: "L06_PCB_Root",
    title: "Matte Black FR4 Hot-Swap PCB",
    headline: "Gold pads, field-serviceable core.",
    sentence:
      "A 1.6 mm ENIG matte black board with south-facing LEDs, STM32 controller, mid-mount USB-C, and screw-in stabilizers.",
    shortSpec: "1.6 mm ENIG FR4 · QMK / VIA · hot-swap",
    specBadge: "1.60 mm ENIG FR4 · QMK / VIA · Hot-Swap",
    thicknessMm: "1.60 mm",
    zDeckMm: "0.00 to +1.60 mm",
    material: "Matte Black FR4 Solder Mask & ENIG Copper",
    anchorLocal: [0.153, 0.0012, 0.028],
    scrollRange: [0.69, 0.81],
    focusProgress: 0.75,
    side: "right",
  },
  {
    id: "case-foam",
    indexLabel: "07",
    rootName: "L07_CaseFoam_Root",
    title: "Case Cavity Acoustic Foam",
    headline: "Dead air removed.",
    sentence:
      "Die-cut 2.5 mm open-cell Poron sits beneath hot-swap sockets so the lower billet responds with a clean, low fundamental.",
    shortSpec: "2.5 mm open-cell Poron · socket relief",
    specBadge: "2.50 mm Poron · Socket Relief Cutouts",
    thicknessMm: "2.50 mm",
    zDeckMm: "-4.35 to -1.85 mm",
    material: "High-Density Open-Cell Poron Foam",
    anchorLocal: [0.153, -0.0025, 0.032],
    scrollRange: [0.81, 0.91],
    focusProgress: 0.86,
    side: "left",
  },
  {
    id: "bottom-case",
    indexLabel: "08",
    rootName: "L08_BottomCase_Root",
    title: "Bottom Billet & Satin C360 Brass Weight",
    headline: "1.72 kg of anchored intent.",
    sentence:
      "A 6.5° integrated typing wedge anchored by a flush-milled C360 brass weight, stepped rear USB-C pocket, and four corner pads.",
    shortSpec: "1.72 kg · 6.5° wedge · C360 brass bar",
    specBadge: "6.5° Wedge · Flush C360 Brass · 8 Fasteners",
    thicknessMm: "24.9 mm rear",
    zDeckMm: "World Z 0.0..24.9 mm",
    material: "6063 Aluminum & Satin Brushed C360 Brass",
    anchorLocal: [0.159, 0.0045, 0.048],
    scrollRange: [0.91, 1.0],
    focusProgress: 0.96,
    side: "right",
  },
];

export const MACRO_SHOTS: MacroShot[] = [
  {
    id: "keycap-macro",
    index: "01",
    src: "/renders/05_keycap_macro.webp",
    tag: "Double-Shot Polymer",
    title: "Tactile Pebble & Crisp Inlay",
    caption:
      "Cherry-profile spherical top dish captured at f/9.5: distinct matte ivory PBT pebble grain around smooth recessed charcoal legends.",
    aspect: "wide",
    callout: "1.45 mm Hollow Skirt · R1–R5 Profile",
  },
  {
    id: "switch-macro",
    index: "02",
    src: "/renders/06_switch_macro.webp",
    tag: "Linear Actuation",
    title: "Clear Polycarbonate & Gold Coil",
    caption:
      "Smoky polycarbonate upper housing reveals the 10-turn gold helical spring, brass leaf contacts, and self-lubricating terracotta POM stem.",
    aspect: "square",
    callout: "45 g Operating · 5-Pin PCB Mount",
  },
  {
    id: "pcb-macro",
    index: "03",
    src: "/renders/07_pcb_detail.webp",
    tag: "SMT Architecture",
    title: "ENIG Traces & STM32 Matrix",
    caption:
      "Matte black solder mask contrasts micro-routed copper traces, QFN-48 microcontroller leads, SOD-123 diodes, and gold stabilizer bars.",
    aspect: "square",
    callout: "1.6 mm FR4 · QMK / VIA Firmware",
  },
  {
    id: "usbc-macro",
    index: "04",
    src: "/renders/11_rear_usbc_detail.webp",
    tag: "Case Machining",
    title: "Stepped Recessed USB-C Well",
    caption:
      "Two-stage CNC aperture steps cleanly from a beveled outer cable pocket into a 10.0 × 4.2 mm through-slot framing the stainless steel port.",
    aspect: "wide",
    callout: "Mid-Mount Connector · 304 Stainless Shell",
  },
  {
    id: "side-profile",
    index: "05",
    src: "/renders/03_side_profile.webp",
    tag: "Ergonomic Geometry",
    title: "6.5° Integrated Wedge",
    caption:
      "An uninterrupted parting seam runs flush along the plate midline above an understated 2.4 mm lower chamfered undercut.",
    aspect: "wide",
    callout: "19.2 mm Front Chin · Zero Flip Feet",
  },
  {
    id: "bottom-weight",
    index: "06",
    src: "/renders/09_bottom_case.webp",
    tag: "Mass & Damping",
    title: "Inlaid C360 Brass Weight",
    caption:
      "Horizontally brushed brass bar inlaid flush with four M2 Torx fasteners and deep micro-milled DATUM · 65 specification markings.",
    aspect: "wide",
    callout: "222 × 42 × 5 mm Solid Brass Bar",
  },
];

export const FINISHES: FinishSpec[] = [
  {
    id: "celadon",
    name: "Celadon / Cream",
    tagline: "Glazed forest-sage anodized billet paired with porcelain cream alphas and terracotta Esc.",
    caseLabel: "Celadon Sage 6063-AL",
    keycapLabel: "Porcelain Cream / Sage PBT",
    weightLabel: "Champagne C360 Brass",
    editionNote: "Batch 01 Signature Glaze",
    basePriceInr: 22500,
    previewImage: "/renders/finish-celadon.webp",
    atlasUrl: "/textures/keycap_atlas_celadon.webp",
    caseColorHex: "#2f4a3d",
    caseRoughness: 0.34,
    caseMetalness: 0.82,
    brassColorHex: "#d4af68",
    swatchCase: "#2f4a3d",
    swatchAlpha: "#f0ebe0",
    swatchMod: "#4b6355",
    swatchAccent: "#c64b22",
    swatchWeight: "#d4af68",
    legendAlphaColor: "#18221c",
    legendModColor: "#efeae0",
  },
  {
    id: "navy",
    name: "Midnight Navy / Bone",
    tagline: "Deep anodized cobalt-navy chassis with warm bone caps and burnished brass Esc.",
    caseLabel: "Midnight Navy 6063-AL",
    keycapLabel: "Warm Bone / Slate Navy PBT",
    weightLabel: "Satin Brushed C360 Brass",
    editionNote: "Atelier Navy Run · 150 Units",
    basePriceInr: 23000,
    previewImage: "/renders/finish-navy.webp",
    atlasUrl: "/textures/keycap_atlas_navy.webp",
    caseColorHex: "#1c2c42",
    caseRoughness: 0.33,
    caseMetalness: 0.84,
    brassColorHex: "#d4a24e",
    swatchCase: "#1c2c42",
    swatchAlpha: "#efeae0",
    swatchMod: "#2a3e58",
    swatchAccent: "#c8892b",
    swatchWeight: "#d4a24e",
    legendAlphaColor: "#161e2c",
    legendModColor: "#efeae0",
  },
  {
    id: "burgundy",
    name: "Oxblood / Parchment",
    tagline: "Rich wine-burgundy anodizing balanced by espresso modifiers and warm parchment alphas.",
    caseLabel: "Oxblood Burgundy 6063-AL",
    keycapLabel: "Parchment / Espresso PBT",
    weightLabel: "Satin Rose Brass",
    editionNote: "Gallery Oxblood · 100 Units",
    basePriceInr: 23500,
    previewImage: "/renders/finish-burgundy.webp",
    atlasUrl: "/textures/keycap_atlas_burgundy.webp",
    caseColorHex: "#4d1e25",
    caseRoughness: 0.34,
    caseMetalness: 0.82,
    brassColorHex: "#cfa05e",
    swatchCase: "#4d1e25",
    swatchAlpha: "#eee6da",
    swatchMod: "#2c2225",
    swatchAccent: "#b83428",
    swatchWeight: "#cfa05e",
    legendAlphaColor: "#221618",
    legendModColor: "#eee6da",
  },
  {
    id: "graphite",
    name: "Graphite / Chalk",
    tagline: "Satin bead-blasted charcoal aluminum with crisp chalk-ivory alphas and pebble modifiers.",
    caseLabel: "Graphite 6063-AL",
    keycapLabel: "Chalk Ivory / Pebble PBT",
    weightLabel: "Satin Brushed C360 Brass",
    editionNote: "Foundry Edition",
    basePriceInr: 22500,
    previewImage: "/renders/finish-graphite.webp",
    atlasUrl: "/textures/keycap_atlas_graphite.webp",
    caseColorHex: "#24272c",
    caseRoughness: 0.34,
    caseMetalness: 0.85,
    brassColorHex: "#d19f4f",
    swatchCase: "#24272c",
    swatchAlpha: "#ece7dd",
    swatchMod: "#a49e94",
    swatchAccent: "#cc451b",
    swatchWeight: "#d19f4f",
    legendAlphaColor: "#14161a",
    legendModColor: "#14161a",
  },
  {
    id: "obsidian",
    name: "Obsidian / Amber",
    tagline: "Stealth matte hard-coat black enclosure, dark carbon caps, ivory legends, and amber Esc.",
    caseLabel: "Obsidian Hard Coat",
    keycapLabel: "Carbon / Jet Slate PBT",
    weightLabel: "Smoked Bronze PVD",
    editionNote: "Studio Dark Run · 150 Units",
    basePriceInr: 23500,
    previewImage: "/renders/finish-obsidian.webp",
    atlasUrl: "/textures/keycap_atlas_obsidian.webp",
    caseColorHex: "#15161a",
    caseRoughness: 0.36,
    caseMetalness: 0.84,
    brassColorHex: "#8d724c",
    swatchCase: "#15161a",
    swatchAlpha: "#26282e",
    swatchMod: "#1a1c22",
    swatchAccent: "#d95424",
    swatchWeight: "#8d724c",
    legendAlphaColor: "#ede7da",
    legendModColor: "#e2dcd0",
  },
  {
    id: "champagne",
    name: "Champagne / Espresso",
    tagline: "Warm satin titanium-champagne billet contrasted with deep roasted espresso modifiers.",
    caseLabel: "Champagne Titanium 6063-AL",
    keycapLabel: "Linen Cream / Espresso PBT",
    weightLabel: "Mirror Brushed Brass",
    editionNote: "Architectural Edition · 120 Units",
    basePriceInr: 24000,
    previewImage: "/renders/finish-champagne.webp",
    atlasUrl: "/textures/keycap_atlas_champagne.webp",
    caseColorHex: "#bfa889",
    caseRoughness: 0.36,
    caseMetalness: 0.78,
    brassColorHex: "#dab36c",
    swatchCase: "#bfa889",
    swatchAlpha: "#f2ede2",
    swatchMod: "#352d29",
    swatchAccent: "#c44b22",
    swatchWeight: "#dab36c",
    legendAlphaColor: "#241e1a",
    legendModColor: "#f2ede2",
  },
];

export const SOUND_PROFILES: SoundProfile[] = [
  {
    id: "linear",
    name: "Terracotta Linear · Frosted PC Plate",
    shortName: "Linear · Stock",
    force: "45 g actuation / 53 g bottom-out",
    plate: "1.5 mm Frosted Polycarbonate · Full Poron",
    notes: "Clean low-mid marbly pitch with zero spring ping or wire tick.",
  },
  {
    id: "tactile",
    name: "Amber Tactile · Long-Pole Stem",
    shortName: "Tactile · Crisp",
    force: "58 g tactile event / 63 g bottom-out",
    plate: "1.5 mm Polycarbonate · Tape Mod Active",
    notes: "Pronounced rounded bump followed by a fuller wooden pop.",
  },
  {
    id: "silent",
    name: "Damped Linear · Silicone Rails",
    shortName: "Silent · Studio",
    force: "42 g damped travel · Triple Isolation",
    plate: "1.5 mm PC · Silicone Dampened",
    notes: "Soft thud well below desk ambient floor for open studio rooms.",
  },
];

export const SPECS_TABLE = [
  { label: "Layout", value: "Exploded 65% ANSI · 68 Keys (16.25u × 5.0u)" },
  { label: "Footprint", value: "326.0 × 116.8 mm · 19.2 mm Front Chin · 32.4 mm Rear" },
  { label: "Typing Angle", value: "6.5° Integrated CNC Wedge" },
  { label: "Enclosure", value: "CNC-Milled 6063-T6 Aluminum · Bead-Blasted Anodized" },
  { label: "Weight Bar", value: "Flush Inlaid Satin Brushed C360 Brass (222 × 42 × 5 mm)" },
  { label: "Mounting", value: "14× Silicone C-Channel Gaskets (7 Top / 7 Bottom)" },
  { label: "Switch Plate", value: "1.50 mm Bead-Blasted Frosted Polycarbonate w/ Gasket Ears" },
  { label: "Dampening Stack", value: "3.0 mm Poron Plate Foam · 0.5 mm IXPE Pad · 2.5 mm Case Foam" },
  { label: "PCB Architecture", value: "1.60 mm Matte Black FR4 · ENIG Gold Pads · QMK / VIA" },
  { label: "Sockets & Port", value: "68× 5-Pin Hot-Swap Sockets · Recessed Mid-Mount USB-C" },
  { label: "Keycaps", value: "1.45 mm Thick Double-Shot PBT · Cherry Profile (F/J Homing Bars)" },
  { label: "Assembled Mass", value: "1.72 kg (3.79 lb)" },
];

export const ANSI_KEYS: AnsiKeyDef[] = [
  // Row 1
  { id: "K_ESC", row: 1, uStart: 0, uWidth: 1, main: "ESC", sub: "", group: "accent", stab: false, codes: ["Escape"] },
  { id: "K_1", row: 1, uStart: 1, uWidth: 1, main: "1", sub: "!", group: "alpha", stab: false, codes: ["Digit1"] },
  { id: "K_2", row: 1, uStart: 2, uWidth: 1, main: "2", sub: "@", group: "alpha", stab: false, codes: ["Digit2"] },
  { id: "K_3", row: 1, uStart: 3, uWidth: 1, main: "3", sub: "#", group: "alpha", stab: false, codes: ["Digit3"] },
  { id: "K_4", row: 1, uStart: 4, uWidth: 1, main: "4", sub: "$", group: "alpha", stab: false, codes: ["Digit4"] },
  { id: "K_5", row: 1, uStart: 5, uWidth: 1, main: "5", sub: "%", group: "alpha", stab: false, codes: ["Digit5"] },
  { id: "K_6", row: 1, uStart: 6, uWidth: 1, main: "6", sub: "^", group: "alpha", stab: false, codes: ["Digit6"] },
  { id: "K_7", row: 1, uStart: 7, uWidth: 1, main: "7", sub: "&", group: "alpha", stab: false, codes: ["Digit7"] },
  { id: "K_8", row: 1, uStart: 8, uWidth: 1, main: "8", sub: "*", group: "alpha", stab: false, codes: ["Digit8"] },
  { id: "K_9", row: 1, uStart: 9, uWidth: 1, main: "9", sub: "(", group: "alpha", stab: false, codes: ["Digit9"] },
  { id: "K_0", row: 1, uStart: 10, uWidth: 1, main: "0", sub: ")", group: "alpha", stab: false, codes: ["Digit0"] },
  { id: "K_MINUS", row: 1, uStart: 11, uWidth: 1, main: "-", sub: "_", group: "alpha", stab: false, codes: ["Minus"] },
  { id: "K_EQUAL", row: 1, uStart: 12, uWidth: 1, main: "=", sub: "+", group: "alpha", stab: false, codes: ["Equal"] },
  { id: "K_BSPC", row: 1, uStart: 13, uWidth: 2, main: "BACK", sub: "", group: "mod", stab: true, codes: ["Backspace"] },
  { id: "K_DEL", row: 1, uStart: 15.25, uWidth: 1, main: "DEL", sub: "", group: "mod", stab: false, codes: ["Delete"] },

  // Row 2
  { id: "K_TAB", row: 2, uStart: 0, uWidth: 1.5, main: "TAB", sub: "", group: "mod", stab: false, codes: ["Tab"] },
  { id: "K_Q", row: 2, uStart: 1.5, uWidth: 1, main: "Q", sub: "", group: "alpha", stab: false, codes: ["KeyQ"] },
  { id: "K_W", row: 2, uStart: 2.5, uWidth: 1, main: "W", sub: "", group: "alpha", stab: false, codes: ["KeyW"] },
  { id: "K_E", row: 2, uStart: 3.5, uWidth: 1, main: "E", sub: "", group: "alpha", stab: false, codes: ["KeyE"] },
  { id: "K_R", row: 2, uStart: 4.5, uWidth: 1, main: "R", sub: "", group: "alpha", stab: false, codes: ["KeyR"] },
  { id: "K_T", row: 2, uStart: 5.5, uWidth: 1, main: "T", sub: "", group: "alpha", stab: false, codes: ["KeyT"] },
  { id: "K_Y", row: 2, uStart: 6.5, uWidth: 1, main: "Y", sub: "", group: "alpha", stab: false, codes: ["KeyY"] },
  { id: "K_U", row: 2, uStart: 7.5, uWidth: 1, main: "U", sub: "", group: "alpha", stab: false, codes: ["KeyU"] },
  { id: "K_I", row: 2, uStart: 8.5, uWidth: 1, main: "I", sub: "", group: "alpha", stab: false, codes: ["KeyI"] },
  { id: "K_O", row: 2, uStart: 9.5, uWidth: 1, main: "O", sub: "", group: "alpha", stab: false, codes: ["KeyO"] },
  { id: "K_P", row: 2, uStart: 10.5, uWidth: 1, main: "P", sub: "", group: "alpha", stab: false, codes: ["KeyP"] },
  { id: "K_LBRC", row: 2, uStart: 11.5, uWidth: 1, main: "[", sub: "{", group: "alpha", stab: false, codes: ["BracketLeft"] },
  { id: "K_RBRC", row: 2, uStart: 12.5, uWidth: 1, main: "]", sub: "}", group: "alpha", stab: false, codes: ["BracketRight"] },
  { id: "K_BSLS", row: 2, uStart: 13.5, uWidth: 1.5, main: "\\", sub: "|", group: "mod", stab: false, codes: ["Backslash"] },
  { id: "K_PGUP", row: 2, uStart: 15.25, uWidth: 1, main: "PGUP", sub: "", group: "mod", stab: false, codes: ["PageUp"] },

  // Row 3
  { id: "K_CAPS", row: 3, uStart: 0, uWidth: 1.75, main: "CAPS", sub: "", group: "mod", stab: false, codes: ["CapsLock"] },
  { id: "K_A", row: 3, uStart: 1.75, uWidth: 1, main: "A", sub: "", group: "alpha", stab: false, codes: ["KeyA"] },
  { id: "K_S", row: 3, uStart: 2.75, uWidth: 1, main: "S", sub: "", group: "alpha", stab: false, codes: ["KeyS"] },
  { id: "K_D", row: 3, uStart: 3.75, uWidth: 1, main: "D", sub: "", group: "alpha", stab: false, codes: ["KeyD"] },
  { id: "K_F", row: 3, uStart: 4.75, uWidth: 1, main: "F", sub: "", group: "alpha", stab: false, codes: ["KeyF"] },
  { id: "K_G", row: 3, uStart: 5.75, uWidth: 1, main: "G", sub: "", group: "alpha", stab: false, codes: ["KeyG"] },
  { id: "K_H", row: 3, uStart: 6.75, uWidth: 1, main: "H", sub: "", group: "alpha", stab: false, codes: ["KeyH"] },
  { id: "K_J", row: 3, uStart: 7.75, uWidth: 1, main: "J", sub: "", group: "alpha", stab: false, codes: ["KeyJ"] },
  { id: "K_K", row: 3, uStart: 8.75, uWidth: 1, main: "K", sub: "", group: "alpha", stab: false, codes: ["KeyK"] },
  { id: "K_L", row: 3, uStart: 9.75, uWidth: 1, main: "L", sub: "", group: "alpha", stab: false, codes: ["KeyL"] },
  { id: "K_SCLN", row: 3, uStart: 10.75, uWidth: 1, main: ";", sub: ":", group: "alpha", stab: false, codes: ["Semicolon"] },
  { id: "K_QUOT", row: 3, uStart: 11.75, uWidth: 1, main: "'", sub: "\"", group: "alpha", stab: false, codes: ["Quote"] },
  { id: "K_ENT", row: 3, uStart: 12.75, uWidth: 2.25, main: "RETURN", sub: "", group: "mod", stab: true, codes: ["Enter"] },
  { id: "K_PGDN", row: 3, uStart: 15.25, uWidth: 1, main: "PGDN", sub: "", group: "mod", stab: false, codes: ["PageDown"] },

  // Row 4
  { id: "K_LSHF", row: 4, uStart: 0, uWidth: 2.25, main: "SHIFT", sub: "", group: "mod", stab: true, codes: ["ShiftLeft"] },
  { id: "K_Z", row: 4, uStart: 2.25, uWidth: 1, main: "Z", sub: "", group: "alpha", stab: false, codes: ["KeyZ"] },
  { id: "K_X", row: 4, uStart: 3.25, uWidth: 1, main: "X", sub: "", group: "alpha", stab: false, codes: ["KeyX"] },
  { id: "K_C", row: 4, uStart: 4.25, uWidth: 1, main: "C", sub: "", group: "alpha", stab: false, codes: ["KeyC"] },
  { id: "K_V", row: 4, uStart: 5.25, uWidth: 1, main: "V", sub: "", group: "alpha", stab: false, codes: ["KeyV"] },
  { id: "K_B", row: 4, uStart: 6.25, uWidth: 1, main: "B", sub: "", group: "alpha", stab: false, codes: ["KeyB"] },
  { id: "K_N", row: 4, uStart: 7.25, uWidth: 1, main: "N", sub: "", group: "alpha", stab: false, codes: ["KeyN"] },
  { id: "K_M", row: 4, uStart: 8.25, uWidth: 1, main: "M", sub: "", group: "alpha", stab: false, codes: ["KeyM"] },
  { id: "K_COMM", row: 4, uStart: 9.25, uWidth: 1, main: ",", sub: "<", group: "alpha", stab: false, codes: ["Comma"] },
  { id: "K_DOT", row: 4, uStart: 10.25, uWidth: 1, main: ".", sub: ">", group: "alpha", stab: false, codes: ["Period"] },
  { id: "K_SLSH", row: 4, uStart: 11.25, uWidth: 1, main: "/", sub: "?", group: "alpha", stab: false, codes: ["Slash"] },
  { id: "K_RSHF", row: 4, uStart: 12.25, uWidth: 1.75, main: "SHIFT", sub: "", group: "mod", stab: false, codes: ["ShiftRight"] },
  { id: "K_UP", row: 4, uStart: 14.25, uWidth: 1, main: "↑", sub: "", group: "mod", stab: false, codes: ["ArrowUp"] },
  { id: "K_END", row: 4, uStart: 15.25, uWidth: 1, main: "END", sub: "", group: "mod", stab: false, codes: ["End"] },

  // Row 5
  { id: "K_LCTL", row: 5, uStart: 0, uWidth: 1.25, main: "CTRL", sub: "", group: "mod", stab: false, codes: ["ControlLeft"] },
  { id: "K_LOPT", row: 5, uStart: 1.25, uWidth: 1.25, main: "OPT", sub: "", group: "mod", stab: false, codes: ["AltLeft"] },
  { id: "K_LCMD", row: 5, uStart: 2.5, uWidth: 1.25, main: "CMD", sub: "", group: "mod", stab: false, codes: ["MetaLeft"] },
  { id: "K_SPC", row: 5, uStart: 3.75, uWidth: 6.25, main: "", sub: "", group: "alpha", stab: true, codes: ["Space"] },
  { id: "K_RCMD", row: 5, uStart: 10, uWidth: 1, main: "CMD", sub: "", group: "mod", stab: false, codes: ["MetaRight"] },
  { id: "K_FN", row: 5, uStart: 11, uWidth: 1, main: "FN", sub: "", group: "mod", stab: false, codes: ["ContextMenu"] },
  { id: "K_RCTL", row: 5, uStart: 12, uWidth: 1, main: "CTRL", sub: "", group: "mod", stab: false, codes: ["ControlRight"] },
  { id: "K_LEFT", row: 5, uStart: 13.25, uWidth: 1, main: "←", sub: "", group: "mod", stab: false, codes: ["ArrowLeft"] },
  { id: "K_DOWN", row: 5, uStart: 14.25, uWidth: 1, main: "↓", sub: "", group: "mod", stab: false, codes: ["ArrowDown"] },
  { id: "K_RGHT", row: 5, uStart: 15.25, uWidth: 1, main: "→", sub: "", group: "mod", stab: false, codes: ["ArrowRight"] },
];
