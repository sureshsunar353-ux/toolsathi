import { en } from './en';
import { ne } from './ne';
import { Language, TranslationDictionary } from './types';

export interface LanguageOption {
  code: Language;
  label: string;
  nativeLabel: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ne', label: 'Nepali', nativeLabel: 'नेपाली' },
];

const DICTIONARIES: Record<Language, TranslationDictionary> = {
  en,
  ne,
};

export function getDictionary(lang: Language): TranslationDictionary {
  return DICTIONARIES[lang] ?? en;
}

export function interpolate(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in params ? String(params[key]) : `{${key}}`,
  );
}
