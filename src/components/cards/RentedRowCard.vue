<script setup lang="ts">
import type { ProfileRentalCard } from "@/types/auth";
import { useI18n } from "@/composables/useI18n";

defineProps<{ rental: ProfileRentalCard }>();
const emit = defineEmits<{ (e: "open", id: string): void }>();
const { t } = useI18n();
</script>

<template>
  <button
    type="button"
    class="rented-row-card"
    :aria-label="t('profile.rented.openDetailAria', { title: rental.artworkTitle })"
    @click="emit('open', rental.id)"
  >
    <div class="rented-row-thumb-wrap">
      <img :src="rental.artworkImage" :alt="rental.artworkTitle" class="rented-row-thumb" loading="lazy" />
      <span class="rented-row-status-badge">
        {{ rental.status === "active" ? t("profile.rented.badgeActive") : t("profile.rented.badgeDone") }}
      </span>
    </div>
    <div class="rented-row-content">
      <div class="rented-row-main">
        <h4 class="rented-row-title">{{ rental.artworkTitle }}</h4>
        <div class="rented-row-artist">
          <img :src="rental.artistAvatar" :alt="rental.artistName" class="rented-artist-avatar" loading="lazy" />
          <span>{{ rental.artistName }}</span>
        </div>
      </div>
      <div class="rented-row-pkg-row">
        <span class="rented-pkg-pill"><i class="ri-calendar-check-line" /> {{ rental.durationPackage }}</span>
        <span class="rented-pkg-price">{{ rental.priceFormatted }}</span>
      </div>
      <div class="rented-row-dates">
        <div class="rented-date-col">
          <span class="rented-date-label">{{ t("profile.rented.startRent") }}</span>
          <span class="rented-date-val">{{ rental.startDate }}</span>
        </div>
        <div class="rented-date-divider" aria-hidden="true">
          <i class="ri-arrow-right-line" />
        </div>
        <div class="rented-date-col">
          <span class="rented-date-label">{{ t("profile.rented.endRent") }}</span>
          <span class="rented-date-val">{{ rental.endDate }}</span>
        </div>
      </div>
    </div>
  </button>
</template>
