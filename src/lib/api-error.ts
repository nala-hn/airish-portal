import axios from "axios";

export interface ApiValidationErrorItem {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  success?: boolean;
  message?: string;
  errors?: ApiValidationErrorItem[] | null;
}

export class ApiClientError extends Error {
  public readonly statusCode?: number;
  public readonly errors?: ApiValidationErrorItem[] | null;
  public readonly isNetworkError: boolean;
  public readonly isTimeout: boolean;
  public readonly rawResponse?: unknown;

  constructor(
    message: string,
    options?: {
      statusCode?: number;
      errors?: ApiValidationErrorItem[] | null;
      isNetworkError?: boolean;
      isTimeout?: boolean;
      rawResponse?: unknown;
    },
  ) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = options?.statusCode;
    this.errors = options?.errors;
    this.isNetworkError = options?.isNetworkError ?? false;
    this.isTimeout = options?.isTimeout ?? false;
    this.rawResponse = options?.rawResponse;
  }

  /**
   * Returns a key-value dictionary of field-level validation errors
   */
  get fieldErrors(): Record<string, string> {
    const map: Record<string, string> = {};
    if (Array.isArray(this.errors)) {
      for (const err of this.errors) {
        if (err.field && !map[err.field]) {
          map[err.field] = err.message;
        }
      }
    }
    return map;
  }

  /**
   * Returns a detailed message combining field errors if present
   */
  get detailedMessage(): string {
    if (Array.isArray(this.errors) && this.errors.length > 0) {
      const fieldList = this.errors
        .map((e) => (e.field ? `${e.field}: ${e.message}` : e.message))
        .join(", ");
      return `${this.message} (${fieldList})`;
    }
    return this.message;
  }
}

/**
 * Parses any unknown error (especially Axios errors) into a structured ApiClientError
 */
export function parseAxiosError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) return error;

  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorPayload | undefined;
    const statusCode = error.response?.status;
    const isNetworkError = !error.response && Boolean(error.request);
    const isTimeout = error.code === "ECONNABORTED" || Boolean(error.message?.toLowerCase().includes("timeout"));

    let message = data?.message;
    if (!message) {
      if (isNetworkError) {
        message = "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
      } else if (isTimeout) {
        message = "Koneksi ke server batas waktu habis (timeout). Silakan coba lagi.";
      } else if (statusCode === 401) {
        message = "Sesi telah berakhir atau tidak valid. Silakan login kembali.";
      } else if (statusCode === 403) {
        message = "Anda tidak memiliki izin untuk melakukan tindakan ini.";
      } else if (statusCode === 404) {
        message = "Data yang diminta tidak ditemukan.";
      } else if (statusCode === 409) {
        message = "Data sudah ada atau terjadi konflik dengan status saat ini.";
      } else if (statusCode === 422) {
        message = "Data yang dikirim tidak valid.";
      } else if (statusCode && statusCode >= 500) {
        message = "Terjadi gangguan pada server. Silakan coba beberapa saat lagi.";
      } else {
        message = error.message || "Terjadi kesalahan tidak terduga.";
      }
    }

    return new ApiClientError(message, {
      statusCode,
      errors: data?.errors ?? null,
      isNetworkError,
      isTimeout,
      rawResponse: error.response?.data,
    });
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message);
  }

  return new ApiClientError(String(error ?? "Terjadi kesalahan tidak terduga"));
}

/**
 * Safely extracts a user-facing error message from any caught error
 */
export function extractErrorMessage(error: unknown, fallback = "Terjadi kesalahan"): string {
  if (!error) return fallback;
  const parsed = parseAxiosError(error);
  return parsed.detailedMessage || fallback;
}
