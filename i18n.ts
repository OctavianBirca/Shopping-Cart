import React, { createContext, useState, useContext, useEffect, FC, ReactNode } from 'react';

type Translations = { [key: string]: any };
type Replacements = { [key: string]: string | number };

interface LanguageContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string, replacements?: Replacements) => string;
  languages: string[];
  getRawTranslationsForLang: (lang: string) => Translations;
}

const availableLanguages = ['en', 'fr', 'ro', 'ru', 'es', 'de'];

const LanguageContext = createContext<LanguageContextType | null>(null);

export const LanguageProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<string>('en');
  const [translations, setTranslations] = useState<{ [key: string]: Translations } | null>(null);

  useEffect(() => {
    const loadTranslations = async () => {
      try {
        const responses = await Promise.all(
          availableLanguages.map(lang => fetch(`./locales/${lang}.json`))
        );
        
        if (responses.some(res => !res.ok)) {
            throw new Error('Failed to fetch one or more translation files.');
        }

        const jsonData = await Promise.all(responses.map(res => res.json()));
        
        const translationsData = availableLanguages.reduce((acc, lang, index) => {
          acc[lang] = jsonData[index];
          return acc;
        }, {} as { [key: string]: Translations });
        
        setTranslations(translationsData);

        const browserLang = navigator.language.split('-')[0];
        if (availableLanguages.includes(browserLang)) {
          setLanguage(browserLang);
        }
      } catch (error) {
        console.error("Failed to load translations, falling back to English.", error);
        try {
            const enRes = await fetch('./locales/en.json');
            if (enRes.ok) {
                const enData = await enRes.json();
                setTranslations({ en: enData });
            } else {
                setTranslations({ en: {} }); // Set empty to prevent crash
            }
        } catch (fallbackError) {
             console.error("Failed to load even the fallback English translation.", fallbackError);
             setTranslations({ en: {} }); // Set empty to prevent crash
        }
      }
    };
    loadTranslations();
  }, []);

  const t = (key: string, replacements: Replacements = {}): string => {
    if (!translations) {
      return key;
    }

    let text: string | undefined = key.split('.').reduce((obj, k) => obj && obj[k], translations[language] || translations['en']);

    if (!text) {
      text = key.split('.').reduce((obj, k) => obj && obj[k], translations['en']);
    }

    if (!text) {
      return key;
    }

    Object.entries(replacements).forEach(([rKey, value]) => {
      text = text!.replace(new RegExp(`{${rKey}}`, 'g'), String(value));
    });
    
    return text;
  };

  const getRawTranslationsForLang = (lang: string): Translations => {
    if (!translations) return {};
    return translations[lang] || translations['en'];
  };
  
  if (!translations) {
    return null; // Render nothing while loading translations
  }

  return React.createElement(
    LanguageContext.Provider,
    { value: { language, setLanguage, t, languages: availableLanguages, getRawTranslationsForLang } },
    children
  );
};

export const useTranslation = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};
