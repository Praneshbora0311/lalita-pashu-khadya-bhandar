"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ChevronDown, Compass, Layers } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ANIMALS, BRAND, type AnimalSlug } from "@/lib/constants";
import type { AnimalCategoryRecord, ContactSettings } from "@/lib/db";
import { ANIMAL_NAMES_I18N } from "@/lib/i18n";
import { CountrysideFallbackMeadow } from "./CountrysideFallbackMeadow";
import { useLanguage } from "./LanguageProvider";
import { OwnerBrandBanner } from "./OwnerBrandBanner";

const CountrysideScene3D = dynamic(
  () => import("./CountrysideScene3D").then((mod) => mod.CountrysideScene3D),
  { ssr: false },
);

interface CountrysideExperienceProps {
  categories: AnimalCategoryRecord[];
  contact: ContactSettings;
  heroImageUrl?: string;
}

export function CountrysideExperience({
  categories,
  contact,
  heroImageUrl,
}: CountrysideExperienceProps) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const stageWrapperRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);

  const [hoveredSlug, setHoveredSlug] = useState<AnimalSlug | null>(null);
  const [enable3D, setEnable3D] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);

  const resolvedHeroImage = heroImageUrl?.trim() || "/images/countryside-hero.jpg";

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(min-width: 1024px)");

    const checkWebGL = () => {
      try {
        const canvas = document.createElement("canvas");
        return Boolean(
          window.WebGLRenderingContext &&
            (canvas.getContext("webgl2") || canvas.getContext("webgl")),
        );
      } catch {
        return false;
      }
    };

    const updateMode = () => {
      const reduced = motionMq.matches;
      const desktop = desktopMq.matches;
      setReducedMotion(reduced);
      setIsDesktop(desktop);
      setEnable3D(desktop && !reduced && checkWebGL());
    };

    const rafId = window.requestAnimationFrame(updateMode);
    motionMq.addEventListener("change", updateMode);
    desktopMq.addEventListener("change", updateMode);

    return () => {
      window.cancelAnimationFrame(rafId);
      motionMq.removeEventListener("change", updateMode);
      desktopMq.removeEventListener("change", updateMode);
    };
  }, []);

  // GSAP ScrollTrigger drives smooth cinematic camera progress without scroll hijacking
  useEffect(() => {
    const el = stageWrapperRef.current;
    if (!el || reducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom top",
        scrub: 0.65,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleSelectAnimal = (slug: AnimalSlug) => {
    router.push(`/catalogue/${slug}`);
  };

  const activeCategory = hoveredSlug
    ? categories.find((c) => c.slug === hoveredSlug)
    : null;

  return (
    <section id="home" className="relative w-full pt-[98px] sm:pt-[62px]">
      {/* Premium dark-green family business banner with owners & exact-centre shop name */}
      <OwnerBrandBanner
        businessName={contact.businessName || BRAND.name}
        marathiName={contact.marathiName || BRAND.marathiName}
      />

      {/* Full-width cinematic countryside hero stage — completely unobstructed edge-to-edge */}
      <div
        ref={stageWrapperRef}
        style={{
          backgroundImage: `url("${resolvedHeroImage}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        className="relative h-[78svh] min-h-[500px] max-h-[820px] w-full overflow-hidden bg-forest-900"
      >
        {/* Background: Full 3D WebGL Countryside on desktop, ultra-fast layered meadow on mobile */}
        <div className="absolute inset-0">
          {enable3D && !sceneFailed ? (
            <SceneErrorBoundary onError={() => setSceneFailed(true)}>
              <CountrysideScene3D
                scrollProgressRef={scrollProgressRef}
                hoveredSlug={hoveredSlug}
                onHoverChange={setHoveredSlug}
                onSelectAnimal={handleSelectAnimal}
                reducedMotion={reducedMotion}
                heroImageUrl={resolvedHeroImage}
              />
            </SceneErrorBoundary>
          ) : (
            <CountrysideFallbackMeadow
              heroImageUrl={resolvedHeroImage}
              selectedSlug={hoveredSlug}
              onSelectAnimal={handleSelectAnimal}
              onHoverChange={setHoveredSlug}
            />
          )}
        </div>

        {/* Subtle interactive status & 3D toggle pill at bottom-left on tablet/desktop */}
        <div className="absolute right-4 bottom-5 left-4 z-20 hidden items-end justify-between sm:flex sm:px-4 lg:px-8">
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-ivory-50/30 bg-forest-950/72 px-4 py-2 text-xs text-ivory-50 backdrop-blur-md">
            <Compass className="h-4 w-4 text-meadow-300" aria-hidden="true" />
            {activeCategory ? (
              <span>
                <strong className="font-semibold text-meadow-200">
                  {ANIMAL_NAMES_I18N[activeCategory.slug][lang]}
                </strong>{" "}
                — {t.animalWorld.explore}
              </span>
            ) : (
              <span>{t.animalWorld.hoverHint}</span>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {!isDesktop && !sceneFailed && (
              <button
                type="button"
                onClick={() => setEnable3D((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-ivory-50/35 bg-forest-950/70 px-3.5 py-2 text-xs font-semibold text-ivory-50 backdrop-blur-md hover:bg-forest-950"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {enable3D ? t.animalWorld.photoView : t.animalWorld.live3dView}
                </span>
              </button>
            )}
            <a
              href="#animal-world"
              className="inline-flex items-center gap-1.5 rounded-full border border-ivory-50/35 bg-ivory-50/15 px-3.5 py-2 text-xs font-semibold text-ivory-50 backdrop-blur-md transition-colors hover:bg-ivory-50/25"
            >
              <span>{t.animalWorld.browseAnimals}</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Accessible Animal World Navigation Strip (non-3D accessible equivalent!) */}
      <div
        id="animal-world"
        className="surface-ivory scroll-mt-20 border-b border-ivory-300/80 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson-600">
                {t.animalWorld.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-forest-950 sm:text-4xl">
                {t.animalWorld.heading}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
                {t.animalWorld.subtitle}
              </p>
            </div>
            <Link
              href="/catalogue"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-forest-900/20 bg-ivory-50 px-5 py-2.5 text-sm font-semibold text-forest-900 transition-colors hover:bg-forest-900 hover:text-ivory-50 md:self-auto"
            >
              <span>{t.animalWorld.viewAll}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ANIMALS.map((animal) => {
              const cat = categories.find((c) => c.slug === animal.slug);
              const imgUrl = cat?.heroImageUrl || animal.heroImage;
              const name = ANIMAL_NAMES_I18N[animal.slug][lang];

              return (
                <Link
                  key={animal.slug}
                  href={`/catalogue/${animal.slug}`}
                  onMouseEnter={() => setHoveredSlug(animal.slug)}
                  onMouseLeave={() => setHoveredSlug(null)}
                  className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-3xl bg-forest-900 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:h-80"
                >
                  <img
                    src={imgUrl}
                    alt={name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/25 to-transparent"
                  />
                  <div className="relative z-10 p-6">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-ivory-50 sm:text-3xl">
                          {name}
                        </h3>
                      </div>
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ivory-50 text-forest-950 transition-transform duration-300 group-hover:translate-x-1 group-hover:bg-meadow-400 group-hover:text-ivory-50">
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Tiny React Error Boundary so WebGL errors gracefully fall back to the photorealistic meadow. */
import React from "react";
class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
