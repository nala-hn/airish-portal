<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useUserRentals } from "@/composables/useUserRentals";
import type { ProfileRentalCard } from "@/types/auth";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
const router = useRouter();
const open = defineModel<boolean>({ default: false });
const props = defineProps<{ rentalId: string | null }>();
const { getRentalById, fetchRentalById } = useUserRentals();

const rental = ref<ProfileRentalCard | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

const artworkSlug = computed(() => rental.value?.artworkSlug ?? "");

const paymentIcon = computed(() => {
  const method = (rental.value?.paymentMethod ?? "").toLowerCase();
  if (method.includes("qris")) return "ri-qr-code-line";
  if (method.includes("card") || method.includes("kartu")) return "ri-bank-card-line";
  return "ri-bank-line";
});

async function loadRental(id: string) {
  loading.value = true;
  error.value = null;
  const cached = getRentalById(id);
  if (cached) {
    rental.value = cached;
    loading.value = false;
    return;
  }
  rental.value = await fetchRentalById(id);
  if (!rental.value) error.value = t("common.feedback.notFound");
  loading.value = false;
}

watch(
  () => [open.value, props.rentalId] as const,
  ([isOpen, id]) => {
    if (isOpen && id) void loadRental(id);
    if (!isOpen) {
      rental.value = null;
      error.value = null;
    }
  },
);

watch(open, (v) => {
  document.body.style.overflow = v ? "hidden" : "";
});

function unlockBodyScroll() {
  document.body.style.overflow = "";
}

function close() {
  open.value = false;
}

function viewArtwork() {
  const slug = artworkSlug.value;
  if (!slug) return;
  close();
  unlockBodyScroll();
  void router.push({ name: "artwork-detail", params: { slug } });
}

onUnmounted(() => {
  unlockBodyScroll();
});
</script>

<template>
  <Teleport to="body">
    <div
      class="user-modal-overlay"
      :class="{ 'is-active': open }"
      role="dialog"
      aria-modal="true"
      :aria-label="t('profile.rentalDetail.aria')"
      @click.self="close"
    >
      <div v-if="open" class="user-modal-sheet rental-detail-sheet">
        <div class="sheet-drag-handle" style="margin-bottom: 14px" />
        <div class="user-modal-header">
          <h3 class="user-modal-title">
            <i class="ri-file-list-3-line" style="color: var(--accent-sage)" /> {{ t("profile.rentalDetail.title") }}
          </h3>
          <button type="button" class="user-modal-close" :aria-label="t('profile.rentalDetail.closeAria')" @click="close">✕</button>
        </div>

        <BaseLoadingState v-if="loading" variant="inline" :message="t('common.feedback.loading')" />
        <BaseErrorState
          v-else-if="error"
          :message="error"
          compact
          @retry="props.rentalId && loadRental(props.rentalId)"
        />

        <template v-else-if="rental">
          <div class="rent-detail-art-card">
            <img :src="rental.artworkImage" :alt="rental.artworkTitle" class="rent-detail-art-thumb" />
            <div class="rent-detail-art-info">
              <div class="rent-detail-badge-row">
                <span class="rent-detail-status-badge"><span class="rent-detail-live-dot" /> {{ t("profile.rentalDetail.badgeActive") }}</span>
                <span class="rent-detail-code">{{ rental.rentalCode }}</span>
              </div>
              <h4 class="rent-detail-title">{{ rental.artworkTitle }}</h4>
              <div class="rent-detail-artist-row">
                <img :src="rental.artistAvatar" :alt="rental.artistName" class="rent-detail-artist-avatar" />
                <span class="rent-detail-artist-name">{{ rental.artistName }}</span>
              </div>
            </div>
          </div>

          <div class="rent-detail-sections">
            <div class="rent-detail-card">
              <div class="rent-detail-card-header">
                <i class="ri-calendar-check-line" />
                <span>{{ t("profile.rentalDetail.sectionPeriod") }}</span>
              </div>
              <div class="rent-detail-grid">
                <div class="rent-detail-item">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.duration") }}</span>
                  <strong class="rent-detail-val">{{ rental.durationPackage }}</strong>
                </div>
                <div class="rent-detail-item">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.remaining") }}</span>
                  <strong class="rent-detail-val text-sage">{{ rental.remainingDays }}</strong>
                </div>
                <div class="rent-detail-item">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.startDate") }}</span>
                  <span class="rent-detail-val">{{ rental.startDate }}</span>
                </div>
                <div class="rent-detail-item">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.endDate") }}</span>
                  <span class="rent-detail-val">{{ rental.endDate }}</span>
                </div>
              </div>
            </div>

            <div class="rent-detail-card">
              <div class="rent-detail-card-header">
                <i class="ri-bank-card-line" />
                <span>{{ t("profile.rentalDetail.sectionPayment") }}</span>
              </div>
              <div class="rent-detail-grid">
                <div class="rent-detail-item">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.paymentMethod") }}</span>
                  <div class="rent-detail-payment-method">
                    <i :class="paymentIcon" />
                    <strong class="rent-detail-val">{{ rental.paymentMethod }}</strong>
                  </div>
                </div>
                <div class="rent-detail-item">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.paymentStatus") }}</span>
                  <span class="rent-detail-paid-badge"><i class="ri-checkbox-circle-fill" /> {{ rental.paymentStatus }}</span>
                </div>
                <div class="rent-detail-item full-width">
                  <div class="rent-detail-total-box">
                    <span class="rent-detail-label">{{ t("profile.rentalDetail.totalCost") }}</span>
                    <span class="rent-detail-price-highlight">{{ rental.priceFormatted }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="rent-detail-card">
              <div class="rent-detail-card-header">
                <i class="ri-truck-line" />
                <span>{{ t("profile.rentalDetail.sectionDelivery") }}</span>
              </div>
              <div class="rent-detail-grid">
                <div class="rent-detail-item full-width">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.logisticsStatus") }}</span>
                  <div class="rent-detail-shipping-status">
                    <i class="ri-map-pin-user-line" style="color: var(--accent-sage)" />
                    <span class="rent-detail-val">{{ rental.shippingStatus }}</span>
                  </div>
                </div>
                <div class="rent-detail-item full-width">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.installLocation") }}</span>
                  <span class="rent-detail-val">{{ rental.shippingAddress }}</span>
                </div>
                <div class="rent-detail-item full-width">
                  <span class="rent-detail-label">{{ t("profile.rentalDetail.handlingService") }}</span>
                  <span class="rent-detail-val text-muted">{{ rental.shippingCourier }}</span>
                </div>
              </div>
            </div>

            <div class="rent-detail-card esg-card">
              <div class="rent-detail-card-header">
                <i class="ri-heart-pulse-line" />
                <span>{{ t("profile.rentalDetail.sectionEsg") }}</span>
              </div>
              <div class="rent-detail-esg-row">
                <div class="rent-detail-esg-icon">
                  <i class="ri-hand-heart-line" />
                </div>
                <div class="rent-detail-esg-text">
                  <strong>{{ rental.esgImpact }}</strong>
                  <span>{{ t("profile.rentalDetail.esgBlurb") }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="rent-detail-actions">
            <button
              v-if="artworkSlug"
              id="detailModalViewArtBtn"
              type="button"
              class="btn-block"
              @click="viewArtwork"
            >
              <i class="ri-eye-line" />
              <span>{{ t("profile.rentalDetail.viewArtwork") }}</span>
            </button>
            <button type="button" class="rent-detail-close-link" @click="close">{{ t("profile.rentalDetail.close") }}</button>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>
