import { requireApiUser } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { reminderActionSchema } from "@/lib/validation/reminders";
import { reminderService } from "@/modules/reminders/reminder.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const data = reminderActionSchema.parse(await request.json());

    return ok(await reminderService.respond(user.id, user.id, params.id, data));
  } catch (error) {
    return fail(error);
  }
}
