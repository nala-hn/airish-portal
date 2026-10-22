<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
const artCount = ref(5);
const durationMonths = ref(6);

const liveStats = computed(() => {
  const count = Math.max(1, artCount.value || 1);
  const months = durationMonths.value || 6;
  const avgMonthlyRental = 700000;
  const totalInvestment = count * avgMonthlyRental * months;
  const therapyHours = count * 4 * months;
  const artKits = count * Math.ceil(months / 3);
  const educationFund = totalInvestment * 0.35;
  return { therapyHours, artKits, educationFund, artists: count };
});

function formatIdr(n: number) {
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1).replace(".", ",")} Jt`;
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}

watch([artCount, durationMonths], () => {}, { immediate: true });
</script>

<template>
  <section id="esgGeneratorSection" class="corporate-generator-section" :aria-label="t('profile.esg.aria')">
    <div class="section-header">
      <h3 class="section-title">{{ t("profile.esg.title") }}</h3>
    </div>

    <div class="corporate-generator-card no-print">
      <p class="corporate-generator-desc">{{ t("profile.esg.desc") }}</p>

      <div class="corporate-input-grid">
        <div class="form-group">
          <label for="esgArtCount" class="form-label" style="color: #ffffff">{{ t("profile.esg.artCountLabel") }}</label>
          <input id="esgArtCount" v-model.number="artCount" type="number" class="form-input" min="1" max="50" />
        </div>
        <div class="form-group">
          <label for="esgDuration" class="form-label" style="color: #ffffff">{{ t("profile.esg.durationLabel") }}</label>
          <select id="esgDuration" v-model.number="durationMonths" class="form-select">
            <option :value="3">{{ t("profile.esg.duration3") }}</option>
            <option :value="6">{{ t("profile.esg.duration6") }}</option>
            <option :value="12">{{ t("profile.esg.duration12") }}</option>
          </select>
        </div>
      </div>

      <div class="corporate-live-impact-grid">
        <div class="corporate-impact-box-sage">
          <span id="liveTherapyHours">{{ t("profile.esg.hoursUnit", { count: liveStats.therapyHours }) }}</span>
          <span class="corporate-impact-label">{{ t("profile.esg.therapyFunded") }}</span>
        </div>
        <div class="corporate-impact-box-lavender">
          <span id="liveArtKits">{{ t("profile.esg.kitsUnit", { count: liveStats.artKits }) }}</span>
          <span class="corporate-impact-label">{{ t("profile.esg.adaptiveKits") }}</span>
        </div>
        <div class="corporate-impact-box-gold">
          <span id="liveEduFund">{{ formatIdr(liveStats.educationFund) }}</span>
          <span class="corporate-impact-label">{{ t("profile.esg.childSavings") }}</span>
        </div>
        <div class="corporate-impact-box-cyan">
          <span id="liveArtistsCount">{{ t("profile.esg.artistsUnit", { count: liveStats.artists }) }}</span>
          <span class="corporate-impact-label">{{ t("profile.esg.artistsEmpowered") }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
