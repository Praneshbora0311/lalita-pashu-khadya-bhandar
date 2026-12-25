import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { GalleryPageClient } from "@/components/StaticPagesClient";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getContactSettings, listGalleryImages } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Authentic shop photographs uploaded directly by LALITA PASHU KHADYA BHANDAR.",
};

export default async function GalleryPage() {
  const [images, contact] = await Promise.all([
    listGalleryImages({ publishedOnly: true }),
    getContactSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        businessName={contact.businessName}
        marathiName={contact.marathiName}
        primaryPhone={contact.phones[0]}
      />
      <GalleryPageClient images={images} contact={contact} />
      <Footer contact={contact} />
      <WhatsAppFloat
        whatsappNumber={contact.whatsappNumber}
        businessName={contact.businessName}
      />
    </div>
  );
}
