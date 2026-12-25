"use client";

import Link from "next/link";
import { ArrowRight, Clock, ImageIcon, MapPin, MessageCircle, Phone } from "lucide-react";
import { ANIMALS, buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";
import type { ContactSettings, GalleryImageRecord } from "@/lib/db";
import { ANIMAL_NAMES_I18N } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";

export function AboutPageClient({
  contact,
  aboutImageUrl,
}: {
  contact: ContactSettings;
  aboutImageUrl: string;
}) {
  const { lang, t } = useLanguage();

  return (
    <main className="flex-1 pt-[104px] sm:pt-[68px]">
      <section className="surface-forest py-14 text-ivory-50 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-meadow-200">
            {t.about.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            {contact.businessName}
          </h1>
          <p className="mt-2 font-marathi text-xl font-medium text-meadow-200 sm:text-2xl">
            {contact.marathiName}
          </p>
          <p className="mt-3 max-w-2xl font-marathi text-base text-ivory-200/90 sm:text-lg">
            {contact.tagline}
          </p>
        </div>
      </section>

      <section className="surface-ivory py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl shadow-xl">
              <img
                src={aboutImageUrl}
                alt="Serene morning countryside pasture"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
              {t.about.heading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              {t.about.body1}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              {t.about.body2}
            </p>
            <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {ANIMALS.map((animal) => (
                <li key={animal.slug}>
                  <Link
                    href={`/catalogue/${animal.slug}`}
                    className="flex flex-col rounded-2xl border border-ivory-300 bg-ivory-50 px-4 py-3 transition-colors hover:border-meadow-500 hover:bg-meadow-100/50"
                  >
                    <span className="font-semibold text-forest-950">
                      {ANIMAL_NAMES_I18N[animal.slug][lang]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(
                  contact.whatsappNumber,
                  t.whatsapp.generalMessage(contact.businessName),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-meadow-600"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.catalogue.enquireWhatsapp}</span>
              </a>
              <a
                href={buildTelUrl(contact.phones[0])}
                className="inline-flex items-center gap-2 rounded-full border border-forest-900/20 bg-ivory-50 px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-ivory-200"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>
                  {t.nav.call} {contact.phones[0]}
                </span>
              </a>
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-2 rounded-full border border-forest-900/20 px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-ivory-200"
              >
                <span>{t.animalWorld.viewAll}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function GalleryPageClient({
  images,
  contact,
}: {
  images: GalleryImageRecord[];
  contact: ContactSettings;
}) {
  const { t } = useLanguage();

  return (
    <main className="flex-1 pt-[104px] sm:pt-[68px]">
      <section className="surface-forest py-14 text-ivory-50 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-meadow-200">
            {t.gallery.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            {t.gallery.heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ivory-200/90 sm:text-base">
            {t.gallery.subtitle}
          </p>
        </div>
      </section>

      <section className="surface-ivory py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {images.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-ivory-300 bg-ivory-50 px-6 py-16 text-center shadow-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-meadow-100 text-forest-900">
                <ImageIcon className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-forest-950">
                {t.gallery.emptyTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {t.gallery.emptySubtitle}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((img) => (
                <figure
                  key={img.id}
                  className="overflow-hidden rounded-3xl border border-ivory-300 bg-ivory-50 shadow-sm"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || `${contact.businessName} shop photo`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {img.caption ? (
                    <figcaption className="px-5 py-3.5 text-sm font-medium text-forest-950">
                      {img.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export function ContactPageClient({ contact }: { contact: ContactSettings }) {
  const { t } = useLanguage();

  return (
    <main className="flex-1 pt-[104px] sm:pt-[68px]">
      <section className="surface-forest py-14 text-ivory-50 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-meadow-200">
            {t.contact.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            {contact.businessName}
          </h1>
          <p className="mt-2 font-marathi text-lg font-medium text-meadow-200">
            {contact.marathiName} — {contact.tagline}
          </p>
        </div>
      </section>

      <section className="surface-ivory py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {contact.phones.map((phone, idx) => (
              <div
                key={phone}
                className="flex flex-col justify-between rounded-3xl border border-ivory-300 bg-ivory-50 p-7 shadow-sm"
              >
                <div>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-meadow-100 text-forest-900">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-muted">
                    {t.contact.directPhone} {idx + 1}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                    {phone}
                  </p>
                </div>
                <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                  <a
                    href={buildTelUrl(phone)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-crimson-600 px-4 py-3 text-sm font-semibold text-ivory-50 transition-colors hover:bg-crimson-700"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>{t.contact.callNow}</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      phone,
                      t.whatsapp.generalMessage(contact.businessName),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-4 py-3 text-sm font-semibold text-ivory-50 transition-colors hover:bg-meadow-600"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t.contact.whatsapp}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-ivory-300 bg-ivory-50 p-7 shadow-sm">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-crimson-100 text-crimson-700">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-forest-950">
                    {t.contact.addressHeading}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {contact.address || t.contact.addressEmpty}
                  </p>
                  {contact.googleMapsUrl ? (
                    <a
                      href={contact.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-meadow-600"
                    >
                      <span>{t.contact.openMaps}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-ivory-300 bg-ivory-50 p-7 shadow-sm">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-meadow-100 text-forest-900">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-forest-950">
                    {t.contact.hoursHeading}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {contact.businessHours || t.contact.hoursEmpty}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
