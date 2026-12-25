"use client";

import Link from "next/link";
import { ArrowLeft, MessageCircle, PackageOpen, Phone } from "lucide-react";
import {
  ANIMALS,
  buildTelUrl,
  buildWhatsAppUrl,
  type AnimalSlug,
} from "@/lib/constants";
import type { ContactSettings, ProductRecord } from "@/lib/db";
import { ANIMAL_NAMES_I18N } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { ProductCard } from "./ProductCard";

interface AnimalCatalogueClientProps {
  slug: AnimalSlug;
  heroImage: string;
  products: ProductRecord[];
  contact: ContactSettings;
}

export function AnimalCatalogueClient({
  slug,
  heroImage,
  products,
  contact,
}: AnimalCatalogueClientProps) {
  const { lang, t } = useLanguage();
  const title = ANIMAL_NAMES_I18N[slug][lang];

  const availableProducts = products.filter((p) => p.isAvailable);
  const unavailableProducts = products.filter((p) => !p.isAvailable);

  const generalAnimalEnquiry = buildWhatsAppUrl(
    contact.whatsappNumber,
    t.whatsapp.animalMessage(contact.businessName, title),
  );

  return (
    <main className="flex-1 pt-[104px] sm:pt-[68px]">
      <section className="relative h-[44svh] min-h-[320px] max-h-[480px] w-full overflow-hidden bg-forest-950">
        <img
          src={heroImage}
          alt={title}
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/35 to-forest-950/20"
        />

        <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-between px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
          <Link
            href="/#animal-world"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-ivory-50/35 bg-forest-950/55 px-4 py-2 text-xs font-semibold text-ivory-50 backdrop-blur-sm transition-colors hover:bg-forest-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.animalWorld.backToMeadow}</span>
          </Link>

          <div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-ivory-50 sm:text-6xl">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-ivory-100/90 sm:text-base">
              {t.catalogue.heading}
            </p>
          </div>
        </div>
      </section>

      <div className="border-b border-ivory-300 bg-ivory-50">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          {ANIMALS.map((a) => {
            const active = a.slug === slug;
            return (
              <Link
                key={a.slug}
                href={`/catalogue/${a.slug}`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-forest-900 text-ivory-50"
                    : "bg-ivory-200/70 text-forest-900 hover:bg-meadow-100"
                }`}
              >
                <span>{ANIMAL_NAMES_I18N[a.slug][lang]}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <section className="surface-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {products.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-ivory-300 bg-ivory-50 px-6 py-16 text-center shadow-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-meadow-100 text-forest-900">
                <PackageOpen className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                {t.catalogue.emptyTitle}
              </h2>
              <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted">
                {t.catalogue.animalEmptySubtitle}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={generalAnimalEnquiry}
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
            <div className="space-y-14">
              {availableProducts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between gap-4 border-b border-ivory-300 pb-4">
                    <h2 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                      {t.catalogue.availableHeading}
                    </h2>
                    <span className="rounded-full bg-meadow-100 px-3 py-1 text-xs font-bold text-forest-900">
                      {availableProducts.length}
                    </span>
                  </div>
                  <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {availableProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        contact={contact}
                        contextAnimalSlug={slug}
                      />
                    ))}
                  </div>
                </div>
              )}

              {unavailableProducts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between gap-4 border-b border-crimson-100 pb-4">
                    <h2 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                      {t.catalogue.unavailableHeading}
                    </h2>
                    <span className="rounded-full bg-crimson-100 px-3 py-1 text-xs font-bold text-crimson-700">
                      {unavailableProducts.length}
                    </span>
                  </div>
                  <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {unavailableProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        contact={contact}
                        contextAnimalSlug={slug}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
