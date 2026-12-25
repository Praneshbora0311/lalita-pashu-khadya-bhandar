import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { ANIMALS } from "@/lib/constants";
import { createProduct, listProducts } from "@/lib/db";
import { productCreateSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const products = await listProducts();
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product data." },
      { status: 400 },
    );
  }

  const animalSlugs =
    parsed.data.animalSlugs ??
    (parsed.data.animalSlug ? [parsed.data.animalSlug] : []);

  const product = await createProduct({
    name: parsed.data.name,
    nameMr: parsed.data.nameMr,
    nameHi: parsed.data.nameHi,
    description: parsed.data.description,
    descriptionMr: parsed.data.descriptionMr,
    descriptionHi: parsed.data.descriptionHi,
    benefitsEn: parsed.data.benefitsEn,
    benefitsMr: parsed.data.benefitsMr,
    benefitsHi: parsed.data.benefitsHi,
    precautionsEn: parsed.data.precautionsEn,
    precautionsMr: parsed.data.precautionsMr,
    precautionsHi: parsed.data.precautionsHi,
    storageEn: parsed.data.storageEn,
    storageMr: parsed.data.storageMr,
    storageHi: parsed.data.storageHi,
    nutritionNotes: parsed.data.nutritionNotes,
    sourceUrls: parsed.data.sourceUrls,
    verificationStatus: parsed.data.verificationStatus,
    animalSlugs,
    catalogueGroup: parsed.data.catalogueGroup,
    imageUrl: parsed.data.imageUrl ?? "",
    isPublished: parsed.data.isPublished,
    isAvailable: parsed.data.isAvailable,
  });

  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath(`/catalogue/product/${product.id}`);
  for (const a of ANIMALS) {
    revalidatePath(`/catalogue/${a.slug}`);
  }

  return NextResponse.json({ product }, { status: 201 });
}
