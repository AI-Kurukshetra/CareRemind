import { requireAdminUser } from "@/lib/auth/api-auth";
import { fail, ok } from "@/lib/utils/api";
import { adminService } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminUser();
    return ok(await adminService.getAnalytics());
  } catch (error) {
    return fail(error);
  }
}
