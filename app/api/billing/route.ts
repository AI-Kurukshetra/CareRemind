import { requireApiUser } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { checkoutSchema } from "@/lib/validation/billing";
import { billingService } from "@/modules/billing/billing.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireApiUser();
    return ok(await billingService.getDashboard(user.id));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const data = checkoutSchema.parse(await request.json());
    return ok(await billingService.checkout(user.id, data), { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
