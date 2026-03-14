import { AppShell } from "@/components/dashboard/app-shell";
import { MedicineManager } from "@/components/medicines/medicine-manager";

export default function MedicinesPage() {
  return (
    <AppShell
      currentPath="/medicines"
      title="Medicine management"
      description="Create and maintain medication plans with dosage, schedule cadence, prescription notes, and lifecycle status."
      spotlight="This screen is optimized for patients and caregivers on mobile. The highest-value information stays visible first: dosage, cadence, and what happens next."
    >
      <MedicineManager />
    </AppShell>
  );
}
