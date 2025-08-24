import React, { ReactNode } from 'react';
import i18n from 'i18next';
import { initReactI18next, I18nextProvider } from 'react-i18next';

import enCommon from '../../locales/en/common.json';
import esCommon from '../../locales/es/common.json';

i18n.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
    },
    es: {
      common: esCommon,
    },
  },
  lng: localStorage.getItem('language') || 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
});

interface I18nProviderProps {
  children: ReactNode;
}

export const I18nProvider: React.FC<I18nProviderProps> = ({ children }) => {
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
};