import { requireInternalToken } from "@/lib/auth/internal";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { fail, ok } from "@/lib/utils/api";
import { notificationDispatchSchema } from "@/lib/validation/notifications";
import { notificationService } from "@/modules/notifications/notification.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    requireInternalToken(request);
    await assertRateLimit(request, "internal-notification-dispatch", 60, 60);
    const payload = notificationDispatchSchema.parse(await request.json().catch(() => ({})));

    return ok({
      dispatched: await notificationService.dispatchDueReminders(payload.reminderId)
    });
  } catch (error) {
    return fail(error);
  }
}
