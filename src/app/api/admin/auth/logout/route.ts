import { NextResponse } from "next/server";
import { revokeCurrentSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const response = NextResponse.json({ success: true });
  await revokeCurrentSession(response, req);
  return response;
}
