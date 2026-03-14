import { ScrollText } from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";
import { ListCard } from "@/components/dashboard/list-card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { historyItems } from "@/lib/constants/ui-demo";

export default function HistoryPage() {
  return (
    <AppShell
      currentPath="/history"
      title="Medication history"
      description="A clean event timeline for taken, skipped, snoozed, and missed actions, suitable for caregiver review and future analytics."
      spotlight="History is presented as a legible feed, not a dense table. On mobile, that reduces scanning effort and keeps the care story obvious."
    >
      <section className="space-y-4">
        <SectionHeading
          eyebrow="Timeline"
          title="Action log"
          description="Every reminder action becomes part of an append-only history stream."
        />
        <div className="space-y-4">
          {historyItems.map((item) => (
            <ListCard
              key={`${item.medicine}-${item.time}`}
              title={item.medicine}
              subtitle={`${item.time} · ${item.action}`}
              meta={
                <div className="flex items-center gap-2">
                  <ScrollText className="h-4 w-4 text-pine" />
                  <Badge tone="info">Logged</Badge>
                </div>
              }
            />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
