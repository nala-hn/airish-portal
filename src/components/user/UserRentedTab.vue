<script setup lang="ts">
import BaseEmptyState from "@/components/base/BaseEmptyState.vue";
import RentedRowCard from "@/components/cards/RentedRowCard.vue";
import type { ProfileRentalCard } from "@/types/auth";
import { useI18n } from "@/composables/useI18n";

defineProps<{ rentals: ProfileRentalCard[] }>();
const emit = defineEmits<{ (e: "open", id: string): void }>();
const { t } = useI18n();
</script>

<template>
  <div id="tabRented" class="user-tab-pane">
    <div class="rented-rows-list" :aria-label="t('profile.rented.listAria')">
      <RentedRowCard v-for="r in rentals" :key="r.id" :rental="r" @open="emit('open', $event)" />
      <BaseEmptyState
        v-if="!rentals.length"
        icon="ri-calendar-check-line"
        :title="t('profile.rented.empty')"
        compact
      />
    </div>
  </div>
</template>
