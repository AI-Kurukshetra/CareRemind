export function CaregiverInviteEmail({
  inviterName,
  inviteLink
}: {
  inviterName: string;
  inviteLink: string;
}) {
  return `${inviterName} invited you to join CareRemind. Accept here: ${inviteLink}`;
}
