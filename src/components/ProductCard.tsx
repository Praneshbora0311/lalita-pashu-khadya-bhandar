"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl, type AnimalSlug } from "@/lib/constants";
import type { ContactSettings, ProductRecord } from "@/lib/db";
import { ANIMAL_NAMES_I18N, pickLocalizedText } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { ProductImagePlaceholder } from "./ProductImagePlaceholder";

interface ProductCardProps {
  product: ProductRecord;
  contact: ContactSettings;
  contextAnimalSlug?: AnimalSlug;
}

/**
 * Displays a product with optional image (theme placeholder when blank),
 * localized name/description/benefits, suitable animal chips, View Details link,
 * and WhatsApp Enquiry button. STRICTLY NO price/MRP/discount anywhere.
 */
export function ProductCard({
  product,
  contact,
  contextAnimalSlug,
}: ProductCardProps) {
  const { lang, t } = useLanguage();

  const displayName = pickLocalizedText(
    lang,
    product.name,
    product.nameMr,
    product.nameHi,
  );
  const displayDesc = pickLocalizedText(
    lang,
    product.description,
    product.descriptionMr,
    product.descriptionHi,
  );
  const displayBenefits = pickLocalizedText(
    lang,
    product.benefitsEn,
    product.benefitsMr,
    product.benefitsHi,
  );

  const animalContextLabel = contextAnimalSlug
    ? ANIMAL_NAMES_I18N[contextAnimalSlug][lang]
    : undefined;

  const enquiryMessage = t.whatsapp.productMessage(
    contact.businessName,
    product.name,
    animalContextLabel,
  );
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber, enquiryMessage);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-ivory-300 bg-ivory-50 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <Link
        href={`/catalogue/product/${product.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-forest-900"
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={displayName}
            loading="lazy"
            className={`h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
              !product.isAvailable ? "opacity-75 grayscale-[30%]" : ""
            }`}
          />
        ) : (
          <ProductImagePlaceholder productName={displayName} />
        )}
        <span
          className={`absolute top-3.5 left-3.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
            product.isAvailable
              ? "bg-forest-900/90 text-ivory-50"
              : "bg-crimson-600 text-ivory-50"
          }`}
        >
          {product.isAvailable ? t.catalogue.available : t.catalogue.unavailable}
        </span>
        {product.verificationStatus === "pending_verification" && (
          <span className="absolute right-3.5 bottom-3.5 rounded-full bg-earth-900/85 px-2.5 py-0.5 text-[10px] font-semibold text-ivory-100 backdrop-blur-sm">
            {t.catalogue.pendingVerification}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {product.catalogueGroup === "bharda_pashu_khadya" && (
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-crimson-600">
            {t.catalogue.bhardaGroupTitle}
          </p>
        )}

        <h3 className="mt-1 font-display text-xl font-bold text-forest-950">
          <Link
            href={`/catalogue/product/${product.id}`}
            className="hover:text-meadow-600"
          >
            {displayName}
          </Link>
        </h3>
        {lang !== "en" && displayName !== product.name && (
          <p className="text-xs font-medium text-muted">{product.name}</p>
        )}

        {displayDesc && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
            {displayDesc}
          </p>
        )}

        {displayBenefits && product.verificationStatus !== "pending_verification" && (
          <p className="mt-2.5 line-clamp-2 rounded-xl bg-meadow-100/70 px-3 py-2 text-xs leading-relaxed text-forest-900">
            <strong className="font-semibold">{t.catalogue.benefits}: </strong>
            {displayBenefits}
          </p>
        )}

        {/* Suitable animal tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.animalSlugs.length > 0 ? (
            product.animalSlugs.map((slug) => (
              <span
                key={slug}
                className="rounded-full border border-forest-900/15 bg-ivory-100 px-2.5 py-0.5 text-[11px] font-semibold text-forest-900"
              >
                {ANIMAL_NAMES_I18N[slug][lang]}
              </span>
            ))
          ) : (
            <span className="rounded-full border border-dashed border-earth-300 px-2.5 py-0.5 text-[11px] text-earth-700">
              {t.catalogue.unassignedPending}
            </span>
          )}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center gap-2 border-t border-ivory-200 pt-4">
            <Link
              href={`/catalogue/product/${product.id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-forest-900/20 bg-ivory-100 px-3.5 py-2 text-xs font-semibold text-forest-950 transition-colors hover:bg-forest-900 hover:text-ivory-50"
            >
              <span>{t.catalogue.viewDetails}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-forest-900 px-3.5 py-2 text-xs font-semibold text-ivory-50 transition-colors hover:bg-meadow-600"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.catalogue.enquireWhatsapp}</span>
            </a>
            <a
              href={buildTelUrl(contact.phones[0])}
              aria-label={`${t.catalogue.callForEnquiry} — ${product.name}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest-900/20 text-forest-900 transition-colors hover:bg-forest-900 hover:text-ivory-50"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
