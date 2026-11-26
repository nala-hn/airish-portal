<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AmbientArtworkStage from "@/components/layout/AmbientArtworkStage.vue";
import WebARPreviewModal from "@/components/domain/WebARPreviewModal.vue";
import PaymentMethodModals from "@/components/domain/PaymentMethodModals.vue";
import PaymentMethodSelector from "@/components/domain/PaymentMethodSelector.vue";
import { formatIdr } from "@/lib/format-idr";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import { useRentalCheckout } from "@/composables/useRentalCheckout";
import { useI18n } from "@/composables/useI18n";
import { artworkPurchaseService } from "@/services/artwork-purchase.service";
import type { ArtworkPurchaseRecord } from "@/types/artwork-purchase";
import { extractErrorMessage } from "@/lib/api-error";
import RentalStatementSection from "@/components/domain/RentalStatementSection.vue";
import { statementService } from "@/services/statement.service";
import { settingsService } from "@/services/settings.service";
import { useSeo, buildArtworkJsonLd } from "@/composables/useSeo";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const artworkSlug = computed(() => String(route.params.artworkSlug));
const {
  artwork,
  durationOptions,
  paymentMethods,
  quote,
  rental,
  loading,
  quoteLoading,
  error,
  formError,
  selectedMonths,
  selectedPaymentId,
  selectedPayment,
  form,
  init,
  ensureAuth,
  checkoutAndConfirm,
  pendingRental,
  quoteBlocked,
} = useRentalCheckout(artworkSlug);

const mode = ref<"rent" | "buy">(route.query.mode === "buy" ? "buy" : "rent");
const pendingPurchase = ref<ArtworkPurchaseRecord | null>(null);

const canBuy = computed(
  () =>
    Boolean(
      artwork.value?.priceSell &&
        Number(artwork.value.priceSell) > 0 &&
        artwork.value.isForSale !== false,
    ),
);

const canRent = computed(() => artwork.value?.isForRent !== false);

const buyPrice = computed(() => Number(artwork.value?.priceSell ?? 0));
const packingFee = ref<number>(0);
const totalBuyPrice = computed(() => buyPrice.value + (packingFee.value || 0));

async function loadPublicSettings() {
  try {
    const res = await settingsService.getPublic();
    // The public endpoint may return settings as a keyed object, while the CMS
    // settings endpoint returns an array of { key, value } records.
    const payload = res.data?.data as
      | Record<string, unknown>
      | Array<{ key?: string; value?: unknown }>
      | undefined;
    const fee = Array.isArray(payload)
      ? payload.find((setting) => setting.key === "gallery_packing_fee")?.value
      : payload?.gallery_packing_fee;

    if (fee !== undefined && fee !== null) {
      const parsedFee = Number(fee);
      if (Number.isFinite(parsedFee) && parsedFee >= 0) packingFee.value = parsedFee;
    }
  } catch {
    // fallback 0
  }
}

useSeo(() =>
  artwork.value
    ? {
        title: `${mode.value === "buy" ? "Beli Lukisan" : "Sewa Lukisan"} ${artwork.value.title} — Karya ${artwork.value.artistName}`,
        description: `Checkout ${mode.value === "buy" ? "pembelian hak milik" : "penyewaan bulanan"} karya seni inklusif "${artwork.value.title}" oleh ${artwork.value.artistName} (${artwork.value.artistSpecialty}). Termasuk kurir white-glove, asuransi all-risk, dan dampak terapi ABK terukur.`,
        image: artwork.value.image,
        imageAlt: artwork.value.visualA11yDescription || artwork.value.title,
        canonicalPath: `/rent/${artwork.value.slug}`,
        type: "product",
        jsonLd: buildArtworkJsonLd(artwork.value),
      }
    : null,
);

// Buy-only artworks cannot be rented: force buy mode once the artwork is loaded.
watch(canRent, (rentable) => {
  if (!rentable && canBuy.value) mode.value = "buy";
});

watch(
  () => route.query.mode,
  (m) => {
    if (m === "buy" && canBuy.value) {
      mode.value = "buy";
    } else if (m === "rent" && canRent.value) {
      mode.value = "rent";
    }
  },
);

function setMode(newMode: "rent" | "buy") {
  if (newMode === "rent" && !canRent.value) return;
  mode.value = newMode;
  void router.replace({
    query: { ...route.query, mode: newMode === "buy" ? "buy" : undefined },
  });
}

