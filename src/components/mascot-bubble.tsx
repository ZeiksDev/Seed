import type { ReactNode } from "react";
import { Mascot, type MascotProps } from "./mascot";
import { cn } from "@/lib/cn";

/** A mascote a "falar": avatar pequeno + balão de texto. */
export function MascotBubble({
  seed,
  children,
  size = 56,
  className,
  tone = "white",
}: {
  seed?: MascotProps;
  children: ReactNode;
  size?: number;
  className?: string;
  tone?: "white" | "leaf";
}) {
  return (
    <div className={cn("flex items-end gap-3", className)}>
      <Mascot {...seed} size={size} className="shrink-0" />
      <div
        className={cn(
          "flex-1 rounded-2xl rounded-bl-md px-4 py-3 text-[16px] leading-snug text-ink",
          tone === "white" ? "bg-white shadow-[var(--shadow-card)]" : "bg-leaf-soft",
        )}
      >
        {children}
      </div>
    </div>
  );
}
