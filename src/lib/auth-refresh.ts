import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { parseAxiosError, ApiClientError } from "@/lib/api-error";

// The session lives in HttpOnly cookies set by the API. JavaScript can never
// read the JWTs, so nothing token-related is stored in localStorage anymore.
// The only cookie readable from JS is the CSRF token (double-submit), which
// doubles as a cheap "a session probably exists" hint.
export const PORTAL_CSRF_COOKIE = "airish_portal_csrf";

// Keys used by the previous localStorage-based implementation. Purged on boot
// so no stale credentials stay behind in users' browsers.
const LEGACY_STORAGE_KEYS = ["airish_portal_access_token", "airish_portal_refresh_token"];

// Same-origin by default: the Vite dev proxy / reverse proxy forwards /api to the backend.
const API_BASE = import.meta.env.VITE_API_URL ?? "/api/v1";

const bareClient = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  withCredentials: true,
});

export function clearLegacyTokenStorage() {
  for (const key of LEGACY_STORAGE_KEYS) {
    localStorage.removeItem(key);
  }
}

export function getPortalCsrfToken(): string | null {
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${PORTAL_CSRF_COOKIE}=`));
  return match ? decodeURIComponent(match.slice(PORTAL_CSRF_COOKIE.length + 1)) : null;
}

export function hasPortalSessionHint(): boolean {
  return getPortalCsrfToken() !== null;
}

/** Drops the client-readable cookie so the UI stops assuming a session exists. */
export function clearPortalSessionHint() {
  document.cookie = `${PORTAL_CSRF_COOKIE}=; Max-Age=0; path=/`;
}

const UNSAFE_METHODS = new Set(["post", "put", "patch", "delete"]);

export function applyCsrfHeader(config: InternalAxiosRequestConfig) {
  if (!UNSAFE_METHODS.has((config.method ?? "get").toLowerCase())) return config;
  const csrf = getPortalCsrfToken();
  if (csrf) {
    config.headers.set("X-CSRF-Token", csrf);
  }
  return config;
}

bareClient.interceptors.request.use(applyCsrfHeader);

export function isPortalAuthRequest(url?: string): boolean {
  if (!url) return false;
  return (
    url.includes("/auth/login") ||
    url.includes("/auth/register") ||
    url.includes("/auth/google") ||
    url.includes("/auth/refresh") ||
    url.includes("/auth/logout") ||
    url.includes("/auth/forgot-password") ||
    url.includes("/auth/reset-password")
  );
}

let refreshPromise: Promise<boolean> | null = null;

/**
 * Asks the API to rotate the session cookies. The refresh token is sent by the
 * browser automatically (HttpOnly cookie). Concurrent callers share one request.
 */
export function refreshPortalSession(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      await bareClient.post("/auth/refresh");
      return true;
    } catch (err) {
      console.warn("[Airish Portal] Failed to refresh session:", err);
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

type AuthRefreshOptions = {
  clearSession: () => void;
  onSessionExpired: () => void;
};

export function attachAuthRefreshInterceptor(client: AxiosInstance, options: AuthRefreshOptions) {
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
      const status = error.response?.status;

      if (status !== 401 || !originalRequest || originalRequest._retry || isPortalAuthRequest(originalRequest.url)) {
        return Promise.reject(parseAxiosError(error));
      }

      originalRequest._retry = true;

      const refreshed = await refreshPortalSession();
      if (!refreshed) {
        options.clearSession();
        options.onSessionExpired();
        return Promise.reject(new ApiClientError("Sesi Anda telah berakhir. Silakan login kembali.", { statusCode: 401 }));
      }

      // The new access cookie is already stored by the browser; just replay the request.
      return client(originalRequest);
    },
  );
}
