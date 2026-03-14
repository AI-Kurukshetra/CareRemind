import { prisma } from "@/lib/prisma/client";

export const userRepository = {
  findById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      include: {
        subscriptions: {
          include: { plan: true }
        }
      }
    });
  }
};
