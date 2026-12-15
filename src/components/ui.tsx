import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";

// ---------- Botões ----------
type ButtonVariant = "primary" | "secondary" | "dark" | "ghost" | "danger";
type ButtonSize = "lg" | "md" | "sm";

const buttonBase =
  "inline-flex items-center justify-center gap-2 font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";
const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-leaf text-white hover:bg-leaf-dark",
  secondary: "bg-white text-ink border border-line hover:bg-cream-dark/40",
  dark: "bg-ink text-white hover:bg-ink-soft",
  ghost: "bg-transparent text-leaf hover:bg-leaf-mist",
  danger: "bg-white text-red-700 border border-red-200 hover:bg-red-50",
};
const buttonSizes: Record<ButtonSize, string> = {
  lg: "h-14 px-6 rounded-2xl text-[17px] w-full",
  md: "h-11 px-5 rounded-xl text-[15px]",
  sm: "h-9 px-3.5 rounded-full text-sm",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "lg", className?: string) {
  return cn(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

export function Button({
  variant = "primary",
  size = "lg",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "lg",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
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
    "inline-flex items-center gap-1.5 rounded-full border font-medium transition select-none",
    chipSizes[size],
    selected ? "bg-leaf border-leaf text-white" : "bg-white border-line text-ink hover:border-leaf/40",
    className,
  );
}

export function Chip({
  selected = false,
  className,
  ...props
}: ComponentProps<"button"> & { selected?: boolean }) {
  return <button type="button" aria-pressed={selected} className={chipClass(selected, className)} {...props} />;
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

export function Card({
  tint = "white",
  className,
  shadow = true,
  ...props
}: ComponentProps<"div"> & { tint?: Tint; shadow?: boolean }) {
  return (
    <div
      className={cn("rounded-[var(--radius-card)] p-5", tints[tint], shadow && tint === "white" && "shadow-[var(--shadow-card)]", className)}
      {...props}
    />
  );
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

export function Badge({
  tone = "leaf",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof badgeTones }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-[13px] font-semibold whitespace-nowrap", badgeTones[tone], className)}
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
      <div className={cn("h-full rounded-full transition-all", tone === "leaf" ? "bg-leaf" : "bg-[#7fb0e6]")} style={{ width: `${v}%` }} />
    </div>
  );
}

// ---------- Navegação ----------
export function BackButton({ href, label = "Voltar" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-[var(--shadow-card)] text-ink hover:bg-cream-dark/40"
    >
      <ArrowLeft className="size-5" />
    </Link>
  );
}

/** Barra de topo dos ecrãs de foco. Com `heading`, o título é o <h1> do ecrã (quando não há PageTitle). */
export function TopBar({ back, title, right, heading }: { back?: string; title?: ReactNode; right?: ReactNode; heading?: boolean }) {
  const TitleTag = heading ? "h1" : "div";
  return (
    <div className="flex items-center gap-3 pt-4 pb-2">
      {back && <BackButton href={back} />}
      {title && <TitleTag className="flex-1 min-w-0 text-[15px] font-semibold text-muted truncate">{title}</TitleTag>}
      {!title && <div className="flex-1" />}
      {right}
    </div>
  );
}

export function PageTitle({ children, subtitle, className }: { children: ReactNode; subtitle?: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-2 mb-5", className)}>
      <h1 className="text-[32px] leading-[1.12] font-bold tracking-tight text-ink">{children}</h1>
      {subtitle && <p className="mt-2 text-[16px] text-muted leading-snug">{subtitle}</p>}
    </div>
  );
}

export function SectionTitle({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between mt-7 mb-3", className)}>
      <h2 className="text-[18px] font-bold text-ink">{children}</h2>
      {action}
    </div>
  );
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("text-[15px] font-semibold text-muted mb-2", className)}>{children}</div>;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("text-[13px] font-bold tracking-wide uppercase text-muted", className)}>{children}</div>;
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
  const labelText = <span className="block text-[15px] font-semibold text-ink-soft mb-1.5">{label}</span>;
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
export function EmptyState({ emoji = "🌱", title, children }: { emoji?: string; title: string; children?: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-white/50 p-6 text-center">
      <div className="text-3xl mb-2" aria-hidden>
        {emoji}
      </div>
      <div className="font-semibold text-ink">{title}</div>
      {children && <div className="mt-1 text-[15px] text-muted">{children}</div>}
    </div>
  );
}
