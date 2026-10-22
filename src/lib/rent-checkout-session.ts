export const PENDING_RENTAL_STORAGE_KEY = "airish_pending_rental";

export interface PendingRentalSession {
  rentalId: string;
  artworkSlug: string;
  rentalCode: string;
  at: number;
}

export function savePendingRentalSession(data: Omit<PendingRentalSession, "at">) {
  const payload: PendingRentalSession = { ...data, at: Date.now() };
  sessionStorage.setItem(PENDING_RENTAL_STORAGE_KEY, JSON.stringify(payload));
}

export function readPendingRentalSession(artworkSlug: string): PendingRentalSession | null {
  try {
    const raw = sessionStorage.getItem(PENDING_RENTAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingRentalSession;
    if (parsed.artworkSlug !== artworkSlug || !parsed.rentalId) return null;
    return parsed;
  } catch {
    return null;
  }
}
