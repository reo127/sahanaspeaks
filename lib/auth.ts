import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "sahana_admin_session";
export const USER_COOKIE_NAME = "sahana_user_session";

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    "sahana-speaks-dev-fallback-secret-change-me"
  );
}

export function getAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL?.trim() || "admin@sahanaspeaks.com").toLowerCase(),
    password: process.env.ADMIN_PASSWORD?.trim() || "ChangeMe123!",
  };
}

function signPayload(data: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifySignedPayload(
  token: string | undefined | null
): Record<string, unknown> | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as Record<string, unknown>;
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createSessionToken(email: string): string {
  return signPayload({
    role: "admin",
    email: email.toLowerCase(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  });
}

export function verifySessionToken(
  token: string | undefined | null
): { email: string } | null {
  const parsed = verifySignedPayload(token);
  if (!parsed || typeof parsed.email !== "string") return null;
  if (parsed.role && parsed.role !== "admin") return null;
  return { email: parsed.email };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token) !== null;
}

// ---------- User Email OTP Session ----------

export function createUserSessionToken(email: string): string {
  return signPayload({
    role: "user",
    email: email.trim().toLowerCase(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 14, // 14 days
  });
}

export function verifyUserSessionToken(
  token: string | undefined | null
): { email: string } | null {
  const parsed = verifySignedPayload(token);
  if (!parsed || parsed.role !== "user" || typeof parsed.email !== "string") {
    return null;
  }
  return { email: parsed.email };
}

export async function getAuthenticatedUserEmail(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_COOKIE_NAME)?.value;
  return verifyUserSessionToken(token)?.email ?? null;
}

export function hashOtp(email: string, code: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`${email.trim().toLowerCase()}:${code.trim()}`)
    .digest("hex");
}

export function verifyOtpHash(email: string, code: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashOtp(email, code));
  const expected = Buffer.from(expectedHash);
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}
