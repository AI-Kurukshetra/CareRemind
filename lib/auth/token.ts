import { createHmac, timingSafeEqual } from "crypto";

import { AppError } from "@/lib/utils/api";

type SessionPayload = {
  sid: string;
  userId: string;
  exp: number;
};

function getSecret() {
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    throw new AppError(
      "NEXTAUTH_SECRET is not configured",
      500,
      "AUTH_SECRET_MISSING"
    );
  }

  return secret;
}

function encode(input: string) {
  return Buffer.from(input).toString("base64url");
}

function decode(input: string) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function sign(encodedPayload: string) {
  return createHmac("sha256", getSecret()).update(encodedPayload).digest("base64url");
}

export function createSessionToken(
  sessionId: string,
  userId: string,
  expiresAt: Date
) {
  const payload: SessionPayload = {
    sid: sessionId,
    userId,
    exp: expiresAt.getTime()
  };

  const encodedPayload = encode(JSON.stringify(payload));
  const signature = sign(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string) {
  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    throw new AppError("Invalid session token", 401, "INVALID_SESSION");
  }

  const expectedSignature = sign(encodedPayload);

  if (signature.length !== expectedSignature.length) {
    throw new AppError("Invalid session token", 401, "INVALID_SESSION");
  }

  if (
    !timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    )
  ) {
    throw new AppError("Invalid session token", 401, "INVALID_SESSION");
  }

  const payload = JSON.parse(decode(encodedPayload)) as SessionPayload;

  if (payload.exp <= Date.now()) {
    throw new AppError("Session expired", 401, "SESSION_EXPIRED");
  }

  return payload;
}
