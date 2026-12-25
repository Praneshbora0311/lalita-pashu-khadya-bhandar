import { CountrysideExperience } from "@/components/CountrysideExperience";
import { Footer } from "@/components/Footer";
import { HomeSectionsClient } from "@/components/HomeSectionsClient";
import { Navbar } from "@/components/Navbar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import {
  getContactSettings,
  getSiteMediaSettings,
  listCategories,
  listGalleryImages,
  listProducts,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, products, gallery, contact, siteMedia] = await Promise.all([
    listCategories(),
    listProducts({ publishedOnly: true }),
    listGalleryImages({ publishedOnly: true }),
    getContactSettings(),
    getSiteMediaSettings(),
  ]);

  const aboutImageUrl =
    siteMedia.aboutImageUrl || "/images/countryside-about.jpg";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: contact.businessName,
    alternateName: contact.marathiName,
    description: contact.tagline,
    telephone: contact.phones.map((p) => `+91${p}`),
    ...(contact.address ? { address: contact.address } : {}),
    ...(contact.businessHours ? { openingHours: contact.businessHours } : {}),
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <Navbar
        businessName={contact.businessName}
        marathiName={contact.marathiName}
        primaryPhone={contact.phones[0]}
      />

      <main className="flex-1">
        <CountrysideExperience
          categories={categories}
          contact={contact}
          heroImageUrl={siteMedia.heroImageUrl}
        />

        <HomeSectionsClient
          products={products}
          gallery={gallery}
          contact={contact}
          aboutImageUrl={aboutImageUrl}
        />
      </main>

      <Footer contact={contact} />
      <WhatsAppFloat
        whatsappNumber={contact.whatsappNumber}
        businessName={contact.businessName}
      />
    </div>
  );
}
