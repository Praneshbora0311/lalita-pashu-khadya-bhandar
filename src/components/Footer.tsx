"use client";

import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import {
  ANIMALS,
  BRAND,
  buildTelUrl,
  buildWhatsAppUrl,
} from "@/lib/constants";
import type { ContactSettings } from "@/lib/db";
import { ANIMAL_NAMES_I18N } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";

interface FooterProps {
  contact: ContactSettings;
}

export function Footer({ contact }: FooterProps) {
  const { lang, t } = useLanguage();
  const year = new Date().getFullYear();
  const whatsappUrl = buildWhatsAppUrl(
    contact.whatsappNumber,
    t.whatsapp.generalMessage(contact.businessName || BRAND.name),
  );

  return (
    <footer className="surface-forest text-ivory-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-crimson-600 text-lg font-bold text-ivory-50 ring-2 ring-ivory-100/20"
                aria-hidden="true"
              >
                ल
              </span>
              <div>
                <p className="font-display text-xl font-bold tracking-tight text-ivory-50 sm:text-2xl">
                  {contact.businessName || BRAND.name}
                </p>
                <p className="font-marathi text-base font-medium text-meadow-200">
                  {contact.marathiName || BRAND.marathiName}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-lg font-marathi text-base leading-relaxed text-ivory-200/90">
              {contact.tagline || BRAND.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-meadow-500 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-meadow-400"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.footer.whatsappEnquiry}</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-ivory-100/25 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-ivory-100/10"
              >
                <span>{t.footer.contactDetails}</span>
              </Link>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-meadow-200">
              {t.footer.animalCatalogues}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 lg:grid-cols-1">
              {ANIMALS.map((animal) => (
                <li key={animal.slug}>
                  <Link
                    href={`/catalogue/${animal.slug}`}
                    className="inline-flex items-center gap-2 text-sm text-ivory-200/90 transition-colors hover:text-ivory-50"
                  >
                    <span>{ANIMAL_NAMES_I18N[animal.slug][lang]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-meadow-200">
              {t.footer.directContact}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {contact.phones.map((phone) => (
                <li key={phone}>
                  <a
                    href={buildTelUrl(phone)}
                    className="inline-flex items-center gap-2.5 text-sm font-medium text-ivory-100 transition-colors hover:text-meadow-200"
                  >
                    <Phone className="h-4 w-4 text-meadow-400" aria-hidden="true" />
                    <span>+91 {phone}</span>
                  </a>
                </li>
              ))}
            </ul>
            {contact.address ? (
              <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-ivory-200/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-meadow-400" aria-hidden="true" />
                <span>{contact.address}</span>
              </p>
            ) : null}
            {contact.businessHours ? (
              <p className="mt-2 text-xs text-ivory-300/80">
                {contact.businessHours}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ivory-100/15 pt-6 text-xs text-ivory-300/80 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {contact.businessName || BRAND.name}. {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/about" className="hover:text-ivory-50">
              {t.nav.about}
            </Link>
            <Link href="/gallery" className="hover:text-ivory-50">
              {t.nav.gallery}
            </Link>
            <Link href="/catalogue" className="hover:text-ivory-50">
              {t.nav.catalogue}
            </Link>
            <Link href="/contact" className="hover:text-ivory-50">
              {t.nav.contact}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