const paymentModalOpen = ref(false);
const confirmingPayment = ref(false);
const arOpen = ref(false);
const localFormError = ref("");
const statementAgreed = ref(false);
const statementError = ref(false);
const downloadingSuccessPdf = ref(false);

watch(statementAgreed, (agreed) => {
  if (agreed) {
    statementError.value = false;
    if (localFormError.value === t("rent.validation.statementRequired")) {
      localFormError.value = "";
    }
  }
});

async function handleSuccessDownloadPdf() {
  if (downloadingSuccessPdf.value || !artwork.value) return;
  downloadingSuccessPdf.value = true;
  try {
    if (pendingPurchase.value) {
      await statementService.downloadPurchasePdf(
        pendingPurchase.value.id,
        `Surat-Pernyataan-Pembelian-${pendingPurchase.value.orderCode}.pdf`,
      );
    } else if (pendingRental.value) {
      await statementService.downloadRentalPdf(
        pendingRental.value.id,
        `Surat-Pernyataan-Sewa-${pendingRental.value.rentalCode}.pdf`,
      );
    } else {
      await statementService.downloadCheckoutPdf({
        mode: mode.value,
        artwork_id: artwork.value.id,
        recipient_name: form.name,
        recipient_phone: form.phone,
        recipient_address: form.address,
        duration_months: selectedMonths.value,
        payment_method_id: selectedPaymentId.value || undefined,
      });
    }
  } catch (err) {
    console.error("Failed to download statement PDF", err);
  } finally {
    downloadingSuccessPdf.value = false;
  }
}

const pricing = computed(() => {
  if (!quote.value) return null;
  const rawBase = quote.value.basePrice - quote.value.discountAmount;
  const total = (quote.value as any).packingFee !== undefined
    ? quote.value.totalPrice
    : rawBase + (packingFee.value || 0);

  return {
    subtotal: quote.value.basePrice,
    discount: quote.value.discountAmount,
    total,
    discountPercent: Number(quote.value.discountPercent),
  };
});

function durationLabel(months: number) {
  const opt = durationOptions.value.find((d) => d.months === months);
  return opt?.label ?? t(`rent.duration.month${months}` as "rent.duration.month1");
}

