import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  addGalleryImage,
  deleteGalleryImage,
  listGalleryImages,
} from "@/lib/db";
import { deleteStoredImageIfManaged } from "@/lib/storage";
import { galleryCreateSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const images = await listGalleryImages();
  return NextResponse.json({ images });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = galleryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid gallery image." },
      { status: 400 },
    );
  }

  const image = await addGalleryImage(parsed.data);
  revalidatePath("/");
  revalidatePath("/gallery");
  return NextResponse.json({ image }, { status: 201 });
}

export async function DELETE(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  if (!id) {
    return NextResponse.json({ error: "Image ID required." }, { status: 400 });
  }
  const removed = await deleteGalleryImage(id);
  if (!removed) {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }
  await deleteStoredImageIfManaged(removed.imageUrl);
  revalidatePath("/");
  revalidatePath("/gallery");
  return NextResponse.json({ success: true });
}
