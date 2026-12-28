import { useRouter } from 'next/router';
import { useCallback } from 'react';
import en from '@/locales/en.json';
import ptBr from '@/locales/pt-br.json';

const DEFAULT_LOCALE = 'pt-br';

// Importadas estaticamente para que os textos já façam parte do HTML pré-renderizado
const translations: Record<string, unknown> = {
  'pt-br': ptBr,
  en,
};

export function useTranslation() {
  const router = useRouter();
  const { locale = DEFAULT_LOCALE, locales, asPath } = router;

  const t = useCallback((key: string, fallback?: string): string => {
    const keys = key.split('.');
    let value: unknown = translations[locale] ?? translations[DEFAULT_LOCALE];

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = (value as Record<string, unknown>)[k];
      } else {
        value = undefined;
        break;
      }
    }

    return typeof value === 'string' ? value : (fallback ?? key);
  }, [locale]);

  const changeLocale = useCallback((newLocale: string) => {
    router.push(asPath, asPath, { locale: newLocale });
  }, [router, asPath]);

  return {
    t,
    locale,
    changeLocale,
    locales: locales || ['pt-br', 'en'],
  };
}
