import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { authService } from "@/modules/auth/auth.service";
import { assertTrustedOrigin } from "@/lib/security/csrf";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { registerSchema } from "@/lib/validation/auth";
import { fail, ok } from "@/lib/utils/api";
import { getSessionCookieName } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertTrustedOrigin(request);
    await assertRateLimit(request, "auth-register", 5, 60);
    const contentType = request.headers.get("content-type") ?? "";
    const payload =
      contentType.includes("application/json")
        ? await request.json()
        : Object.fromEntries((await request.formData()).entries());
    const data = registerSchema.parse(payload);
    const user = await authService.register(data);
    const login = await authService.login({
      email: data.email,
      password: data.password
    });

    cookies().set(getSessionCookieName(), login.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      expires: login.expiresAt,
      path: "/",
      priority: "high"
    });

    const { passwordHash, ...safeUser } = user;

    if (!contentType.includes("application/json")) {
      return NextResponse.redirect(new URL("/dashboard", request.url), 303);
    }

    return ok(safeUser, { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
