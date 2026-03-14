import { HeartHandshake, UserPlus } from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";
import { ListCard } from "@/components/dashboard/list-card";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { caregivers } from "@/lib/constants/ui-demo";

export default function CaregiversPage() {
  return (
    <AppShell
      currentPath="/caregivers"
      title="Caregiver monitoring"
      description="Link family members and caregivers to the patient record, manage access scope, and monitor who receives alerts."
      spotlight="The UI emphasizes who is active, who is pending, and what each caregiver can see. That keeps the trust and consent surface understandable on smaller screens."
    >
      <section className="space-y-4">
        <SectionHeading
          eyebrow="Care network"
          title="Linked caregivers"
          description="Invitation, acceptance, and permissions are visible in one mobile-first list."
          action={
            <Button className="gap-2">
              <UserPlus className="h-4 w-4" />
              Invite caregiver
            </Button>
          }
        />
        <div className="space-y-4">
          {caregivers.map((caregiver) => (
            <ListCard
              key={caregiver.name}
              title={caregiver.name}
              subtitle={`${caregiver.role} · ${caregiver.access}`}
              meta={
                <Badge
                  tone={caregiver.status === "Active" ? "success" : "warning"}
                >
                  {caregiver.status}
                </Badge>
              }
              footer={
                <div className="flex items-center justify-between">
                  <p className="text-sm text-ink/65">
                    Access scope is aligned to reminder visibility and history.
                  </p>
                  <HeartHandshake className="h-5 w-5 text-pine" />
                </div>
              }
            />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
