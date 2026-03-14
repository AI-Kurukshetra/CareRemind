import { CaregiverInviteAccept } from "@/components/caregivers/caregiver-invite-accept";

export default function CaregiverInvitePage({
  params
}: {
  params: { token: string };
}) {
  return <CaregiverInviteAccept token={params.token} />;
}
