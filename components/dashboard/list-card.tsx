import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

export function ListCard({
  title,
  subtitle,
  meta,
  footer
}: {
  title: string;
  subtitle: string;
  meta?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-base font-semibold text-ink">{title}</p>
            <p className="mt-1 text-sm text-ink/70">{subtitle}</p>
          </div>
          {meta}
        </div>
        {footer}
      </CardContent>
    </Card>
  );
}
