import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[120px] w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none ring-0 transition focus:border-pine",
        className
      )}
      {...props}
    />
  );
}
