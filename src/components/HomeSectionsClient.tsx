"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ImageIcon,
  MapPin,
  MessageCircle,
  PackageOpen,
  Phone,
} from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";
import type {
  ContactSettings,
  GalleryImageRecord,
  ProductRecord,
} from "@/lib/db";
import { useLanguage } from "./LanguageProvider";
import { ProductCard } from "./ProductCard";

interface HomeSectionsClientProps {
  products: ProductRecord[];
  gallery: GalleryImageRecord[];
  contact: ContactSettings;
  aboutImageUrl: string;
}

export function HomeSectionsClient({
  products,
  gallery,
  contact,
  aboutImageUrl,
}: HomeSectionsClientProps) {
  const { t } = useLanguage();

  const bhardaProducts = products.filter(
    (p) => p.catalogueGroup === "bharda_pashu_khadya",
  );
  const generalProducts = products.filter(
    (p) => p.catalogueGroup !== "bharda_pashu_khadya",
  );
  const featuredGallery = gallery.slice(0, 6);

  return (
    <>
      {/* C. PRODUCT CATALOGUE */}
      <section
        id="catalogue"
        className="border-b border-ivory-300/80 bg-ivory-50 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson-600">
                {t.catalogue.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
                {t.catalogue.heading}
              </h2>
              <p className="mt-2 max-w-2xl font-marathi text-sm text-earth-700 sm:text-base">
                {contact.tagline}
              </p>
            </div>
            <Link
              href="/catalogue"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-meadow-600 md:self-auto"
            >
              <span>{t.catalogue.openFull}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-dashed border-ivory-300 bg-ivory-100/80 px-6 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-meadow-100 text-forest-900">
                <PackageOpen className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold text-forest-950">
                {t.catalogue.emptyTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                {t.catalogue.emptySubtitle}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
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
              </div>
            </div>
          ) : (
            <div className="mt-10 space-y-14">
              {generalProducts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between border-b border-ivory-300 pb-3">
                    <h3 className="font-display text-2xl font-bold text-forest-950">
                      {t.catalogue.generalGroupTitle}
                    </h3>
                    <span className="rounded-full bg-meadow-100 px-3 py-1 text-xs font-bold text-forest-900">
                      {generalProducts.length}
                    </span>
                  </div>
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {generalProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        contact={contact}
                      />
                    ))}
                  </div>
                </div>
              )}

              {bhardaProducts.length > 0 && (
                <div id="bharda-pashu-khadya" className="scroll-mt-24">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-crimson-100 pb-3">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                        {t.catalogue.bhardaGroupTitle}
                      </h3>
                      <p className="mt-1 font-marathi text-sm text-earth-700">
                        {t.catalogue.bhardaGroupSubtitle}
                      </p>
                    </div>
                    <span className="rounded-full bg-crimson-100 px-3 py-1 text-xs font-bold text-crimson-700">
                      {bhardaProducts.length}
                    </span>
                  </div>
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {bhardaProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        contact={contact}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* D. ABOUT US */}
      <section
        id="about"
        className="surface-ivory border-b border-ivory-300/80 py-16 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl shadow-xl">
              <img
                src={aboutImageUrl}
                alt="Morning sunlight over calm green countryside pasture"
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-forest-950/30 via-transparent to-transparent"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson-600">
              {t.about.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
              {contact.businessName}
            </h2>
            <p className="mt-2 font-marathi text-lg font-semibold text-forest-800">
              {contact.marathiName}
            </p>
            <p className="mt-4 font-marathi text-base leading-relaxed text-earth-700">
              {contact.tagline}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              {t.about.body1} {t.about.body2}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-meadow-600"
              >
                <span>{t.about.learnMore}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-forest-900/20 bg-ivory-50 px-5 py-2.5 text-sm font-semibold text-forest-900 transition-colors hover:bg-ivory-200"
              >
                <span>{t.about.contactUs}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* E. GALLERY */}
      <section
        id="gallery"
        className="border-b border-ivory-300/80 bg-ivory-50 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson-600">
                {t.gallery.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
                {t.gallery.heading}
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-forest-900/20 bg-ivory-50 px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-forest-900 hover:text-ivory-50 md:self-auto"
            >
              <span>{t.gallery.viewGallery}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {featuredGallery.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredGallery.map((img) => (
                <figure
                  key={img.id}
                  className="overflow-hidden rounded-3xl border border-ivory-300 bg-ivory-100 shadow-sm"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.caption || `${contact.businessName} photograph`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {img.caption ? (
                    <figcaption className="px-4 py-3 text-sm text-forest-900">
                      {img.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-3xl border border-dashed border-ivory-300 bg-ivory-100/80 px-6 py-14 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-meadow-100 text-forest-900">
                <ImageIcon className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-3 font-display text-xl font-bold text-forest-950">
                {t.gallery.emptyTitle}
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
                {t.gallery.emptySubtitle}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* F. CONTACT US */}
      <section id="contact" className="surface-ivory py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson-600">
              {t.contact.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
              {t.contact.heading}
            </h2>
            <p className="mt-2 font-marathi text-base text-earth-700">
              {contact.marathiName} — {contact.tagline}
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {contact.phones.map((phone) => (
              <div
                key={phone}
                className="flex flex-col justify-between rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm"
              >
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-meadow-100 text-forest-900">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-muted">
                    {t.contact.directPhone}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-forest-950">
                    {phone}
                  </p>
                </div>
                <div className="mt-6 flex gap-2.5">
                  <a
                    href={buildTelUrl(phone)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-crimson-600 px-4 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-crimson-700"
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
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-4 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-meadow-600"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t.contact.whatsapp}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {(contact.address || contact.googleMapsUrl || contact.businessHours) && (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {(contact.address || contact.googleMapsUrl) && (
                <div className="rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-crimson-600" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-forest-950">
                        {t.contact.addressHeading}
                      </h3>
                      {contact.address ? (
                        <p className="mt-1 text-sm leading-relaxed text-muted">
                          {contact.address}
                        </p>
                      ) : null}
                      {contact.googleMapsUrl ? (
                        <a
                          href={contact.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-forest-900 underline underline-offset-4 hover:text-crimson-600"
                        >
                          {t.contact.openMaps}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              )}

              {contact.businessHours && (
                <div className="rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm">
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-crimson-600" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-forest-950">
                        {t.contact.hoursHeading}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {contact.businessHours}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
