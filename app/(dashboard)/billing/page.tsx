import { CreditCard, Sparkles } from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";
import { ListCard } from "@/components/dashboard/list-card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { billingPlans } from "@/lib/constants/ui-demo";

export default function BillingPage() {
  return (
    <AppShell
      currentPath="/billing"
      title="Plans and payments"
      description="A role-aware billing surface for individuals, premium caregiver plans, and institution operations."
      spotlight="The pricing UI is designed for quick comparison on mobile. Feature summaries come before detail pages so families can choose without heavy navigation."
    >
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Current plan" value="Premium" delta="Active" tone="success" />
        <MetricCard label="Monthly spend" value="$3.99" delta="Auto-renew" tone="info" />
        <MetricCard label="Caregiver seats" value="3/5" delta="2 open" tone="warning" />
        <MetricCard label="SMS bundle" value="On" delta="Premium feature" tone="success" />
      </section>
      <section className="space-y-4">
        <SectionHeading
          eyebrow="Subscription tiers"
          title="Choose the operating model"
          description="Plans line up to the backend subscription entities and feature-gating rules."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {billingPlans.map((plan, index) => (
            <div
              key={plan.name}
              className="rounded-[30px] border border-white/75 bg-white/90 p-6 shadow-panel"
            >
              <div className="flex items-center justify-between">
                <Badge tone={index === 1 ? "success" : "neutral"}>
                  {index === 1 ? "Most used" : "Plan"}
                </Badge>
                {index === 1 ? (
                  <Sparkles className="h-4 w-4 text-gold" />
                ) : (
                  <CreditCard className="h-4 w-4 text-ink/50" />
                )}
              </div>
              <h3 className="mt-4 font-display text-3xl">{plan.name}</h3>
              <p className="mt-2 text-4xl font-semibold text-ink">{plan.price}</p>
              <p className="mt-3 text-sm leading-6 text-ink/70">
                {plan.description}
              </p>
              <Button className="mt-6 w-full" variant={index === 1 ? "primary" : "secondary"}>
                {index === 1 ? "Upgrade to Premium" : "Select plan"}
              </Button>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
