import { apiClient } from "@/lib/api-client";
import { clearLegacyTokenStorage, clearPortalSessionHint, hasPortalSessionHint } from "@/lib/auth-refresh";
import type { UpdateProfilePayload } from "@/types/auth";
import type { CustomerProfile } from "@/types/rental";

// Session credentials are HttpOnly cookies managed by the API; the browser
// attaches them automatically and JavaScript never sees a token.
export const authService = {
  login: (email: string, password: string) =>
    apiClient.post("/auth/login", { email, password }),
  loginWithGoogle: (idToken: string) =>
    apiClient.post("/auth/google", { id_token: idToken }),
  register: (payload: { name: string; email: string; password: string; phone?: string }) =>
    apiClient.post("/auth/register", payload),
  forgotPassword: (email: string) =>
    apiClient.post("/auth/forgot-password", { email }),
  resetPassword: (payload: { token: string; password: string }) =>
    apiClient.post("/auth/reset-password", { token: payload.token, new_password: payload.password }),
  me: () => apiClient.get("/me"),
  updateProfile: (body: UpdateProfilePayload) => apiClient.patch("/me", body),
  // The server revokes the refresh token and clears the HttpOnly cookies.
  logout: async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      /* best-effort server logout */
    }
  },
  /** True when a session probably exists (readable CSRF cookie is present). */
  hasSession: () => hasPortalSessionHint(),
  /** Removes JWTs left in localStorage by the previous implementation. */
  purgeLegacyStorage: () => clearLegacyTokenStorage(),
  /** Client-side cleanup: stale localStorage tokens and the readable session hint. */
  clearLocalSession: () => {
    clearLegacyTokenStorage();
    clearPortalSessionHint();
  },
};

export type { CustomerProfile };
