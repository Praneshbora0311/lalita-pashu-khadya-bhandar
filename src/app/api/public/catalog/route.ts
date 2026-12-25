import { NextResponse } from "next/server";
import { isValidAnimalSlug } from "@/lib/constants";
import {
  getContactSettings,
  getSiteMediaSettings,
  listCategories,
  listGalleryImages,
  listProducts,
} from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const animalParam = url.searchParams.get("animal");

    const animalSlug =
      animalParam && isValidAnimalSlug(animalParam) ? animalParam : undefined;

    const [categories, products, gallery, contact, siteMedia] =
      await Promise.all([
        listCategories(),
        listProducts({ animalSlug, publishedOnly: true }),
        listGalleryImages({ publishedOnly: true }),
        getContactSettings(),
        getSiteMediaSettings(),
      ]);

    return NextResponse.json({
      categories,
      products,
      gallery,
      contact,
      siteMedia,
    });
  } catch (err) {
    console.error("[public/catalog] error:", err);
    return NextResponse.json(
      { error: "Unable to load catalogue data." },
      { status: 500 },
    );
  }
}
