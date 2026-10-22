<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AmbientArtworkStage from "@/components/layout/AmbientArtworkStage.vue";
import PaymentMethodModals from "@/components/domain/PaymentMethodModals.vue";
import PaymentMethodSelector from "@/components/domain/PaymentMethodSelector.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import { formatIdr } from "@/lib/format-idr";
import { useCorporateRentalCheckout } from "@/composables/useCorporateRentalCheckout";
import { useI18n } from "@/composables/useI18n";
import type { ArtworkListItem } from "@/types/artwork";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const packageId = computed(() => String(route.params.packageId));

const {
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
  error,
  formError,
  quotaAlert,
  init,
  toggleArtworkSelection,
  removeArtworkSelection,
  validateForm,
  checkoutAndConfirm,
} = useCorporateRentalCheckout(packageId);

const paymentModalOpen = ref(false);
const confirmingPayment = ref(false);
const localFormError = ref("");
const searchQuery = ref("");
const selectedCategory = ref<string>("all");

const categories = computed(() => {
  const set = new Set<string>();
  for (const art of availableArtworks.value) {
    if (art.categoryName) set.add(art.categoryName);
  }
  return Array.from(set);
});

const filteredArtworks = computed(() => {
  return availableArtworks.value.filter((art) => {
    const matchesSearch =
      !searchQuery.value.trim() ||
      art.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      art.artistName.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchesCategory =
      selectedCategory.value === "all" || art.categoryName === selectedCategory.value;
    return matchesSearch && matchesCategory;
  });
});

const heroBgImage = computed<string>(() => {
  if (selectedArtworks.value.length > 0 && selectedArtworks.value[0]?.primaryImageUrl) {
    return selectedArtworks.value[0].primaryImageUrl;
  }
  if (availableArtworks.value.length > 0 && availableArtworks.value[0]?.primaryImageUrl) {
    return availableArtworks.value[0].primaryImageUrl;
  }
  return "/assets/images/placeholder.svg";
});

const displayError = computed(() => {
  if (localFormError.value) return localFormError.value;
  if (formError.value) return formError.value;
  return "";
});

onMounted(async () => {
  await init();
});

