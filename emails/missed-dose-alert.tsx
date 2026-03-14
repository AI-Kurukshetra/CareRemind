export function MissedDoseAlertEmail({
  patientName,
  medicationName
}: {
  patientName: string;
  medicationName: string;
}) {
  return `${patientName} missed the scheduled dose for ${medicationName}.`;
}
