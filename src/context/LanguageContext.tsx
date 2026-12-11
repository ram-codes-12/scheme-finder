import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { LanguageCode } from '../types';
import { TRANSLATIONS, TranslationDictionary, getTranslation, translateKey } from '../utils/translations';

export interface LanguageContextType {
  currentLanguage: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, defaultOrParams?: string | Record<string, any>, params?: Record<string, any>) => string;
  translations: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'udyamsetu_language';
const FALLBACK_STORAGE_KEY = 'schemesathi_language';

interface LanguageProviderProps {
  children: ReactNode;
  initialLanguage?: LanguageCode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children, initialLanguage }) => {
  const [currentLanguage, setCurrentLanguageState] = useState<LanguageCode>(() => {
    if (initialLanguage) return initialLanguage;
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY) || localStorage.getItem(FALLBACK_STORAGE_KEY);
      if (saved && (saved === 'en' || saved === 'hi' || saved === 'mr' || saved === 'gu' || saved === 'bn' || saved === 'ta' || saved === 'te' || saved === 'kn')) {
        return saved as LanguageCode;
      }
    } catch (e) {
      // ignore storage access issues
    }
    return 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setCurrentLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      localStorage.setItem(FALLBACK_STORAGE_KEY, lang);
    } catch (e) {
      // ignore storage quota issues
    }
  };

  const translations = useMemo(() => {
    return getTranslation(currentLanguage);
  }, [currentLanguage]);

  const t = useMemo(() => {
    return (key: string, defaultOrParams?: string | Record<string, any>, params?: Record<string, any>): string => {
      let defaultText: string | undefined;
      let interpolationParams: Record<string, any> | undefined;

      if (typeof defaultOrParams === 'string') {
        defaultText = defaultOrParams;
        interpolationParams = params;
      } else if (typeof defaultOrParams === 'object' && defaultOrParams !== null) {
        interpolationParams = defaultOrParams;
        defaultText = undefined;
      }

      return translateKey(currentLanguage, key, defaultText, interpolationParams);
    };
  }, [currentLanguage]);

  const value = useMemo(
    () => ({
      currentLanguage,
      setLanguage,
      t,
      translations
    }),
    [currentLanguage, t, translations]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    // Return a safe fallback if rendered outside provider
    const fallbackLang: LanguageCode = 'en';
    const fallbackTranslations = getTranslation(fallbackLang);
    return {
      currentLanguage: fallbackLang,
      setLanguage: () => {},
      t: (key: string, defaultOrParams?: string | Record<string, any>, params?: Record<string, any>) => {
        const defaultText = typeof defaultOrParams === 'string' ? defaultOrParams : undefined;
        const interpolationParams = typeof defaultOrParams === 'object' ? defaultOrParams : params;
        return translateKey(fallbackLang, key, defaultText, interpolationParams);
      },
      translations: fallbackTranslations
    };
  }
  return context;
};
