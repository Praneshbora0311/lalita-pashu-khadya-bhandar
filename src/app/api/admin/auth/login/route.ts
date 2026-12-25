import { NextResponse } from "next/server";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  issueSessionCookie,
} from "@/lib/auth";
import { getAdminByUsername } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

function getClientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

export async function POST(req: Request) {
  try {
    const clientKey = getClientKey(req);
    const rate = checkLoginRateLimit(clientKey);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials." },
        { status: 400 },
      );
    }

    const admin = await getAdminByUsername(parsed.data.username);
    if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 },
      );
    }

    clearLoginRateLimit(clientKey);
    const response = NextResponse.json({
      authenticated: true,
      admin: { username: admin.username, role: admin.role },
    });
    await issueSessionCookie(admin.id, response, req);
    return response;
  } catch (err) {
    console.error("[admin/login] error:", err);
    return NextResponse.json(
      { error: "Authentication service error." },
      { status: 500 },
    );
  }
}