function scrollToDurationSection() {
  nextTick(() => {
    document.getElementById("rentalDurationSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

onMounted(async () => {
  await Promise.all([init(), loadPublicSettings()]);
  if ((route.query.mode === "buy" || !canRent.value) && canBuy.value) {
    mode.value = "buy";
  }
  if (route.hash === "#rentalDurationSection" || route.query.action === "checkout") {
    scrollToDurationSection();
  }
});

watch(
  () => route.query.months,
  (months) => {
    const parsed = Number(months);
    if (parsed && durationOptions.value.some((d) => d.months === parsed)) {
      selectedMonths.value = parsed;
    }
  },
);

function onArRent() {
  arOpen.value = false;
  scrollToDurationSection();
}

function pillPrice(months: number) {
  if (!artwork.value) return "";
  const opt = durationOptions.value.find((d) => d.months === months);
  const discount = Number(opt?.discountPercent ?? 0);
  const monthly = Math.round(artwork.value.priceMonthly * (1 - discount / 100));
  return `${formatIdr(monthly)}${t("rent.duration.perMonthShort")}`;
}

function durationDiscountLabel(months: number) {
  const opt = durationOptions.value.find((d) => d.months === months);
  if (!opt || Number(opt.discountPercent) <= 0) return "";
  return t("rent.duration.discountPercent", { percent: opt.discountPercent });
}

function durationDiscountClass(months: number) {
  if (months === 6) return "rent-duration-discount--popular";
  if (months === 12) return "rent-duration-discount--corporate";
  return "";
}

function displayFormError() {
  if (localFormError.value) return localFormError.value;
  if (formError.value) return t(formError.value);
  return "";
}

async function processNow() {
  localFormError.value = "";
  if (artwork.value?.status !== "available") {
    localFormError.value = artwork.value?.status === "sold"
      ? t("rent.buy.soldOut")
      : t("artworks.cta.unavailable");
    return;
  }
  if (!form.name.trim()) {
    localFormError.value = t("rent.validation.nameRequired");
    return;
  }
  if (!form.phone.trim()) {
    localFormError.value = t("rent.validation.phoneRequired");
    return;
  }
  if (!form.address.trim()) {
    localFormError.value = t("rent.validation.addressRequired");
    return;
  }
  if (!statementAgreed.value) {
    statementError.value = true;
    localFormError.value = t("rent.validation.statementRequired");
    nextTick(() => {
      document.getElementById("statementAgreementSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return;
  }
  if (!selectedPaymentId.value) {
    localFormError.value = t("rent.validation.paymentRequired");
    return;
  }
  if (!ensureAuth()) return;

  paymentModalOpen.value = true;
}

async function handleConfirmPayment() {
  confirmingPayment.value = true;
  localFormError.value = "";
  try {
    if (artwork.value?.status !== "available") {
      localFormError.value = artwork.value?.status === "sold"
        ? t("rent.buy.soldOut")
        : t("artworks.cta.unavailable");
      paymentModalOpen.value = false;
      return;
    }
    if (mode.value === "buy") {
      if (!artwork.value) return;
      const res = await artworkPurchaseService.checkout({
        artwork_id: artwork.value.id,
        recipient_name: form.name.trim(),
        recipient_phone: form.phone.trim(),
        shipping_address: form.address.trim(),
        notes: form.notes?.trim() || undefined,
        payment_method_id: selectedPaymentId.value || undefined,
      });
      const data = res.data.data;
      pendingPurchase.value = data.purchase;
      paymentModalOpen.value = false;
      if (data.whatsapp_redirect_url) {
        window.location.replace(data.whatsapp_redirect_url);
      }
      return;
    }

    const { url, artworkUnavailable } = await checkoutAndConfirm();
    if (url) {
      window.location.replace(url);
      return;
    }
    if (artworkUnavailable) {
      paymentModalOpen.value = false;
      await init();
    }
  } catch (err) {
    localFormError.value = extractErrorMessage(err, t("common.feedback.errorGeneric"));
    paymentModalOpen.value = false;
  } finally {
    confirmingPayment.value = false;
  }
}
</script>

<template>
  <div v-if="loading" class="page-content">
    <BaseLoadingState variant="page" :message="t('artworks.loadingAria')" />
  </div>

  <div v-else-if="artwork && (pendingRental || pendingPurchase)" class="page-content rent-main-content">
    <AmbientArtworkStage :image-url="artwork.image" :artwork-id="artwork.id" />

    <header class="app-header detail-header">
      <div class="header-actions">
        <button type="button" class="icon-btn" :aria-label="t('common.action.back')" @click="router.push('/artworks')">
          <i class="ri-arrow-left-line" />
        </button>
        <span class="detail-nav-title">{{ pendingPurchase ? t("rent.buy.headerSuccess") : t("rent.header.title") }}</span>
      </div>
    </header>

    <main class="main-content detail-main-content flex flex-col gap-4 px-4 pb-8 pt-4">
      <section class="rent-card-section text-center">
        <i class="ri-checkbox-circle-fill text-5xl text-[var(--color-success)]" aria-hidden="true" />
        <h1 class="mt-4 font-display text-xl font-semibold text-[var(--text-primary)]">
          {{ pendingPurchase ? t("rent.buy.successTitle") : t("rent.checkoutSuccess.title") }}
        </h1>
        <p class="mt-2 text-sm text-[var(--text-secondary)]">
          {{
            pendingPurchase
              ? t("rent.buy.successBody")
              : t("rent.checkoutSuccess.body")
          }}
        </p>
        <p v-if="pendingPurchase?.orderCode" class="mt-4 text-sm font-medium text-[var(--accent-sage)]">
          {{ t("rent.buy.orderCode", { code: pendingPurchase.orderCode }) }}
        </p>
        <p v-else-if="pendingRental?.rentalCode" class="mt-4 text-sm font-medium text-[var(--accent-sage)]">
          {{ t("rent.checkoutSuccess.rentalCode", { code: pendingRental.rentalCode }) }}
        </p>
        <p class="mt-1 text-xs text-[var(--text-muted)]">{{ artwork.title }}</p>

        <!-- Statement PDF Download Banner on Success Screen -->
        <div class="mx-auto my-4 max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-sunken)]/60 p-4 text-left">
          <div class="flex items-start gap-3">
            <i class="ri-file-shield-2-line text-2xl text-[var(--accent-sage)] shrink-0 mt-0.5" />
            <div class="flex-1">
              <h3 class="text-sm font-semibold text-[var(--text-primary)]">
                {{ t("rent.statement.downloadBtn") }}
              </h3>
              <p class="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                {{ t("rent.statement.successNotice") }}
              </p>
              <button
                type="button"
                class="mt-3 inline-flex items-center gap-2 rounded-lg bg-[var(--accent-sage)] px-3.5 py-2 text-xs font-semibold text-black hover:opacity-90 transition-opacity"
                :disabled="downloadingSuccessPdf"
                @click="handleSuccessDownloadPdf"
              >
                <i v-if="downloadingSuccessPdf" class="ri-loader-4-line animate-spin" />
                <i v-else class="ri-download-2-line" />
                <span>{{ downloadingSuccessPdf ? t("rent.statement.downloading") : t("rent.statement.downloadBtn") }}</span>
              </button>
            </div>
          </div>
        </div>

        <div class="mx-auto mt-6 grid w-full max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
          <BaseButton block @click="router.push({ name: 'profile' })">
            {{ t("rent.checkoutSuccess.viewProfile") }}
          </BaseButton>
          <BaseButton block variant="secondary" @click="router.push('/artworks')">
            {{ t("rent.checkoutSuccess.browseArtworks") }}
          </BaseButton>
        </div>
      </section>
    </main>
  </div>

  <div v-else-if="artwork && (pricing || mode === 'buy')" class="relative">
    <AmbientArtworkStage :image-url="artwork.image" :artwork-id="artwork.id" />

    <header class="app-header detail-header">
      <div class="header-actions">
        <button type="button" class="icon-btn" :aria-label="t('common.action.back')" @click="router.back()">
          <i class="ri-arrow-left-line" />
        </button>
        <span class="detail-nav-title">{{ mode === "buy" ? t("rent.header.buyTitle") : t("rent.header.title") }}</span>
      </div>
      <div class="header-actions">
        <div class="rent-verified-pill">
          <i class="ri-shield-check-fill" />
          <span>{{ mode === "buy" ? t("rent.header.verifiedOwnership") : t("rent.header.verifiedEsg") }}</span>
        </div>
      </div>
    </header>

    <main class="main-content detail-main-content rent-main-content page-content flex flex-col gap-4">
      <section id="artworkHeroSection" class="artwork-hero-stage hero-frame">
        <img id="artworkHeroImg" :src="artwork.image" :alt="artwork.visualA11yDescription" />
        <div class="hero-bottom-actions">
          <div class="detail-badge-top-left">
            <span
              id="artworkStatusBadge"
              class="badge-tag"
              :class="artwork.status === 'rented' || artwork.status === 'sold' ? 'rented' : 'available'"
            >
              {{
                artwork.status === "sold"
                  ? t("common.status.sold")
                  : artwork.status === "rented"
                    ? t("common.status.rented")
                    : t("common.status.available")
              }}
            </span>
          </div>
          <button id="btnTriggerWebAR" type="button" class="btn btn-sm btn-dark" @click="arOpen = true">
            <i class="ri-image-circle-ai-line" />
            {{ t("artworks.cta.previewWall") }}
          </button>
        </div>
      </section>

      <section>
        <div class="artwork-meta-header">
          <h1 id="artworkTitle">{{ artwork.title }}</h1>
          <div class="artwork-artist-row">
            <div class="artwork-artist-info">
              <img id="artworkArtistSmallAvatar" :src="artwork.artistAvatar" :alt="artwork.artistName" />
              <span id="artworkArtistName">{{ artwork.artistName }}</span>
            </div>
            <span id="artworkArtistSpecialty" class="artwork-artist-specialty">{{ artwork.artistSpecialty }}</span>
          </div>
        </div>

        <div class="artwork-specs-grid">
          <div>
            <span class="spec-item-label">{{ t("artworks.spec.dimensions") }}</span>
            <strong id="artworkDimensions">{{ artwork.dimensions }}</strong>
          </div>
          <div>
            <span class="spec-item-label">{{ t("artworks.spec.medium") }}</span>
            <strong id="artworkMedium">{{ artwork.medium }}</strong>
          </div>
          <div>
            <span class="spec-item-label">{{ t("artworks.spec.movement") }}</span>
            <strong id="artworkMovement">{{ artwork.artMovement }}</strong>
          </div>
          <div>
            <span class="spec-item-label">{{ t("artworks.spec.curator") }}</span>
            <strong id="artworkCurator">{{ t("artworks.spec.curatorFallback") }}</strong>
          </div>
        </div>
      </section>

      <section v-if="artwork.curatorNotes">
        <h3 class="detail-section-title">{{ t("artworks.section.curatorNotes") }}</h3>
        <p id="artworkCuratorNotes">{{ artwork.curatorNotes }}</p>
      </section>

      <section v-if="canBuy && canRent" class="rent-mode-switcher-wrap">
        <div class="rent-mode-tabs">
          <button
            type="button"
            class="rent-mode-tab"
            :class="{ active: mode === 'rent' }"
            @click="setMode('rent')"
          >
            <i class="ri-calendar-schedule-line" />
            <span>{{ t("rent.mode.rent") }}</span>
          </button>
          <button
            type="button"
            class="rent-mode-tab"
            :class="{ active: mode === 'buy' }"
            @click="setMode('buy')"
          >
            <i class="ri-shopping-bag-3-line" />
            <span>{{ t("rent.mode.buy") }}</span>
          </button>
        </div>
      </section>

      <!-- RENTAL MODE: Duration Grid -->
      <section v-if="mode === 'rent'" id="rentalDurationSection" class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-calendar-schedule-line" /> {{ t("rent.duration.title") }}</h2>
            <span class="rent-section-subtitle">{{ t("rent.duration.subtitle") }}</span>
          </div>
        </div>

        <div class="rent-duration-grid">
          <button
            v-for="opt in durationOptions"
            :key="opt.id"
            type="button"
            class="rent-duration-item"
            :class="{ active: selectedMonths === opt.months }"
            @click="selectedMonths = opt.months"
          >
            <div class="rent-duration-top">
              <span class="rent-duration-title">{{ durationLabel(opt.months) }}</span>
              <span
                v-if="Number(opt.discountPercent) > 0"
                class="rent-duration-discount"
                :class="durationDiscountClass(opt.months)"
              >
                {{ durationDiscountLabel(opt.months) }}
              </span>
            </div>
            <span class="rent-duration-price">{{ pillPrice(opt.months) }}</span>
          </button>
        </div>
        <BaseLoadingState v-if="quoteLoading" variant="inline" :message="t('artworks.loadingAria')" />
      </section>

      <!-- RENTAL MODE: Price Breakdown -->
      <section v-if="mode === 'rent' && pricing" class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-money-dollar-circle-line" /> {{ t("rent.breakdown.title") }}</h2>
            <span class="rent-section-subtitle">{{ t("rent.breakdown.subtitle") }}</span>
          </div>
        </div>

        <div class="rent-price-breakdown">
          <div class="rent-price-row">
            <span>{{ t("rent.breakdown.baseFee", { label: durationLabel(selectedMonths) }) }}</span>
            <span class="val">{{ formatIdr(pricing.subtotal) }}</span>
          </div>
          <div v-if="pricing.discount" class="rent-price-row discount">
            <span>{{ t("rent.breakdown.discount") }}</span>
            <span class="val">-{{ formatIdr(pricing.discount) }}</span>
          </div>
          <div class="rent-price-row included">
            <span>{{ t("rent.breakdown.curation") }}</span>
            <span class="val">{{ t("rent.breakdown.free") }}</span>
          </div>
          <div class="rent-price-row" :class="{ included: packingFee === 0 }">
            <span>{{ t("rent.buy.packingIncluded") }}</span>
            <span class="val">{{ packingFee > 0 ? formatIdr(packingFee) : t("rent.breakdown.free") }}</span>
          </div>
          <div class="rent-price-row included">
            <span>{{ t("rent.breakdown.courier") }}</span>
            <span class="val">{{ t("rent.breakdown.free") }}</span>
          </div>
          <div class="rent-price-divider" />
          <div class="rent-price-total-row">
            <span>{{ t("rent.breakdown.total") }}</span>
            <span class="total-amount">{{ formatIdr(pricing.total) }}</span>
          </div>
        </div>
      </section>

      <!-- BUY MODE: Ownership & Privileges Section -->
      <section v-if="mode === 'buy'" class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-award-line" /> {{ t("rent.buy.sectionTitle") }}</h2>
            <span class="rent-section-subtitle">
              {{ t("rent.buy.sectionSubtitle") }}
            </span>
          </div>
        </div>

        <div class="buy-privileges-grid">
          <div class="buy-privilege-item">
            <i class="ri-file-shield-line buy-privilege-icon" />
            <div>
              <strong class="buy-privilege-title">{{ t("rent.buy.coaTitle") }}</strong>
              <span class="buy-privilege-desc">{{ t("rent.buy.coaDesc") }}</span>
            </div>
          </div>
          <div class="buy-privilege-item">
            <i class="ri-archive-line buy-privilege-icon" />
            <div>
              <strong class="buy-privilege-title">{{ t("rent.buy.packingTitle") }}</strong>
              <span class="buy-privilege-desc">{{ t("rent.buy.packingDesc") }}</span>
            </div>
          </div>
          <div class="buy-privilege-item">
            <i class="ri-shield-check-line buy-privilege-icon" />
            <div>
              <strong class="buy-privilege-title">{{ t("rent.buy.insuranceTitle") }}</strong>
              <span class="buy-privilege-desc">{{ t("rent.buy.insuranceDesc") }}</span>
            </div>
          </div>
          <div class="buy-privilege-item">
            <i class="ri-hand-heart-line buy-privilege-icon" />
            <div>
              <strong class="buy-privilege-title">{{ t("rent.buy.impactTitle") }}</strong>
              <span class="buy-privilege-desc">{{ t("rent.buy.impactDesc") }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- BUY MODE: Purchase Price Breakdown -->
      <section v-if="mode === 'buy'" class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-money-dollar-circle-line" /> {{ t("rent.buy.breakdownTitle") }}</h2>
            <span class="rent-section-subtitle">{{ t("rent.buy.breakdownSubtitle") }}</span>
          </div>
        </div>

        <div class="rent-price-breakdown">
          <div class="rent-price-row">
            <span>{{ t("rent.buy.artworkPrice") }}</span>
            <span class="val">{{ formatIdr(buyPrice) }}</span>
          </div>
          <div class="rent-price-row included">
            <span>{{ t("rent.buy.coaIncluded") }}</span>
            <span class="val">{{ t("rent.breakdown.free") }}</span>
          </div>
          <div class="rent-price-row" :class="{ included: packingFee === 0 }">
            <span>{{ t("rent.buy.packingIncluded") }}</span>
            <span class="val">{{ packingFee > 0 ? formatIdr(packingFee) : t("rent.breakdown.free") }}</span>
          </div>
          <div class="rent-price-row included">
            <span>{{ t("rent.buy.shippingIncluded") }}</span>
            <span class="val">{{ t("rent.breakdown.free") }}</span>
          </div>
          <div class="rent-price-divider" />
          <div class="rent-price-total-row">
            <span>{{ t("rent.buy.total") }}</span>
            <span class="total-amount">{{ formatIdr(totalBuyPrice) }}</span>
          </div>
        </div>
      </section>

      <!-- Recipient & Delivery Address Section -->
      <section class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-truck-line" /> {{ mode === "buy" ? t("rent.buy.deliveryTitle") : t("rent.delivery.title") }}</h2>
            <span class="rent-section-subtitle">
              {{ mode === "buy" ? t("rent.buy.deliverySubtitle") : t("rent.delivery.subtitle") }}
            </span>
          </div>
        </div>

        <form id="rentForm" class="rent-form-grid" @submit.prevent="processNow">
          <div class="rent-input-group">
            <label for="rentClientName" class="rent-input-label">
              <i class="ri-user-line" /> {{ t("rent.form.nameLabel") }}
            </label>
            <input id="rentClientName" v-model="form.name" type="text" class="rent-input-field" required />
          </div>
          <div class="rent-input-group">
            <label for="rentClientPhone" class="rent-input-label">
              <i class="ri-whatsapp-line" /> {{ t("rent.form.phoneLabel") }}
            </label>
            <input id="rentClientPhone" v-model="form.phone" type="tel" class="rent-input-field" required />
          </div>
          <div class="rent-input-group">
            <label for="rentClientAddress" class="rent-input-label">
              <i class="ri-map-pin-line" /> {{ t("rent.form.addressLabel") }}
            </label>
            <textarea id="rentClientAddress" v-model="form.address" class="rent-input-field" required />
          </div>
          <label v-if="mode === 'rent'" class="rent-toggle-box">
            <input id="chkCuratorInstall" v-model="form.curatorInstall" type="checkbox" />
            <span class="rent-toggle-text"><strong>{{ t("rent.form.installToggle") }}</strong></span>
          </label>
          <div class="rent-input-group">
            <label for="rentClientNotes" class="rent-input-label">
              <i class="ri-chat-1-line" /> {{ t("rent.form.notesLabel") }}
            </label>
            <input id="rentClientNotes" v-model="form.notes" type="text" class="rent-input-field" />
          </div>
          <p v-if="displayFormError()" class="text-sm text-[var(--color-danger)]">{{ displayFormError() }}</p>
          <p v-if="error" class="text-sm text-[var(--color-danger)]">{{ error }}</p>
        </form>
      </section>

      <!-- Section: Statement & Terms of Agreement (Scrollable Points & PDF Download) -->
      <RentalStatementSection
        v-model="statementAgreed"
        :mode="mode"
        :artwork-id="artwork.id"
        :artwork-title="artwork.title"
        :recipient-name="form.name"
        :recipient-phone="form.phone"
        :recipient-address="form.address"
        :duration-months="selectedMonths"
        :payment-method-id="selectedPaymentId"
        :has-error="statementError"
      />

      <!-- Section: Payment Method Selector -->
      <PaymentMethodSelector
        v-model="selectedPaymentId"
        :methods="paymentMethods"
        :title="t('rent.payment.title')"
        :subtitle="t('rent.payment.subtitle')"
      />
    </main>

    <!-- Detail Floating Bar -->
    <div id="detailFloatingBar" class="detail-price-bar detail-cascade-item is-visible">
      <div>
        <span class="detail-price-label">{{ mode === "buy" ? t("rent.buy.footerTotal") : t("rent.footer.total") }}</span>
        <strong id="detailPriceBar">{{ formatIdr(mode === "buy" ? totalBuyPrice : (pricing?.total ?? 0)) }}</strong>
        <span class="detail-price-unit" style="margin-left: 6px;">{{ mode === "buy" ? t("rent.buy.unit") : durationLabel(selectedMonths) }}</span>
      </div>
      <button
        id="btnDetailOpenRentalSheet"
        type="button"
        class="btn btn-primary"
        :disabled="confirmingPayment || artwork.status !== 'available'"
        @click="processNow"
      >
        <i :class="mode === 'buy' ? 'ri-shopping-bag-3-line' : 'ri-contract-line'" />
        <span>{{
          artwork.status !== "available"
            ? (artwork.status === "sold" ? t("rent.buy.soldOut") : t("artworks.cta.unavailable"))
            : mode === "buy"
              ? t("rent.buy.cta")
              : t("rent.footer.processNow")
        }}</span>
      </button>
    </div>

    <WebARPreviewModal
      v-model="arOpen"
      :image-url="artwork.image"
      :title="artwork.title"
      :dimensions="artwork.dimensions"
      @rent="onArRent"
    />

    <PaymentMethodModals
      v-model="paymentModalOpen"
      :total="mode === 'buy' ? totalBuyPrice : (pricing?.total ?? 0)"
      :payment-method="selectedPayment"
      :rental-code="mode === 'buy' ? (pendingPurchase?.orderCode ?? null) : (rental?.rentalCode ?? null)"
      :confirming="confirmingPayment"
      @confirm="handleConfirmPayment"
    />
  </div>

  <div v-else-if="artwork && quoteBlocked === 'taken'" class="page-content">
    <BaseErrorState
      :message="t('rent.error.artworkUnavailable')"
      :show-retry="false"
    >
      <template #action>
        <BaseButton variant="secondary" @click="router.push('/artworks')">
          {{ t("artworks.cta.back") }}
        </BaseButton>
      </template>
    </BaseErrorState>
  </div>

  <div v-else class="page-content">
    <BaseErrorState
      :message="error ?? t('common.feedback.notFound')"
      :show-retry="false"
    >
      <template #action>
        <BaseButton variant="secondary" @click="router.push('/artworks')">
          {{ t("artworks.cta.back") }}
        </BaseButton>
      </template>
    </BaseErrorState>
  </div>
</template>
