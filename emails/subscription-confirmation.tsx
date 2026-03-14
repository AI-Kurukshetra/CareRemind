export function SubscriptionConfirmationEmail({
  fullName,
  planName,
  amount
}: {
  fullName: string;
  planName: string;
  amount: string;
}) {
  return `Hi ${fullName}, your ${planName} subscription is now active. Payment received: ${amount}.`;
}
