import { requireApiUser } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { caregiverInviteSchema } from "@/lib/validation/caregivers";
import { caregiverService } from "@/modules/caregivers/caregiver.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireApiUser();
    return ok(await caregiverService.list(user.id));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const data = caregiverInviteSchema.parse(await request.json());
    return ok(await caregiverService.invite(user.id, data), { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
