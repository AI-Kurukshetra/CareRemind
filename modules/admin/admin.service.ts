import { prisma } from "@/lib/prisma/client";
import { AppError } from "@/lib/utils/api";

function percentage(numerator: number, denominator: number) {
  if (!denominator) {
    return 0;
  }

  return Number(((numerator / denominator) * 100).toFixed(1));
}

export const adminService = {
  async getDashboard(search?: string) {
    const query = search?.trim();
    const userFilter = query
      ? {
          OR: [
            { fullName: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } },
            { phone: { contains: query, mode: "insensitive" as const } }
          ]
        }
      : {};

    const medicineFilter = query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { genericName: { contains: query, mode: "insensitive" as const } },
            {
              user: {
                OR: [
                  {
                    fullName: {
                      contains: query,
                      mode: "insensitive" as const
                    }
                  },
                  {
                    email: {
                      contains: query,
                      mode: "insensitive" as const
                    }
                  }
                ]
              }
            }
          ]
        }
      : {};

    const [
      users,
      medicines,
      totalUsers,
      activeUsers,
      deactivatedUsers,
      totalMedicines,
      activeMedicines,
      totalLogs,
      takenLogs,
      missedLogs,
      totalReminders,
      pendingReminders,
      totalNotifications,
      totalPushSubscriptions
    ] = await Promise.all([
      prisma.user.findMany({
        where: userFilter,
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          _count: {
            select: {
              medicines: true,
              reminderQueue: true,
              patientMedicationLogs: true
            }
          }
        }
      }),
      prisma.medicine.findMany({
        where: medicineFilter,
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          user: {
            select: {
              fullName: true,
              email: true
            }
          },
          _count: {
            select: {
              schedules: true,
              reminderQueue: true,
              medicationLogs: true
            }
          }
        }
      }),
      prisma.user.count(),
      prisma.user.count({ where: { status: "ACTIVE" } }),
      prisma.user.count({ where: { status: "DEACTIVATED" } }),
      prisma.medicine.count(),
      prisma.medicine.count({ where: { status: "ACTIVE" } }),
      prisma.medicationLog.count(),
      prisma.medicationLog.count({ where: { status: "TAKEN" } }),
      prisma.medicationLog.count({ where: { status: "MISSED" } }),
      prisma.reminderQueue.count(),
      prisma.reminderQueue.count({
        where: { status: { in: ["PENDING", "QUEUED", "SENT", "SNOOZED"] } }
      }),
      prisma.notification.count(),
      prisma.pushSubscription.count({ where: { status: "ACTIVE" } })
    ]);

    return {
      users,
      medicines,
      adherence: {
        overallRate: percentage(takenLogs, totalLogs),
        missedRate: percentage(missedLogs, totalLogs),
        totalLogs,
        takenLogs,
        missedLogs
      },
      analytics: {
        totalUsers,
        activeUsers,
        deactivatedUsers,
        totalMedicines,
        activeMedicines,
        totalReminders,
        pendingReminders,
        totalNotifications,
        totalPushSubscriptions
      }
    };
  },

  async deactivateUser(adminUserId: string, targetUserId: string) {
    if (adminUserId === targetUserId) {
      throw new AppError(
        "Admin cannot deactivate themselves",
        400,
        "INVALID_DEACTIVATION"
      );
    }

    const target = await prisma.user.findUnique({
      where: { id: targetUserId }
    });

    if (!target) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    if (target.status === "DEACTIVATED") {
      return target;
    }

    return prisma.user.update({
      where: { id: targetUserId },
      data: {
        status: "DEACTIVATED"
      }
    });
  }
};
