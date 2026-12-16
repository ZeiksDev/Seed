import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";

// ---------- Botões ----------
type ButtonVariant = "primary" | "secondary" | "dark" | "ghost" | "danger";
type ButtonSize = "lg" | "md" | "sm";

// `motion-press` (globals.css) dá a resposta ao toque: escala ligeira + transição de cores,
// desligada com "reduzir movimento".
const buttonBase =
  "motion-press inline-flex items-center justify-center gap-2 font-semibold select-none disabled:opacity-50 disabled:pointer-events-none aria-disabled:opacity-50 aria-disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";
const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-leaf text-white hover:bg-leaf-dark",
  secondary: "bg-white text-ink border border-line hover:bg-cream-dark/40",
  dark: "bg-ink text-white hover:bg-ink-soft",
  ghost: "bg-transparent text-leaf hover:bg-leaf-mist",
  danger: "bg-white text-red-700 border border-red-200 hover:bg-red-50",
};
// Altura, padding, raio e tipo vêm sempre do `size` (nunca de classes em `className`: `cn()` só
// junta classes, por isso `h-14` ao lado de `h-11` não garante qual ganha). Alvos ≥ 44 px em lg/md.
const buttonSizes: Record<ButtonSize, string> = {
  lg: "h-14 px-6 rounded-2xl text-[17px]",
  md: "h-11 px-5 rounded-xl text-[15px]",
  sm: "h-9 px-3.5 rounded-full text-[14px]",
};

type ButtonOptions = {
  /** Ocupa a largura toda. Por omissão só o tamanho `lg` (botão principal do ecrã). */
  fullWidth?: boolean;
};

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "lg",
  className?: string,
  { fullWidth = size === "lg" }: ButtonOptions = {},
) {
  return cn(buttonBase, buttonVariants[variant], buttonSizes[size], fullWidth && "w-full", className);
}

type ButtonProps = { variant?: ButtonVariant; size?: ButtonSize } & ButtonOptions;

export function Button({ variant = "primary", size = "lg", fullWidth, className, ...props }: ComponentProps<"button"> & ButtonProps) {
  return <button className={buttonClass(variant, size, className, { fullWidth })} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "lg",
  fullWidth,
  className,
  ...props
}: ComponentProps<typeof Link> & ButtonProps) {
  return <Link className={buttonClass(variant, size, className, { fullWidth })} {...props} />;
}

// ---------- Chips (pills selecionáveis) ----------
// O tamanho é uma variante (e não classes extra em `className`): `cn()` só junta classes, por isso
// passar `h-9` ao lado de `h-11` não garante qual ganha — depende da ordem no CSS do Tailwind.
type ChipSize = "lg" | "md" | "sm";
const chipSizes: Record<ChipSize, string> = {
  lg: "h-11 px-4 text-[15px]",
  md: "h-10 px-3.5 text-[14px]",
  sm: "h-9 px-2.5 text-[14px]",
};

export function chipClass(selected: boolean, className?: string, { size = "lg" }: { size?: ChipSize } = {}) {
  return cn(
    "motion-press inline-flex items-center gap-1.5 rounded-full border font-medium select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:opacity-50 disabled:pointer-events-none",
    chipSizes[size],
    selected ? "bg-leaf border-leaf text-white" : "bg-white border-line text-ink hover:border-leaf/40",
    className,
  );
}

export function Chip({
  selected = false,
  size = "lg",
  className,
  ...props
}: ComponentProps<"button"> & { selected?: boolean; size?: ChipSize }) {
  return <button type="button" aria-pressed={selected} className={chipClass(selected, className, { size })} {...props} />;
}

// ---------- Cartões ----------
type Tint = "white" | "sun" | "lilac" | "sky" | "peach" | "leaf" | "pink" | "teal" | "green";
const tints: Record<Tint, string> = {
  white: "bg-white",
  sun: "bg-sun",
  lilac: "bg-lilac",
  sky: "bg-sky",
  peach: "bg-peach",
  leaf: "bg-leaf-soft",
  pink: "bg-pink",
  teal: "bg-teal",
  green: "bg-leaf text-white",
};

// Padding como variante (pela mesma razão dos botões). `md` cresce um pouco em desktop.
type CardPadding = "none" | "sm" | "md" | "lg";
const cardPaddings: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 lg:p-6",
  lg: "p-6 lg:p-7",
};

