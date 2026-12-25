import type { Metadata } from "next";
import { CatalogueViewClient } from "@/components/CatalogueViewClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getContactSettings, listCategories, listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Animal Feed Catalogue",
  description:
    "Browse BHARDA & PASHU KHADYA and dedicated animal feed catalogues for Cow, Buffalo, Goat, Sheep, Horse, and Hen at LALITA PASHU KHADYA BHANDAR.",
};

export default async function CataloguePage() {
  const [categories, products, contact] = await Promise.all([
    listCategories(),
    listProducts({ publishedOnly: true }),
    getContactSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        businessName={contact.businessName}
        marathiName={contact.marathiName}
        primaryPhone={contact.phones[0]}
      />
      <CatalogueViewClient
        categories={categories}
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
