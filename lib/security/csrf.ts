import { AppError } from "@/lib/utils/api";

function getTrustedOrigin(request: Request) {
  const appUrl = process.env.APP_URL ?? process.env.NEXT_PUBLIC_APP_URL;

  if (!appUrl) {
    throw new AppError("APP_URL is not configured", 500, "APP_URL_MISSING");
  }

  return new URL(appUrl).origin;
}

export function assertTrustedOrigin(request: Request) {
  const method = request.method.toUpperCase();

  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return;
  }

  const origin = request.headers.get("origin");
  const trustedOrigin = getTrustedOrigin(request);

  if (!origin) {
    throw new AppError("Missing origin header", 403, "CSRF_BLOCKED");
  }

  if (origin !== trustedOrigin) {
    throw new AppError("Cross-site request blocked", 403, "CSRF_BLOCKED");
  }
}
