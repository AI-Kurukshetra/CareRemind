import { Search, ShieldAlert, Users, Pill, Activity, BellRing } from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";
import { ListCard } from "@/components/dashboard/list-card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireAdminUser } from "@/lib/auth/api-auth";
import { adminService } from "@/modules/admin/admin.service";

function statusTone(status: string): "success" | "danger" | "warning" | "info" {
  if (status === "ACTIVE") return "success";
  if (status === "DEACTIVATED") return "danger";
  if (status === "SUSPENDED") return "warning";
  return "info";
}

export default async function AdminPage({
  searchParams
}: {
  searchParams?: { q?: string };
}) {
  const admin = await requireAdminUser();
  const canDeactivate = admin.role === "ADMIN";
  const query = searchParams?.q?.trim() || undefined;
  const dashboard = await adminService.getDashboard(query);

  return (
    <AppShell
      currentPath="/admin"
      title="Admin control panel"
      description="Platform-level visibility for users, medicines, adherence behavior, and system analytics, with direct intervention controls for account state."
      spotlight="Search narrows both the user roster and the medicine list. Platform admins can deactivate user accounts directly from the dashboard without leaving the page."
    >
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total users"
          value={String(dashboard.analytics.totalUsers)}
          delta={`${dashboard.analytics.activeUsers} active`}
          tone="info"
        />
        <MetricCard
          label="Overall adherence"
          value={`${dashboard.adherence.overallRate}%`}
          delta={`${dashboard.adherence.takenLogs} taken`}
          tone="success"
        />
        <MetricCard
          label="Missed rate"
          value={`${dashboard.adherence.missedRate}%`}
          delta={`${dashboard.adherence.missedLogs} missed`}
          tone="danger"
        />
        <MetricCard
          label="System notifications"
          value={String(dashboard.analytics.totalNotifications)}
          delta={`${dashboard.analytics.totalPushSubscriptions} push live`}
          tone="warning"
        />
      </section>

      <section className="space-y-4">
        <SectionHeading
          eyebrow="Search and review"
          title="Users and medicines"
          description="Search users by name, email, or phone. The same query also filters medicines by medicine name and owner."
        />
        <Card>
          <CardContent className="p-5">
            <form action="/admin" method="get" className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                <Input
                  className="pl-10"
                  defaultValue={query}
                  name="q"
                  placeholder="Search users, emails, phones, or medicines"
                  type="text"
                />
              </div>
              <Button className="h-12 px-6">Search</Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-pine" />
                User roster
              </CardTitle>
              <Badge tone="info">{dashboard.users.length} shown</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {dashboard.users.map((user) => (
              <div
                key={user.id}
                className="rounded-[24px] border border-ink/8 bg-mist/70 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-ink">{user.fullName}</p>
                      <Badge tone={statusTone(user.status)}>{user.status}</Badge>
                      <Badge tone="neutral">{user.role}</Badge>
                    </div>
                    <p className="text-sm text-ink/70">{user.email}</p>
                    {user.phone ? (
                      <p className="text-sm text-ink/55">{user.phone}</p>
                    ) : null}
                  </div>
                  <div className="min-w-[180px] space-y-2 text-sm text-ink/65">
                    <p>{user._count.medicines} medicine(s)</p>
                    <p>{user._count.reminderQueue} reminder(s)</p>
                    <p>{user._count.patientMedicationLogs} log(s)</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-ink/45">
                    Joined {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                  {canDeactivate && user.status !== "DEACTIVATED" ? (
                    <form
                      action={`/api/admin/users/${user.id}/deactivate${query ? `?q=${encodeURIComponent(query)}` : ""}`}
                      method="post"
                    >
                      <Button
                        className="bg-alert text-white hover:bg-alert/90"
                        type="submit"
                      >
                        Deactivate
                      </Button>
                    </form>
                  ) : (
                    <Badge tone={user.status === "DEACTIVATED" ? "danger" : "neutral"}>
                      {canDeactivate ? "No action" : "View only"}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
            {dashboard.users.length === 0 ? (
              <p className="text-sm text-ink/60">No users matched the current search.</p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <Pill className="h-5 w-5 text-gold" />
                Medicines
              </CardTitle>
              <Badge tone="warning">{dashboard.medicines.length} shown</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {dashboard.medicines.map((medicine) => (
              <div
                key={medicine.id}
                className="rounded-[24px] border border-ink/8 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">
                      {medicine.name} · {medicine.dosage}
                    </p>
                    <p className="mt-1 text-sm text-ink/70">
                      {medicine.user.fullName} · {medicine.user.email}
                    </p>
                  </div>
                  <Badge tone={statusTone(medicine.status)}>{medicine.status}</Badge>
                </div>
                <div className="mt-3 grid gap-2 text-sm text-ink/60 sm:grid-cols-3">
                  <p>{medicine._count.schedules} schedule(s)</p>
                  <p>{medicine._count.reminderQueue} reminder(s)</p>
                  <p>{medicine._count.medicationLogs} log(s)</p>
                </div>
              </div>
            ))}
            {dashboard.medicines.length === 0 ? (
              <p className="text-sm text-ink/60">
                No medicines matched the current search.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <ListCard
          title="Adherence statistics"
          subtitle={`${dashboard.adherence.totalLogs} total log events across taken, skipped, snoozed, and missed states.`}
          meta={<Activity className="h-5 w-5 text-pine" />}
          footer={
            <div className="grid gap-2 text-sm text-ink/65 sm:grid-cols-3">
              <p>Overall: {dashboard.adherence.overallRate}%</p>
              <p>Taken: {dashboard.adherence.takenLogs}</p>
              <p>Missed: {dashboard.adherence.missedLogs}</p>
            </div>
          }
        />
        <ListCard
          title="System analytics"
          subtitle="High-signal platform totals for operations and support."
          meta={<BellRing className="h-5 w-5 text-gold" />}
          footer={
            <div className="grid gap-2 text-sm text-ink/65 sm:grid-cols-2">
              <p>{dashboard.analytics.totalMedicines} medicines total</p>
              <p>{dashboard.analytics.activeMedicines} active medicines</p>
              <p>{dashboard.analytics.totalReminders} reminders total</p>
              <p>{dashboard.analytics.pendingReminders} pending reminders</p>
            </div>
          }
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <ListCard
          title="Account state controls"
          subtitle="Only platform admins can deactivate users. Institution admins retain view-only access."
          meta={<ShieldAlert className="h-5 w-5 text-alert" />}
          footer={
            <p className="text-sm text-ink/65">
              Current mode: {canDeactivate ? "platform admin" : "institution view"}
            </p>
          }
        />
        <ListCard
          title="Deactivated users"
          subtitle="Quick visibility into accounts already removed from active care operations."
          meta={<Badge tone="danger">{dashboard.analytics.deactivatedUsers}</Badge>}
          footer={
            <p className="text-sm text-ink/65">
              Active users remaining: {dashboard.analytics.activeUsers}
            </p>
          }
        />
      </section>
    </AppShell>
  );
}
