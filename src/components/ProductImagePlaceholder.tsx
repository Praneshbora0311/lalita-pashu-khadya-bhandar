"use client";

import { Wheat } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface ProductImagePlaceholderProps {
  productName: string;
  className?: string;
}

/**
 * Premium forest-green, meadow-green, and warm-ivory placeholder displayed
 * automatically whenever a product has no uploaded image.
 */
export function ProductImagePlaceholder({
  productName,
  className = "",
}: ProductImagePlaceholderProps) {
  const { t } = useLanguage();

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(145deg,#132a1c_0%,#1f462d_52%,#2c5c36_100%)] p-5 text-center text-ivory-50 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(247,244,236,0.12),transparent_48%),radial-gradient(circle_at_20%_85%,rgba(111,160,89,0.22),transparent_45%)]"
      />
      <div className="relative z-10 flex flex-col items-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-ivory-100/25 bg-ivory-50/10 text-meadow-200 shadow-inner">
          <Wheat className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-3 line-clamp-2 max-w-[90%] font-display text-base font-bold tracking-tight text-ivory-50 sm:text-lg">
          {productName}
        </p>
        <span className="mt-1.5 rounded-full border border-ivory-100/25 bg-forest-950/45 px-3 py-0.5 text-[11px] font-medium text-meadow-200">
          {t.catalogue.photoPending}
        </span>
      </div>
    </div>
  );
}
