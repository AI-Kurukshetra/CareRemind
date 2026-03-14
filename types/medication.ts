export type MedicationStatus = "ACTIVE" | "ARCHIVED";

export type MedicationRecord = {
  id: string;
  name: string;
  dosageValue: number;
  dosageUnit: string;
  instructions?: string;
  status: MedicationStatus;
};

export type ReminderSettings = {
  pushEnabled: boolean;
  smsEnabled: boolean;
  confirmationRequired: boolean;
  caregiverConfirmationSms: boolean;
  snoozeMinutes: number;
};
