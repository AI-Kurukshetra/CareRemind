import Link from "next/link";
import { ArrowRight, BellRing, HeartHandshake, ScrollText, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-10 px-4 py-4 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
        <div className="rounded-[36px] border border-white/80 bg-white/85 p-6 shadow-panel sm:p-8 lg:p-10">
          <div className="flex items-center gap-3">
            <Badge tone="success">Healthcare SaaS</Badge>
            <Badge tone="info">Mobile-first</Badge>
          </div>
          <div className="mt-6 max-w-3xl space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-pine">
              CareRemind Platform
            </p>
            <h1 className="font-display text-4xl leading-tight text-ink sm:text-5xl lg:text-6xl">
              Pill reminders, caregiver visibility, and audit-ready medication history.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-ink/70 sm:text-lg">
              A web-based care platform designed for elderly patients, families,
              and institutions. The product experience is centered on daily
              reminders, quick confirmation actions, and clear escalation paths.
            </p>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="h-12 gap-2 px-6">
              <Link href="/login">
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="h-12 px-6">
              <Link href="/register">Create account</Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              "Reminder scheduling",
              "Caregiver monitoring",
              "Medication logs"
            ].map((item) => (
              <div
                key={item}
                className="rounded-[24px] bg-mist px-4 py-4 text-sm font-medium text-ink/75"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[36px] border border-ink/10 bg-ink p-6 text-white shadow-panel sm:p-8">
          <div className="flex items-center justify-between">
            <p className="font-display text-3xl">Today’s care loop</p>
            <Badge className="bg-white/10 text-white" tone="neutral">
              Live demo
            </Badge>
          </div>
          <div className="mt-6 space-y-4">
            {[
              {
                icon: BellRing,
                title: "08:00 AM medication prompt",
                copy: "Patient receives a calm mobile reminder with one-thumb actions."
              },
              {
                icon: HeartHandshake,
                title: "Caregiver visibility",
                copy: "Family members see intake status without navigating complex admin flows."
              },
              {
                icon: ScrollText,
                title: "History and compliance",
                copy: "Every event is logged for later analytics, support, and reporting."
              },
              {
                icon: ShieldCheck,
                title: "Escalation after 30 minutes",
                copy: "Missed confirmations surface urgent alerts through the configured channels."
              }
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-[24px] border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-white/10 p-3">
                      <Icon className="h-5 w-5 text-gold" />
                    </div>
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="mt-1 text-sm leading-6 text-white/70">
                        {item.copy}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Reminder scheduling with missed-dose escalation",
            copy: "Build schedules once and surface action states clearly across phone-sized screens."
          },
          {
            title: "Caregiver invites, monitoring, and history",
            copy: "Role-based visibility for families and caregivers without turning the UI into an admin maze."
          },
          {
            title: "Billing, admin metrics, and integration-ready modules",
            copy: "A clean SaaS shell for payments, monitoring, voice, smartwatch, and pharmacy expansion."
          }
        ].map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-ink/70">
              {item.copy}
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
