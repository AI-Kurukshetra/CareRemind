import { AppShell } from "@/components/dashboard/app-shell";
import { CaregiverManager } from "@/components/caregivers/caregiver-manager";

export default function CaregiversPage() {
  return (
    <AppShell
      currentPath="/caregivers"
      title="Caregiver monitoring"
      description="Link family members by mobile number, send SMS invitations, and activate medication adherence monitoring once they accept."
      spotlight="Family linking now runs through a real invite flow: pending invites, accepted caregivers, relationship context, and alert visibility stay on one screen."
    >
      <CaregiverManager />
    </AppShell>
  );
}
