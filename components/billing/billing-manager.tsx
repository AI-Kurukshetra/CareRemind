"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { CreditCard, Landmark, LoaderCircle, MailCheck, QrCode, Sparkles } from "lucide-react";

import { MetricCard } from "@/components/dashboard/metric-card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type PlanCode = "FREE" | "PREMIUM" | "INSTITUTION";
type PaymentMethodType = "CARD" | "UPI" | "BANK_TRANSFER";

type BillingPayload = {
  currentPlan: {
    code: PlanCode;
    name: string;
    priceMonthly: string;
    caregiverLimit: number;
    smsEnabled: boolean;
  } | null;
  currentSubscription: {
    status: string;
  } | null;
  recentPayments: Array<{
    id: string;
    amount: string;
    createdAt: string;
    status: string;
    methodLabel?: string | null;
  }>;
  plans: Array<{
    id: string;
    code: PlanCode;
    name: string;
    description?: string | null;
    priceMonthly: string;
    caregiverLimit: number;
    smsEnabled: boolean;
    analyticsEnabled: boolean;
    institutionEnabled: boolean;
  }>;
};

function priceLabel(value: string) {
  const amount = Number(value);
  return amount === 0 ? "Free" : `$${amount.toFixed(2)}/month`;
}

function paymentIcon(type: PaymentMethodType) {
  if (type === "UPI") return <QrCode className="h-4 w-4" />;
  if (type === "BANK_TRANSFER") return <Landmark className="h-4 w-4" />;
  return <CreditCard className="h-4 w-4" />;
}

