import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnimalCatalogueClient } from "@/components/AnimalCatalogueClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { ANIMAL_MAP, BRAND, isValidAnimalSlug } from "@/lib/constants";
import { getCategoryBySlug, getContactSettings, listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isValidAnimalSlug(slug)) return {};
  const meta = ANIMAL_MAP[slug];
  return {
    title: `${meta.name} (${meta.marathiName}) Catalogue`,
    description: `Dedicated ${meta.name} feed catalogue at ${BRAND.name} (${BRAND.marathiName}). ${BRAND.description}.`,
    openGraph: {
      title: `${meta.name} (${meta.marathiName}) — ${BRAND.name}`,
      images: [meta.heroImage],
    },
  };
}

export default async function AnimalCataloguePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isValidAnimalSlug(slug)) {
    notFound();
  }

  const meta = ANIMAL_MAP[slug];
  const [category, products, contact] = await Promise.all([
    getCategoryBySlug(slug),
    listProducts({ animalSlug: slug, publishedOnly: true }),
    getContactSettings(),
  ]);

  const heroImage = category?.heroImageUrl || meta.heroImage;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        businessName={contact.businessName}
        marathiName={contact.marathiName}
        primaryPhone={contact.phones[0]}
      />
      <AnimalCatalogueClient
        slug={slug}
        heroImage={heroImage}
        products={products}
        contact={contact}
      />
      <Footer contact={contact} />
      <WhatsAppFloat
        whatsappNumber={contact.whatsappNumber}
        businessName={contact.businessName}
      />
    </div>
  );
}
