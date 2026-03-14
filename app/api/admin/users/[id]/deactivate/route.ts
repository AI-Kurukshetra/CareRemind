import { NextResponse } from "next/server";

import { requirePlatformAdmin } from "@/lib/auth/api-auth";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { fail, ok } from "@/lib/utils/api";
import { uuidParamSchema } from "@/lib/validation/common";
import { adminService } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    assertTrustedOrigin(request);
    await assertRateLimit(request, "admin-deactivate-user", 20, 60);
    const admin = await requirePlatformAdmin();
    const { id } = uuidParamSchema.parse(context.params);
    const user = await adminService.deactivateUser(admin.id, id);

    const contentType = request.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      const { searchParams } = new URL(request.url);
      const q = searchParams.get("q");
      const redirectUrl = new URL("/admin", request.url);

      if (q) {
        redirectUrl.searchParams.set("q", q);
      }

      return NextResponse.redirect(redirectUrl);
    }

    const { passwordHash, ...safeUser } = user;
    return ok(safeUser);
  } catch (error) {
    return fail(error);
  }
}
