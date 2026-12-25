"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Info,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";
import type { ContactSettings, ProductRecord } from "@/lib/db";
import { ANIMAL_NAMES_I18N, pickLocalizedText } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { ProductImagePlaceholder } from "./ProductImagePlaceholder";

interface ProductDetailClientProps {
  product: ProductRecord;
  contact: ContactSettings;
}

export function ProductDetailClient({
  product,
  contact,
}: ProductDetailClientProps) {
  const { lang, t } = useLanguage();

  const displayName = pickLocalizedText(
    lang,
    product.name,
    product.nameMr,
    product.nameHi,
  );
  const desc = pickLocalizedText(
    lang,
    product.description,
    product.descriptionMr,
    product.descriptionHi,
  );
  const benefits = pickLocalizedText(
    lang,
    product.benefitsEn,
    product.benefitsMr,
    product.benefitsHi,
  );
  const precautions = pickLocalizedText(
    lang,
    product.precautionsEn,
    product.precautionsMr,
    product.precautionsHi,
  );
  const storage = pickLocalizedText(
    lang,
    product.storageEn,
    product.storageMr,
    product.storageHi,
  );

  const animalLabels = product.animalSlugs
    .map((s) => ANIMAL_NAMES_I18N[s][lang])
    .join(", ");

  const whatsappUrl = buildWhatsAppUrl(
    contact.whatsappNumber,
    t.whatsapp.productMessage(
      contact.businessName,
      product.name,
      animalLabels || undefined,
    ),
  );

  return (
    <main className="surface-ivory flex-1 pt-[112px] pb-20 sm:pt-[84px]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/catalogue"
          className="inline-flex items-center gap-2 rounded-full border border-forest-900/20 bg-ivory-50 px-4 py-2 text-xs font-semibold text-forest-900 hover:bg-forest-900 hover:text-ivory-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.catalogue.backToCatalogue}</span>
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Image / Placeholder */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-ivory-300 bg-forest-900 shadow-lg">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ProductImagePlaceholder productName={displayName} />
              )}
              <span
                className={`absolute top-4 left-4 rounded-full px-3.5 py-1 text-xs font-semibold shadow-sm ${
                  product.isAvailable
                    ? "bg-forest-900/90 text-ivory-50"
                    : "bg-crimson-600 text-ivory-50"
                }`}
              >
                {product.isAvailable ? t.catalogue.available : t.catalogue.unavailable}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest-900 px-5 py-3 text-sm font-semibold text-ivory-50 hover:bg-meadow-600"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.catalogue.enquireWhatsapp}</span>
              </a>
              <a
                href={buildTelUrl(contact.phones[0])}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-crimson-600 px-5 py-3 text-sm font-semibold text-ivory-50 hover:bg-crimson-700"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{t.catalogue.callForEnquiry}</span>
              </a>
            </div>
          </div>

          {/* Structured Multilingual Info */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {product.catalogueGroup === "bharda_pashu_khadya" && (
                  <span className="rounded-full bg-crimson-100 px-3 py-1 text-xs font-bold text-crimson-700">
                    {t.catalogue.bhardaGroupTitle}
                  </span>
                )}
                {product.verificationStatus === "pending_verification" && (
                  <span className="rounded-full bg-earth-300/40 px-3 py-1 text-xs font-semibold text-earth-900">
                    {t.catalogue.pendingVerification}
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-display text-3xl font-extrabold text-forest-950 sm:text-4xl">
                {displayName}
              </h1>
              {displayName !== product.name && (
                <p className="mt-1 text-sm font-medium text-muted">
                  {product.name}
                </p>
              )}
            </div>

            {/* Suitable animals */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
                {t.catalogue.suitableAnimals}
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.animalSlugs.length > 0 ? (
                  product.animalSlugs.map((slug) => (
                    <Link
                      key={slug}
                      href={`/catalogue/${slug}`}
                      className="rounded-full border border-forest-900/20 bg-ivory-50 px-3.5 py-1.5 text-xs font-semibold text-forest-950 hover:bg-forest-900 hover:text-ivory-50"
                    >
                      {ANIMAL_NAMES_I18N[slug][lang]}
                    </Link>
                  ))
                ) : (
                  <span className="rounded-full border border-dashed border-earth-300 px-3.5 py-1.5 text-xs text-earth-700">
                    {t.catalogue.unassignedPending}
                  </span>
                )}
              </div>
            </div>

            {desc && (
              <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-5">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950">
                  <Info className="h-4 w-4 text-meadow-600" aria-hidden="true" />
                  <span>{t.catalogue.description}</span>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                  {desc}
                </p>
              </div>
            )}

            {benefits && (
              <div className="rounded-2xl border border-meadow-200 bg-meadow-100/50 p-5">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950">
                  <Sparkles className="h-4 w-4 text-meadow-600" aria-hidden="true" />
                  <span>{t.catalogue.benefits}</span>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-forest-900 sm:text-base">
                  {benefits}
                </p>
              </div>
            )}

            {product.nutritionNotes && (
              <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-5">
                <h2 className="font-display text-base font-bold text-forest-950">
                  {t.catalogue.nutritionNotes}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {product.nutritionNotes}
                </p>
              </div>
            )}

            {precautions && (
              <div className="rounded-2xl border border-crimson-100 bg-crimson-100/40 p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-crimson-700">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.catalogue.precautions}</span>
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-forest-900">
                  {precautions}
                </p>
              </div>
            )}

            {storage && (
              <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-forest-950">
                  <Archive className="h-4 w-4 text-earth-700" aria-hidden="true" />
                  <span>{t.catalogue.storage}</span>
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {storage}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
