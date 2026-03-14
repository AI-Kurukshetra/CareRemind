import { prisma } from "@/lib/prisma/client";
import { AppError } from "@/lib/utils/api";
import { reminderService } from "@/modules/reminders/reminder.service";

async function resolvePatientForHistory(viewerId: string, requestedPatientId?: string) {
  const viewer = await prisma.user.findUnique({
    where: { id: viewerId }
  });

  if (!viewer) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (viewer.role === "PATIENT") {
    if (requestedPatientId && requestedPatientId !== viewer.id) {
      throw new AppError("Forbidden", 403, "FORBIDDEN");
    }

    return {
      viewer,
      patientId: viewer.id,
      relation: null
    };
  }

  if (viewer.role !== "CAREGIVER") {
    throw new AppError("Forbidden", 403, "FORBIDDEN");
  }

  const relation = requestedPatientId
    ? await prisma.caregiver.findFirst({
        where: {
          caregiverId: viewerId,
          patientId: requestedPatientId,
          status: "ACTIVE",
          canViewHistory: true
        },
        include: {
          patient: true
        }
      })
    : await prisma.caregiver.findFirst({
        where: {
          caregiverId: viewerId,
          status: "ACTIVE",
          canViewHistory: true
        },
        include: {
          patient: true
        },
        orderBy: {
          acceptedAt: "asc"
        }
      });

  if (!relation) {
    throw new AppError(
      "No linked patient is available for history access",
      403,
      "HISTORY_ACCESS_DENIED"
    );
  }

  return {
    viewer,
    patientId: relation.patientId,
    relation
  };
}

export const historyService = {
  async getFamilyDashboard(viewerId: string, requestedPatientId?: string) {
    const access = await resolvePatientForHistory(viewerId, requestedPatientId);
    const patient = await prisma.user.findUnique({
      where: { id: access.patientId },
      select: {
        id: true,
        fullName: true,
        timezone: true
      }
    });

    if (!patient) {
      throw new AppError("Patient not found", 404, "PATIENT_NOT_FOUND");
    }

    const [today, history, missedDoses] = await Promise.all([
      reminderService.listToday(access.patientId),
      prisma.medicationLog.findMany({
        where: { patientId: access.patientId },
        include: {
          medicine: true,
          reminder: true,
          actionBy: {
            select: {
              id: true,
              fullName: true,
              role: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
        take: 30
      }),
      prisma.medicationLog.findMany({
        where: {
          patientId: access.patientId,
          status: "MISSED"
        },
        include: {
          medicine: true,
          reminder: true
        },
        orderBy: { createdAt: "desc" },
        take: 5
      })
    ]);

    return {
      patient,
      viewer: {
        id: access.viewer.id,
        role: access.viewer.role,
        relationship: access.relation?.relationship ?? null
      },
      summary: {
        todaysMedications: today.items.length,
        missedDoses: missedDoses.length,
        medicationHistory: history.length
      },
      todayMedications: today.items,
      missedDoses,
      medicationHistory: history
    };
  }
};
