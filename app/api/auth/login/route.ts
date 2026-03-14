import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { authService } from "@/modules/auth/auth.service";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { loginSchema } from "@/lib/validation/auth";
import { fail, ok } from "@/lib/utils/api";
import { getSessionCookieName } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    await assertRateLimit(request, "auth-login", 10, 60);
    const contentType = request.headers.get("content-type") ?? "";
    const payload =
      contentType.includes("application/json")
        ? await request.json()
        : Object.fromEntries((await request.formData()).entries());
    const data = loginSchema.parse(payload);
    const result = await authService.login(data);

    cookies().set(getSessionCookieName(), result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      expires: result.expiresAt,
      path: "/",
      priority: "high"
    });

    const { passwordHash, ...safeUser } = result.user;

    if (!contentType.includes("application/json")) {
      return NextResponse.redirect(new URL("/dashboard", request.url), 303);
    }

    return ok({
      user: safeUser,
      expiresAt: result.expiresAt
    });
  } catch (error) {
    return fail(error);
  }
}
