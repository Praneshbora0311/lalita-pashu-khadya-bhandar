"use client";

import { motion, MotionConfig } from "framer-motion";
import { BRAND } from "@/lib/constants";

interface OwnerBrandBannerProps {
  businessName?: string;
  marathiName?: string;
}

const OWNERS = [
  {
    name: "Rasiklal Bora",
    image: "/images/owners/rasiklal-bora.jpg",
    alt: "Rasiklal Bora",
  },
  {
    name: "Pravin Bora",
    image: "/images/owners/pravin-bora.jpg",
    alt: "Pravin Bora",
  },
] as const;

export function OwnerBrandBanner({
  businessName = BRAND.name,
  marathiName = BRAND.marathiName,
}: OwnerBrandBannerProps) {
  const leftOwner = OWNERS[0];
  const rightOwner = OWNERS[1];

  return (
    <MotionConfig reducedMotion="user">
      <div
        aria-label={`${businessName} — ${marathiName}`}
        className="relative w-full overflow-hidden border-b border-ivory-100/15 bg-[linear-gradient(135deg,#0b1c12_0%,#153322_48%,#0c1e14_100%)] text-ivory-50"
      >
        {/* Subtle atmospheric soft lighting & crimson brand top accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-crimson-500 to-transparent opacity-90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_75%_at_50%_50%,rgba(111,160,89,0.16),transparent_72%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 md:py-3.5 lg:px-8">
          {/* Desktop & Tablet: Left Square Portrait | Exact-Centre Name | Right Square Portrait */}
          <div className="hidden items-center gap-6 md:grid md:grid-cols-[152px_minmax(0,1fr)_152px] lg:grid-cols-[176px_minmax(0,1fr)_176px] lg:gap-10 xl:grid-cols-[184px_minmax(0,1fr)_184px] xl:gap-12">
            {/* LEFT: Rasiklal Bora */}
            <motion.figure
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <div className="aspect-square w-full overflow-hidden rounded-xl border border-ivory-100/35 bg-forest-950 p-1 shadow-[0_14px_32px_rgba(0,0,0,0.48)] ring-1 ring-inset ring-ivory-50/12">
                <div className="relative h-full w-full overflow-hidden rounded-[9px] bg-ivory-100">
                  <img
                    src={leftOwner.image}
                    alt={leftOwner.alt}
                    className="h-full w-full object-cover object-[50%_10%]"
                  />
                </div>
              </div>
              <figcaption className="mt-1.5 whitespace-nowrap text-center font-display text-xs font-semibold tracking-wide text-ivory-50 lg:text-sm">
                {leftOwner.name}
              </figcaption>
            </motion.figure>

            {/* CENTRE: Prominent Shop Name & Marathi Name */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center px-2 text-center"
            >
              <span
                aria-hidden="true"
                className="mb-3 h-[2px] w-12 rounded-full bg-crimson-500/90"
              />
              <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ivory-50 drop-shadow-[0_3px_18px_rgba(0,0,0,0.45)] md:text-[2.05rem] lg:text-[2.85rem] xl:text-[3.35rem]">
                {businessName}
              </h1>
              <div
                aria-hidden="true"
                className="my-2.5 h-px w-24 bg-gradient-to-r from-transparent via-ivory-100/45 to-transparent lg:my-3 lg:w-32"
              />
              <p className="font-marathi text-lg font-semibold tracking-wide text-meadow-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.38)] md:text-xl lg:text-2xl">
                {marathiName}
              </p>
              <span
                aria-hidden="true"
                className="mt-3 h-[2px] w-12 rounded-full bg-crimson-500/90"
              />
            </motion.div>

            {/* RIGHT: Pravin Bora */}
            <motion.figure
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <div className="aspect-square w-full overflow-hidden rounded-xl border border-ivory-100/35 bg-forest-950 p-1 shadow-[0_14px_32px_rgba(0,0,0,0.48)] ring-1 ring-inset ring-ivory-50/12">
                <div className="relative h-full w-full overflow-hidden rounded-[9px] bg-ivory-100">
                  <img
                    src={rightOwner.image}
                    alt={rightOwner.alt}
                    className="h-full w-full object-cover object-[50%_14%]"
                  />
                </div>
              </div>
              <figcaption className="mt-1.5 whitespace-nowrap text-center font-display text-xs font-semibold tracking-wide text-ivory-50 lg:text-sm">
                {rightOwner.name}
              </figcaption>
            </motion.figure>
          </div>

          {/* Mobile: Centered Name + Prominent Side-by-Side Square Portraits */}
          <div className="md:hidden">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center"
            >
              <span
                aria-hidden="true"
                className="mb-2.5 h-[2px] w-10 rounded-full bg-crimson-500/90"
              />
              <h1 className="font-display text-2xl font-extrabold leading-[1.12] tracking-tight text-ivory-50 sm:text-3xl">
                {businessName}
              </h1>
              <div
                aria-hidden="true"
                className="my-2 h-px w-20 bg-gradient-to-r from-transparent via-ivory-100/45 to-transparent"
              />
              <p className="font-marathi text-base font-semibold tracking-wide text-meadow-200 sm:text-lg">
                {marathiName}
              </p>
            </motion.div>

            <div className="mx-auto mt-4 flex max-w-[290px] items-start justify-center gap-5 sm:max-w-[330px] sm:gap-7">
              {OWNERS.map((owner, idx) => (
                <motion.figure
                  key={owner.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.08 + idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex flex-col items-center"
                >
                  <div className="h-[108px] w-[108px] overflow-hidden rounded-xl border border-ivory-100/35 bg-forest-950 p-1 shadow-[0_12px_24px_rgba(0,0,0,0.44)] sm:h-[120px] sm:w-[120px]">
                    <div className="relative h-full w-full overflow-hidden rounded-[8px] bg-ivory-100">
                      <img
                        src={owner.image}
                        alt={owner.alt}
                        className={`h-full w-full object-cover ${
                          idx === 0 ? "object-[50%_10%]" : "object-[50%_14%]"
                        }`}
                      />
                    </div>
                  </div>
                  <figcaption className="mt-1.5 whitespace-nowrap text-center font-display text-xs font-semibold tracking-wide text-ivory-50">
                    {owner.name}
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
