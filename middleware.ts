import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPaths = [
  "/dashboard",
  "/medicines",
  "/reminders",
  "/caregivers",
  "/history",
  "/billing",
  "/admin"
];

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  if (
    protectedPaths.some((path) => request.nextUrl.pathname.startsWith(path)) &&
    !request.cookies.get("careremind-session")?.value
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "same-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/medicines/:path*",
    "/reminders/:path*",
    "/caregivers/:path*",
    "/history/:path*",
    "/billing/:path*",
    "/admin/:path*"
  ]
};
