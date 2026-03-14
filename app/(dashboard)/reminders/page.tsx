import { BellDot, TimerReset } from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";
import { ListCard } from "@/components/dashboard/list-card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { PushOptIn } from "@/components/notifications/push-opt-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { reminders } from "@/lib/constants/ui-demo";

export default function RemindersPage() {
  return (
    <AppShell
      currentPath="/reminders"
      title="Today’s reminders"
      description="A dedicated mobile checklist for the current day’s reminder queue, with clear controls for confirm taken, skipped, or snooze."
      spotlight="This screen is designed around one-thumb interaction: medication context on top, action buttons pinned inside each card, and escalation timing visible before the deadline."
    >
      <section className="space-y-4">
        <SectionHeading
          eyebrow="Reminder queue"
          title="Actionable reminders"
          description="The queue supports push-first reminder delivery and caregiver escalation after 30 minutes."
        />
        <div className="space-y-4">
          {reminders.map((reminder) => (
            <ListCard
              key={`${reminder.medicine}-${reminder.time}`}
              title={reminder.medicine}
              subtitle={`${reminder.time} · ${reminder.caregiver}`}
              meta={
                <Badge
                  tone={
                    reminder.status.includes("Taken")
                      ? "success"
                      : reminder.status.includes("Snoozed")
                        ? "warning"
                        : "danger"
                  }
                >
                  {reminder.status}
                </Badge>
              }
              footer={
                <div className="grid gap-2 sm:grid-cols-3">
                  <Button>Taken</Button>
                  <Button variant="secondary">Skipped</Button>
                  <Button variant="ghost" className="bg-gold/15 text-ink">
                    Snooze
                  </Button>
                </div>
              }
            />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <PushOptIn />
          <ListCard
            title="Reminder delivery"
            subtitle="Web push and SMS channel hierarchy by plan and urgency."
            meta={<BellDot className="h-5 w-5 text-pine" />}
            footer={<p className="text-sm text-ink/65">Web push is the fastest browser channel. SMS reaches mobile numbers for due reminders and caregiver escalation.</p>}
          />
          <ListCard
            title="Missed-dose escalation"
            subtitle="A hard 30-minute threshold keeps the care loop predictable."
            meta={<TimerReset className="h-5 w-5 text-alert" />}
            footer={<p className="text-sm text-ink/65">Once the threshold passes, caregiver alert jobs and notification records are triggered.</p>}
          />
        </div>
      </section>
    </AppShell>
  );
}
