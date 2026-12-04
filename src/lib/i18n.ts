import en from "@content/i18n/en.json";
import ta from "@content/i18n/ta.json";

export const locales = ["en", "ta"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export type Dictionary = typeof en;
const dictionaries: Record<Locale, Dictionary> = { en, ta };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.en;
}

/** Localised text stored in content JSON as { en, ta } */
export type LocalizedText = { en: string; ta: string };
export type LocalizedList = { en: string[]; ta: string[] };

export function tr(text: LocalizedText, locale: Locale): string {
  return text[locale] || text.en;
}

export function trList(list: LocalizedList, locale: Locale): string[] {
  return list[locale]?.length ? list[locale] : list.en;
}

export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "ta" : "en";
}

/** Prefix an internal path with the locale: href("ta", "/projects") -> "/ta/projects" */
export function href(locale: Locale, path = "/"): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}
