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

/** Mistura uma cor hex com branco (amount 0..1). */
function lighten(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

function darken(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const mix = (c: number) => Math.round(c * (1 - amount));
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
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
  const base = seedHex(color, customColor);
  const belly = lighten(base, 0.35);
  const dark = darken(base, 0.28);
  const has = (a: string) => accessories.includes(a);

  return (
    <svg
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      className={cn(animated && "animate-bob", className)}
      role="img"
      aria-label={title ?? "A tua Seed"}
    >
      {/* Topo específico de cada personagem */}
      {character === "seed" && (
        <g>
          <rect x="58" y="6" width="4" height="22" rx="2" fill={dark} />
          <path d="M60 22 C 48 10, 34 14, 32 22 C 42 28, 54 28, 60 22 Z" fill={darken(base, 0.12)} />
          <path d="M60 22 C 72 10, 86 14, 88 22 C 78 28, 66 28, 60 22 Z" fill={darken(base, 0.12)} />
        </g>
      )}
      {character === "fox" && (
        <g>
          <path d="M28 40 L 34 8 L 52 30 Z" fill={base} />
          <path d="M92 40 L 86 8 L 68 30 Z" fill={base} />
          <path d="M34 30 L 36 16 L 46 28 Z" fill={belly} />
          <path d="M86 30 L 84 16 L 74 28 Z" fill={belly} />
        </g>
      )}
      {character === "robot" && (
        <g>
          <rect x="58" y="8" width="4" height="18" fill={dark} />
          <circle cx="60" cy="8" r="6" fill="#f0a45a" />
        </g>
      )}
      {character === "creature" && (
        <g>
          <path d="M36 34 C 30 18, 38 10, 44 14 C 44 22, 44 28, 46 32 Z" fill={dark} />
          <path d="M84 34 C 90 18, 82 10, 76 14 C 76 22, 76 28, 74 32 Z" fill={dark} />
        </g>
      )}

      {/* Corpo */}
      {character === "robot" ? (
        <rect x="22" y="26" width="76" height="92" rx="22" fill={base} />
      ) : character === "mushroom" ? (
        <g>
          <rect x="30" y="56" width="60" height="64" rx="28" fill="#f6ecd9" />
          <path d="M14 62 C 14 22, 106 22, 106 62 C 106 70, 14 70, 14 62 Z" fill={base} />
          <circle cx="40" cy="44" r="7" fill="white" opacity="0.9" />
          <circle cx="70" cy="36" r="5" fill="white" opacity="0.9" />
          <circle cx="86" cy="52" r="6" fill="white" opacity="0.9" />
        </g>
      ) : (
        <ellipse cx="60" cy="74" rx="42" ry="48" fill={base} />
      )}

      {/* Barriga */}
      {character !== "mushroom" && <ellipse cx="60" cy="98" rx="26" ry="18" fill={belly} />}

      {/* Rosto */}
      {(() => {
        const eyeY = character === "mushroom" ? 82 : 66;
        const mouthY = eyeY + 12;
        return (
          <g>
            {mood === "sleepy" ? (
              <>
                <path d={`M42 ${eyeY} q 5 4 10 0`} stroke="#1d2a21" strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d={`M68 ${eyeY} q 5 4 10 0`} stroke="#1d2a21" strokeWidth="3" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx="47" cy={eyeY} rx="5" ry="6.5" fill="#1d2a21" />
                <ellipse cx="73" cy={eyeY} rx="5" ry="6.5" fill="#1d2a21" />
                <circle cx="48.5" cy={eyeY - 2.5} r="1.8" fill="white" />
                <circle cx="74.5" cy={eyeY - 2.5} r="1.8" fill="white" />
              </>
            )}
            <ellipse cx="36" cy={eyeY + 9} rx="6" ry="3.5" fill="#e8a7a0" opacity="0.75" />
            <ellipse cx="84" cy={eyeY + 9} rx="6" ry="3.5" fill="#e8a7a0" opacity="0.75" />
            {mood === "excited" ? (
              <path d={`M51 ${mouthY - 2} q 9 12 18 0 z`} fill="#1d2a21" />
            ) : (
              <path d={`M52 ${mouthY - 2} q 8 7 16 0`} stroke="#1d2a21" strokeWidth="3" fill="none" strokeLinecap="round" />
            )}
          </g>
        );
      })()}

      {/* Acessórios */}
      {has("glasses") && (
        <g stroke="#1d2a21" strokeWidth="2.5" fill="none">
          <circle cx="47" cy={character === "mushroom" ? 82 : 66} r="9" />
          <circle cx="73" cy={character === "mushroom" ? 82 : 66} r="9" />
          <path d={`M56 ${character === "mushroom" ? 82 : 66} h 8`} />
        </g>
      )}
      {has("scarf") && (
        <g>
          <path d="M26 92 C 46 102, 74 102, 94 92 L 94 100 C 74 110, 46 110, 26 100 Z" fill="#d9453b" />
          <rect x="78" y="98" width="9" height="20" rx="3" fill="#c23a31" />
        </g>
      )}
      {has("hat") && (
        <g>
          <rect x="38" y="22" width="44" height="6" rx="3" fill="#1d2a21" />
          <rect x="46" y="2" width="28" height="22" rx="4" fill="#1d2a21" />
          <rect x="46" y="16" width="28" height="4" fill="#d9453b" />
        </g>
      )}
      {has("flower") && (
        <g transform="translate(92 40)">
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-6" rx="4" ry="6" fill="#ffd34d" transform={`rotate(${r})`} />
          ))}
          <circle r="3.5" fill="#f08a24" />
        </g>
      )}
      {has("headphones") && (
        <g>
          <path d="M20 66 C 20 20, 100 20, 100 66" stroke="#1d2a21" strokeWidth="5" fill="none" />
          <rect x="12" y="58" width="14" height="22" rx="6" fill="#1d2a21" />
          <rect x="94" y="58" width="14" height="22" rx="6" fill="#1d2a21" />
        </g>
      )}
    </svg>
  );
}
