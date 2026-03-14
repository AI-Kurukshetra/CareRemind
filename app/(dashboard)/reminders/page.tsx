import { AppShell } from "@/components/dashboard/app-shell";
import { ReminderManager } from "@/components/reminders/reminder-manager";

export default function RemindersPage() {
  return (
    <AppShell
      currentPath="/reminders"
      title="Today's reminders"
      description="A live reminder queue generated from active medicines, with push notification and SMS delivery, dose confirmation, and caregiver SMS follow-up."
      spotlight="This reminder module now follows the active medicines configuration: schedule, trigger channels, confirmation requirement, and snooze behavior all come from the medication plan."
    >
      <ReminderManager />
    </AppShell>
  );
}
