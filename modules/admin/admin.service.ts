import { prisma } from "@/lib/prisma/client";
import { AppError } from "@/lib/utils/api";

function percentage(numerator: number, denominator: number) {
  if (!denominator) {
    return 0;
  }

  return Number(((numerator / denominator) * 100).toFixed(1));
}

function userFilter(search?: string) {
  const query = search?.trim();

  if (!query) {
    return {};
  }

  return {
    OR: [
      { fullName: { contains: query, mode: "insensitive" as const } },
      { email: { contains: query, mode: "insensitive" as const } },
      { phone: { contains: query, mode: "insensitive" as const } }
    ]
  };
}

function medicineFilter(search?: string) {
  const query = search?.trim();

  if (!query) {
    return {};
  }

  return {
    OR: [
      { name: { contains: query, mode: "insensitive" as const } },
      { genericName: { contains: query, mode: "insensitive" as const } },
      {
        user: {
          OR: [
            { fullName: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } }
          ]
        }
      }
    ]
  };
}

async function getUsers(search?: string, take = 20) {
  return prisma.user.findMany({
    where: userFilter(search),
    orderBy: { createdAt: "desc" },
    take,
    include: {
      _count: {
        select: {
          medicines: true,
          reminderQueue: true,
          patientMedicationLogs: true
        }
      }
    }
  });
}

async function getMedicines(search?: string, take = 20) {
  return prisma.medicine.findMany({
    where: medicineFilter(search),
    orderBy: { createdAt: "desc" },
    take,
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
  });
}

async function getAnalytics() {
  const [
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
}

export const adminService = {
  async getDashboard(search?: string, take = 20) {
    const [users, medicines, stats] = await Promise.all([
      getUsers(search, take),
      getMedicines(search, take),
      getAnalytics()
    ]);

    return {
      users,
      medicines,
      ...stats
    };
  },

  listUsers(search?: string, take = 20) {
    return getUsers(search, take);
  },

  listMedicines(search?: string, take = 20) {
    return getMedicines(search, take);
  },

  getAnalytics() {
    return getAnalytics();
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
        status: "DEACTIVATED",
        deactivatedAt: new Date()
      }
    });
  }
};
