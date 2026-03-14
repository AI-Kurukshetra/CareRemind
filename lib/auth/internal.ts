import { AppError } from "@/lib/utils/api";

export function requireInternalToken(request: Request) {
  const value = request.headers.get("authorization");

  if (value !== `Bearer ${process.env.INTERNAL_API_TOKEN}`) {
    throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
  }
}
