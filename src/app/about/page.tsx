import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AboutPageClient } from "@/components/StaticPagesClient";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getContactSettings, getSiteMediaSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "LALITA PASHU KHADYA BHANDAR (ललिता पशु खाद्य भांडार) — पेंड, भुसा, चुनी व पशुखाद्याचे रिटेल व होलसेल विक्रेते.",
};

export default async function AboutPage() {
  const [contact, siteMedia] = await Promise.all([
    getContactSettings(),
    getSiteMediaSettings(),
  ]);
  const aboutImageUrl =
    siteMedia.aboutImageUrl || "/images/countryside-about.jpg";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        businessName={contact.businessName}
        marathiName={contact.marathiName}
        primaryPhone={contact.phones[0]}
      />
      <AboutPageClient contact={contact} aboutImageUrl={aboutImageUrl} />
      <Footer contact={contact} />
      <WhatsAppFloat
        whatsappNumber={contact.whatsappNumber}
        businessName={contact.businessName}
      />
    </div>
  );
}
