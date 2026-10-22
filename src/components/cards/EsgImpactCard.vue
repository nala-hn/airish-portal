<script setup lang="ts">
import type { EsgImpact } from "@/data/mock";
import { useI18n } from "@/composables/useI18n";

defineProps<{ impact: EsgImpact }>();
const { t } = useI18n();
</script>

<template>
  <div class="glass-panel p-4">
    <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold">
      <i class="ri-leaf-line text-[var(--accent-sage)]" /> {{ t("artworks.esg.cardTitle") }}
    </h3>
    <div class="grid grid-cols-3 gap-2 text-center">
      <div>
        <p class="text-lg font-bold text-[var(--accent-sage)]">{{ impact.therapyHours }}j</p>
        <p class="text-[10px] text-[var(--text-muted)]">{{ t("artworks.esg.therapyShort") }}</p>
      </div>
      <div>
        <p class="text-lg font-bold text-[var(--accent-gold)]">{{ impact.artKitUnits }}</p>
        <p class="text-[10px] text-[var(--text-muted)]">{{ t("artworks.esg.kitShort") }}</p>
      </div>
      <div>
        <p class="text-lg font-bold text-[var(--accent-lavender)]">{{ impact.educationSavingPct }}</p>
        <p class="text-[10px] text-[var(--text-muted)]">{{ t("artworks.esg.scholarshipShort") }}</p>
      </div>
    </div>
  </div>
</template>
