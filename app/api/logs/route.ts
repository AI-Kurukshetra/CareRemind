import { requireApiUser } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { medicationLogSchema } from "@/lib/validation/logs";
import { medicationLogService } from "@/modules/logs/medication-log.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireApiUser();
    return ok(await medicationLogService.list(user.id));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const data = medicationLogSchema.parse(await request.json());

    return ok(
      await medicationLogService.createForPatient(user.id, user.id, data),
      { status: 201 }
    );
  } catch (error) {
    return fail(error);
  }
}
