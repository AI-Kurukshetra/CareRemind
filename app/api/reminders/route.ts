import { requireApiUser } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { reminderSchema } from "@/lib/validation/reminders";
import { reminderService } from "@/modules/reminders/reminder.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireApiUser();
    return ok(await reminderService.listToday(user.id));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const data = reminderSchema.parse(await request.json());
    return ok(await reminderService.create(user.id, data), { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
