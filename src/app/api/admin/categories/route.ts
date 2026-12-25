import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { isValidAnimalSlug } from "@/lib/constants";
import { listCategories, updateCategory } from "@/lib/db";
import { categoryUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const categories = await listCategories();
  return NextResponse.json({ categories });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === "string" ? body.slug : "";
  if (!isValidAnimalSlug(slug)) {
    return NextResponse.json({ error: "Invalid animal category." }, { status: 400 });
  }

  const parsed = categoryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid category data." },
      { status: 400 },
    );
  }

  const category = await updateCategory(slug, parsed.data);
  revalidatePath("/");
  revalidatePath(`/catalogue/${slug}`);
  revalidatePath("/catalogue");
  return NextResponse.json({ category });
}
