export type ReminderInput = {
  medicineId: string;
  scheduleId: string;
  scheduledFor: Date;
  originalScheduledFor?: Date;
  snoozedUntil?: Date;
  status?:
    | "PENDING"
    | "QUEUED"
    | "SENT"
    | "TAKEN"
    | "SKIPPED"
    | "SNOOZED"
    | "MISSED"
    | "CANCELLED"
    | "FAILED";
  retryCount?: number;
  metadata?: Record<string, unknown>;
};

export type ReminderActionInput = {
  action: "TAKEN" | "SKIPPED" | "SNOOZED";
  note?: string;
  snoozeMinutes?: number;
};
