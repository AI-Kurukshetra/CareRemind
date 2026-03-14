export type PrescriptionImageInput = {
  fileName: string;
  contentType: string;
  sizeBytes: number;
  dataUrl: string;
};

export type MedicationScheduleInput = {
  type: "DAILY" | "WEEKLY" | "INTERVAL" | "AS_NEEDED";
  frequencyPerDay?: number;
  intervalHours?: number;
  daysOfWeek: number[];
  timesOfDay: string[];
  startDate: Date;
  endDate?: Date;
  timezone: string;
  isActive?: boolean;
  pushEnabled?: boolean;
  smsEnabled?: boolean;
  confirmationRequired?: boolean;
  caregiverConfirmationSms?: boolean;
  snoozeMinutes?: number;
};

export type MedicationInput = {
  name: string;
  genericName?: string;
  dosage: string;
  instructions?: string;
  notes?: string;
  startDate: Date;
  endDate?: Date;
  status?: "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";
  schedule: MedicationScheduleInput;
  prescriptionImages: PrescriptionImageInput[];
};
