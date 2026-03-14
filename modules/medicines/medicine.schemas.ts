export type MedicationInput = {
  name: string;
  genericName?: string;
  dosage: string;
  instructions?: string;
  notes?: string;
  prescriptionImageUrl?: string;
  startDate: Date;
  endDate?: Date;
  status?: "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";
};
