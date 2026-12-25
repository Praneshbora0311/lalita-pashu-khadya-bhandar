import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteOtherAdminSessions,
  getAdminById,
  updateAdminPassword,
} from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { passwordChangeSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = passwordChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid password input." },
      { status: 400 },
    );
  }

  const admin = await getAdminById(auth.session.adminId);
  if (!admin || !verifyPassword(parsed.data.currentPassword, admin.passwordHash)) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 403 },
    );
  }

  if (parsed.data.currentPassword === parsed.data.newPassword) {
    return NextResponse.json(
      { error: "New password must be different from the current password." },
      { status: 400 },
    );
  }

  const nextHash = hashPassword(parsed.data.newPassword);
  await updateAdminPassword(admin.id, nextHash);
  await deleteOtherAdminSessions(admin.id, auth.session.tokenHash);

  return NextResponse.json({
    success: true,
    message: "Password updated successfully. Other active sessions were signed out.",
  });
}
