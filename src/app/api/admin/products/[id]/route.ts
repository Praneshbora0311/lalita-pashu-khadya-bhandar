import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { ANIMALS } from "@/lib/constants";
import { deleteProduct, getProductById, updateProduct } from "@/lib/db";
import { deleteStoredImageIfManaged } from "@/lib/storage";
import { productUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const product = await getProductById(id);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const existing = await getProductById(id);
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = productUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product update." },
      { status: 400 },
    );
  }

  const { animalSlug, animalSlugs, ...rest } = parsed.data;
  const nextAnimalSlugs =
    animalSlugs !== undefined
      ? animalSlugs
      : animalSlug !== undefined
        ? animalSlug
          ? [animalSlug]
          : []
        : undefined;

  const updated = await updateProduct(id, {
    ...rest,
    ...(nextAnimalSlugs !== undefined ? { animalSlugs: nextAnimalSlugs } : {}),
  });
  if (!updated) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (
    parsed.data.imageUrl !== undefined &&
    existing.imageUrl &&
    parsed.data.imageUrl !== existing.imageUrl
  ) {
    await deleteStoredImageIfManaged(existing.imageUrl);
  }

  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath(`/catalogue/product/${id}`);
  for (const a of ANIMALS) {
    revalidatePath(`/catalogue/${a.slug}`);
  }

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const removed = await deleteProduct(id);
  if (!removed) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (removed.imageUrl) {
    await deleteStoredImageIfManaged(removed.imageUrl);
  }

  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath(`/catalogue/product/${id}`);
  for (const a of ANIMALS) {
    revalidatePath(`/catalogue/${a.slug}`);
  }

  return NextResponse.json({ success: true, deletedId: removed.id });
}
