<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import EsgReportGenerator from "@/components/domain/EsgReportGenerator.vue";
import CorporateInquirySheet from "@/components/domain/CorporateInquirySheet.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import { useLocalizedCorporatePackages } from "@/composables/useLocalizedCorporatePackages";
import { useI18n } from "@/composables/useI18n";

const router = useRouter();
const { t } = useI18n();
const { packages, loading, error, load } = useLocalizedCorporatePackages();
const corporateOpen = ref(false);
const selectedPackageId = ref<string | undefined>();

onMounted(() => {
  void load();
});

function openPackage(id: string) {
  router.push({ name: "corporate-rent", params: { packageId: id } });
}

function openConsultation(packageId?: string) {
  selectedPackageId.value = packageId;
  corporateOpen.value = true;
}
</script>

<template>
  <div id="tabCollabs">
    <section class="corporate-hero-section no-print">
      <span class="brand-badge corporate-badge">{{ t("profile.collabs.badge") }}</span>
      <h2 class="corporate-hero-title">{{ t("profile.collabs.heroTitle") }}</h2>
      <p class="corporate-hero-desc">{{ t("profile.collabs.heroDesc") }}</p>
      <div class="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-sunken)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-sage)] hover:border-[var(--accent-sage)] transition-colors"
          @click="openConsultation()"
        >
          <i class="ri-chat-voice-line text-sm" />
          <span>Konsultasi Paket Kustom B2B</span>
        </button>
      </div>
    </section>

    <section class="corporate-packages-section no-print" :aria-label="t('profile.collabs.packagesAria')">
      <div class="section-header">
        <h3 class="section-title">{{ t("profile.collabs.packagesTitle") }}</h3>
        <span class="corporate-tag-rotated">{{ t("profile.collabs.rotationTag") }}</span>
      </div>

      <BaseLoadingState v-if="loading" variant="inline" :message="t('common.feedback.loading')" />

      <div v-else-if="error" class="py-6 text-center">
        <p class="text-sm text-[var(--text-muted)]">{{ error }}</p>
        <BaseButton class="mt-3" @click="load(true)">{{ t("common.feedback.retry") }}</BaseButton>
      </div>

      <p v-else-if="!packages.length" class="py-6 text-center text-sm text-[var(--text-muted)]">
        {{ t("profile.collabs.packagesEmpty") }}
      </p>

      <div v-else id="corporatePackagesContainer">
        <div v-for="pkg in packages" :key="pkg.id" class="corporate-pkg-card bento-card">
          <div class="corporate-pkg-header">
            <div>
              <span v-if="pkg.badge" class="corporate-pkg-badge">{{ pkg.badge }}</span>
              <h3 class="corporate-pkg-title">{{ pkg.title }}</h3>
            </div>
            <div class="corporate-pkg-pricing">
              <span class="corporate-pkg-price">{{ pkg.priceFormatted }}</span>
              <span class="corporate-pkg-artworks">{{ pkg.artworksCount }}</span>
            </div>
          </div>

          <ul class="corporate-pkg-benefits">
            <li v-for="b in pkg.benefits" :key="b" class="corporate-pkg-benefit-item">
              <span class="corporate-pkg-check">✓</span>
              <span>{{ b }}</span>
            </li>
          </ul>

          <div v-if="pkg.sdgImpact" class="corporate-pkg-impact-box">
            <span class="corporate-pkg-impact-label">{{ t("profile.collabs.impactPillar") }}</span>
            <span class="corporate-pkg-impact-text">{{ pkg.sdgImpact }}</span>
          </div>

          <div class="flex items-center gap-2 mt-4">
            <button type="button" class="btn-select-corp-pkg flex-1" @click="openPackage(pkg.id)">
              <i class="ri-contract-line" />
              <span>{{ t("profile.collabs.selectPackage") }}</span>
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center p-2.5 rounded-xl border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--accent-sage)] hover:bg-[var(--surface-sunken)] transition-colors"
              title="Ajukan Konsultasi untuk Paket Ini"
              @click="openConsultation(pkg.id)"
            >
              <i class="ri-chat-1-line text-lg" />
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- <EsgReportGenerator /> -->

    <CorporateInquirySheet v-model="corporateOpen" :package-id="selectedPackageId" />
  </div>
</template>
