import axios from "axios";
import { applyCsrfHeader, attachAuthRefreshInterceptor } from "@/lib/auth-refresh";

// baseURL is relative (same-origin): the Vite dev proxy / production reverse
// proxy forwards /api to the backend, which lets the session cookies stay
// HttpOnly + SameSite without any CORS configuration.
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api/v1",
  timeout: 15000,
  withCredentials: true,
});

apiClient.interceptors.request.use(applyCsrfHeader);

let refreshConfigured = false;

export function configureApiClientAuth(handlers: {
  clearSession: () => void;
  onSessionExpired: () => void;
}) {
  if (refreshConfigured) return;
  refreshConfigured = true;
  attachAuthRefreshInterceptor(apiClient, handlers);
}
