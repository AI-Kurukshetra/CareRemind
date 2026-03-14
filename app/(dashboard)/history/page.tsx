import { AppShell } from "@/components/dashboard/app-shell";
import { HistoryManager } from "@/components/history/history-manager";

export default function HistoryPage() {
  return (
    <AppShell
      currentPath="/history"
      title="Medication history"
      description="A family dashboard for today's medications, missed doses, and medication history, available to patients and linked caregivers."
      spotlight="History is no longer a demo feed. It is now driven by the live reminder queue and medication logs so families can monitor adherence in one screen."
    >
      <HistoryManager />
    </AppShell>
  );
}
