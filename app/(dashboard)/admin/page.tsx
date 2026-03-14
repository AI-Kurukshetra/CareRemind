import { AppShell } from "@/components/dashboard/app-shell";
import { AdminManager } from "@/components/admin/admin-manager";
import { requireAdminUser } from "@/lib/auth/api-auth";

export default async function AdminPage({
  searchParams
}: {
  searchParams?: { q?: string };
}) {
  const admin = await requireAdminUser();

  return (
    <AppShell
      currentPath="/admin"
      title="Admin control panel"
      description="View users, view medicines, track adherence statistics, monitor system analytics, search users, and deactivate accounts from one admin module."
      spotlight="The admin module is now backed by dedicated APIs for dashboard search, user listings, medicine listings, analytics, and direct user deactivation."
    >
      <AdminManager
        canDeactivate={admin.role === "ADMIN"}
        initialQuery={searchParams?.q?.trim() || ""}
      />
    </AppShell>
  );
}
