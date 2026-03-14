import { AppError } from "@/lib/utils/api";

import { userRepository } from "./user.repository";

export const userService = {
  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    return user;
  }
};
