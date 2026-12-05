import arEG from "@/locales/ar-EG.json";

export type Locale = "ar-EG";
export type Dictionaries = typeof arEG;

export const defaultLocale: Locale = "ar-EG";

export function getDictionary(): Dictionaries {
  return arEG;
}

export function formatMessage(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? `{${key}}`));
}
