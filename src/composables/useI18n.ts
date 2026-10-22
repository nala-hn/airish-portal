import { computed } from "vue";
import { useA11ySettings, type AppLocale } from "@/composables/useA11ySettings";
import idCommon from "@/locales/id/common.json";
import enCommon from "@/locales/en/common.json";
import idHome from "@/locales/id/home.json";
import enHome from "@/locales/en/home.json";
import idArtworks from "@/locales/id/artworks.json";
import enArtworks from "@/locales/en/artworks.json";
import idRent from "@/locales/id/rent.json";
import enRent from "@/locales/en/rent.json";
import idArtists from "@/locales/id/artists.json";
import enArtists from "@/locales/en/artists.json";
import idArticles from "@/locales/id/articles.json";
import enArticles from "@/locales/en/articles.json";
import idProfile from "@/locales/id/profile.json";
import enProfile from "@/locales/en/profile.json";
import idAuth from "@/locales/id/auth.json";
import enAuth from "@/locales/en/auth.json";
import idPartnership from "@/locales/id/partnership.json";
import enPartnership from "@/locales/en/partnership.json";

const catalogs: Record<AppLocale, Record<string, string>> = {
  id: { ...idCommon, ...idHome, ...idArtworks, ...idRent, ...idArtists, ...idArticles, ...idProfile, ...idAuth, ...idPartnership },
  en: { ...enCommon, ...enHome, ...enArtworks, ...enRent, ...enArtists, ...enArticles, ...enProfile, ...enAuth, ...enPartnership },
};

export function useI18n() {
  const { prefs } = useA11ySettings();
  const locale = computed(() => prefs.locale);

  function t(key: string, params?: Record<string, string | number>) {
    let str = catalogs[prefs.locale]?.[key] ?? catalogs.id[key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        str = str.replace(`{${k}}`, String(v));
      }
    }
    return str;
  }

  return { t, locale };
}