type CardOptions = {
  tint?: Tint;
  shadow?: boolean;
  padding?: CardPadding;
  /**
   * Cartão clicável (ex.: dentro de um <Link> ou como <Link> via `cardClass`): sobe ligeiramente ao
   * passar o rato, responde ao toque e mostra anel de foco. Sem movimento com "reduzir movimento".
   */
  interactive?: boolean;
};

/**
 * Classes de cartão para usar noutros elementos. Num <Link>, junta o `display` em `className`
 * (ex.: `<Link className={cardClass({ interactive: true }, "block")}>`).
 */
export function cardClass({ tint = "white", shadow = true, padding = "md", interactive = false }: CardOptions = {}, className?: string) {
  return cn(
    "rounded-[var(--radius-card)]",
    cardPaddings[padding],
    tints[tint],
    shadow && tint === "white" && "shadow-[var(--shadow-card)]",
    interactive && "motion-lift cursor-pointer",
    className,
  );
}

export function Card({ tint, shadow, padding, interactive, className, ...props }: ComponentProps<"div"> & CardOptions) {
  return <div className={cardClass({ tint, shadow, padding, interactive }, className)} {...props} />;
}

export function tintClass(tint: string) {
  return tints[(tint in tints ? tint : "white") as Tint];
}

// ---------- Etiquetas ----------
const badgeTones = {
  leaf: "bg-leaf-soft text-leaf",
  sun: "bg-sun text-sun-ink",
  lilac: "bg-lilac text-lilac-ink",
  sky: "bg-sky text-sky-ink",
  peach: "bg-peach text-peach-ink",
  muted: "bg-cream-dark text-muted",
} as const;

const badgeSizes = {
  md: "px-3 py-1 text-caption",
  sm: "px-2.5 py-0.5 text-[12px] leading-[1.35]",
} as const;

export function Badge({
  tone = "leaf",
  size = "md",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof badgeTones; size?: keyof typeof badgeSizes }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap", badgeSizes[size], badgeTones[tone], className)}
      {...props}
    />
  );
}

// ---------- Progresso ----------
export function ProgressBar({ value, tone = "leaf", className }: { value: number; tone?: "leaf" | "sky"; className?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("h-2 w-full rounded-full bg-cream-dark overflow-hidden", className)}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-[var(--motion-slow)] ease-[var(--motion-ease-out)]",
          tone === "leaf" ? "bg-leaf" : "bg-[#7fb0e6]",
        )}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

// ---------- Navegação ----------
export function BackButton({ href, label = "Voltar" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="motion-press inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-ink shadow-[var(--shadow-card)] hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
    >
      <ArrowLeft className="size-5" />
    </Link>
  );
}

/** Barra de topo dos ecrãs de foco. Com `heading`, o título é o <h1> do ecrã (quando não há PageTitle). */
export function TopBar({ back, title, right, heading }: { back?: string; title?: ReactNode; right?: ReactNode; heading?: boolean }) {
  const TitleTag = heading ? "h1" : "div";
  return (
    <div className="flex min-h-16 items-center gap-3 pt-4 pb-2">
      {back && <BackButton href={back} />}
      {title && <TitleTag className="min-w-0 flex-1 truncate text-small font-semibold text-muted">{title}</TitleTag>}
      {!title && <div className="flex-1" />}
      {right}
    </div>
  );
}

/*
 * Escala tipográfica (tokens em globals.css):
 *   h1 do ecrã  → PageTitle   (text-display, 30 → 36 px, bold)
 *   h2 secção   → SectionTitle (text-title, 18 → 20 px, bold)
 *   h3 cartão   → text-heading (17 px, semibold/bold)
 *   texto       → text-body (16 px) · secundário text-small (15 px) · legendas text-caption (13 px)
 * Ritmo vertical: título de página 24–32 px abaixo; secções 32 px acima e 12 px abaixo.
 */

/**
 * Título do ecrã (<h1>). O espaço acima é padding (pt-2), por isso um `className="mt-6"` soma-se
 * em vez de competir com uma margem base.
 */
export function PageTitle({ children, subtitle, className }: { children: ReactNode; subtitle?: ReactNode; className?: string }) {
  return (
    <div className={cn("pt-2 mb-6 lg:mb-8", className)}>
      <h1 className="text-display font-bold text-ink">{children}</h1>
      {subtitle && <p className="mt-2 text-lead text-muted">{subtitle}</p>}
    </div>
  );
}

