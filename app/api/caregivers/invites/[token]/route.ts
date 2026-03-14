import { cookies } from "next/headers";

import {
  createServerSession,
  getCurrentUser,
  getSessionCookieName
} from "@/lib/auth/session";
import { createSessionToken } from "@/lib/auth/token";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { fail, ok } from "@/lib/utils/api";
import { caregiverInviteAcceptSchema } from "@/lib/validation/caregivers";
import { caregiverService } from "@/modules/caregivers/caregiver.service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { token: string } }
) {
  try {
    return ok(await caregiverService.getInvite(params.token));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: { token: string } }
) {
  try {
    assertTrustedOrigin(request);
    const session = await getCurrentUser();
    const data = caregiverInviteAcceptSchema.parse(await request.json());
    const result = await caregiverService.accept(
      params.token,
      data,
      session?.user.id
    );

    if (!session?.user) {
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);
      const sessionId = await createServerSession(result.caregiverUser.id, expiresAt);
      const token = createSessionToken(sessionId, result.caregiverUser.id, expiresAt);

      cookies().set(getSessionCookieName(), token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        expires: expiresAt,
        path: "/",
        priority: "high"
      });
    }

    return ok(result);
  } catch (error) {
    return fail(error);
  }
}
