import { requireApiUser } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { pushSubscriptionSchema } from "@/lib/validation/notifications";
import { notificationService } from "@/modules/notifications/notification.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const data = pushSubscriptionSchema.parse(await request.json());

    return ok(
      await notificationService.subscribeToPush({
        userId: user.id,
        endpoint: data.endpoint,
        p256dh: data.keys.p256dh,
        auth: data.keys.auth,
        expirationTime: data.expirationTime,
        userAgent: request.headers.get("user-agent") ?? undefined
      }),
      { status: 201 }
    );
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request: Request) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const data = pushSubscriptionSchema.pick({ endpoint: true }).parse(
      await request.json()
    );

    await notificationService.unsubscribeFromPush(user.id, data.endpoint);

    return ok({ unsubscribed: true });
  } catch (error) {
    return fail(error);
  }
}