function scrollToForm() {
  nextTick(() => {
    document.getElementById("corporateDeliverySection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

async function processNow() {
  localFormError.value = "";
  const err = validateForm();
  if (err) {
    localFormError.value = err;
    if (!isQuotaMet.value) {
      document.getElementById("artworkSelectionSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return;
  }
  paymentModalOpen.value = true;
}

function handleFloatingAction() {
  if (isQuotaMet.value) {
    void processNow();
  } else {
    document.getElementById("artworkSelectionSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

async function handleConfirmPayment() {
  confirmingPayment.value = true;
  localFormError.value = "";
  try {
    const { url, artworkUnavailable } = await checkoutAndConfirm();
    if (url) {
      window.location.replace(url);
      return;
    }
    if (artworkUnavailable) {
      paymentModalOpen.value = false;
      await init();
    }
  } finally {
    confirmingPayment.value = false;
  }
}
</script>

<template>
  <div v-if="loading" class="page-content">
    <BaseLoadingState variant="page" :message="t('common.feedback.loading')" />
  </div>

  <!-- Success State -->
  <div v-else-if="pkg && pendingRental" class="page-content rent-main-content">
    <AmbientArtworkStage :image-url="heroBgImage" />

    <header class="app-header detail-header">
      <div class="header-actions header-actions--left">
        <button
          type="button"
          class="icon-btn"
          :aria-label="t('common.action.back')"
          @click="router.push({ name: 'profile' })"
        >
          <i class="ri-arrow-left-line" />
        </button>
        <span class="detail-nav-title corporate-nav-title">{{ t("rent.corporate.headerTitle") }}</span>
      </div>
    </header>

    <main class="main-content detail-main-content flex flex-col gap-6 px-4 pb-12 pt-6">
      <section class="rent-card-section text-center">
        <i class="ri-checkbox-circle-fill text-6xl text-[var(--color-success)]" aria-hidden="true" />
        <h1 class="mt-4 font-display text-2xl font-bold text-[var(--text-primary)]">
          {{ t("rent.corporate.checkoutSuccessTitle") }}
        </h1>
        <p class="mt-2 text-sm text-[var(--text-secondary)] max-w-md mx-auto">
          {{ t("rent.corporate.checkoutSuccessBody") }}
        </p>
        <p v-if="pendingRental.rentalCode" class="mt-4 text-base font-semibold text-[var(--accent-sage)]">
          {{ t("rent.checkoutSuccess.rentalCode", { code: pendingRental.rentalCode }) }}
        </p>

        <div class="mt-6 border-t border-[var(--border-subtle)] pt-6 text-left max-w-lg mx-auto">
          <h2 class="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)] mb-3">
            {{ t("rent.corporate.selectedArtworksLabel") }} ({{ selectedArtworks.length }})
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              v-for="art in selectedArtworks"
              :key="art.id"
              class="flex items-center gap-3 p-2 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border-subtle)]"
            >
              <img
                :src="art.primaryImageUrl ?? '/assets/images/placeholder.svg'"
                :alt="art.title"
                class="w-14 h-14 rounded-lg object-cover flex-shrink-0"
              />
              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold truncate text-[var(--text-primary)]">{{ art.title }}</p>
                <p class="text-xs text-[var(--text-muted)] truncate">{{ art.artistName }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="mx-auto mt-8 grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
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

  <!-- Corporate Checkout Flow -->
  <div v-else-if="pkg && pricing" class="relative">
    <AmbientArtworkStage :image-url="heroBgImage" />

    <header class="app-header detail-header">
      <div class="header-actions header-actions--left">
        <button type="button" class="icon-btn" :aria-label="t('common.action.back')" @click="router.back()">
          <i class="ri-arrow-left-line" />
        </button>
        <span class="detail-nav-title corporate-nav-title">{{ t("rent.corporate.headerTitle") }}</span>
      </div>
      <div class="header-actions header-actions--right">
        <div class="rent-verified-pill">
          <i class="ri-shield-check-fill" />
          <span class="pill-text-desktop">{{ t("rent.header.verifiedEsg") }}</span>
          <span class="pill-text-mobile">ESG</span>
        </div>
      </div>
    </header>

    <main class="main-content detail-main-content rent-main-content page-content flex flex-col gap-6 pb-28">
      <!-- Section: Package Summary Banner -->
      <section class="corporate-summary-card bento-card p-4 sm:p-5">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 mb-1 flex-wrap">
              <span class="brand-badge corporate-badge">{{ pkg.rotationPeriod }}</span>
              <span v-if="pkg.badge" class="corporate-pkg-badge">{{ pkg.badge }}</span>
            </div>
            <h1 class="text-xl sm:text-2xl font-bold font-display text-[var(--text-primary)]">
              {{ pkg.title }}
            </h1>
            <p class="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">{{ pkg.idealFor }}</p>
          </div>
          <div class="text-left sm:text-right flex-shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-[var(--border-subtle)]">
            <span class="text-[11px] sm:text-xs uppercase tracking-wider text-[var(--text-muted)] block">
              {{ t("rent.corporate.priceMonthlyLabel") }}
            </span>
            <strong class="text-xl sm:text-2xl font-display font-semibold text-[var(--accent-sage)]">
              {{ formatIdr(pkg.basePriceMonthly) }}
            </strong>
            <span class="text-xs text-[var(--text-muted)] block">
              {{ t("profile.collabs.pricePerMonth") }}
            </span>
          </div>
        </div>

        <ul class="corporate-pkg-benefits mt-3 pt-3 sm:mt-4 sm:pt-4 border-t border-[var(--border-subtle)]">
          <li v-for="b in pkg.benefits" :key="b" class="corporate-pkg-benefit-item text-xs sm:text-sm">
            <span class="corporate-pkg-check">✓</span>
            <span>{{ b }}</span>
          </li>
        </ul>
      </section>

      <!-- Section: Interactive Quota Progress Tracker -->
      <section class="quota-sticky-banner p-3 sm:p-3.5 sticky top-[50px] z-30 shadow-lg">
        <div class="flex items-center justify-between gap-2.5">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <div class="quota-icon-wrap flex-shrink-0" :class="{ 'is-met': isQuotaMet }">
              <i
                :class="isQuotaMet ? 'ri-checkbox-circle-fill' : 'ri-palette-line'"
                class="text-base sm:text-lg"
              />
            </div>
            <div class="min-w-0 flex-1">
              <strong class="text-xs sm:text-sm font-semibold text-[var(--text-primary)] block truncate">
                {{ isQuotaMet ? t("rent.corporate.quotaComplete", { total: requiredCount }) : t("rent.corporate.selectTitle") }}
              </strong>
              <span class="text-[11px] text-[var(--text-muted)] block truncate">
                {{ isQuotaMet ? t("rent.corporate.quotaProgress", { selected: selectedArtworkIds.length, total: requiredCount }) : t("rent.corporate.quotaRemaining", { count: remainingQuota }) }}
              </span>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
            <span
              class="quota-pill"
              :class="{ 'quota-pill--full': isQuotaMet }"
            >
              {{ selectedArtworkIds.length }} / {{ requiredCount }}
            </span>
            <button
              v-if="isQuotaMet"
              type="button"
              class="quota-jump-btn"
              @click="scrollToForm"
            >
              <span>{{ t("rent.footer.processNow") }}</span>
              <i class="ri-arrow-down-line" />
            </button>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="quota-progress-track mt-2">
          <div
            class="quota-progress-bar"
            :style="{ width: `${Math.min(100, (selectedArtworkIds.length / requiredCount) * 100)}%` }"
            :class="{ 'is-complete': isQuotaMet }"
          />
        </div>

        <p v-if="quotaAlert" class="mt-2 text-xs text-[var(--color-warning)] flex items-center gap-1">
          <i class="ri-alert-line" />
          <span>{{ quotaAlert }}</span>
        </p>
      </section>

      <!-- Section: Selected Artworks Basket / Tray -->
      <section class="selected-artworks-tray bento-card p-3.5 sm:p-4">
        <div class="flex items-center justify-between mb-2.5">
          <h2 class="text-xs sm:text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
            <i class="ri-gallery-line text-[var(--accent-sage)]" />
            <span>{{ t("rent.corporate.selectedTrayTitle") }}</span>
          </h2>
          <span class="text-xs font-semibold text-[var(--accent-sage)]">
            {{ selectedArtworkIds.length }} / {{ requiredCount }} {{ t("rent.corporate.artworksUnit") }}
          </span>
        </div>

        <div class="selected-slots-grid">
          <div
            v-for="idx in requiredCount"
            :key="idx"
            class="artwork-slot-box"
            :class="{ 'has-artwork': selectedArtworks[idx - 1] }"
          >
            <template v-if="selectedArtworks[idx - 1]">
              <img
                :src="selectedArtworks[idx - 1]!.primaryImageUrl ?? '/assets/images/placeholder.svg'"
                :alt="selectedArtworks[idx - 1]!.title"
                class="slot-thumb"
              />
              <div class="slot-info min-w-0 flex-1">
                <span class="slot-tag">Slot {{ idx }}</span>
                <h4 class="slot-title truncate">{{ selectedArtworks[idx - 1]!.title }}</h4>
                <p class="slot-artist truncate">{{ selectedArtworks[idx - 1]!.artistName }}</p>
              </div>
              <button
                type="button"
                class="slot-remove-btn"
                :title="t('rent.corporate.deselect')"
                @click="removeArtworkSelection(selectedArtworks[idx - 1]!.id)"
              >
                <i class="ri-close-line" />
              </button>
            </template>
            <template v-else>
              <div class="slot-empty">
                <div class="slot-empty-icon">
                  <i class="ri-add-line" />
                </div>
                <div class="slot-empty-text min-w-0 flex-1">
                  <span class="slot-tag">Slot {{ idx }}</span>
                  <span class="text-[11px] text-[var(--text-muted)] block truncate">
                    {{ t("rent.corporate.emptySlot", { slot: idx }) }}
                  </span>
                </div>
              </div>
            </template>
          </div>
        </div>
      </section>

      <!-- Section: Artwork Catalog for Selection -->
      <section id="artworkSelectionSection" class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-layout-grid-line" /> {{ t("rent.corporate.catalogTitle") }}</h2>
            <span class="rent-section-subtitle">
              {{ t("rent.corporate.catalogSubtitle", { count: requiredCount }) }}
            </span>
          </div>
        </div>

        <!-- Search & Filter Controls -->
        <div class="corporate-catalog-controls">
          <div class="relative w-full">
            <i class="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-sm" />
            <input
              v-model="searchQuery"
              type="text"
              class="w-full bg-[var(--surface-sunken)] border border-[var(--border-subtle)] rounded-xl pl-9 pr-8 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-sage)] transition"
              :placeholder="t('rent.corporate.searchPlaceholder')"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white p-1"
              @click="searchQuery = ''"
            >
              <i class="ri-close-circle-fill text-sm" />
            </button>
          </div>
          <div v-if="categories.length" class="category-chips-scroll">
            <button
              type="button"
              class="category-filter-chip"
              :class="{ active: selectedCategory === 'all' }"
              @click="selectedCategory = 'all'"
            >
              {{ t("rent.corporate.allCategories") }}
            </button>
            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              class="category-filter-chip"
              :class="{ active: selectedCategory === cat }"
              @click="selectedCategory = cat"
            >
              {{ cat }}
            </button>
          </div>
        </div>

        <BaseLoadingState v-if="artworksLoading" variant="inline" :message="t('common.feedback.loading')" />

        <div v-else-if="!filteredArtworks.length" class="py-8 text-center text-sm text-[var(--text-muted)]">
          {{ t("rent.corporate.emptyArtworks") }}
        </div>

        <!-- Available Artworks Bento Grid -->
        <div v-else class="artworks-selection-grid">
          <div
            v-for="art in filteredArtworks"
            :key="art.id"
            class="artwork-select-card"
            :class="{ 'is-selected': selectedArtworkIds.includes(art.id) }"
            @click="toggleArtworkSelection(art)"
          >
            <div class="artwork-card-img-wrap">
              <img
                :src="art.primaryImageUrl ?? '/assets/images/placeholder.svg'"
                :alt="art.title"
                loading="lazy"
                class="artwork-card-img"
              />
              <div class="artwork-card-status-badge">
                <span class="badge-tag available">{{ t("common.status.available") }}</span>
              </div>
              <div
                class="artwork-select-toggle"
                :class="{ active: selectedArtworkIds.includes(art.id) }"
              >
                <i :class="selectedArtworkIds.includes(art.id) ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'" />
                <span>{{ selectedArtworkIds.includes(art.id) ? t("rent.corporate.selectedCard") : t("rent.corporate.selectCard") }}</span>
              </div>
            </div>

            <div class="artwork-card-body p-3">
              <h3 class="artwork-card-title truncate font-semibold text-sm text-[var(--text-primary)]">
                {{ art.title }}
              </h3>
              <div class="artwork-card-artist flex items-center gap-2 mt-1.5">
                <img
                  v-if="art.artistAvatarUrl"
                  :src="art.artistAvatarUrl"
                  :alt="art.artistName"
                  class="w-5 h-5 rounded-full object-cover"
                />
                <span class="text-xs text-[var(--text-secondary)] truncate">{{ art.artistName }}</span>
              </div>
              <div class="artwork-card-meta flex items-center gap-2 mt-2 pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                <span>{{ art.categoryName }}</span>
                <span v-if="art.diagnosisLabel" class="artist-diagnosis-tag">{{ art.diagnosisLabel }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section: Delivery & Wall Installation Form -->
      <section id="corporateDeliverySection" class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-truck-line" /> {{ t("rent.corporate.deliverySectionTitle") }}</h2>
            <span class="rent-section-subtitle">{{ t("rent.corporate.deliverySectionSubtitle") }}</span>
          </div>
        </div>

        <form id="rentForm" class="rent-form-grid" @submit.prevent="processNow">
          <div class="rent-input-group">
            <label for="rentClientName" class="rent-input-label">
              <i class="ri-building-line" /> {{ t("rent.form.nameLabel") }}
            </label>
            <input
              id="rentClientName"
              v-model="form.name"
              type="text"
              class="rent-input-field"
              :placeholder="t('rent.form.namePlaceholder')"
              required
            />
          </div>
          <div class="rent-input-group">
            <label for="rentClientPhone" class="rent-input-label">
              <i class="ri-whatsapp-line" /> {{ t("rent.form.phoneLabel") }}
            </label>
            <input
              id="rentClientPhone"
              v-model="form.phone"
              type="tel"
              class="rent-input-field"
              :placeholder="t('rent.form.phonePlaceholder')"
              required
            />
          </div>
          <div class="rent-input-group">
            <label for="rentClientAddress" class="rent-input-label">
              <i class="ri-map-pin-line" /> {{ t("rent.form.addressLabel") }}
            </label>
            <textarea
              id="rentClientAddress"
              v-model="form.address"
              class="rent-input-field"
              :placeholder="t('rent.form.addressPlaceholder')"
              required
            />
          </div>
          <label class="rent-toggle-box">
            <input id="chkCuratorInstall" v-model="form.curatorInstall" type="checkbox" />
            <span class="rent-toggle-text">
              <strong>{{ t("rent.corporate.formInstallToggle") }}</strong>
            </span>
          </label>
          <div class="rent-input-group">
            <label for="rentClientNotes" class="rent-input-label">
              <i class="ri-chat-1-line" /> {{ t("rent.form.notesLabel") }}
            </label>
            <input
              id="rentClientNotes"
              v-model="form.notes"
              type="text"
              class="rent-input-field"
              :placeholder="t('rent.form.notesPlaceholder')"
            />
          </div>
          <p v-if="displayError" class="text-sm text-[var(--color-danger)]">{{ displayError }}</p>
        </form>
      </section>

      <!-- Section: Price Breakdown -->
      <section class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-money-dollar-circle-line" /> {{ t("rent.breakdown.title") }}</h2>
            <span class="rent-section-subtitle">{{ t("rent.breakdown.subtitle") }}</span>
          </div>
        </div>

        <div class="rent-price-breakdown">
          <div class="rent-price-row">
            <span>{{ pkg.title }} ({{ durationMonths }} Bulan)</span>
            <span class="val">{{ formatIdr(pricing.total) }}</span>
          </div>
          <div class="rent-price-row">
            <span class="text-xs text-[var(--text-muted)]">
              {{ formatIdr(pricing.monthly) }} × {{ durationMonths }} bulan
            </span>
            <span class="text-xs text-[var(--text-muted)]">{{ formatIdr(pricing.total) }}</span>
          </div>
          <div class="rent-price-row included">
            <span>{{ t("rent.corporate.curationIncluded") }}</span>
            <span class="val">{{ t("rent.breakdown.free") }}</span>
          </div>
          <div class="rent-price-row included">
            <span>{{ t("rent.corporate.insuranceIncluded") }}</span>
            <span class="val">{{ t("rent.breakdown.free") }}</span>
          </div>
          <div class="rent-price-divider" />
          <div class="rent-price-total-row">
            <span>{{ t("rent.corporate.totalPeriodLabel", { months: durationMonths }) }}</span>
            <span class="total-amount">{{ formatIdr(pricing.total) }}</span>
          </div>
        </div>
      </section>

      <!-- Section: Payment Methods (Standard Reusable Component) -->
      <PaymentMethodSelector
        v-model="selectedPaymentId"
        :methods="paymentMethods"
        :title="t('rent.payment.title')"
        :subtitle="t('rent.payment.subtitle')"
      />
    </main>

    <!-- Floating Action Bottom Bar -->
    <div id="detailFloatingBar" class="detail-price-bar detail-cascade-item is-visible corporate-bottom-bar">
      <div class="corporate-floating-price">
        <div class="corporate-price-label-row">
          <span class="detail-price-label">{{ t("rent.footer.total") }}</span>
          <span class="corporate-period-tag">({{ durationMonths }} {{ t("rent.corporate.monthsUnit") }})</span>
        </div>
        <div class="corporate-price-value-row">
          <strong id="detailPriceBar" class="corporate-price-amount">{{ formatIdr(pricing.total) }}</strong>
          <span
            class="corporate-quota-badge"
            :class="{ 'is-met': isQuotaMet }"
          >
            {{ selectedArtworkIds.length }}/{{ requiredCount }}
          </span>
        </div>
      </div>
      <button
        id="btnCorporateCheckout"
        type="button"
        class="btn corporate-checkout-btn"
        :class="isQuotaMet ? 'btn-primary' : 'btn-ghost-select'"
        :disabled="confirmingPayment"
        @click="handleFloatingAction"
      >
        <i :class="isQuotaMet ? 'ri-contract-line' : 'ri-palette-line'" />
        <span>{{ isQuotaMet ? t("rent.footer.processNow") : t("rent.corporate.ctaSelectArtworks") }}</span>
      </button>
    </div>

    <!-- Payment Modals -->
    <PaymentMethodModals
      v-model="paymentModalOpen"
      :total="pricing.total"
      :payment-method="selectedPayment"
      :rental-code="rental?.rentalCode ?? null"
      :confirming="confirmingPayment"
      @confirm="handleConfirmPayment"
    />
  </div>

  <div v-else class="page-content">
    <BaseErrorState
      :message="error ?? t('common.feedback.notFound')"
      :show-retry="false"
    >
      <template #action>
        <BaseButton variant="secondary" @click="router.push('/me')">
          {{ t("artworks.cta.back") }}
        </BaseButton>
      </template>
    </BaseErrorState>
  </div>
</template>

<style scoped>
.detail-header {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  width: 100% !important;
  padding: 0 16px !important;
}

.header-actions--left {
  flex: 1 1 0% !important;
  min-width: 0 !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  overflow: hidden !important;
}

.corporate-nav-title {
  flex: 1 1 0% !important;
  min-width: 0 !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
  font-size: 0.95rem !important;
  font-weight: 600 !important;
  color: var(--text-primary) !important;
}

.header-actions--right {
  flex-shrink: 0 !important;
}

.rent-verified-pill {
  flex-shrink: 0 !important;
  white-space: nowrap !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
}

.pill-text-mobile {
  display: none !important;
}

@media (max-width: 420px) {
  .pill-text-desktop {
    display: none !important;
  }
  .pill-text-mobile {
    display: inline !important;
  }
  .rent-verified-pill {
    padding: 4px 8px !important;
  }
}

.corporate-summary-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%);
  border: 1px solid var(--border-subtle);
  border-radius: 1.25rem;
}

.quota-sticky-banner {
  border-radius: 0.875rem;
  background: rgba(13, 17, 26, 0.96) !important;
  backdrop-filter: blur(20px) !important;
  -webkit-backdrop-filter: blur(20px) !important;
  border: 1px solid var(--border-subtle);
  transition: all 0.2s ease;
}

.quota-icon-wrap {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(148, 210, 189, 0.12);
  color: var(--accent-sage);
}

.quota-icon-wrap.is-met {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}

.quota-pill {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.25rem 0.6rem;
  border-radius: 9999px;
  background: var(--surface-sunken);
  color: var(--accent-sage);
  border: 1px solid var(--border-subtle);
  white-space: nowrap;
}

.quota-pill--full {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
  border-color: rgba(34, 197, 94, 0.4);
}

.quota-jump-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0.3rem 0.65rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 9999px;
  background: var(--accent-sage);
  color: #121212;
  border: none;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.15s ease;
}

.quota-jump-btn:active {
  transform: scale(0.96);
}

.quota-progress-track {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 9999px;
  overflow: hidden;
}

.quota-progress-bar {
  height: 100%;
  background: var(--accent-sage);
  border-radius: 9999px;
  transition: width 0.35s ease;
}

.quota-progress-bar.is-complete {
  background: #22c55e;
}

.selected-artworks-tray {
  border-radius: 1.25rem;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-subtle);
}

.selected-slots-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}

@media (min-width: 380px) {
  .selected-slots-grid {
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  }
}

.artwork-slot-box {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 0.65rem;
  border-radius: 0.75rem;
  border: 1px dashed var(--border-subtle);
  background: var(--surface-sunken);
  min-height: 3.75rem;
  transition: all 0.2s ease;
}

.artwork-slot-box.has-artwork {
  border-style: solid;
  border-color: rgba(184, 155, 114, 0.4);
  background: rgba(184, 155, 114, 0.05);
}

.slot-thumb {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.5rem;
  object-fit: cover;
  flex-shrink: 0;
}

.slot-tag {
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 700;
  color: var(--accent-sage);
  display: block;
}

.slot-title {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-top: 0.1rem;
}

.slot-artist {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.slot-remove-btn {
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-muted);
  cursor: pointer;
  border: none;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.slot-remove-btn:hover {
  background: rgba(239, 68, 68, 0.25);
  color: #ef4444;
}

.slot-empty {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}

.slot-empty-icon {
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  border: 1px dashed var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 0.9rem;
  flex-shrink: 0;
}

.corporate-catalog-controls {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 12px 0 16px 0;
}

.category-chips-scroll {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  padding-bottom: 2px;
}

.category-chips-scroll::-webkit-scrollbar {
  display: none;
}

.category-filter-chip {
  padding: 0.35rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  border-radius: 9999px;
  background: var(--surface-sunken);
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.category-filter-chip.active {
  background: var(--accent-sage);
  color: #121212;
  font-weight: 600;
  border-color: var(--accent-sage);
}

.artworks-selection-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

.artwork-select-card {
  border-radius: 1rem;
  overflow: hidden;
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  transition: all 0.25s ease;
  display: flex;
  flex-direction: column;
}

.artwork-select-card:hover {
  transform: translateY(-2px);
  border-color: rgba(184, 155, 114, 0.4);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.artwork-select-card.is-selected {
  border-color: var(--accent-sage);
  box-shadow: 0 0 0 2px var(--accent-sage), 0 8px 24px rgba(0, 0, 0, 0.4);
}

.artwork-card-img-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #000;
}

.artwork-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.artwork-select-card:hover .artwork-card-img {
  transform: scale(1.03);
}

.artwork-card-status-badge {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  z-index: 2;
}

.artwork-select-toggle {
  position: absolute;
  bottom: 0.5rem;
  right: 0.5rem;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.35rem 0.7rem;
  border-radius: 9999px;
  background: rgba(18, 18, 18, 0.85);
  backdrop-filter: blur(8px);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition: all 0.2s ease;
}

.artwork-select-toggle.active {
  background: var(--accent-sage);
  color: #121212;
  border-color: var(--accent-sage);
}

.artist-diagnosis-tag {
  background: rgba(255, 255, 255, 0.05);
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
}

#detailFloatingBar.corporate-bottom-bar {
  background: rgba(11, 15, 23, 0.96) !important;
  backdrop-filter: blur(20px) !important;
  -webkit-backdrop-filter: blur(20px) !important;
  border-top: 1px solid rgba(255, 255, 255, 0.12) !important;
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.6) !important;
  padding: 10px 16px calc(10px + env(safe-area-inset-bottom, 0px)) 16px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 12px !important;
  z-index: 99990 !important;
}

.corporate-floating-price {
  flex: 1 1 0% !important;
  min-width: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  gap: 2px !important;
}

.corporate-price-label-row {
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.corporate-floating-price .detail-price-label {
  font-size: 0.72rem;
  color: var(--text-muted);
  line-height: 1;
}

.corporate-period-tag {
  font-size: 0.7rem;
  color: var(--text-muted);
  font-weight: 500;
  line-height: 1;
}

.corporate-price-value-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 2px;
}

.corporate-price-amount {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--accent-sage);
  line-height: 1.1;
  white-space: nowrap;
}

.corporate-quota-badge {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-muted);
  white-space: nowrap;
}

.corporate-quota-badge.is-met {
  background: rgba(34, 197, 94, 0.18);
  color: #22c55e;
}

.corporate-checkout-btn {
  flex-shrink: 0 !important;
  white-space: nowrap !important;
  padding: 10px 18px !important;
  font-size: 0.85rem !important;
  font-weight: 600 !important;
  border-radius: 9999px !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  transition: all 0.2s ease !important;
}

.corporate-checkout-btn.btn-ghost-select {
  background: rgba(148, 210, 189, 0.12) !important;
  color: var(--accent-sage) !important;
  border: 1px solid rgba(148, 210, 189, 0.35) !important;
}

.corporate-checkout-btn.btn-ghost-select:hover {
  background: rgba(148, 210, 189, 0.2) !important;
}
</style>
