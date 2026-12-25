import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ar } from '../locales/ar.ts';
import { en } from '../locales/en.ts';
import type { CategoryCode } from '../data/categories.ts';

export type Language = 'ar' | 'en';

interface I18nContextValue {
  lang: Language;
  dir: 'rtl' | 'ltr';
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string) => string;
  categoryName: (code: string) => string;
  categoryDesc: (code: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const DICTIONARIES: Record<Language, Record<string, string>> = {
  ar,
  en,
};

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('raseen_lang');
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const dir: 'rtl' | 'ltr' = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem('raseen_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang, dir]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const t = useCallback(
    (key: string): string => DICTIONARIES[lang][key] ?? DICTIONARIES.en[key] ?? key,
    [lang],
  );

  const categoryName = useCallback(
    (code: string): string => DICTIONARIES[lang][`category.${code as CategoryCode}`] ?? code,
    [lang],
  );

  const categoryDesc = useCallback(
    (code: string): string => DICTIONARIES[lang][`categoryDesc.${code as CategoryCode}`] ?? '',
    [lang],
  );

  const value = useMemo(
    () => ({ lang, dir, setLang, toggleLang, t, categoryName, categoryDesc }),
    [lang, dir, setLang, toggleLang, t, categoryName, categoryDesc],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
