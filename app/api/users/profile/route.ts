import { requireApiUser } from "@/lib/auth/api-auth";
import { fail, ok } from "@/lib/utils/api";
import { userService } from "@/modules/users/user.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireApiUser();
    const profile = await userService.getProfile(user.id);
    const { passwordHash, ...safeProfile } = profile;

    return ok(safeProfile);
  } catch (error) {
    return fail(error);
  }
}
