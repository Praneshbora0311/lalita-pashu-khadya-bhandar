import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ContactPageClient } from "@/components/StaticPagesClient";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getContactSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Call or message LALITA PASHU KHADYA BHANDAR on 9422033035, 9404314103, or 7498503346.",
};

export default async function ContactPage() {
  const contact = await getContactSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        businessName={contact.businessName}
        marathiName={contact.marathiName}
        primaryPhone={contact.phones[0]}
      />
      <ContactPageClient contact={contact} />
      <Footer contact={contact} />
      <WhatsAppFloat
        whatsappNumber={contact.whatsappNumber}
        businessName={contact.businessName}
      />
    </div>
  );
}
