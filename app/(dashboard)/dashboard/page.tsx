import { ArrowRight, ShieldCheck } from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";
import { ListCard } from "@/components/dashboard/list-card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { PushOptIn } from "@/components/notifications/push-opt-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { overviewMetrics, reminders } from "@/lib/constants/ui-demo";

export default function DashboardPage() {
  return (
    <AppShell
      currentPath="/dashboard"
      title="Care operations overview"
      description="A mobile-first command center for patients, caregivers, and care teams. Track medication adherence, upcoming reminders, escalation risk, and platform health in one place."
      spotlight="Tonight has two high-priority medication windows. One patient is already snoozed and one caregiver escalation will trigger in 18 minutes if no action is confirmed."
    >
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewMetrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="space-y-4">
        <SectionHeading
          eyebrow="Live queue"
          title="Today’s active reminder stream"
          description="Designed for quick scanning on mobile, with clear states for taken, snoozed, and at-risk reminders."
          action={
            <Button variant="secondary" className="gap-2">
              Open reminders
              <ArrowRight className="h-4 w-4" />
            </Button>
          }
        />
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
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
                  <div className="flex gap-2">
                    <Button className="flex-1">Taken</Button>
                    <Button className="flex-1" variant="secondary">
                      Snooze
                    </Button>
                  </div>
                }
              />
            ))}
          </div>
          <div className="space-y-4">
            <PushOptIn />
            <div className="rounded-[30px] border border-white/70 bg-ink p-6 text-white shadow-panel">
              <Badge className="bg-white/10 text-white" tone="neutral">
                Escalation policy
              </Badge>
              <h3 className="mt-4 font-display text-3xl">
                Missed dose alerts after 30 minutes.
              </h3>
              <p className="mt-3 text-sm leading-6 text-white/75">
                CareRemind notifies caregivers across web push and SMS based on
                urgency. The UI keeps the rule visible so staff know when the care
                loop will escalate.
              </p>
              <div className="mt-6 rounded-[24px] bg-white/10 p-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-gold" />
                  <p className="text-sm font-semibold">Audit-ready workflow</p>
                </div>
                <p className="mt-2 text-sm text-white/70">
                  Every reminder action feeds the history log and admin analytics.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
