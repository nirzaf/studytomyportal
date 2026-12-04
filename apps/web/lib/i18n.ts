'use client'

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
// Public English strings are generated from reachable learner routes. The
// server keeps the full dictionary; dashboard/editor strings load on demand.
import enCore from '../locales/generated/en.core.json';
import { loadDateLocale } from './format';

const LOCALE_LOADERS: Record<string, () => Promise<{ default: any }>> = {
  fr: () => import('../locales/fr.json'),
  de: () => import('../locales/de.json'),
  es: () => import('../locales/es.json'),
  ar: () => import('../locales/ar.json'),
  ja: () => import('../locales/ja.json'),
  pt: () => import('../locales/pt.json'),
  ru: () => import('../locales/ru.json'),
  zh: () => import('../locales/zh.json'),
  hi: () => import('../locales/hi.json'),
  ko: () => import('../locales/ko.json'),
  it: () => import('../locales/it.json'),
  tr: () => import('../locales/tr.json'),
  vi: () => import('../locales/vi.json'),
  id: () => import('../locales/id.json'),
  pl: () => import('../locales/pl.json'),
  uk: () => import('../locales/uk.json'),
  nl: () => import('../locales/nl.json'),
  th: () => import('../locales/th.json'),
  bn: () => import('../locales/bn.json'),
  fa: () => import('../locales/fa.json'),
  sk: () => import('../locales/sk.json'),
};

const enStrings: Record<string, unknown> =
  typeof window === 'undefined' ? require('../locales/en.json') : enCore

// Only bundle English; lazy-load all other locales on demand
const resources = {
  en: { common: enStrings },
};

type AdminStringsPromise = Promise<void> & { status?: 'fulfilled'; value?: undefined }

function fulfilledAdminStringsPromise(): AdminStringsPromise {
  const promise = Promise.resolve() as AdminStringsPromise
  promise.status = 'fulfilled'
  promise.value = undefined
  return promise
}

let adminStringsPromise: AdminStringsPromise | null =
  typeof window === 'undefined' ? fulfilledAdminStringsPromise() : null
let adminStringsLoaded = typeof window === 'undefined'

/** Load the English dashboard/editor strings before rendering those routes. */
export function loadAdminStrings(): Promise<void> {
  if (adminStringsPromise) return adminStringsPromise

  const pending: AdminStringsPromise = import('../locales/generated/en.admin.json')
    .then((module) => {
      i18n.addResourceBundle('en', 'common', module.default as Record<string, unknown>, true, true)
      adminStringsLoaded = true
      pending.status = 'fulfilled'
      pending.value = undefined
    })
    .catch((error) => {
      console.warn('Failed to load admin strings', error)
      adminStringsPromise = null
    })

  adminStringsPromise = pending
  return pending
}

export function adminStringsReady(): boolean {
  return adminStringsLoaded
}

async function loadLocale(lng: string) {
  const code = lng.split('-')[0]
  if (code === 'en' || !LOCALE_LOADERS[code]) return;
  if (i18n.hasResourceBundle(code, 'common')) return;

  try {
    const mod = await LOCALE_LOADERS[code]();
    i18n.addResourceBundle(code, 'common', mod.default, true, true);
  } catch (e) {
    console.warn(`Failed to load locale: ${lng}`, e);
  }
}

i18n
  .use(initReactI18next)
  .init({
    lng: 'en',
    resources,
    fallbackLng: 'en',
    ns: ['common'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
    parseMissingKeyHandler: (key: string, defaultValue?: unknown) => {
      if (!adminStringsLoaded) void loadAdminStrings()
      return (defaultValue ?? key) as string
    },
    react: {
      useSuspense: false,
      bindI18nStore: 'added',
    }
  });

// The interface uses English for text and date formatting.
export const initialLocaleReady = Promise.all([
  loadLocale('en'),
  loadDateLocale('en'),
]).then(() => undefined);

/** Only English is available as an application interface language. */
export const SUPPORTED_LANGUAGES = ['en']

export async function changeLanguage(_lng: string) {
  await loadDateLocale('en')
  return i18n.changeLanguage('en')
}

export default i18n;
