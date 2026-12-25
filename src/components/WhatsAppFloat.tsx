"use client";

import { MessageCircle } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants";
import { useLanguage } from "./LanguageProvider";

interface WhatsAppFloatProps {
  whatsappNumber?: string;
  businessName?: string;
}

export function WhatsAppFloat({
  whatsappNumber = BRAND.defaultWhatsapp,
  businessName = BRAND.name,
}: WhatsAppFloatProps) {
  const { t } = useLanguage();
  const url = buildWhatsAppUrl(
    whatsappNumber,
    t.whatsapp.generalMessage(businessName),
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp.floatLabel}
      className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1f7a3f] px-4 py-3 text-sm font-semibold text-ivory-50 shadow-xl ring-2 ring-ivory-50/40 transition-transform duration-200 hover:scale-105 hover:bg-[#196634] active:scale-95 sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">{t.contact.whatsapp}</span>
    </a>
  );
}
