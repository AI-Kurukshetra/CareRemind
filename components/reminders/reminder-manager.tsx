"use client";

import { useEffect, useState } from "react";
import {
  BellDot,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MessageSquareShare,
  Smartphone
} from "lucide-react";

import { PushOptIn } from "@/components/notifications/push-opt-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

type ReminderRecord = {
  id: string;
  scheduledFor: string;
  originalScheduledFor: string;
  snoozedUntil?: string | null;
  respondedAt?: string | null;
  confirmationAlertSentAt?: string | null;
  status: ReminderStatus;
  medicine: {
    id: string;
    name: string;
    dosage: string;
    instructions?: string | null;
    notes?: string | null;
  };
  schedule: {
    timezone: string;
    pushEnabled: boolean;
    smsEnabled: boolean;
    confirmationRequired: boolean;
    caregiverConfirmationSms: boolean;
    snoozeMinutes: number;
  };
};

type ReminderPayload = {
  items: ReminderRecord[];
  summary: {
    total: number;
    dueNow: number;
    taken: number;
    skipped: number;
    snoozed: number;
  };
};

function timeLabel(value: string, timezone: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone
  }).format(new Date(value));
}

function dateLabel(value: string, timezone: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone
  }).format(new Date(value));
}

function toneForStatus(status: ReminderStatus) {
  if (status === "TAKEN") return "success" as const;
  if (status === "SNOOZED") return "warning" as const;
  if (status === "SKIPPED" || status === "FAILED" || status === "MISSED") return "danger" as const;
  return "info" as const;
}

function actionDisabled(status: ReminderStatus) {
  return status === "TAKEN" || status === "SKIPPED" || status === "CANCELLED";
}

export function ReminderManager() {
  const [payload, setPayload] = useState<ReminderPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/reminders", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed to load reminders");
      setPayload(body.data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load reminders");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function act(id: string, action: "TAKEN" | "SKIPPED" | "SNOOZED") {
    setActiveId(id);
    setMessage(null);
    try {
      const response = await fetch(`/api/reminders/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed to update reminder");
      setMessage(
        action === "SNOOZED"
          ? "Reminder snoozed"
          : `Reminder marked ${action === "TAKEN" ? "taken" : "skipped"}`
      );
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to update reminder");
    } finally {
      setActiveId(null);
    }
  }

  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.5fr_0.5fr_0.5fr_0.5fr_0.5fr]">
        <Card className="border-pine/10">
          <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/25 via-white to-gold/20">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-pine">Reminder queue</p>
            <CardTitle className="mt-2 text-2xl">Active medicine reminders</CardTitle>
          </CardHeader>
          <CardContent className="p-5 text-sm leading-6 text-ink/70">
            Push notification and SMS alerts are generated from active medicine schedules. Each reminder supports dose confirmation with Taken, Skipped, or Snooze actions, and caregiver SMS after confirmation.
          </CardContent>
        </Card>
        {[
          { label: "Today", value: payload?.summary.total ?? 0 },
          { label: "Due now", value: payload?.summary.dueNow ?? 0 },
          { label: "Taken", value: payload?.summary.taken ?? 0 },
          { label: "Snoozed", value: payload?.summary.snoozed ?? 0 }
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink/45">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold text-ink">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {message ? (
        <Card className="border-pine/15 bg-white/85">
          <CardContent className="p-4 text-sm text-ink/75">{message}</CardContent>
        </Card>
      ) : null}

      {loading ? (
        <Card>
          <CardContent className="flex items-center gap-3 p-6 text-sm text-ink/70">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Loading reminder queue...
          </CardContent>
        </Card>
      ) : !payload?.items.length ? (
        <Card>
          <CardContent className="p-6 text-sm text-ink/70">No reminders generated for today.</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {payload.items.map((item) => (
            <Card key={item.id}>
              <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-gold/10 via-white to-sage/15">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl">{item.medicine.name}</CardTitle>
                    <p className="mt-1 text-sm text-ink/65">{item.medicine.dosage} | {timeLabel(item.scheduledFor, item.schedule.timezone)}</p>
                  </div>
                  <Badge tone={toneForStatus(item.status)}>{item.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">{item.medicine.instructions || "No instructions"}</div>
                  <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">{item.medicine.notes || "No notes"}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={item.schedule.pushEnabled ? "info" : "neutral"}><BellDot className="mr-2 h-3.5 w-3.5" />Push</Badge>
                  <Badge tone={item.schedule.smsEnabled ? "warning" : "neutral"}><Smartphone className="mr-2 h-3.5 w-3.5" />SMS</Badge>
                  <Badge tone={item.schedule.confirmationRequired ? "success" : "neutral"}><CheckCircle2 className="mr-2 h-3.5 w-3.5" />Dose confirmation</Badge>
                  <Badge tone={item.schedule.caregiverConfirmationSms ? "danger" : "neutral"}><MessageSquareShare className="mr-2 h-3.5 w-3.5" />Caregiver SMS</Badge>
                </div>
                <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">
                  <div className="flex items-center gap-2 font-semibold text-ink"><Clock3 className="h-4 w-4 text-pine" />Reminder window</div>
                  <p className="mt-2">Scheduled: {dateLabel(item.originalScheduledFor, item.schedule.timezone)}</p>
                  <p className="mt-1">Snooze default: {item.schedule.snoozeMinutes} minute(s)</p>
                  <p className="mt-1">Current due time: {dateLabel(item.scheduledFor, item.schedule.timezone)}</p>
                  <p className="mt-1">Caregiver SMS: {item.confirmationAlertSentAt ? `sent ${dateLabel(item.confirmationAlertSentAt, item.schedule.timezone)}` : "pending until confirmation"}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <Button disabled={activeId === item.id || actionDisabled(item.status)} onClick={() => void act(item.id, "TAKEN")}>Taken</Button>
                  <Button variant="secondary" disabled={activeId === item.id || actionDisabled(item.status)} onClick={() => void act(item.id, "SKIPPED")}>Skipped</Button>
                  <Button variant="ghost" className="bg-gold/15 text-ink" disabled={activeId === item.id || item.status === "TAKEN" || item.status === "SKIPPED"} onClick={() => void act(item.id, "SNOOZED")}>Snooze</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <PushOptIn />
        <Card>
          <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/25 via-white to-gold/20">
            <CardTitle>Reminder flow</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-5 text-sm text-ink/75">
            <p>1. Active medicine schedules generate the day queue.</p>
            <p>2. Due reminders dispatch push notification and SMS alert using the configured channels.</p>
            <p>3. Patients confirm Taken, Skipped, or Snooze from this queue.</p>
            <p>4. Confirmed reminders send caregiver SMS alerts and write medication logs.</p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
