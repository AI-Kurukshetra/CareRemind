export type MedicationStatus = "ACTIVE" | "ARCHIVED";

export type MedicationRecord = {
  id: string;
  name: string;
  dosageValue: number;
  dosageUnit: string;
  instructions?: string;
  status: MedicationStatus;
};
