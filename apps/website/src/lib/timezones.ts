import { timezoneOptions as curatedTimezoneOptions } from '@/config/education';

export const isIanaTimeZone = (value: string) => {
  try {
    Intl.DateTimeFormat('en', { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
};

export const detectedTimeZone = () => {
  if (typeof Intl === 'undefined') return '';
  const value = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  return isIanaTimeZone(value) ? value : '';
};

export const browserTimezoneOptions = () => {
  const supportedValuesOf = (Intl as typeof Intl & {
    supportedValuesOf?: (key: 'timeZone') => string[];
  }).supportedValuesOf;
  const supported = typeof supportedValuesOf === 'function' ? supportedValuesOf('timeZone') : [];
  const detected = detectedTimeZone();
  return Array.from(new Set([...curatedTimezoneOptions, detected, ...supported].filter(Boolean))).sort((a, b) => a.localeCompare(b));
};
