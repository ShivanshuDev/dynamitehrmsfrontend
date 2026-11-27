export type IdCardTemplateId =
  | "cyber_dark"
  | "geometric_blue"
  | "minimal_pearl"
  | "emerald_modern"
  | "crimson_wave"
  | "royal_indigo"
  | "classic_corporate";

export interface IdCardTemplateConfig {
  id: IdCardTemplateId;
  name: string;
  tagline: string;
  category: string;
  description: string;
  badgeBg: string;
  accentColor: string;
  accentBorder: string;
  cardBaseColor: string;
  theme: "dark" | "light";
}

export const ID_CARD_TEMPLATES: IdCardTemplateConfig[] = [
  {
    id: "geometric_blue",
    name: "Modern Geometric",
    tagline: "Angled Chevrons • Circular Ring • Blue Banner",
    category: "Modern Tech",
    description: "Inspired by Samira Hadid card: diagonal geometric chevron header in royal blue and cyan, circular double-ring avatar, bold blue name pill banner, and clean wide barcode.",
    badgeBg: "from-blue-700 via-indigo-600 to-cyan-500",
    accentColor: "#06B6D4",
    accentBorder: "border-cyan-500/40",
    cardBaseColor: "#FFFFFF",
    theme: "light",
  },
  {
    id: "minimal_pearl",
    name: "Executive Minimalist",
    tagline: "Curved Arch • Square Photo • Amber Role Pill",
    category: "Clean Executive",
    description: "Inspired by Morgan Maxwell card: studio white base, curved navy top arch, centered square avatar, yellow/amber role pill, and 4-line ID/Phone/Dept key-value dossier.",
    badgeBg: "from-slate-900 via-slate-800 to-indigo-950",
    accentColor: "#F59E0B",
    accentBorder: "border-amber-400/50",
    cardBaseColor: "#FAFAFA",
    theme: "light",
  },
  {
    id: "emerald_modern",
    name: "Emerald BioTech",
    tagline: "Hero Portrait • All-Caps White • Neon Mint Strip",
    category: "Eco & Technology",
    description: "Inspired by Olivia Wilson card: deep forest green base, large hero portrait avatar, bold white sans-serif name, bright mint green project manager title, and neon barcode strip.",
    badgeBg: "from-emerald-950 via-teal-950 to-slate-950",
    accentColor: "#10B981",
    accentBorder: "border-emerald-500/40",
    cardBaseColor: "#022C22",
    theme: "dark",
  },
  {
    id: "crimson_wave",
    name: "Dynamic Crimson",
    tagline: "Fluid S-Wave • Ruby Ring • Rose Credentials",
    category: "Bold Enterprise",
    description: "Fluid curved ruby red S-wave swoosh header with white base, circular red-ring avatar, deep charcoal name, ruby red designation, and rose credential container.",
    badgeBg: "from-rose-700 via-red-600 to-rose-800",
    accentColor: "#E11D48",
    accentBorder: "border-rose-500/40",
    cardBaseColor: "#FFFFFF",
    theme: "light",
  },
  {
    id: "cyber_dark",
    name: "Cyber Executive",
    tagline: "Titanium HUD • Corner Brackets • Gold Bar",
    category: "Dark Corporate",
    description: "Obsidian titanium base with amber HUD corner brackets, dark indigo header, vibrant gold accent bar, squircle avatar with amber glow, and encrypted tech data grid.",
    badgeBg: "from-slate-950 via-indigo-950 to-slate-900",
    accentColor: "#F59E0B",
    accentBorder: "border-amber-500/40",
    cardBaseColor: "#0B1120",
    theme: "dark",
  },
  {
    id: "royal_indigo",
    name: "Royal Prestige",
    tagline: "Double Gold Border • Circular Filigree • Regal",
    category: "Prestige Luxury",
    description: "Midnight indigo base with double metallic gold framing border, imperial violet header with gold shield, circular avatar with gold filigree ring, and regal gold typography.",
    badgeBg: "from-indigo-950 via-purple-950 to-indigo-900",
    accentColor: "#F59E0B",
    accentBorder: "border-amber-400/50",
    cardBaseColor: "#1E1B4B",
    theme: "dark",
  },
];
