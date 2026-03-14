import { prisma } from "@/lib/prisma/client";

export const caregiverRepository = {
  listByPatient(patientId: string) {
    return prisma.caregiver.findMany({
      where: { patientId },
      include: {
        caregiver: true
      },
      orderBy: [{ status: "asc" }, { invitedAt: "desc" }]
    });
  },

  findInviteByToken(inviteToken: string) {
    return prisma.caregiver.findUnique({
      where: { inviteToken },
      include: {
        patient: true,
        caregiver: true
      }
    });
  },

  findByPatientAndPhone(patientId: string, invitePhone: string) {
    return prisma.caregiver.findUnique({
      where: {
        patientId_invitePhone: {
          patientId,
          invitePhone
        }
      },
      include: {
        caregiver: true
      }
    });
  }
};
