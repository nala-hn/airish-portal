import { computed, reactive, ref, type Ref } from "vue";
import { useRouter } from "vue-router";
import { corporatePackageService } from "@/services/corporate-package.service";
import { artworkService } from "@/services/artwork.service";
import { paymentMethodService } from "@/services/payment-method.service";
import { rentalService } from "@/services/rental.service";
import { unwrapArray, unwrapItem, unwrapList } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { toCorporatePackageCard } from "@/mappers/corporate-package.mapper";
import { useAuthStore } from "@/stores/auth.store";
import { useI18n } from "@/composables/useI18n";
import type { CorporatePackageApi, CorporatePackageCard } from "@/types/corporate-package";
import type { ArtworkListItem } from "@/types/artwork";
import type { ConfirmPaymentResult, PaymentMethod, RentalRecord } from "@/types/rental";

const ARTWORK_UNAVAILABLE_MESSAGE = "Artwork is no longer available for rent";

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

export function useCorporateRentalCheckout(packageId: Ref<string>) {
  const router = useRouter();
  const auth = useAuthStore();
  const { t } = useI18n();

  const pkg = ref<CorporatePackageCard | null>(null);
  const availableArtworks = ref<ArtworkListItem[]>([]);
  const selectedArtworkIds = ref<string[]>([]);
  const paymentMethods = ref<PaymentMethod[]>([]);
  const selectedPaymentId = ref<string | null>(null);

  const rental = ref<RentalRecord | null>(null);
  const pendingRental = ref<RentalRecord | null>(null);

  const loading = ref(true);
  const artworksLoading = ref(false);
  const submitting = ref(false);
  const error = ref<string | null>(null);
  const formError = ref("");
  const quotaAlert = ref("");

  const form = reactive({
    name: "",
    phone: "",
    address: "",
    curatorInstall: true,
    notes: "",
  });

  const requiredCount = computed(() => pkg.value?.artworkCount || 3);
  const durationMonths = computed(() => pkg.value?.durationMonths || 3);

  const selectedArtworks = computed(() =>
    selectedArtworkIds.value
      .map((id) => availableArtworks.value.find((a) => a.id === id))
      .filter((a): a is ArtworkListItem => Boolean(a)),
  );

  const isQuotaMet = computed(() => selectedArtworkIds.value.length === requiredCount.value);
  const remainingQuota = computed(() => Math.max(0, requiredCount.value - selectedArtworkIds.value.length));

  const pricing = computed(() => {
    if (!pkg.value) return null;
    const monthly = pkg.value.basePriceMonthly;
    const months = durationMonths.value;
    const total = monthly * months;
    return {
      monthly,
      months,
      subtotal: total,
      discount: 0,
      total,
    };
  });

  const selectedPayment = computed(() =>
    paymentMethods.value.find((m) => m.id === selectedPaymentId.value) ?? null,
  );

  async function loadPackage() {
    try {
      const res = await corporatePackageService.getById(packageId.value);
      const raw = unwrapItem<CorporatePackageApi>(res);
      const suffix = t("profile.collabs.pricePerMonth");
      pkg.value = toCorporatePackageCard(raw, suffix);
    } catch {
      // Fallback: list all packages and find by ID
      const listRes = await corporatePackageService.list();
      const rows = unwrapArray<CorporatePackageApi>(listRes);
      const suffix = t("profile.collabs.pricePerMonth");
      const matched = rows.find((r) => r.id === packageId.value);
      if (matched) {
        pkg.value = toCorporatePackageCard(matched, suffix);
      } else {
        throw new Error("Paket corporate tidak ditemukan");
      }
    }
  }

  async function loadArtworks() {
    artworksLoading.value = true;
    try {
      const res = await artworkService.list({ limit: 100 });
      const { items } = unwrapList<ArtworkListItem>(res);
      availableArtworks.value = items.filter((a) => a.status === "available");
    } catch (e) {
      availableArtworks.value = [];
    } finally {
      artworksLoading.value = false;
    }
  }

  async function loadPaymentMethods() {
    const res = await paymentMethodService.list();
    const rows = unwrapArray<PaymentMethod>(res).filter((m) => m.isActive);
    paymentMethods.value = rows;
    if (rows.length && !selectedPaymentId.value) {
      selectedPaymentId.value = rows[0]!.id;
    }
  }

  async function init() {
    loading.value = true;
    error.value = null;
    formError.value = "";
    quotaAlert.value = "";
    try {
      await Promise.all([loadPackage(), loadArtworks(), loadPaymentMethods()]);
      form.name = auth.profile.name;
      form.phone = auth.profile.phone ?? "";
      form.address = auth.profile.location ?? "";
    } catch (e) {
      error.value = extractErrorMessage(e, "Gagal memuat data");
    } finally {
      loading.value = false;
    }
  }

  function toggleArtworkSelection(artwork: ArtworkListItem) {
    quotaAlert.value = "";
    const index = selectedArtworkIds.value.indexOf(artwork.id);
    if (index >= 0) {
      selectedArtworkIds.value.splice(index, 1);
    } else {
      if (selectedArtworkIds.value.length >= requiredCount.value) {
        quotaAlert.value = t("rent.corporate.quotaExceeded", { total: requiredCount.value });
        return;
      }
      selectedArtworkIds.value.push(artwork.id);
    }
  }

  function removeArtworkSelection(id: string) {
    quotaAlert.value = "";
    const index = selectedArtworkIds.value.indexOf(id);
    if (index >= 0) {
      selectedArtworkIds.value.splice(index, 1);
    }
  }

  function validateForm() {
    if (!isQuotaMet.value) {
      return t("rent.corporate.quotaIncomplete", {
        selected: selectedArtworkIds.value.length,
        required: requiredCount.value,
      });
    }
    if (!form.name.trim()) return t("rent.validation.nameRequired");
    if (!form.phone.trim()) return t("rent.validation.phoneRequired");
    if (!form.address.trim()) return t("rent.validation.addressRequired");
    if (!selectedPaymentId.value) return t("rent.validation.paymentRequired");
    return "";
  }

  function ensureAuth(): boolean {
    if (auth.isLoggedIn) return true;
    router.push({ name: "login", query: { redirect: router.currentRoute.value.fullPath } });
    return false;
  }

  async function checkoutAndConfirm(): Promise<{ url: string | null; artworkUnavailable: boolean }> {
    formError.value = validateForm();
    if (formError.value) return { url: null, artworkUnavailable: false };
    if (!ensureAuth()) return { url: null, artworkUnavailable: false };
    if (!pkg.value || !selectedPaymentId.value) return { url: null, artworkUnavailable: false };

    submitting.value = true;
    formError.value = "";
    try {
      const response = await rentalService.checkoutCorporate({
        corporate_package_id: pkg.value.id,
        artwork_ids: [...selectedArtworkIds.value],
        recipient_name: form.name.trim(),
        recipient_phone: form.phone.trim(),
        install_address: form.address.trim(),
        wants_curator_install: form.curatorInstall,
        notes: form.notes.trim() || undefined,
        payment_method_id: selectedPaymentId.value,
      });

      const result = unwrapItem<ConfirmPaymentResult>(response);
      rental.value = normalizeRentalRecord(result.rental);
      pendingRental.value = rental.value;
      return { url: result.whatsapp_redirect_url, artworkUnavailable: false };
    } catch (e) {
      const message = extractErrorMessage(e, "Failed to complete corporate checkout");
      if (message === ARTWORK_UNAVAILABLE_MESSAGE) {
        formError.value = t("rent.error.artworkUnavailable");
        return { url: null, artworkUnavailable: true };
      }
      formError.value = message;
      return { url: null, artworkUnavailable: false };
    } finally {
      submitting.value = false;
    }
  }

  return {
    pkg,
    availableArtworks,
    selectedArtworkIds,
    selectedArtworks,
    requiredCount,
    durationMonths,
    isQuotaMet,
    remainingQuota,
    pricing,
    paymentMethods,
    selectedPaymentId,
    selectedPayment,
    form,
    rental,
    pendingRental,
    loading,
    artworksLoading,
    submitting,
    error,
    formError,
    quotaAlert,
    init,
    toggleArtworkSelection,
    removeArtworkSelection,
    validateForm,
    checkoutAndConfirm,
  };
}
