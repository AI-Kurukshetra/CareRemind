import { requireApiUser } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { uuidParamSchema } from "@/lib/validation/common";
import { medicationUpdateSchema } from "@/lib/validation/medications";
import { medicineService } from "@/modules/medicines/medicine.service";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    assertTrustedOrigin(request);
    const user = await requireApiUser();
    const { id } = uuidParamSchema.parse(context.params);
    const data = medicationUpdateSchema.parse(await request.json());

    return ok(await medicineService.update(id, user.id, data));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    assertTrustedOrigin(_request);
    const user = await requireApiUser();
    const { id } = uuidParamSchema.parse(context.params);
    await medicineService.remove(id, user.id);

    return ok({ deleted: true });
  } catch (error) {
    return fail(error);
  }
}
