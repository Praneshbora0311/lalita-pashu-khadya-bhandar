"use client";

import { LANGUAGES, type Lang } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";

interface LanguageSwitcherProps {
  compact?: boolean;
  dark?: boolean;
}

export function LanguageSwitcher({
  compact = false,
  dark = false,
}: LanguageSwitcherProps) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Select website language"
      className={`inline-flex items-center rounded-full border p-0.5 ${
        dark
          ? "border-ivory-100/30 bg-forest-950/60"
          : "border-ivory-300 bg-ivory-200/80"
      }`}
    >
      {LANGUAGES.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code as Lang)}
            aria-pressed={active}
            className={`cursor-pointer rounded-full font-semibold transition-all ${
              compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs"
            } ${item.code !== "en" ? "font-marathi" : ""} ${
              active
                ? "bg-forest-900 text-ivory-50 shadow-sm"
                : dark
                  ? "text-ivory-100/85 hover:text-ivory-50"
                  : "text-forest-900/80 hover:text-forest-950"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
