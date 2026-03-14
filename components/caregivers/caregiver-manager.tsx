"use client";

import type { FormEvent } from "react";
import { startTransition, useEffect, useState } from "react";
import { HeartHandshake, LoaderCircle, MessageSquareShare, UserPlus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type CaregiverItem = {
  id: string;
  inviteName: string;
  invitePhone: string;
  inviteAge: number;
  relationship?: string | null;
  invitedAt: string;
  status: "PENDING" | "ACTIVE" | "REVOKED" | "BLOCKED";
  inviteExpiresAt?: string | null;
  acceptedAt?: string | null;
  canViewReminders: boolean;
  canViewHistory: boolean;
  canReceiveAlerts: boolean;
  caregiver?: {
    id: string;
    email: string;
    fullName: string;
  } | null;
};

type Payload = {
  items: CaregiverItem[];
  summary: {
    total: number;
    active: number;
    pending: number;
  };
};

type FormState = {
  name: string;
  phone: string;
  age: string;
  relationship: "SPOUSE" | "DAUGHTER" | "SON" | "DOCTOR" | "INSTITUTION";
};

const relationships = [
  { value: "SPOUSE", label: "Spouse" },
  { value: "DAUGHTER", label: "Daughter" },
  { value: "SON", label: "Son" },
  { value: "DOCTOR", label: "Doctor" },
  { value: "INSTITUTION", label: "Institution" }
] as const;

function emptyForm(): FormState {
  return {
    name: "",
    phone: "",
    age: "35",
    relationship: "DAUGHTER"
  };
}

function relationshipLabel(value?: string | null) {
  return relationships.find((item) => item.value === value)?.label ?? "Caregiver";
}

function when(value?: string | null) {
  if (!value) return "Not yet";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function CaregiverManager() {
  const [payload, setPayload] = useState<Payload | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/caregivers", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed to load caregivers");
      setPayload(body.data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load caregivers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/caregivers", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          age: Number(form.age),
          relationship: form.relationship
        })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed to invite caregiver");
      startTransition(() => {
        setOpen(false);
        setForm(emptyForm());
      });
      setMessage("Caregiver invited by SMS");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to invite caregiver");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <section className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-[1.6fr_0.8fr_0.8fr_0.8fr]">
          <Card className="border-pine/10">
            <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/25 via-white to-gold/20">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-pine">Family linking</p>
              <CardTitle className="mt-2 text-2xl">Invite and monitor caregivers</CardTitle>
            </CardHeader>
            <CardContent className="p-5 text-sm leading-6 text-ink/70">
              Add family members or institutions by mobile number, age, and relationship. SMS invitations carry the acceptance link, and active caregivers can monitor medication adherence.
            </CardContent>
          </Card>
          {[
            { label: "Total", value: payload?.summary.total ?? 0 },
            { label: "Active", value: payload?.summary.active ?? 0 },
            { label: "Pending", value: payload?.summary.pending ?? 0 }
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink/45">{item.label}</p>
                <p className="mt-3 text-3xl font-semibold text-ink">{item.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-end">
          <Button className="gap-2" onClick={() => setOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Invite caregiver
          </Button>
        </div>

        {message ? (
          <Card className="border-pine/15 bg-white/85">
            <CardContent className="p-4 text-sm text-ink/75">{message}</CardContent>
          </Card>
        ) : null}

        {loading ? (
          <Card><CardContent className="flex items-center gap-3 p-6 text-sm text-ink/70"><LoaderCircle className="h-4 w-4 animate-spin" />Loading caregivers...</CardContent></Card>
        ) : !payload?.items.length ? (
          <Card><CardContent className="p-6 text-sm text-ink/70">No caregivers linked yet.</CardContent></Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {payload.items.map((item) => (
              <Card key={item.id}>
                <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-gold/10 via-white to-sage/15">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-xl">{item.caregiver?.fullName ?? item.inviteName}</CardTitle>
                      <p className="mt-1 text-sm text-ink/65">{relationshipLabel(item.relationship)} | Age {item.inviteAge}</p>
                    </div>
                    <Badge tone={item.status === "ACTIVE" ? "success" : "warning"}>{item.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">{item.invitePhone}</div>
                    <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">{item.caregiver?.email ?? "Invitation pending"}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={item.canViewReminders ? "info" : "neutral"}>Reminders</Badge>
                    <Badge tone={item.canViewHistory ? "success" : "neutral"}>History</Badge>
                    <Badge tone={item.canReceiveAlerts ? "warning" : "neutral"}>SMS alerts</Badge>
                  </div>
                  <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/75">
                    <p>Invited: {when(item.invitedAt)}</p>
                    <p className="mt-1">Accept by: {when(item.inviteExpiresAt)}</p>
                    <p className="mt-1">Accepted: {when(item.acceptedAt)}</p>
                  </div>
                  <div className="flex items-center justify-between rounded-[20px] border border-dashed border-ink/10 px-4 py-3 text-sm text-ink/70">
                    <span>{item.status === "PENDING" ? "Invitation sent by SMS alert." : "Monitoring medication adherence is active."}</span>
                    {item.status === "PENDING" ? <MessageSquareShare className="h-4 w-4 text-pine" /> : <HeartHandshake className="h-4 w-4 text-pine" />}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {open ? (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-ink/45 px-4 py-6 backdrop-blur-sm">
          <div className="mx-auto max-w-2xl">
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/25 via-white to-gold/20">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-pine">Family linking</p>
                    <CardTitle className="mt-2 text-2xl">Invite caregiver</CardTitle>
                  </div>
                  <Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>
                </div>
              </CardHeader>
              <CardContent className="p-5 sm:p-6">
                <form className="space-y-4" onSubmit={submit}>
                  <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">Name</span><Input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></label>
                  <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">Mobile number</span><Input required value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} /></label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">Age</span><Input required min={18} max={120} type="number" value={form.age} onChange={(event) => setForm((current) => ({ ...current, age: event.target.value }))} /></label>
                    <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">Relationship</span><select className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-pine" value={form.relationship} onChange={(event) => setForm((current) => ({ ...current, relationship: event.target.value as FormState["relationship"] }))}>{relationships.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
                  </div>
                  <div className="rounded-[20px] bg-mist p-4 text-sm text-ink/70">
                    The invite SMS includes a caregiver acceptance link and activates adherence monitoring after acceptance.
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button className="gap-2" disabled={saving} type="submit">{saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}Send invite</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </>
  );
}
