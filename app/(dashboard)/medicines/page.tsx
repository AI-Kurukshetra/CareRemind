import { Plus } from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";
import { ListCard } from "@/components/dashboard/list-card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { medicines } from "@/lib/constants/ui-demo";

export default function MedicinesPage() {
  return (
    <AppShell
      currentPath="/medicines"
      title="Medicine management"
      description="Create and maintain medication plans with dosage, schedule cadence, prescription notes, and lifecycle status."
      spotlight="This screen is optimized for patients and caregivers on mobile. The highest-value information stays visible first: dosage, cadence, and what happens next."
    >
      <section className="space-y-4">
        <SectionHeading
          eyebrow="Medication plans"
          title="Current medicines"
          description="Organize the patient’s medicine catalog with schedules, instructions, and status tags."
          action={
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add medicine
            </Button>
          }
        />
        <div className="grid gap-4 lg:grid-cols-2">
          {medicines.map((medicine) => (
            <ListCard
              key={medicine.name}
              title={`${medicine.name} · ${medicine.dosage}`}
              subtitle={`${medicine.instructions} · ${medicine.cadence}`}
              meta={
                <Badge
                  tone={medicine.status === "Active" ? "success" : "warning"}
                >
                  {medicine.status}
                </Badge>
              }
              footer={
                <div className="flex items-center justify-between text-sm text-ink/60">
                  <span>Prescription image attached</span>
                  <Button variant="ghost" className="px-0">
                    Edit plan
                  </Button>
                </div>
              }
            />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
