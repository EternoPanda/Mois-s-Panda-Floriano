import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ptBR from '../locales/pt-BR.json';
import en from '../locales/en.json';
import fr from '../locales/fr.json';

const getInitialLanguage = (): string => {
  try {
    const saved = localStorage.getItem('tf_app_language') || localStorage.getItem('i18nextLng');
    if (saved) {
      if (saved === 'PT' || saved === 'pt' || saved === 'pt-BR') return 'pt-BR';
      if (saved === 'EN' || saved === 'en') return 'en';
      if (saved === 'FR' || saved === 'fr') return 'fr';
    }
  } catch (e) {}
  return 'pt-BR';
};

const resources = {
  'pt-BR': {
    translation: ptBR
  },
  'en': {
    translation: en
  },
  'fr': {
    translation: fr
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getInitialLanguage(),
    fallbackLng: 'pt-BR',
    interpolation: {
      escapeValue: false
    }
  });

export const changeAppLanguage = (langCode: 'pt-BR' | 'en' | 'fr' | 'PT' | 'EN' | 'FR') => {
  let normalized = 'pt-BR';
  let short = 'PT';
  if (langCode === 'en' || langCode === 'EN') {
    normalized = 'en';
    short = 'EN';
  } else if (langCode === 'fr' || langCode === 'FR') {
    normalized = 'fr';
    short = 'FR';
  }

  i18n.changeLanguage(normalized);
  localStorage.setItem('tf_app_language', short);
  localStorage.setItem('i18nextLng', normalized);
  window.dispatchEvent(new CustomEvent('app_language_changed', { detail: short }));
};

export default i18n;
