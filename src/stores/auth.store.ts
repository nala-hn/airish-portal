import { defineStore } from "pinia";
import { ref } from "vue";
import { authService } from "@/services/auth.service";
import { unwrapItem } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import type { UpdateProfilePayload } from "@/types/auth";
import type { CustomerProfile } from "@/types/rental";
import type { UserProfile } from "@/data/mock";
import { useFavoritesStore } from "@/stores/favorites.store";

const EMPTY_PROFILE: UserProfile = {
  name: "",
  email: "",
  phone: "",
  location: "",
  bio: "",
  avatar: "/assets/images/user-1.jpg",
  gender: "male",
  birthDate: "",
};

function readField<T>(row: Record<string, unknown>, ...keys: string[]): T | undefined {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) return row[key] as T;
  }
  return undefined;
}

function mapProfile(customer: CustomerProfile | Record<string, unknown>): UserProfile {
  const row = customer as Record<string, unknown>;
  const gender = readField<string>(row, "gender");
  return {
    name: readField<string>(row, "name") ?? "",
    email: readField<string>(row, "email") ?? "",
    phone: readField<string>(row, "phone") ?? "",
    avatar: readField<string>(row, "avatar_url", "avatarUrl") ?? EMPTY_PROFILE.avatar,
    gender: gender === "female" ? "female" : "male",
    birthDate: readField<string>(row, "birth_date", "birthDate") ?? "",
    location: readField<string>(row, "location") ?? "",
    bio: readField<string>(row, "bio") ?? "",
  };
}

function toUpdatePayload(data: Partial<UserProfile>): UpdateProfilePayload {
  const payload: UpdateProfilePayload = {};
  if (data.name !== undefined) payload.name = data.name;
  if (data.phone !== undefined) payload.phone = data.phone || undefined;
  if (data.gender !== undefined) payload.gender = data.gender;
  if (data.birthDate !== undefined) {
    const normalized = normalizeBirthDate(data.birthDate);
    if (normalized) payload.birth_date = normalized;
  }
  if (data.location !== undefined) payload.location = data.location.trim();
  if (data.bio !== undefined) payload.bio = data.bio.trim();
  if (data.avatar !== undefined) payload.avatar_url = data.avatar || undefined;
  return payload;
}

function normalizeBirthDate(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const dmy = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}`;
  }
  return undefined;
}

export const useAuthStore = defineStore("auth", () => {
  // Credentials are HttpOnly cookies, so the UI can't inspect them. The readable
  // CSRF cookie tells us whether a session probably exists before asking the API.
  const hasStoredSession = () => authService.hasSession();
  const isLoggedIn = ref(hasStoredSession());
  const profile = ref<UserProfile>({ ...EMPTY_PROFILE });
  const profileLoading = ref(false);
  const profileError = ref<string | null>(null);
  const profileReady = ref(!hasStoredSession());

  let hydratePromise: Promise<void> | null = null;

  function resetState() {
    isLoggedIn.value = false;
    profile.value = { ...EMPTY_PROFILE };
    profileReady.value = true;
    profileError.value = null;
    useFavoritesStore().reset();
  }

  async function ensureSession(): Promise<boolean> {
    if (isLoggedIn.value && profileReady.value) return true;
    if (!hasStoredSession()) return false;
    if (!hydratePromise) {
      hydratePromise = hydrateProfile().finally(() => {
        hydratePromise = null;
      });
    }
    await hydratePromise;
    return isLoggedIn.value;
  }

  function sessionExpired() {
    authService.clearLocalSession();
    resetState();
  }

  async function hydrateProfile() {
    if (!hasStoredSession()) {
      resetState();
      return;
    }

    profileLoading.value = true;
    profileError.value = null;
    try {
      // The API client transparently refreshes the cookie session on a 401.
      const response = await authService.me();
      const customer = unwrapItem<CustomerProfile>(response);
      profile.value = mapProfile(customer);
      isLoggedIn.value = true;
      await useFavoritesStore().init();
    } catch (e) {
      // A 401 that survives the refresh attempt already cleared the session via
      // the API client; other failures (network, 5xx) keep the cookies intact.
      resetState();
      profileError.value = extractErrorMessage(e, "Gagal memuat data profil");
    } finally {
      profileLoading.value = false;
      profileReady.value = true;
    }
  }

  // Login/register responses carry no tokens: the API already set the session
  // cookies, so we only need to load the profile.
  async function applySession() {
    isLoggedIn.value = true;
    profileReady.value = false;
    await hydrateProfile();
  }

  async function login(email: string, password: string) {
    await authService.login(email, password);
    await applySession();
  }

  async function loginWithGoogle(idToken: string) {
    await authService.loginWithGoogle(idToken);
    await applySession();
  }

  async function register(payload: { name: string; email: string; password: string; phone?: string }) {
    await authService.register(payload);
    await applySession();
  }

  async function logout() {
    // Drop local state first so guest pages aren't blocked, then revoke server-side.
    // The server response clears the HttpOnly cookies.
    authService.clearLocalSession();
    resetState();
    await authService.logout();
  }

  async function updateProfile(data: Partial<UserProfile>) {
    const response = await authService.updateProfile(toUpdatePayload(data));
    const customer = unwrapItem<CustomerProfile>(response);
    profile.value = mapProfile(customer);
  }

  authService.purgeLegacyStorage();
  if (hasStoredSession()) {
    void hydrateProfile();
  }

  return {
    isLoggedIn,
    profile,
    profileLoading,
    profileError,
    profileReady,
    login,
    loginWithGoogle,
    register,
    logout,
    updateProfile,
    hydrateProfile,
    ensureSession,
    sessionExpired,
  };
});
