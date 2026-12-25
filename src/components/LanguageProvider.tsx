"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { DICT, type Dictionary, type Lang } from "@/lib/i18n";

const STORAGE_KEY = "lpkb_lang";

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => undefined,
  t: DICT.en,
});

function isValidLang(value: unknown): value is Lang {
  return value === "en" || value === "mr" || value === "hi";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidLang(saved) && saved !== "en") {
        const raf = window.requestAnimationFrame(() => setLangState(saved));
        return () => window.cancelAnimationFrame(raf);
      }
    } catch {
      // Ignore storage access errors
    }
    return undefined;
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: DICT[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
