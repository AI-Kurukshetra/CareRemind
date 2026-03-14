import { requireAdminUser } from "@/lib/auth/api-auth";
import { adminListSchema } from "@/lib/validation/admin";
import { fail, ok } from "@/lib/utils/api";
import { adminService } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdminUser();
    const { searchParams } = new URL(request.url);
    const query = adminListSchema.parse({
      q: searchParams.get("q") ?? undefined,
      take: searchParams.get("take") ?? undefined
    });

    return ok(await adminService.listMedicines(query.q, query.take));
  } catch (error) {
    return fail(error);
  }
}
