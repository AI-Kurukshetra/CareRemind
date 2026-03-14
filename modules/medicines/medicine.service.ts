import { AppError } from "@/lib/utils/api";
import { prisma } from "@/lib/prisma/client";

import type { MedicationInput } from "./medicine.schemas";
import { medicineRepository } from "./medicine.repository";

export const medicineService = {
  list(userId: string) {
    return medicineRepository.listByUser(userId);
  },

  async create(userId: string, input: MedicationInput) {
    return prisma.medicine.create({
      data: {
        userId,
        name: input.name,
        genericName: input.genericName,
        dosage: input.dosage,
        instructions: input.instructions,
        notes: input.notes,
        prescriptionImageUrl: input.prescriptionImageUrl,
        startDate: input.startDate,
        endDate: input.endDate,
        status: input.status
      }
    });
  },

  async update(id: string, userId: string, input: Partial<MedicationInput>) {
    const medication = await medicineRepository.findById(id);

    if (!medication || medication.userId !== userId) {
      throw new AppError("Medication not found", 404, "MEDICATION_NOT_FOUND");
    }

    return prisma.medicine.update({
      where: { id },
      data: input
    });
  },

  async remove(id: string, userId: string) {
    const medication = await medicineRepository.findById(id);

    if (!medication || medication.userId !== userId) {
      throw new AppError("Medication not found", 404, "MEDICATION_NOT_FOUND");
    }

    await prisma.medicine.delete({ where: { id } });
  }
};
