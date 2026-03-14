import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
        tone === "neutral" && "bg-ink/8 text-ink/75",
        tone === "success" && "bg-pine/15 text-pine",
        tone === "warning" && "bg-gold/20 text-gold",
        tone === "danger" && "bg-alert/15 text-alert",
        tone === "info" && "bg-sage/30 text-ink",
        className
      )}
      {...props}
    />
  );
}
