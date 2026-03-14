import { Slot } from "@radix-ui/react-slot";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({
  asChild,
  className,
  variant = "primary",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-pine disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" && "bg-pine text-white hover:bg-pine/90",
        variant === "secondary" &&
          "bg-white text-ink shadow-panel hover:bg-white/90",
        variant === "ghost" && "text-ink hover:bg-white/60",
        className
      )}
      {...props}
    />
  );
}