export function BillingManager() {
  const [payload, setPayload] = useState<BillingPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanCode>("PREMIUM");
  const [methodType, setMethodType] = useState<PaymentMethodType>("CARD");
  const [form, setForm] = useState({
    holderName: "",
    cardNumber: "",
    expiryMonth: "",
    expiryYear: "",
    upiId: "",
    bankName: "",
    accountLast4: ""
  });

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/billing", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed to load billing");
      setPayload(body.data);
      if (body.data.currentPlan?.code) {
        setSelectedPlan(body.data.currentPlan.code);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load billing");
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
      const response = await fetch("/api/billing", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          planCode: selectedPlan,
          paymentMethod: {
            type: methodType,
            ...form
          }
        })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Failed to complete checkout");
      setMessage(selectedPlan === "FREE" ? "Free plan activated" : "Payment successful and confirmation email sent");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to complete checkout");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Current plan"
          value={payload?.currentPlan?.name ?? "None"}
          delta={payload?.currentSubscription?.status ?? "Choose plan"}
          tone="success"
        />
        <MetricCard
          label="Monthly spend"
          value={payload?.currentPlan ? priceLabel(payload.currentPlan.priceMonthly) : "$0.00"}
          delta="Auto-renew"
          tone="info"
        />
        <MetricCard
          label="Caregiver seats"
          value={String(payload?.currentPlan?.caregiverLimit ?? 1)}
          delta="Included"
          tone="warning"
        />
        <MetricCard
          label="SMS alerts"
          value={payload?.currentPlan?.smsEnabled ? "On" : "Off"}
          delta="Plan feature"
          tone={payload?.currentPlan?.smsEnabled ? "success" : "danger"}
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
            Loading billing dashboard...
          </CardContent>
        </Card>
      ) : (
        <>
          <section className="space-y-4">
            <SectionHeading
              eyebrow="Subscription tiers"
              title="Choose your plan"
              description="Free basic reminders, Premium family plan at $3.99 per month, and Institutional plan for care homes at $33.99."
            />
            <div className="grid gap-4 lg:grid-cols-3">
              {payload?.plans.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  className={`rounded-[30px] border p-6 text-left shadow-panel transition ${selectedPlan === plan.code ? "border-pine bg-white" : "border-white/75 bg-white/90"}`}
                  onClick={() => setSelectedPlan(plan.code)}
                >
                  <div className="flex items-center justify-between">
                    <Badge tone={selectedPlan === plan.code ? "success" : "neutral"}>
                      {selectedPlan === plan.code ? "Selected" : "Plan"}
                    </Badge>
                    {plan.code === "PREMIUM" ? <Sparkles className="h-4 w-4 text-gold" /> : <CreditCard className="h-4 w-4 text-ink/50" />}
                  </div>
                  <h3 className="mt-4 font-display text-3xl">{plan.name}</h3>
                  <p className="mt-2 text-4xl font-semibold text-ink">{priceLabel(plan.priceMonthly)}</p>
                  <p className="mt-3 text-sm leading-6 text-ink/70">{plan.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge tone="info">{plan.caregiverLimit} seats</Badge>
                    <Badge tone={plan.smsEnabled ? "warning" : "neutral"}>SMS {plan.smsEnabled ? "enabled" : "off"}</Badge>
                    <Badge tone={plan.analyticsEnabled ? "success" : "neutral"}>Analytics</Badge>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/25 via-white to-gold/20">
                <CardTitle>Checkout</CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <form className="space-y-4" onSubmit={submit}>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {(["CARD", "UPI", "BANK_TRANSFER"] as PaymentMethodType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        className={`flex items-center justify-center gap-2 rounded-[22px] border px-4 py-3 text-sm font-semibold ${methodType === type ? "border-pine bg-pine/5 text-pine" : "border-ink/10 bg-white text-ink"}`}
                        onClick={() => setMethodType(type)}
                      >
                        {paymentIcon(type)}
                        {type === "BANK_TRANSFER" ? "Bank" : type}
                      </button>
                    ))}
                  </div>

                  <label className="space-y-2 block">
                    <span className="text-sm font-semibold text-ink">Account holder</span>
                    <Input required value={form.holderName} onChange={(event) => setForm((current) => ({ ...current, holderName: event.target.value }))} />
                  </label>

                  {methodType === "CARD" ? (
                    <div className="grid gap-4 sm:grid-cols-[1.4fr_0.6fr_0.6fr]">
                      <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">Card number</span><Input required value={form.cardNumber} onChange={(event) => setForm((current) => ({ ...current, cardNumber: event.target.value }))} /></label>
                      <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">MM</span><Input required value={form.expiryMonth} onChange={(event) => setForm((current) => ({ ...current, expiryMonth: event.target.value }))} /></label>
                      <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">YY</span><Input required value={form.expiryYear} onChange={(event) => setForm((current) => ({ ...current, expiryYear: event.target.value }))} /></label>
                    </div>
                  ) : null}

                  {methodType === "UPI" ? (
                    <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">UPI ID</span><Input required value={form.upiId} onChange={(event) => setForm((current) => ({ ...current, upiId: event.target.value }))} /></label>
                  ) : null}

                  {methodType === "BANK_TRANSFER" ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">Bank name</span><Input required value={form.bankName} onChange={(event) => setForm((current) => ({ ...current, bankName: event.target.value }))} /></label>
                      <label className="space-y-2 block"><span className="text-sm font-semibold text-ink">Account last 4</span><Input required value={form.accountLast4} onChange={(event) => setForm((current) => ({ ...current, accountLast4: event.target.value }))} /></label>
                    </div>
                  ) : null}

                  <div className="rounded-[22px] bg-mist p-4 text-sm text-ink/70">
                    Payment gateway and confirmation mail are stubbed through the current project providers. A successful checkout creates the subscription, payment, invoice, and confirmation email record.
                  </div>

                  <Button className="w-full gap-2" disabled={saving} type="submit">
                    {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <MailCheck className="h-4 w-4" />}
                    {selectedPlan === "FREE" ? "Activate free plan" : `Pay ${payload?.plans.find((plan) => plan.code === selectedPlan) ? priceLabel(payload.plans.find((plan) => plan.code === selectedPlan)!.priceMonthly) : ""}`}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-gold/10 via-white to-sage/15">
                <CardTitle>Recent payments</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-5">
                {payload?.recentPayments.length ? payload.recentPayments.map((payment) => (
                  <div key={payment.id} className="rounded-[22px] bg-mist p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">${Number(payment.amount).toFixed(2)}</p>
                        <p className="mt-1 text-sm text-ink/65">{payment.methodLabel || "Payment method"}</p>
                      </div>
                      <Badge tone={payment.status === "SUCCEEDED" ? "success" : "warning"}>{payment.status}</Badge>
                    </div>
                    <p className="mt-3 text-xs uppercase tracking-[0.18em] text-ink/45">
                      {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(payment.createdAt))}
                    </p>
                  </div>
                )) : (
                  <div className="rounded-[22px] border border-dashed border-ink/10 p-4 text-sm text-ink/60">No payments yet.</div>
                )}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </section>
  );
}
