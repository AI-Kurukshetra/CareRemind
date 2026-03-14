import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";
import {
  Activity,
  BellRing,
  CreditCard,
  HeartHandshake,
  LayoutDashboard,
  Pill,
  ShieldCheck
} from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { getCurrentUser } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";

const navItems = [
  { href: "/dashboard" as Route, label: "Overview", icon: LayoutDashboard },
  { href: "/medicines" as Route, label: "Medicines", icon: Pill },
  { href: "/reminders" as Route, label: "Reminders", icon: BellRing },
  { href: "/caregivers" as Route, label: "Caregivers", icon: HeartHandshake },
  { href: "/history" as Route, label: "History", icon: Activity },
  { href: "/billing" as Route, label: "Billing", icon: CreditCard },
  { href: "/admin" as Route, label: "Admin", icon: ShieldCheck }
];

export async function AppShell({
  currentPath,
  title,
  description,
  spotlight,
  children
}: {
  currentPath: string;
  title: string;
  description: string;
  spotlight: string;
  children: ReactNode;
}) {
  const session = await getCurrentUser();
  const canAccessAdmin =
    session?.user.role === "ADMIN" || session?.user.role === "INSTITUTION";
  const visibleNavItems = navItems.filter(
    (item) => item.href !== "/admin" || canAccessAdmin
  );

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 pb-28 pt-4 sm:px-6 lg:grid lg:grid-cols-[280px_1fr] lg:gap-6 lg:px-6 lg:pb-6">
      <aside className="hidden lg:flex lg:flex-col">
        <div className="sticky top-6 rounded-[32px] border border-white/70 bg-ink p-6 text-white shadow-panel">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-display text-3xl">CareRemind</p>
              <Badge className="bg-white/10 text-white" tone="neutral">
                SaaS
              </Badge>
            </div>
            <p className="text-sm text-white/70">
              Patient adherence, caregiver oversight, and healthcare-grade audit
              trails.
            </p>
          </div>
          <div className="mt-8 rounded-[24px] bg-white/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">
              Control room
            </p>
            <p className="mt-2 text-sm leading-6 text-white/80">{spotlight}</p>
          </div>
          <nav className="mt-8 space-y-2">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active = currentPath === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                    active
                      ? "bg-white text-ink"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
      <section className="space-y-4 lg:space-y-6">
        <header className="overflow-hidden rounded-[30px] border border-white/80 bg-white/85 shadow-panel">
          <div className="border-b border-ink/8 bg-gradient-to-r from-sage/30 via-white to-gold/20 px-5 py-4 sm:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-pine">
                  Mobile-first care operations
                </p>
                <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
                  {title}
                </h1>
              </div>
              <Badge tone="success">Live</Badge>
            </div>
          </div>
          <div className="grid gap-4 px-5 py-5 sm:px-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <p className="max-w-2xl text-sm leading-6 text-ink/70">
              {description}
            </p>
            <div className="rounded-[24px] bg-mist p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink/50">
                Spotlight
              </p>
              <p className="mt-2 text-sm leading-6 text-ink/75">{spotlight}</p>
            </div>
          </div>
        </header>
        {children}
      </section>
      <nav className="fixed inset-x-4 bottom-4 z-20 rounded-[28px] border border-white/80 bg-white/90 p-2 shadow-panel backdrop-blur lg:hidden">
        <div className="grid grid-cols-4 gap-1">
          {visibleNavItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = currentPath === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-3 text-[11px] font-semibold",
                  active ? "bg-ink text-white" : "text-ink/60"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </main>
  );
}
