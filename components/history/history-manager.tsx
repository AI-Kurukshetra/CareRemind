"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, LoaderCircle, ScrollText, Siren, Users } from "lucide-react";

import { SectionHeading } from "@/components/dashboard/section-heading";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ListCard } from "@/components/dashboard/list-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ReminderStatus =
  | "PENDING"
  | "QUEUED"
  | "SENT"
  | "TAKEN"
  | "SKIPPED"
  | "SNOOZED"
  | "MISSED"
  | "CANCELLED"
  | "FAILED";

type HistoryPayload = {
  patient: {
    id: string;
    fullName: string;
    timezone: string;
  };
  viewer: {
    id: string;
    role: "PATIENT" | "CAREGIVER" | "ADMIN" | "INSTITUTION";
    relationship?: string | null;
  };
  summary: {
    todaysMedications: number;
    missedDoses: number;
    medicationHistory: number;
  };
  todayMedications: Array<{
    id: string;
    scheduledFor: string;
    status: ReminderStatus;
    respondedAt?: string | null;
    medicine: {
      name: string;
      dosage: string;
      instructions?: string | null;
    };
  }>;
  missedDoses: Array<{
    id: string;
    createdAt: string;
    status: "MISSED";
    medicine: {
      name: string;
      dosage: string;
    };
    reminder: {
      originalScheduledFor: string;
    };
  }>;
  medicationHistory: Array<{
    id: string;
    createdAt: string;
    status: "TAKEN" | "SKIPPED" | "SNOOZED" | "MISSED";
    note?: string | null;
    medicine: {
      name: string;
      dosage: string;
    };
    actionBy: {
      fullName: string;
      role: string;
    };
  }>;
};

function toneForStatus(status: string) {
  if (status === "TAKEN") return "success" as const;
  if (status === "SNOOZED") return "warning" as const;
  if (status === "MISSED" || status === "SKIPPED") return "danger" as const;
  return "info" as const;
}

function formatDate(value: string, timezone: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone
  }).format(new Date(value));
}

export function HistoryManager() {
  const [payload, setPayload] = useState<HistoryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/history", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed to load history");
      setPayload(body.data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="space-y-6">
      {payload ? (
        <Card className="border-pine/10">
          <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/25 via-white to-gold/20">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-pine">Family dashboard</p>
                <CardTitle className="mt-2 text-2xl">{payload.patient.fullName}</CardTitle>
              </div>
              <Badge tone="info">
                {payload.viewer.role === "CAREGIVER"
                  ? payload.viewer.relationship || "Family access"
                  : "Patient view"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-5 text-sm leading-6 text-ink/70">
            This dashboard groups today&apos;s medications, missed doses, and the medication history feed in one caregiver-friendly screen.
          </CardContent>
        </Card>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Today's medications"
          value={String(payload?.summary.todaysMedications ?? 0)}
          delta="Live queue"
          tone="info"
        />
        <MetricCard
          label="Missed doses"
          value={String(payload?.summary.missedDoses ?? 0)}
          delta="Needs follow-up"
          tone="danger"
        />
        <MetricCard
          label="Medication history"
          value={String(payload?.summary.medicationHistory ?? 0)}
          delta="Recent actions"
          tone="success"
        />
      </section>

      {message ? (
        <Card className="border-pine/15 bg-white/85">
          <CardContent className="p-4 text-sm text-ink/75">{message}</CardContent>
        </Card>
      ) : null}

      {loading ? (
        <Card>
          <CardContent className="flex items-center gap-3 p-6 text-sm text-ink/70">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Loading family history dashboard...
          </CardContent>
        </Card>
      ) : payload ? (
        <>
          <section className="space-y-4">
            <SectionHeading
              eyebrow="Today"
              title="Today's medications"
              description="Current medication windows for the linked patient, including due state and last response."
            />
            {payload.todayMedications.length ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {payload.todayMedications.map((item) => (
                  <ListCard
                    key={item.id}
                    title={item.medicine.name}
                    subtitle={`${item.medicine.dosage} | ${formatDate(item.scheduledFor, payload.patient.timezone)}`}
                    meta={<Badge tone={toneForStatus(item.status)}>{item.status}</Badge>}
                    footer={
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm text-ink/65">
                          {item.medicine.instructions || "No instructions"}
                        </p>
                        <CheckCircle2 className="h-5 w-5 text-pine" />
                      </div>
                    }
                  />
                ))}
              </div>
            ) : (
              <Card><CardContent className="p-6 text-sm text-ink/70">No medications scheduled for today.</CardContent></Card>
            )}
          </section>

          <section className="space-y-4">
            <SectionHeading
              eyebrow="Risk"
              title="Missed doses"
              description="The most recent missed medication events for caregiver follow-up."
            />
            {payload.missedDoses.length ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {payload.missedDoses.map((item) => (
                  <ListCard
                    key={item.id}
                    title={item.medicine.name}
                    subtitle={`${formatDate(item.reminder.originalScheduledFor, payload.patient.timezone)} | ${item.medicine.dosage}`}
                    meta={<Badge tone="danger">MISSED</Badge>}
                    footer={
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm text-ink/65">
                          Logged {formatDate(item.createdAt, payload.patient.timezone)}
                        </p>
                        <Siren className="h-5 w-5 text-alert" />
                      </div>
                    }
                  />
                ))}
              </div>
            ) : (
              <Card><CardContent className="p-6 text-sm text-ink/70">No missed doses found in recent history.</CardContent></Card>
            )}
          </section>

          <section className="space-y-4">
            <SectionHeading
              eyebrow="Timeline"
              title="Medication history"
              description="Every medication action is logged with actor context for patient and family review."
            />
            {payload.medicationHistory.length ? (
              <div className="space-y-4">
                {payload.medicationHistory.map((item) => (
                  <ListCard
                    key={item.id}
                    title={item.medicine.name}
                    subtitle={`${formatDate(item.createdAt, payload.patient.timezone)} | ${item.medicine.dosage}`}
                    meta={
                      <div className="flex items-center gap-2">
                        <ScrollText className="h-4 w-4 text-pine" />
                        <Badge tone={toneForStatus(item.status)}>{item.status}</Badge>
                      </div>
                    }
                    footer={
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm text-ink/65">
                          {item.actionBy.fullName} ({item.actionBy.role}){item.note ? ` | ${item.note}` : ""}
                        </p>
                        <Users className="h-5 w-5 text-pine" />
                      </div>
                    }
                  />
                ))}
              </div>
            ) : (
              <Card><CardContent className="p-6 text-sm text-ink/70">No medication actions logged yet.</CardContent></Card>
            )}
          </section>
        </>
      ) : null}
    </section>
  );
}
