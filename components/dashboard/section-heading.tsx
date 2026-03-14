import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-pine">
          {eyebrow}
        </p>
        <div className="space-y-1">
          <h2 className="font-display text-3xl text-ink">{title}</h2>
          <p className="max-w-2xl text-sm text-ink/70">{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
