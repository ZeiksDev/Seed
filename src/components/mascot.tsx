import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { seedHex } from "@/lib/mascot";

export type MascotProps = {
  character?: string;
  color?: string;
  customColor?: string | null;
  accessories?: string[];
  mood?: "happy" | "excited" | "sleepy";
  size?: number;
  animated?: boolean;
  className?: string;
  title?: string;
};

type Mood = NonNullable<MascotProps["mood"]>;

const INK = "#1d2a21";
const BLUSH = "#e8a7a0";
const RED = "#d9453b";
const RED_DARK = "#b8362d";
const CREAM = "#fff7ea";
const STEM = "#f6ecd9";
const STEM_SHADE = "#eadcc0";
const HORN = "#f7e2b0";

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
}

/** Mistura uma cor hex com branco (amount 0..1). */
function lighten(hex: string, amount: number) {
  const [r, g, b] = rgb(hex);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

/** Escurece uma cor hex (amount 0..1). */
function darken(hex: string, amount: number) {
  const [r, g, b] = rgb(hex);
  const mix = (c: number) => Math.round(c * (1 - amount));
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

/** Espelha um caminho desenhado do lado esquerdo para o direito (eixo x = 60). */
function Mirror({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform="translate(120 0) scale(-1 1)">{children}</g>
    </>
  );
}

// ---------------------------------------------------------------------------
// Âncoras por personagem: onde ficam o rosto e cada acessório.
// Tudo no mesmo viewBox (120 × 130) para a mascote ter sempre o mesmo tamanho.
// ---------------------------------------------------------------------------
type Anchors = {
  /** Centro dos olhos (y) e distância de cada olho ao centro. */
  eyeY: number;
  eyeDX: number;
  eyeScale: number;
  mouthY: number;
  blushY: number;
  blushDX: number;
  /** Chapéu: centro da base da aba, escala e inclinação. */
  hat: { x: number; y: number; s: number; r: number };
  /** Cachecol: altura do pescoço e escala. */
  scarf: { y: number; s: number };
  /** Auscultadores: altura das conchas, distância ao centro e ponto mais alto da fita. */
  phones: { y: number; dx: number; apex: number };
  /** Flor: posição e escala. */
  flower: { x: number; y: number; s: number };
};

const ANCHORS: Record<string, Anchors> = {
  seed: {
    eyeY: 66,
    eyeDX: 13,
    eyeScale: 1,
    mouthY: 78,
    blushY: 75,
    blushDX: 24,
    hat: { x: 58, y: 31, s: 0.9, r: -8 },
    scarf: { y: 91, s: 1.08 },
    phones: { y: 68, dx: 44, apex: 20 },
    flower: { x: 90, y: 40, s: 1 },
  },
  fox: {
    eyeY: 64,
    eyeDX: 14,
    eyeScale: 1,
    mouthY: 88,
    blushY: 76,
    blushDX: 25,
    hat: { x: 60, y: 33, s: 0.72, r: -6 },
    scarf: { y: 99, s: 1.02 },
    phones: { y: 64, dx: 43, apex: 26 },
    flower: { x: 85, y: 40, s: 0.85 },
  },
  robot: {
    eyeY: 60,
    eyeDX: 13,
    eyeScale: 1,
    mouthY: 73,
    blushY: 69,
    blushDX: 22,
    hat: { x: 52, y: 32, s: 0.86, r: -7 },
    scarf: { y: 88, s: 0.92 },
    phones: { y: 62, dx: 43, apex: 23 },
    flower: { x: 92, y: 36, s: 0.9 },
  },
  mushroom: {
    eyeY: 86,
    eyeDX: 12,
    eyeScale: 0.9,
    mouthY: 96,
    blushY: 94,
    blushDX: 20,
    hat: { x: 60, y: 20, s: 0.78, r: -6 },
    scarf: { y: 103, s: 0.86 },
    phones: { y: 56, dx: 51, apex: 9 },
    flower: { x: 88, y: 30, s: 0.9 },
  },
  creature: {
    eyeY: 66,
    eyeDX: 13,
    eyeScale: 1,
    mouthY: 78,
    blushY: 75,
    blushDX: 24,
    hat: { x: 60, y: 31, s: 0.74, r: -5 },
    scarf: { y: 93, s: 1.04 },
    phones: { y: 68, dx: 43, apex: 22 },
    flower: { x: 92, y: 44, s: 0.85 },
  },
};

// ---------------------------------------------------------------------------
// Personagens
// ---------------------------------------------------------------------------
type Palette = { base: string; belly: string; dark: string; shade: string };

function SeedBody({ p }: { p: Palette }) {
  return (
    <g>
      <rect x="58" y="6" width="4" height="22" rx="2" fill={p.dark} />
      <path d="M60 22 C 48 10, 34 14, 32 22 C 42 28, 54 28, 60 22 Z" fill={p.shade} />
      <path d="M60 22 C 72 10, 86 14, 88 22 C 78 28, 66 28, 60 22 Z" fill={p.shade} />
      <ellipse cx="60" cy="74" rx="42" ry="48" fill={p.base} />
      <ellipse cx="60" cy="98" rx="26" ry="18" fill={p.belly} />
    </g>
  );
}

function FoxBody({ p }: { p: Palette }) {
  return (
    <g>
      {/* Cauda fofa, atrás do corpo */}
      <path d="M76 116 C 104 122, 122 102, 118 74 C 116 60, 110 50, 102 44 C 98 60, 102 80, 80 98 Z" fill={p.base} />
      <path d="M118 74 C 116 60, 110 50, 102 44 C 100 52, 100 60, 101 67 C 107 71, 113 73, 118 74 Z" fill={CREAM} />
      {/* Orelhas */}
      <Mirror>
        <path d="M24 58 Q 20 22, 30 8 Q 44 18, 54 34 Z" fill={p.base} strokeLinejoin="round" />
        <path d="M30 44 Q 29 26, 33 18 Q 41 25, 46 33 Z" fill={lighten("#e8a7a0", 0.25)} />
      </Mirror>
      {/* Cabeça + corpo */}
      <ellipse cx="60" cy="76" rx="40" ry="46" fill={p.base} />
      {/* Máscara branca: bochechas e focinho */}
      <path
        d="M21 72 C 30 66, 42 70, 50 79 Q 60 86, 70 79 C 78 70, 90 66, 99 72 C 98 92, 84 106, 60 106 C 36 106, 22 92, 21 72 Z"
        fill={CREAM}
      />
      <ellipse cx="60" cy="108" rx="22" ry="13" fill={CREAM} />
      {/* Nariz */}
      <path d="M55 79 Q 60 76.5, 65 79 Q 63 83.5, 60 84.5 Q 57 83.5, 55 79 Z" fill={INK} />
      <path d="M60 84.5 V 87" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function RobotBody({ p, antennaX }: { p: Palette; antennaX: number }) {
  return (
    <g>
      {/* Antena */}
      <rect x={antennaX - 2} y="12" width="4" height="20" rx="2" fill={p.dark} />
      <circle cx={antennaX} cy="11" r="6" fill="#ffd34d" />
      <circle cx={antennaX - 2} cy="9" r="1.8" fill="white" opacity="0.8" />
      {/* Braços */}
      <rect x="26" y="96" width="12" height="20" rx="6" fill={p.dark} />
      <rect x="82" y="96" width="12" height="20" rx="6" fill={p.dark} />
      {/* Corpo */}
      <rect x="34" y="86" width="52" height="36" rx="12" fill={p.base} />
      <rect x="45" y="98" width="30" height="16" rx="5" fill={p.dark} />
      <circle cx="52" cy="106" r="3" fill="#ffd34d" />
      <circle cx="60" cy="106" r="3" fill="#8ee08a" />
      <circle cx="68" cy="106" r="3" fill={BLUSH} />
      {/* Parafusos laterais */}
      <rect x="15" y="52" width="10" height="20" rx="4" fill={p.dark} />
      <rect x="95" y="52" width="10" height="20" rx="4" fill={p.dark} />
      {/* Cabeça quadrada */}
      <rect x="22" y="30" width="76" height="62" rx="18" fill={p.base} />
      <rect x="30" y="38" width="60" height="45" rx="13" fill={p.belly} />
      <path d="M36 42 h 12" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

function MushroomBody({ p }: { p: Palette }) {
  return (
    <g>
      {/* Pé (corpo) */}
      <path d="M36 66 C 30 92, 28 122, 60 122 C 92 122, 90 92, 84 66 Z" fill={STEM} />
      <path d="M38 72 C 50 78, 70 78, 82 72 L 83 76 C 70 82, 50 82, 37 76 Z" fill={STEM_SHADE} />
      {/* Chapéu com pintas */}
      <path d="M8 62 C 8 30, 32 14, 60 14 C 88 14, 112 30, 112 62 C 112 72, 98 74, 60 74 C 22 74, 8 72, 8 62 Z" fill={p.base} />
      <path d="M14 64 C 20 70, 100 70, 106 64" stroke={p.dark} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.35" />
      <circle cx="36" cy="44" r="8" fill="white" opacity="0.92" />
      <circle cx="62" cy="28" r="6" fill="white" opacity="0.92" />
      <circle cx="86" cy="48" r="7" fill="white" opacity="0.92" />
      <circle cx="20" cy="60" r="3.5" fill="white" opacity="0.92" />
      <circle cx="62" cy="56" r="4" fill="white" opacity="0.92" />
      <circle cx="102" cy="60" r="3" fill="white" opacity="0.92" />
    </g>
  );
}

function CreatureBody({ p }: { p: Palette }) {
  return (
    <g>
      {/* Asas pequenas */}
      <Mirror>
        <path d="M30 70 L 6 44 Q 10 54, 4 60 Q 13 60, 12 68 Q 19 64, 22 74 Z" fill={p.dark} strokeLinejoin="round" />
      </Mirror>
      {/* Cauda com ponta */}
      <path d="M42 110 C 26 120, 10 114, 9 100 L 16 100 C 17 108, 28 110, 40 101 Z" fill={p.base} />
      <path d="M12 104 L 3 92 L 18 94 Z" fill={p.dark} strokeLinejoin="round" />
      {/* Cornos */}
      <Mirror>
        <path d="M40 36 C 35 26, 35 16, 39 10 C 44 16, 49 24, 50 32 Z" fill={HORN} />
      </Mirror>
      {/* Corpo */}
      <ellipse cx="60" cy="76" rx="40" ry="46" fill={p.base} />
      {/* Espinhos */}
      <path d="M53 32 L 60 22 L 67 32 Z" fill={p.dark} strokeLinejoin="round" />
      {/* Barriga às riscas */}
      <ellipse cx="60" cy="100" rx="24" ry="17" fill={p.belly} />
      <path d="M44 96 Q 60 100, 76 96 M42 104 Q 60 108, 78 104" stroke={p.shade} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.45" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Rosto (igual em todas as personagens)
// ---------------------------------------------------------------------------
function Face({ a, mood, fang }: { a: Anchors; mood: Mood; fang: boolean }) {
  const lx = 60 - a.eyeDX;
  const rx = 60 + a.eyeDX;
  const s = a.eyeScale;
  return (
    <g>
      {mood === "sleepy" ? (
        <>
          <path d={`M${lx - 5} ${a.eyeY} q 5 4 10 0`} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d={`M${rx - 5} ${a.eyeY} q 5 4 10 0`} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={lx} cy={a.eyeY} rx={5 * s} ry={6.5 * s} fill={INK} />
          <ellipse cx={rx} cy={a.eyeY} rx={5 * s} ry={6.5 * s} fill={INK} />
          <circle cx={lx + 1.5 * s} cy={a.eyeY - 2.5 * s} r={1.8 * s} fill="white" />
          <circle cx={rx + 1.5 * s} cy={a.eyeY - 2.5 * s} r={1.8 * s} fill="white" />
        </>
      )}
      <ellipse cx={60 - a.blushDX} cy={a.blushY} rx={6 * s} ry={3.5 * s} fill={BLUSH} opacity="0.75" />
      <ellipse cx={60 + a.blushDX} cy={a.blushY} rx={6 * s} ry={3.5 * s} fill={BLUSH} opacity="0.75" />
      {mood === "excited" ? (
        <path d={`M51 ${a.mouthY - 2} q 9 12 18 0 z`} fill={INK} />
      ) : (
        <path d={`M52 ${a.mouthY - 2} q 8 7 16 0`} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {fang && mood !== "excited" && <path d={`M62.5 ${a.mouthY + 0.6} l 1.6 3.6 l 1.6 -3.9 z`} fill="white" />}
    </g>
  );
}

function Sparkles() {
  const star = "M0 -6 Q 1 -1, 6 0 Q 1 1, 0 6 Q -1 1, -6 0 Q -1 -1, 0 -6 Z";
  return (
    <g fill="#ffc93d">
      <path d={star} transform="translate(13 30) scale(0.9)" />
      <path d={star} transform="translate(108 22) scale(0.7)" />
      <path d={star} transform="translate(106 96) scale(0.55)" />
    </g>
  );
}

function SleepyZ() {
  return (
    <g fill={INK} opacity="0.55" fontFamily="ui-sans-serif, system-ui, sans-serif" fontWeight="700">
      <text x="98" y="26" fontSize="12">
        z
      </text>
      <text x="107" y="16" fontSize="9">
        z
      </text>
    </g>
  );
}

// ---------------------------------------------------------------------------
// Acessórios (desenhados em coordenadas locais e colocados pelas âncoras)
// ---------------------------------------------------------------------------
function Hat({ x, y, s, r }: Anchors["hat"]) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <rect x="-15" y="-28" width="30" height="25" rx="5" fill={INK} />
      <rect x="-15" y="-12" width="30" height="5" fill={RED} />
      <rect x="-24" y="-6" width="48" height="7" rx="3.5" fill={INK} />
      <path d="M-10 -24 v 9" stroke="white" strokeWidth="2.5" strokeLinecap="round" opacity="0.25" />
    </g>
  );
}

function Glasses({ a }: { a: Anchors }) {
  const r = 9 * a.eyeScale;
  const lx = 60 - a.eyeDX;
  const rx = 60 + a.eyeDX;
  const y = a.eyeY;
  return (
    <g>
      <circle cx={lx} cy={y} r={r} fill="white" opacity="0.18" />
      <circle cx={rx} cy={y} r={r} fill="white" opacity="0.18" />
      <g stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round">
        <circle cx={lx} cy={y} r={r} />
        <circle cx={rx} cy={y} r={r} />
        <path d={`M${lx + r} ${y - 1} q ${(rx - lx - 2 * r) / 2} -3 ${rx - lx - 2 * r} 0`} />
        <path d={`M${lx - r} ${y - 2} l -6 -2`} />
        <path d={`M${rx + r} ${y - 2} l 6 -2`} />
      </g>
    </g>
  );
}

function Scarf({ y, s }: Anchors["scarf"]) {
  return (
    <g transform={`translate(60 ${y}) scale(${s})`}>
      <path d="M-34 0 C -14 10, 14 10, 34 0 L 34 9 C 14 19, -14 19, -34 9 Z" fill={RED} />
      <path d="M-26 6 C -10 13, 10 13, 26 6" stroke="white" strokeWidth="1.6" fill="none" opacity="0.35" strokeDasharray="3 4" />
      <path d="M17 8 L 27 6 L 30 30 L 19 31 Z" fill={RED_DARK} />
      <path d="M19 31 h 11 M20.5 31 v 4 M24.5 31 v 4 M28.5 31 v 4" stroke={RED_DARK} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function Flower({ x, y, s }: Anchors["flower"]) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx="0" cy="-6" rx="4" ry="6" fill="#ffd34d" transform={`rotate(${deg})`} />
      ))}
      <circle r="3.5" fill="#f08a24" />
    </g>
  );
}

function Headphones({ y, dx, apex }: Anchors["phones"]) {
  const lx = 60 - dx;
  const rx = 60 + dx;
  const top = y - 9;
  // Ponto de controlo para que o ponto mais alto da curva fique em `apex`.
  const ctrl = (apex - 0.25 * top) / 0.75;
  return (
    <g>
      <path d={`M${lx} ${top} C ${lx} ${ctrl}, ${rx} ${ctrl}, ${rx} ${top}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path
        d={`M${lx} ${top} C ${lx} ${ctrl}, ${rx} ${ctrl}, ${rx} ${top}`}
        stroke="white"
        strokeWidth="1.4"
        fill="none"
        opacity="0.25"
        strokeDasharray="0 18 40 200"
      />
      <rect x={lx - 7} y={y - 12} width="14" height="24" rx="7" fill={INK} />
      <rect x={rx - 7} y={y - 12} width="14" height="24" rx="7" fill={INK} />
      <rect x={lx - 2} y={y - 7} width="5" height="14" rx="2.5" fill="#8ee08a" opacity="0.9" />
      <rect x={rx - 3} y={y - 7} width="5" height="14" rx="2.5" fill="#8ee08a" opacity="0.9" />
    </g>
  );
}

/** A mascote pessoal. SVG puro, escalável, sem imagens externas. */
export function Mascot({
  character = "seed",
  color = "green",
  customColor,
  accessories = [],
  mood = "happy",
  size = 120,
  animated = false,
  className,
  title,
}: MascotProps) {
  const kind = character in ANCHORS ? character : "seed";
  const a = ANCHORS[kind]!;
  const base = seedHex(color, customColor);
  const p: Palette = {
    base,
    belly: lighten(base, 0.38),
    dark: darken(base, 0.28),
    shade: darken(base, 0.12),
  };
  const has = (x: string) => accessories.includes(x);
  // Com chapéu, a antena do robô muda para o canto para não ficar escondida.
  const antennaX = has("hat") ? 84 : 60;

  return (
    <svg
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      className={cn(animated && "animate-bob", className)}
      role="img"
      aria-label={title ?? "A tua Seed"}
    >
      {kind === "seed" && <SeedBody p={p} />}
      {kind === "fox" && <FoxBody p={p} />}
      {kind === "robot" && <RobotBody p={p} antennaX={antennaX} />}
      {kind === "mushroom" && <MushroomBody p={p} />}
      {kind === "creature" && <CreatureBody p={p} />}

      <Face a={a} mood={mood} fang={kind === "creature"} />

      {has("scarf") && <Scarf {...a.scarf} />}
      {has("glasses") && <Glasses a={a} />}
      {has("headphones") && <Headphones {...a.phones} />}
      {has("hat") && <Hat {...a.hat} />}
      {has("flower") && <Flower {...a.flower} />}

      {mood === "excited" && <Sparkles />}
      {mood === "sleepy" && <SleepyZ />}
    </svg>
  );
}
