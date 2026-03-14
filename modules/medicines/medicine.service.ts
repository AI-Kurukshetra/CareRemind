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
        prescriptionImageUrl: input.prescriptionImages[0]?.dataUrl,
        startDate: input.startDate,
        endDate: input.endDate,
        status: input.status,
        schedules: {
          create: {
            type: input.schedule.type,
            frequencyPerDay: input.schedule.frequencyPerDay,
            intervalHours: input.schedule.intervalHours,
            daysOfWeek: input.schedule.daysOfWeek,
            timesOfDay: input.schedule.timesOfDay,
            startDate: input.schedule.startDate,
            endDate: input.schedule.endDate,
            timezone: input.schedule.timezone,
            isActive: input.schedule.isActive ?? true,
            pushEnabled: input.schedule.pushEnabled ?? true,
            smsEnabled: input.schedule.smsEnabled ?? true,
            confirmationRequired: input.schedule.confirmationRequired ?? true,
            caregiverConfirmationSms:
              input.schedule.caregiverConfirmationSms ?? true,
            snoozeMinutes: input.schedule.snoozeMinutes ?? 10
          }
        },
        prescriptionImages: {
          create: input.prescriptionImages.map((image) => ({
            fileName: image.fileName,
            contentType: image.contentType,
            sizeBytes: image.sizeBytes,
            dataUrl: image.dataUrl
          }))
        }
      },
      include: {
        schedules: true,
        prescriptionImages: true
      }
    });
  },

  async update(id: string, userId: string, input: Partial<MedicationInput>) {
    const medication = await medicineRepository.findById(id);

    if (!medication || medication.userId !== userId) {
      throw new AppError("Medication not found", 404, "MEDICATION_NOT_FOUND");
    }

    return prisma.$transaction(async (tx) => {
      if (input.schedule) {
        await tx.medicineSchedule.deleteMany({
          where: { medicineId: id }
        });
      }

      if (input.prescriptionImages) {
        await tx.prescriptionImage.deleteMany({
          where: { medicineId: id }
        });
      }

      return tx.medicine.update({
        where: { id },
        data: {
          name: input.name,
          genericName: input.genericName,
          dosage: input.dosage,
          instructions: input.instructions,
          notes: input.notes,
          startDate: input.startDate,
          endDate: input.endDate,
          status: input.status,
          prescriptionImageUrl:
            input.prescriptionImages?.[0]?.dataUrl ?? medication.prescriptionImageUrl,
          schedules: input.schedule
            ? {
                create: {
                  type: input.schedule.type,
                  frequencyPerDay: input.schedule.frequencyPerDay,
                  intervalHours: input.schedule.intervalHours,
                  daysOfWeek: input.schedule.daysOfWeek,
                  timesOfDay: input.schedule.timesOfDay,
                  startDate: input.schedule.startDate,
                  endDate: input.schedule.endDate,
                  timezone: input.schedule.timezone,
                  isActive: input.schedule.isActive ?? true,
                  pushEnabled: input.schedule.pushEnabled ?? true,
                  smsEnabled: input.schedule.smsEnabled ?? true,
                  confirmationRequired:
                    input.schedule.confirmationRequired ?? true,
                  caregiverConfirmationSms:
                    input.schedule.caregiverConfirmationSms ?? true,
                  snoozeMinutes: input.schedule.snoozeMinutes ?? 10
                }
              }
            : undefined,
          prescriptionImages: input.prescriptionImages
            ? {
                create: input.prescriptionImages.map((image) => ({
                  fileName: image.fileName,
                  contentType: image.contentType,
                  sizeBytes: image.sizeBytes,
                  dataUrl: image.dataUrl
                }))
              }
            : undefined
        },
        include: {
          schedules: true,
          prescriptionImages: true
        }
      });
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
