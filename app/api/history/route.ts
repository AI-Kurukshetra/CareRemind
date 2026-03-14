import { requireApiUser } from "@/lib/auth/api-auth";
import { fail, ok } from "@/lib/utils/api";
import { historyService } from "@/modules/history/history.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireApiUser();
    const patientId = new URL(request.url).searchParams.get("patientId") ?? undefined;

    return ok(await historyService.getFamilyDashboard(user.id, patientId));
  } catch (error) {
    return fail(error);
  }
}
