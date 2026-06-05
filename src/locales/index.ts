import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import bn from './bn.json';

const resources = {
  en: { translation: en },
  bn: { translation: bn },
};

export const Languages = {
  en: 'English',
  bn: 'বাংলা',
};

// Get saved language from localStorage or browser language
const getSavedLanguage = () => {
  const saved = localStorage.getItem('i18nextLng');
  if (saved) return saved;

  const browserLang = navigator.language.split('-')[0];
  return ['en', 'bn'].includes(browserLang) ? browserLang : 'en';
};

i18n.use(initReactI18next).init({
  resources,
  lng: getSavedLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false, // React already escapes
  },
});

export default i18n;
