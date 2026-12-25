import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDashboardStats } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const stats = await getDashboardStats();
  return NextResponse.json({ stats });
}
