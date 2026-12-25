"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { buildTelUrl, BRAND } from "@/lib/constants";
import { useLanguage } from "./LanguageProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";

interface NavbarProps {
  businessName?: string;
  marathiName?: string;
  primaryPhone?: string;
  transparentOnTop?: boolean;
}

export function Navbar({
  businessName = BRAND.name,
  marathiName = BRAND.marathiName,
  primaryPhone = BRAND.phones[0],
  transparentOnTop = false,
}: NavbarProps) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/#animal-world", label: t.nav.animalWorld },
    { href: "/catalogue", label: t.nav.catalogue },
    { href: "/about", label: t.nav.about },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/contact", label: t.nav.contact },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isLightOverlay = transparentOnTop && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isLightOverlay
          ? "bg-gradient-to-b from-forest-950/75 via-forest-950/40 to-transparent text-ivory-50"
          : "bg-ivory-50/95 text-forest-950 border-b border-ivory-300/80 shadow-sm backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 focus-visible:rounded-md"
          aria-label={`${businessName} — Home`}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-crimson-700/20 bg-crimson-600 text-sm font-bold text-ivory-50"
            aria-hidden="true"
          >
            ल
          </span>
          <div className="min-w-0">
            <span
              className={`block truncate font-display text-sm font-bold tracking-tight sm:text-base ${
                isLightOverlay ? "text-ivory-50" : "text-forest-900"
              }`}
            >
              {businessName}
            </span>
            <span
              className={`block truncate font-marathi text-[11px] font-medium leading-tight sm:text-xs ${
                isLightOverlay ? "text-ivory-100/90" : "text-earth-700"
              }`}
            >
              {marathiName}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : link.href.startsWith("/#")
                  ? false
                  : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                  isLightOverlay
                    ? isActive
                      ? "bg-ivory-50/20 text-ivory-50"
                      : "text-ivory-100/90 hover:bg-ivory-50/15 hover:text-ivory-50"
                    : isActive
                      ? "bg-forest-900 text-ivory-50"
                      : "text-forest-900/80 hover:bg-meadow-100 hover:text-forest-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="ml-1.5">
            <LanguageSwitcher dark={isLightOverlay} />
          </div>

          <a
            href={buildTelUrl(primaryPhone)}
            className={`ml-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-all ${
              isLightOverlay
                ? "bg-ivory-50 text-forest-950 hover:bg-ivory-200"
                : "bg-crimson-600 text-ivory-50 hover:bg-crimson-700"
            }`}
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{primaryPhone}</span>
          </a>
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="hidden sm:block">
            <LanguageSwitcher compact dark={isLightOverlay} />
          </div>
          <a
            href={buildTelUrl(primaryPhone)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isLightOverlay
                ? "bg-ivory-50/20 text-ivory-50 hover:bg-ivory-50/30"
                : "bg-crimson-600 text-ivory-50 hover:bg-crimson-700"
            }`}
            aria-label={`${t.nav.call} ${primaryPhone}`}
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isLightOverlay
                ? "bg-ivory-50/20 text-ivory-50 hover:bg-ivory-50/30"
                : "bg-ivory-200 text-forest-950 hover:bg-ivory-300"
            }`}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Small mobile always-visible compact language switcher bar */}
      <div className="flex items-center justify-center border-t border-ivory-200/80 bg-ivory-100/95 px-3 py-1.5 sm:hidden">
        <LanguageSwitcher compact />
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="border-t border-ivory-300 bg-ivory-50 px-4 py-4 shadow-lg lg:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : link.href.startsWith("/#")
                    ? false
                    : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                    isActive
                      ? "bg-forest-900 text-ivory-50"
                      : "text-forest-950 hover:bg-meadow-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <a
              href={buildTelUrl(primaryPhone)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-crimson-600 px-4 py-3 text-base font-semibold text-ivory-50"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>
                {t.nav.call} {primaryPhone}
              </span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
