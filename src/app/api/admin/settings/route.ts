import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  getContactSettings,
  getSiteMediaSettings,
  updateContactSettings,
  updateSiteMediaSettings,
} from "@/lib/db";
import { contactSettingsSchema, siteMediaSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const [contact, siteMedia] = await Promise.all([
    getContactSettings(),
    getSiteMediaSettings(),
  ]);
  return NextResponse.json({ contact, siteMedia });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const section = body?.section;

  if (section === "contact") {
    const parsed = contactSettingsSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid contact details." },
        { status: 400 },
      );
    }
    const contact = await updateContactSettings(parsed.data);
    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/about");
    revalidatePath("/catalogue");
    return NextResponse.json({ contact });
  }

  if (section === "siteMedia") {
    const parsed = siteMediaSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid media settings." },
        { status: 400 },
      );
    }
    const siteMedia = await updateSiteMediaSettings(parsed.data);
    revalidatePath("/");
    revalidatePath("/about");
    return NextResponse.json({ siteMedia });
  }

  return NextResponse.json({ error: "Invalid settings section." }, { status: 400 });
}
