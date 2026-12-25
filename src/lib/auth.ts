import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createAdminSession,
  deleteAdminSession,
  findValidAdminSession,
} from "./db";
import { generateSessionToken, hashSessionToken } from "./password";

export const SESSION_COOKIE_NAME = "lpkb_admin_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// In-memory rate limiter for login attempts (per IP/key)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clearLoginRateLimit(key: string): void {
  loginAttempts.delete(key);
}

export interface ActiveAdminSession {
  adminId: string;
  username: string;
  role: "admin";
  tokenHash: string;
}

function isSecureCookie(req?: Request): boolean {
  if (req) {
    const proto = req.headers.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim() === "https";
    return req.url.startsWith("https://");
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return siteUrl.startsWith("https://");
}

export async function issueSessionCookie(
  adminId: string,
  response: NextResponse,
  req?: Request,
): Promise<void> {
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await createAdminSession(tokenHash, adminId, expiresAt.toISOString());

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: rawToken,
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(req),
    path: "/",
    expires: expiresAt,
  });
}

export async function revokeCurrentSession(
  response?: NextResponse,
  req?: Request,
): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    try {
      await deleteAdminSession(hashSessionToken(rawToken));
    } catch {
      // Ignore revoke errors during logout cleanup
    }
  }
  if (response) {
    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookie(req),
      path: "/",
      maxAge: 0,
    });
  }
}

export async function getAdminSession(): Promise<ActiveAdminSession | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken || rawToken.length < 20) {
    return null;
  }
  const tokenHash = hashSessionToken(rawToken);
  const session = await findValidAdminSession(tokenHash);
  if (!session || session.role !== "admin") {
    return null;
  }
  return { ...session, tokenHash };
}

export async function requireAdminApi(): Promise<
  | { ok: true; session: ActiveAdminSession }
  | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized. Administrator sign-in required." },
        { status: 401 },
      ),
    };
  }
  return { ok: true, session };
}
