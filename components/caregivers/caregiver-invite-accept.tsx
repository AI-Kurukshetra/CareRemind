"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HeartHandshake, LoaderCircle, MessageSquareShare } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Invite = {
  patientName: string;
  inviteName: string;
  invitePhone: string;
  inviteAge: number;
  relationship?: string | null;
  inviteExpiresAt?: string | null;
};

export function CaregiverInviteAccept({ token }: { token: string }) {
  const router = useRouter();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    timezone: "UTC"
  });

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const response = await fetch(`/api/caregivers/invites/${token}`, {
          cache: "no-store"
        });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Failed to load invite");
        setInvite(body.data);
        setForm((current) => ({
          ...current,
          fullName: body.data.inviteName
        }));
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Failed to load invite");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/caregivers/invites/${token}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form)
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed to accept invite");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to accept invite");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl gap-6 px-4 py-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/30 via-white to-gold/20">
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">Accept caregiver invite</CardTitle>
              <p className="mt-2 text-sm text-ink/70">
                Complete this invite to start monitoring medication adherence.
              </p>
            </div>
            <Badge tone="info">SMS invite</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-6 sm:p-8">
          {message ? (
            <div className="rounded-[20px] bg-alert/10 p-4 text-sm text-alert">{message}</div>
          ) : null}
          {loading ? (
            <div className="flex items-center gap-3 text-sm text-ink/70">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading invitation...
            </div>
          ) : !invite ? null : (
            <form className="space-y-4" onSubmit={submit}>
              <Input required value={form.fullName} onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))} placeholder="Full name" />
              <Input required type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="Email" />
              <Input required type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} placeholder="Password" />
              <Input value={form.timezone} onChange={(event) => setForm((current) => ({ ...current, timezone: event.target.value }))} placeholder="Timezone" />
              <div className="rounded-[22px] bg-mist p-4 text-sm text-ink/75">
                Mobile number for this invite: <span className="font-semibold text-ink">{invite.invitePhone}</span>
              </div>
              <Button className="h-12 w-full gap-2" disabled={submitting}>
                {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <HeartHandshake className="h-4 w-4" />}
                Accept invite
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
      <div className="rounded-[34px] border border-white/80 bg-ink p-6 text-white shadow-panel lg:p-10">
        <Badge className="bg-white/10 text-white" tone="neutral">
          Family linking
        </Badge>
        <h1 className="mt-5 font-display text-4xl">Join the care loop.</h1>
        {invite ? (
          <>
            <p className="mt-3 text-sm leading-7 text-white/75">
              {invite.patientName} invited {invite.inviteName} to join as {invite.relationship?.toLowerCase() ?? "caregiver"}.
            </p>
            <div className="mt-8 space-y-4">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <MessageSquareShare className="h-5 w-5 text-gold" />
                  <p className="font-semibold">Invitation details</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  Age {invite.inviteAge}, mobile {invite.invitePhone}, expires {invite.inviteExpiresAt ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(invite.inviteExpiresAt)) : "soon"}.
                </p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <HeartHandshake className="h-5 w-5 text-gold" />
                  <p className="font-semibold">After acceptance</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  You will be linked to reminders and medication adherence monitoring for this patient.
                </p>
              </div>
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm leading-7 text-white/75">
            Invitation details will appear here once the token is loaded.
          </p>
        )}
      </div>
    </main>
  );
}
