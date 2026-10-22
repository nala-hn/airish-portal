import { computed, reactive, ref, watch, type Ref } from "vue";
import { useRouter } from "vue-router";
import { artworkService } from "@/services/artwork.service";
import { durationOptionService } from "@/services/duration-option.service";
import { paymentMethodService } from "@/services/payment-method.service";
import { rentalService } from "@/services/rental.service";
import { unwrapArray, unwrapItem, unwrapList } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { readPendingRentalSession, savePendingRentalSession } from "@/lib/rent-checkout-session";
import { toDetailViewModel } from "@/mappers/artwork.mapper";
import { useAuthStore } from "@/stores/auth.store";
import type { ArtworkDetail, ArtworkDetailViewModel, ArtworkRentQuote } from "@/types/artwork";
import type { ConfirmPaymentResult, DurationOption, PaymentMethod, RentalRecord } from "@/types/rental";

const ARTWORK_UNAVAILABLE_MESSAGE = "Artwork is no longer available for rent";
const ARTWORK_NOT_AVAILABLE_FOR_QUOTE = "Artwork is not available for rent";

const OPEN_RENTAL_STATUSES = new Set(["pending_payment", "awaiting_verification"]);

function readRentalField<T>(row: Record<string, unknown>, camel: string, snake: string): T | undefined {
  return (row[camel] ?? row[snake]) as T | undefined;
}

function normalizeRentalRecord(row: RentalRecord | Record<string, unknown>): RentalRecord {
  const r = row as Record<string, unknown>;
  return {
    id: String(r.id),
    rentalCode: String(readRentalField<string>(r, "rentalCode", "rental_code") ?? ""),
    customerId: String(readRentalField<string>(r, "customerId", "customer_id") ?? ""),
    artworkId: String(readRentalField<string>(r, "artworkId", "artwork_id") ?? ""),
    durationMonths: Number(readRentalField<number>(r, "durationMonths", "duration_months") ?? 0),
    discountPercent: String(readRentalField<string>(r, "discountPercent", "discount_percent") ?? "0"),
    basePrice: Number(readRentalField<number>(r, "basePrice", "base_price") ?? 0),
    discountAmount: Number(readRentalField<number>(r, "discountAmount", "discount_amount") ?? 0),
    totalPrice: Number(readRentalField<number>(r, "totalPrice", "total_price") ?? 0),
    status: String(r.status ?? ""),
    recipientName: String(readRentalField<string>(r, "recipientName", "recipient_name") ?? ""),
    recipientPhone: String(readRentalField<string>(r, "recipientPhone", "recipient_phone") ?? ""),
    installAddress: String(readRentalField<string>(r, "installAddress", "install_address") ?? ""),
    wantsCuratorInstall: Boolean(readRentalField<boolean>(r, "wantsCuratorInstall", "wants_curator_install") ?? true),
    notes: readRentalField<string | null>(r, "notes", "notes") ?? null,
    paymentMethodId: String(readRentalField<string>(r, "paymentMethodId", "payment_method_id") ?? ""),
    whatsappConfirmedAt: readRentalField<string | null>(r, "whatsappConfirmedAt", "whatsapp_confirmed_at") ?? null,
    createdAt: String(readRentalField<string>(r, "createdAt", "created_at") ?? ""),
  };
}

export type QuoteBlockedReason = "none" | "own_pending" | "taken";

