"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle, PackageOpen } from "lucide-react";
import { ANIMALS, buildWhatsAppUrl } from "@/lib/constants";
import type {
  AnimalCategoryRecord,
  ContactSettings,
  ProductRecord,
} from "@/lib/db";
import { ANIMAL_NAMES_I18N } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { ProductCard } from "./ProductCard";

interface CatalogueViewClientProps {
  categories: AnimalCategoryRecord[];
  products: ProductRecord[];
  contact: ContactSettings;
}

export function CatalogueViewClient({
  categories,
  products,
  contact,
}: CatalogueViewClientProps) {
  const { lang, t } = useLanguage();

  const bhardaProducts = products.filter(
    (p) => p.catalogueGroup === "bharda_pashu_khadya",
  );
  const generalProducts = products.filter(
    (p) => p.catalogueGroup !== "bharda_pashu_khadya",
  );

  return (
    <main className="flex-1 pt-[104px] sm:pt-[68px]">
      <section className="surface-forest py-14 text-ivory-50 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-meadow-200">
            {t.catalogue.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            {t.catalogue.heading}
          </h1>
          <p className="mt-3 max-w-2xl font-marathi text-base text-ivory-200/90 sm:text-lg">
            {contact.marathiName} — {contact.tagline}
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {ANIMALS.map((animal) => {
              const count = products.filter((p) =>
                p.animalSlugs.includes(animal.slug),
              ).length;
              return (
                <Link
                  key={animal.slug}
                  href={`/catalogue/${animal.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-ivory-100/25 bg-ivory-50/10 px-4 py-2 text-sm font-semibold text-ivory-50 backdrop-blur-sm transition-colors hover:bg-ivory-50 hover:text-forest-950"
                >
                  <span>{ANIMAL_NAMES_I18N[animal.slug][lang]}</span>
                  {count > 0 && (
                    <span className="rounded-full bg-meadow-500 px-2 py-0.5 text-[11px] font-bold text-ivory-50">
                      {count}
                    </span>
                  )}
                </Link>
              );
            })}
            <a
              href="#bharda-pashu-khadya"
              className="inline-flex items-center gap-2 rounded-full border border-crimson-500/50 bg-crimson-600/80 px-4 py-2 text-sm font-semibold text-ivory-50 hover:bg-crimson-600"
            >
              <span>{t.catalogue.bhardaGroupTitle}</span>
              <span className="rounded-full bg-ivory-50/20 px-2 py-0.5 text-[11px] font-bold">
                {bhardaProducts.length}
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Six Animal Categories */}
      <section className="surface-ivory border-b border-ivory-300/80 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ANIMALS.map((animal) => {
              const cat = categories.find((c) => c.slug === animal.slug);
              const imgUrl = cat?.heroImageUrl || animal.heroImage;
              const count = products.filter((p) =>
                p.animalSlugs.includes(animal.slug),
              ).length;
              return (
                <Link
                  key={animal.slug}
                  href={`/catalogue/${animal.slug}`}
                  className="group overflow-hidden rounded-3xl border border-ivory-300 bg-ivory-50 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-forest-900">
                    <img
                      src={imgUrl}
                      alt={ANIMAL_NAMES_I18N[animal.slug][lang]}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 p-5">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-forest-950">
                        {ANIMAL_NAMES_I18N[animal.slug][lang]}
                      </h2>
                      <p className="mt-1 text-xs text-muted">
                        {count === 0
                          ? t.catalogue.noProductsYet
                          : count === 1
                            ? t.catalogue.productCountOne
                            : `${count} ${t.catalogue.productCountMany}`}
                      </p>
                    </div>
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-meadow-100 text-forest-900 transition-colors group-hover:bg-forest-900 group-hover:text-ivory-50">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Products grouped cleanly */}
      <section className="bg-ivory-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {products.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ivory-300 bg-ivory-100/80 px-6 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-meadow-100 text-forest-900">
                <PackageOpen className="h-7 w-7" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-2xl font-bold text-forest-950">
                {t.catalogue.emptyTitle}
              </p>
              <a
                href={buildWhatsAppUrl(
                  contact.whatsappNumber,
                  t.whatsapp.generalMessage(contact.businessName),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-meadow-600"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.catalogue.enquireWhatsapp}</span>
              </a>
            </div>
          ) : (
            <div className="space-y-16">
              {generalProducts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between border-b border-ivory-300 pb-4">
                    <h2 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                      {t.catalogue.generalGroupTitle}
                    </h2>
                    <span className="rounded-full bg-meadow-100 px-3 py-1 text-xs font-bold text-forest-900">
                      {generalProducts.length}
                    </span>
                  </div>
                  <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-crimson-100 pb-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                        {t.catalogue.bhardaGroupTitle}
                      </h2>
                      <p className="mt-1 font-marathi text-sm text-earth-700">
                        {t.catalogue.bhardaGroupSubtitle}
                      </p>
                    </div>
                    <span className="rounded-full bg-crimson-100 px-3 py-1 text-xs font-bold text-crimson-700">
                      {bhardaProducts.length}
                    </span>
                  </div>
                  <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
    </main>
  );
}
