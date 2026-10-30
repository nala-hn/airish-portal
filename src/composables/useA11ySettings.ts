import { computed, reactive, watch } from "vue";
import { useA11yToast } from "@/composables/useA11yToast";

const STORAGE_KEY = "airish_a11y_prefs";
export const FONT_SCALE_PRESETS = [1, 1.15, 1.3] as const;
export type FontScalePreset = (typeof FONT_SCALE_PRESETS)[number];
export type AppLocale = "id" | "en";

export interface A11yPrefs {
  fontScale: FontScalePreset;
  highContrast: boolean;
  dyslexiaFriendly: boolean;
  reduceMotion: boolean;
  highlightFocus: boolean;
  locale: AppLocale;
}

const DEFAULTS: A11yPrefs = {
  fontScale: 1,
  highContrast: false,
  dyslexiaFriendly: false,
  reduceMotion: false,
  highlightFocus: false,
  locale: "id",
};

function normalizeFontScale(value: number): FontScalePreset {
  const preset = FONT_SCALE_PRESETS.find((scale) => Math.abs(scale - value) < 0.05);
  return preset ?? 1;
}

function loadLegacy(): Partial<A11yPrefs> | null {
  const hasLegacy =
    localStorage.getItem("airish_font_scale") ||
    localStorage.getItem("airish_contrast") ||
    localStorage.getItem("airish_motion") ||
    localStorage.getItem("airish_dyslexia") ||
    localStorage.getItem("airish_focus");

  if (!hasLegacy) return null;

  return {
    fontScale: normalizeFontScale(parseFloat(localStorage.getItem("airish_font_scale") || "1")),
    highContrast: localStorage.getItem("airish_contrast") === "true",
    reduceMotion: localStorage.getItem("airish_motion") === "true",
    dyslexiaFriendly: localStorage.getItem("airish_dyslexia") === "true",
    highlightFocus: localStorage.getItem("airish_focus") === "true",
  };
}

function getUrlLangParam(): AppLocale | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const lang = params.get("lang")?.toLowerCase();
    if (lang === "en") return "en";
    if (lang === "id" || lang === "id-id") return "id";
  } catch {
    /* ignore */
  }
  return null;
}

function load(): A11yPrefs {
  const urlLang = getUrlLangParam();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<A11yPrefs>;
      return {
        ...DEFAULTS,
        ...parsed,
        fontScale: normalizeFontScale(Number(parsed.fontScale ?? DEFAULTS.fontScale)),
        locale: urlLang ?? (parsed.locale === "en" ? "en" : "id"),
      };
    }
  } catch {
    /* ignore */
  }

  const legacy = loadLegacy();
  if (legacy) {
    return {
      ...DEFAULTS,
      ...legacy,
      fontScale: normalizeFontScale(Number(legacy.fontScale ?? 1)),
      locale: urlLang ?? DEFAULTS.locale,
    };
  }

  return { ...DEFAULTS, locale: urlLang ?? DEFAULTS.locale };
}

const prefs = reactive(load()) as A11yPrefs;
let watcherStarted = false;

function apply() {
  const html = document.documentElement;
  html.style.setProperty("--font-scale", String(prefs.fontScale));
  html.style.fontSize = `${16 * prefs.fontScale}px`;
  html.setAttribute("data-font-scale", String(prefs.fontScale));
  html.setAttribute("data-reduce-motion", String(prefs.reduceMotion));
  html.lang = prefs.locale === "en" ? "en" : "id";

  document.body.classList.toggle("high-contrast", prefs.highContrast);
  document.body.classList.toggle("dyslexia-friendly", prefs.dyslexiaFriendly);
  document.body.classList.toggle("reduce-motion", prefs.reduceMotion);
  document.body.classList.toggle("highlight-focus", prefs.highlightFocus);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}

function ensureWatcher() {
  if (watcherStarted) return;
  watcherStarted = true;
  watch(prefs, apply, { deep: true });
}

export function bootstrapA11ySettings() {
  apply();
  ensureWatcher();
}

export function useReducedMotion() {
  ensureWatcher();
  return computed(
    () =>
      prefs.reduceMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches),
  );
}

export function useA11ySettings() {
  ensureWatcher();
  const { showToast } = useA11yToast();

  const speechLang = computed(() => (prefs.locale === "en" ? "en-US" : "id-ID"));

  function toggleHighContrast() {
    prefs.highContrast = !prefs.highContrast;
    showToast(prefs.highContrast ? "Mode Kontras Tinggi Aktif" : "Mode Kontras Normal Aktif");
  }

  function toggleReduceMotion() {
    prefs.reduceMotion = !prefs.reduceMotion;
    showToast(prefs.reduceMotion ? "Animasi Ambient Dinonaktifkan" : "Animasi Ambient Aktif");
  }

  function toggleDyslexiaFriendly() {
    prefs.dyslexiaFriendly = !prefs.dyslexiaFriendly;
    showToast(prefs.dyslexiaFriendly ? "Mode Ramah Disleksia Aktif" : "Mode Teks Normal Aktif");
  }

  function toggleHighlightFocus() {
    prefs.highlightFocus = !prefs.highlightFocus;
    showToast(prefs.highlightFocus ? "Sorot Fokus Keyboard Aktif" : "Sorot Fokus Normal");
  }

  function setFontScale(scale: FontScalePreset) {
    prefs.fontScale = scale;
    showToast(`Ukuran Teks: ${Math.round(scale * 100)}%`);
  }

  function setLocale(locale: AppLocale) {
    prefs.locale = locale;
    showToast(locale === "en" ? "Language: English" : "Bahasa: Indonesia");
  }

  function resetSettings() {
    Object.assign(prefs, DEFAULTS);
    localStorage.removeItem("airish_font_scale");
    localStorage.removeItem("airish_contrast");
    localStorage.removeItem("airish_motion");
    localStorage.removeItem("airish_dyslexia");
    localStorage.removeItem("airish_focus");
    apply();
    showToast("Setelan Aksesibilitas telah direset ke default.");
  }

  return {
    prefs,
    speechLang,
    apply,
    toggleHighContrast,
    toggleReduceMotion,
    toggleDyslexiaFriendly,
    toggleHighlightFocus,
    setFontScale,
    setLocale,
    resetSettings,
  };
}