/**
 * Título de secção (<h2>) com ação opcional à direita. `flush` tira o espaço de cima (ex.: primeira
 * secção logo a seguir ao título, ou dentro de um cartão).
 */
export function SectionTitle({
  children,
  action,
  className,
  flush = false,
  id,
}: {
  children: ReactNode;
  action?: ReactNode;
  className?: string;
  flush?: boolean;
  id?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", !flush && "mt-8", className)}>
      <h2 id={id} className="min-w-0 text-title font-bold text-ink">
        {children}
      </h2>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mb-2 text-small font-semibold text-muted", className)}>{children}</div>;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("text-caption font-bold tracking-wide text-muted uppercase", className)}>{children}</div>;
}

// ---------- Formulários ----------
export const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 h-14 text-[16px] text-ink placeholder:text-muted/70 outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20";
export const textareaClass =
  "w-full rounded-2xl border border-line bg-white p-4 text-[16px] text-ink placeholder:text-muted/70 outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20 resize-none";

/**
 * Campo com rótulo. Por omissão o <label> envolve o controlo. Com `htmlFor`, o rótulo fica separado
 * e aponta para o `id` do controlo — usa isto quando o campo tem outros botões dentro (ex.: mostrar
 * palavra-passe), para que o texto desses botões não entre no nome acessível do campo.
 */
export function Field({ label, error, children, htmlFor }: { label: string; error?: string; children: ReactNode; htmlFor?: string }) {
  const labelText = <span className="mb-1.5 block text-small font-semibold text-ink-soft">{label}</span>;
  const errorText = error && (
    <span id={htmlFor ? `${htmlFor}-erro` : undefined} className="block mt-1.5 text-sm text-red-700">
      {error}
    </span>
  );
  if (htmlFor) {
    return (
      <div className="block mb-4">
        <label htmlFor={htmlFor}>{labelText}</label>
        {children}
        {errorText}
      </div>
    );
  }
  return (
    <label className="block mb-4">
      {labelText}
      {children}
      {errorText}
    </label>
  );
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 mb-4">
      {message}
    </div>
  );
}

// ---------- Avatar ----------
const avatarTones: Record<string, string> = {
  peach: "bg-peach text-peach-ink",
  blue: "bg-sky text-sky-ink",
  purple: "bg-lilac text-lilac-ink",
  yellow: "bg-sun text-sun-ink",
  green: "bg-leaf-soft text-leaf",
};

export function Avatar({ name, color = "peach", size = 48, className }: { name: string; color?: string; size?: number; className?: string }) {
  const letter = (name.trim()[0] ?? "?").toUpperCase();
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-bold", avatarTones[color] ?? avatarTones.peach, className)}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden
    >
      {letter}
    </span>
  );
}

// ---------- Estado vazio ----------
export function EmptyState({
  emoji = "🌱",
  title,
  children,
  action,
}: {
  emoji?: string;
  title: string;
  children?: ReactNode;
  /** Próximo passo (ex.: um ButtonLink `md`). */
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-white/50 px-5 py-7 text-center">
      <div className="mb-2 text-3xl" aria-hidden>
        {emoji}
      </div>
      <div className="text-heading font-semibold text-ink">{title}</div>
      {children && <div className="mx-auto mt-1 max-w-sm text-small text-muted">{children}</div>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

// ---------- Carregamento ----------
/**
 * Bloco de esqueleto (só forma, sem conteúdo falso). Decorativo: quem o usa deve ter um
 * `role="status"` com texto para leitores de ecrã (ver `LoadingRegion`).
 */
const skeletonShapes = {
  line: "rounded-lg",
  block: "rounded-2xl",
  card: "rounded-[var(--radius-card)]",
  circle: "rounded-full",
} as const;
const skeletonTones = {
  cream: "bg-cream-dark",
  soft: "bg-cream-dark/60",
  white: "bg-white/80",
} as const;

export function Skeleton({
  shape = "line",
  tone = "cream",
  className,
}: {
  shape?: keyof typeof skeletonShapes;
  tone?: keyof typeof skeletonTones;
  /** Só tamanho/posição (ex.: "h-4 w-32"); forma e cor vêm de `shape` e `tone`. */
  className?: string;
}) {
  return <div aria-hidden className={cn("motion-skeleton", skeletonShapes[shape], skeletonTones[tone], className)} />;
}

/** Região de carregamento acessível: anuncia "A carregar…" e mostra os esqueletos passados. */
export function LoadingRegion({ children, label = "A carregar…", className }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
