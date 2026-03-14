import { requireApiUser } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { medicationSchema } from "@/lib/validation/medications";
import { medicineService } from "@/modules/medicines/medicine.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireApiUser();
    return ok(await medicineService.list(user.id));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const data = medicationSchema.parse(await request.json());
    return ok(await medicineService.create(user.id, data), { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
