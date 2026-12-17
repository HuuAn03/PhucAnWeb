import { cookies } from "next/headers";
import {
  dictionaries,
  LOCALE_COOKIE_NAME,
  type Locale,
  type StorefrontDictionary,
} from "./dictionaries";

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  if (raw === "en" || raw === "zh" || raw === "vi") {
    return raw;
  }
  return "vi";
}

export async function getStorefrontI18n(): Promise<{
  locale: Locale;
  t: StorefrontDictionary;
}> {
  const locale = await getServerLocale();
  return {
    locale,
    t: dictionaries[locale],
  };
}
