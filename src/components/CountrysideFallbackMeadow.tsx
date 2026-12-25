"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ANIMALS, type AnimalSlug } from "@/lib/constants";

interface CountrysideFallbackMeadowProps {
  heroImageUrl: string;
  selectedSlug: AnimalSlug | null;
  onSelectAnimal: (slug: AnimalSlug) => void;
  onHoverChange: (slug: AnimalSlug | null) => void;
}

/**
 * Lightweight photorealistic meadow experience used on mobile devices,
 * reduced-motion setups, and as the instant first-paint / WebGL fallback.
 * All 6 animals stand naturally inside the countryside with touch-friendly
 * non-overlapping interactive hit areas.
 */
export function CountrysideFallbackMeadow({
  heroImageUrl,
  selectedSlug,
  onSelectAnimal,
  onHoverChange,
}: CountrysideFallbackMeadowProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-forest-900 select-none">
      {/* Lush countryside hero photography */}
      <Image
        src={heroImageUrl}
        alt="Lush green countryside pasture hills with blue sky and morning clouds"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Soft natural atmospheric sunlight gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-forest-950/50 via-transparent to-forest-950/35"
      />

      {/* Subtle flying bird silhouettes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] left-0 animate-meadow-bird"
      >
        <svg
          width="54"
          height="20"
          viewBox="0 0 54 20"
          fill="none"
          className="text-forest-950/60"
        >
          <path
            d="M2 12C6 6 10 6 14 11C18 6 22 6 26 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M30 8C33 4 36 4 39 7C42 4 45 4 48 8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Desktop/Tablet positioned photorealistic animals inside the meadow */}
      <div className="absolute inset-0 hidden sm:block">
        {ANIMALS.map((animal, idx) => {
          const isActive = selectedSlug === animal.slug;
          const sizeClass =
            animal.slug === "buffaloes"
              ? "w-[20%] max-w-[235px]"
              : animal.slug === "horses"
                ? "w-[18%] max-w-[215px]"
                : animal.slug === "cow"
                  ? "w-[19%] max-w-[225px]"
                  : animal.slug === "goats"
                    ? "w-[13%] max-w-[155px]"
                    : animal.slug === "sheep"
                      ? "w-[13.5%] max-w-[160px]"
                      : "w-[8.5%] max-w-[100px]";

          return (
            <button
              key={animal.slug}
              type="button"
              onClick={() => onSelectAnimal(animal.slug)}
              onMouseEnter={() => onHoverChange(animal.slug)}
              onMouseLeave={() => onHoverChange(null)}
              onFocus={() => onHoverChange(animal.slug)}
              onBlur={() => onHoverChange(null)}
              style={{
                left: `${animal.hotspot.x}%`,
                top: `${animal.hotspot.y}%`,
                animationDelay: `${idx * 0.7}s`,
              }}
              aria-label={`Explore ${animal.name} (${animal.marathiName}) catalogue`}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-300 focus-visible:outline-none ${sizeClass} ${
                isActive ? "z-30 scale-105" : "z-10 hover:z-30 hover:scale-105"
              }`}
            >
              {/* Soft grounded shadow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-[10%] bottom-[1%] left-[10%] h-[14%] rounded-full bg-forest-950/55 blur-md"
              />
              <img
                src={animal.cutoutImage}
                alt={`${animal.name} (${animal.marathiName})`}
                className={`relative h-auto w-full object-contain drop-shadow-[0_6px_12px_rgba(12,29,19,0.38)] animate-meadow-breathe ${
                  isActive ? "brightness-105" : ""
                }`}
              />
              <span
                className={`pointer-events-none absolute -top-9 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold shadow-lg transition-all ${
                  isActive
                    ? "border-ivory-50 bg-forest-950 text-ivory-50 opacity-100"
                    : "border-ivory-50/40 bg-forest-950/75 text-ivory-50 opacity-90 backdrop-blur-sm group-hover:bg-forest-950"
                }`}
              >
                <span>{animal.name}</span>
                <span className="font-marathi text-[11px] text-meadow-200">
                  {animal.marathiName}
                </span>
                <ArrowRight className="h-3 w-3 text-meadow-300" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Small mobile: clean non-overlapping 3x2 animal meadow strip at bottom */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-forest-950/85 via-forest-950/35 to-transparent p-3 pt-16 sm:hidden">
        <div className="grid grid-cols-3 gap-2">
          {ANIMALS.map((animal) => (
            <button
              key={animal.slug}
              type="button"
              onClick={() => onSelectAnimal(animal.slug)}
              aria-label={`Explore ${animal.name} (${animal.marathiName}) catalogue`}
              className="group relative flex flex-col items-center rounded-2xl border border-ivory-50/25 bg-ivory-50/12 p-2 backdrop-blur-sm transition-transform active:scale-95"
            >
              <div className="relative h-16 w-full">
                <img
                  src={animal.cutoutImage}
                  alt={`${animal.name} (${animal.marathiName})`}
                  className="h-full w-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
                />
              </div>
              <span className="mt-1 text-xs font-bold text-ivory-50">
                {animal.name}
              </span>
              <span className="font-marathi text-[10px] text-meadow-200">
                {animal.marathiName}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
