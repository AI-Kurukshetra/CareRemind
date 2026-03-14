import { requireAdminUser } from "@/lib/auth/api-auth";
import { adminSearchSchema } from "@/lib/validation/admin";
import { fail, ok } from "@/lib/utils/api";
import { adminService } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdminUser();

    const { searchParams } = new URL(request.url);
    const query = adminSearchSchema.parse({
      q: searchParams.get("q") ?? undefined
    });

    return ok(await adminService.getDashboard(query.q));
  } catch (error) {
    return fail(error);
  }
}
