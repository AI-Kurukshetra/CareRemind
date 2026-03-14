import { AppShell } from "@/components/dashboard/app-shell";
import { BillingManager } from "@/components/billing/billing-manager";

export default function BillingPage() {
  return (
    <AppShell
      currentPath="/billing"
      title="Plans and payments"
      description="Manage Free basic reminders, Premium family plan at $3.99 per month, and the Institutional plan for care homes at $33.99 with payment methods and confirmation mail."
      spotlight="Billing is now connected to live plans, checkout, payment records, invoices, and subscription confirmation mail instead of static pricing cards."
    >
      <BillingManager />
    </AppShell>
  );
}
