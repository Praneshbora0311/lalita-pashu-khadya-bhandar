import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { BRAND } from "@/lib/constants";
import { getContactSettings, getProductById } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product || !product.isPublished) return {};
  return {
    title: product.name,
    description: product.description || `${product.name} at ${BRAND.name}.`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, contact] = await Promise.all([
    getProductById(id),
    getContactSettings(),
  ]);

  if (!product || !product.isPublished) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        businessName={contact.businessName}
        marathiName={contact.marathiName}
        primaryPhone={contact.phones[0]}
      />
      <ProductDetailClient product={product} contact={contact} />
      <Footer contact={contact} />
      <WhatsAppFloat
        whatsappNumber={contact.whatsappNumber}
        businessName={contact.businessName}
      />
    </div>
  );
}