export function useRentalCheckout(artworkSlug: Ref<string>) {
  const router = useRouter();
  const auth = useAuthStore();

  const artwork = ref<ArtworkDetailViewModel | null>(null);
  const durationOptions = ref<DurationOption[]>([]);
  const paymentMethods = ref<PaymentMethod[]>([]);
  const quote = ref<ArtworkRentQuote | null>(null);
  const rental = ref<RentalRecord | null>(null);
  const pendingRental = ref<RentalRecord | null>(null);
  const quoteBlocked = ref<QuoteBlockedReason>("none");

  const loading = ref(true);
  const quoteLoading = ref(false);
  const submitting = ref(false);
  const error = ref<string | null>(null);
  const formError = ref("");

  const selectedMonths = ref(1);
  const selectedPaymentId = ref<string | null>(null);

  const form = reactive({
    name: "",
    phone: "",
    address: "",
    curatorInstall: true,
    notes: "",
  });

  const selectedPayment = computed(() =>
    paymentMethods.value.find((m) => m.id === selectedPaymentId.value) ?? null,
  );

  async function loadArtwork() {
    const response = await artworkService.getBySlug(artworkSlug.value);
    const detail = unwrapItem<ArtworkDetail>(response);
    artwork.value = toDetailViewModel(detail);
  }

  async function loadOptions() {
    const [durationRes, paymentRes] = await Promise.all([
      durationOptionService.list(),
      paymentMethodService.list(),
    ]);
    durationOptions.value = unwrapArray<DurationOption>(durationRes).filter((o) => o.isActive);
    paymentMethods.value = unwrapArray<PaymentMethod>(paymentRes).filter((m) => m.isActive);
    if (durationOptions.value.length) {
      selectedMonths.value = durationOptions.value[0]!.months;
    }
    if (paymentMethods.value.length) {
      selectedPaymentId.value = paymentMethods.value[0]!.id;
    }
  }

  async function resolvePendingRentalForCurrentArtwork() {
    pendingRental.value = null;
    quoteBlocked.value = "taken";

    if (!artwork.value || !auth.isLoggedIn) return;

    const session = readPendingRentalSession(artworkSlug.value);
    if (session?.rentalId) {
      try {
        const response = await rentalService.getById(session.rentalId);
        const record = normalizeRentalRecord(unwrapItem<RentalRecord>(response));
        if (record.artworkId === artwork.value.id && OPEN_RENTAL_STATUSES.has(record.status)) {
          pendingRental.value = record;
          quoteBlocked.value = "own_pending";
          return;
        }
      } catch {
        /* fall through to list */
      }
    }

    try {
      const response = await rentalService.list({ page: 1, limit: 50 });
      const { items } = unwrapList<RentalRecord | Record<string, unknown>>(response);
      const match = items
        .map((row) => normalizeRentalRecord(row))
        .find((row) => row.artworkId === artwork.value!.id && OPEN_RENTAL_STATUSES.has(row.status));
      if (match) {
        pendingRental.value = match;
        quoteBlocked.value = "own_pending";
      }
    } catch {
      /* keep taken */
    }
  }

  async function loadQuote() {
    if (!artworkSlug.value) return;
    if (artwork.value && artwork.value.isForRent === false) {
      quote.value = null;
      quoteBlocked.value = "none";
      return;
    }
    quoteLoading.value = true;
    quoteBlocked.value = "none";
    pendingRental.value = null;
    try {
      const response = await artworkService.getRentQuote(artworkSlug.value, selectedMonths.value);
      quote.value = unwrapItem<ArtworkRentQuote>(response);
    } catch (e) {
      quote.value = null;
      const message = extractErrorMessage(e, "Failed to load pricing");
      if (message === ARTWORK_NOT_AVAILABLE_FOR_QUOTE) {
        await resolvePendingRentalForCurrentArtwork();
        return;
      }
      error.value = message;
    } finally {
      quoteLoading.value = false;
    }
  }

  async function init() {
    loading.value = true;
    error.value = null;
    quoteBlocked.value = "none";
    pendingRental.value = null;
    try {
      await Promise.all([loadArtwork(), loadOptions()]);
      form.name = auth.profile.name;
      form.phone = auth.profile.phone ?? "";
      form.address = auth.profile.location ?? "";
      await loadQuote();
    } catch (e) {
      error.value = extractErrorMessage(e, "Something went wrong");
    } finally {
      loading.value = false;
    }
  }

  watch(selectedMonths, () => {
    void loadQuote();
  });

  watch(artworkSlug, () => {
    void init();
  });

  function validateForm() {
    if (!form.name.trim()) return "rent.validation.nameRequired";
    if (!form.phone.trim()) return "rent.validation.phoneRequired";
    if (!form.address.trim()) return "rent.validation.addressRequired";
    if (!selectedPaymentId.value) return "rent.validation.paymentRequired";
    return "";
  }

  function ensureAuth(): boolean {
    if (auth.isLoggedIn) return true;
    router.push({ name: "login", query: { redirect: router.currentRoute.value.fullPath } });
    return false;
  }

  async function submitRental(): Promise<RentalRecord | null> {
    formError.value = validateForm();
    if (formError.value) return null;
    if (!ensureAuth()) return null;
    if (!artwork.value || !selectedPaymentId.value) return null;

    submitting.value = true;
    formError.value = "";
    try {
      const response = await rentalService.create({
        artwork_id: artwork.value.id,
        duration_months: selectedMonths.value,
        recipient_name: form.name.trim(),
        recipient_phone: form.phone.trim(),
        install_address: form.address.trim(),
        wants_curator_install: form.curatorInstall,
        notes: form.notes.trim() || undefined,
        payment_method_id: selectedPaymentId.value,
      });
      rental.value = unwrapItem<RentalRecord>(response);
      return rental.value;
    } catch (e) {
      formError.value = extractErrorMessage(e, "Failed to create rental");
      return null;
    } finally {
      submitting.value = false;
    }
  }

  async function confirmPayment(): Promise<string | null> {
    if (!rental.value) return null;
    try {
      const response = await rentalService.confirmPayment(rental.value.id);
      const result = unwrapItem<ConfirmPaymentResult>(response);
      rental.value = result.rental;
      return result.whatsapp_redirect_url;
    } catch (e) {
      formError.value = extractErrorMessage(e, "Failed to confirm payment");
      return null;
    }
  }

  function buildCheckoutPayload() {
    if (!artwork.value || !selectedPaymentId.value) return null;
    return {
      artwork_id: artwork.value.id,
      duration_months: selectedMonths.value,
      recipient_name: form.name.trim(),
      recipient_phone: form.phone.trim(),
      install_address: form.address.trim(),
      wants_curator_install: form.curatorInstall,
      notes: form.notes.trim() || undefined,
      payment_method_id: selectedPaymentId.value,
    };
  }

  async function checkoutAndConfirm(): Promise<{ url: string | null; artworkUnavailable: boolean }> {
    formError.value = validateForm();
    if (formError.value) return { url: null, artworkUnavailable: false };
    if (!ensureAuth()) return { url: null, artworkUnavailable: false };

    const payload = buildCheckoutPayload();
    if (!payload) return { url: null, artworkUnavailable: false };

    submitting.value = true;
    formError.value = "";
    try {
      const response = await rentalService.checkout(payload);
      const result = unwrapItem<ConfirmPaymentResult>(response);
      rental.value = normalizeRentalRecord(result.rental);
      pendingRental.value = rental.value;
      savePendingRentalSession({
        rentalId: rental.value.id,
        artworkSlug: artworkSlug.value,
        rentalCode: rental.value.rentalCode,
      });
      return { url: result.whatsapp_redirect_url, artworkUnavailable: false };
    } catch (e) {
      const message = extractErrorMessage(e, "Failed to complete checkout");
      if (message === ARTWORK_UNAVAILABLE_MESSAGE) {
        formError.value = "rent.error.artworkUnavailable";
        return { url: null, artworkUnavailable: true };
      }
      formError.value = message;
      return { url: null, artworkUnavailable: false };
    } finally {
      submitting.value = false;
    }
  }

  return {
    artwork,
    durationOptions,
    paymentMethods,
    quote,
    rental,
    pendingRental,
    quoteBlocked,
    loading,
    quoteLoading,
    submitting,
    error,
    formError,
    selectedMonths,
    selectedPaymentId,
    selectedPayment,
    form,
    init,
    ensureAuth,
    submitRental,
    confirmPayment,
    checkoutAndConfirm,
  };
}
