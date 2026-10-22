<script setup lang="ts">
import { watch } from "vue";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
const open = defineModel<boolean>({ default: false });

watch(open, (v) => {
  document.body.style.overflow = v ? "hidden" : "";
});

function close() {
  open.value = false;
}
</script>

<template>
  <Teleport to="body">
    <div
      id="aboutUsModalOverlay"
      class="user-modal-overlay"
      :class="{ 'is-active': open }"
      role="dialog"
      aria-modal="true"
      :aria-label="t('profile.about.aria')"
      @click.self="close"
    >
      <div class="user-modal-sheet rental-detail-sheet">
        <div class="sheet-drag-handle" style="margin-bottom: 14px" />
        <div class="user-modal-header">
          <h3 class="user-modal-title">
            <i class="ri-user-4-line" style="color: var(--accent-sage)" /> {{ t("profile.about.title") }}
          </h3>
          <button type="button" class="user-modal-close" :aria-label="t('profile.about.closeAria')" @click="close">✕</button>
        </div>

        <div class="rent-detail-art-card rent-detail-about-card">
          <div class="rent-about-top-row">
            <img src="/assets/images/artwork-3.jpg" :alt="t('profile.about.platformAlt')" class="rent-detail-art-thumb" />
            <div class="rent-detail-art-info">
              <div class="rent-detail-badge-row">
                <span class="rent-detail-status-badge"><span class="rent-detail-live-dot" /> {{ t("profile.about.badgeImpact") }}</span>
                <span class="rent-detail-code">{{ t("profile.about.badgeLocation") }}</span>
              </div>
              <h4 class="rent-detail-title">{{ t("profile.about.galleryTitle") }}</h4>
              <div class="rent-detail-artist-row">
                <span class="rent-detail-artist-name">{{ t("profile.about.initiative") }}</span>
              </div>
            </div>
          </div>
          <div class="rent-about-story">
            <p class="rent-about-desc">{{ t("profile.about.story1") }}</p>
            <p class="rent-about-desc">{{ t("profile.about.story2") }}</p>
          </div>
        </div>

        <div class="rent-detail-sections">
          <div class="rent-detail-card">
            <div class="rent-detail-card-header">
              <i class="ri-compass-3-line" />
              <span>{{ t("profile.about.sectionMission") }}</span>
            </div>
            <div class="rent-detail-grid">
              <div class="rent-detail-item">
                <span class="rent-detail-label">{{ t("profile.about.missionLabel") }}</span>
                <strong class="rent-detail-val">{{ t("profile.about.missionValue") }}</strong>
              </div>
              <div class="rent-detail-item">
                <span class="rent-detail-label">{{ t("profile.about.beneficiariesLabel") }}</span>
                <strong class="rent-detail-val text-sage">{{ t("profile.about.beneficiariesValue") }}</strong>
              </div>
              <div class="rent-detail-item full-width">
                <span class="rent-detail-label">{{ t("profile.about.manifestoLabel") }}</span>
                <span class="rent-detail-val text-muted">{{ t("profile.about.manifestoValue") }}</span>
              </div>
            </div>
          </div>

          <div class="rent-detail-card">
            <div class="rent-detail-card-header">
              <i class="ri-repeat-2-line" />
              <span>{{ t("profile.about.sectionSubscription") }}</span>
            </div>
            <div class="rent-detail-grid">
              <div class="rent-detail-item">
                <span class="rent-detail-label">{{ t("profile.about.durationsLabel") }}</span>
                <strong class="rent-detail-val">{{ t("profile.about.durationsValue") }}</strong>
              </div>
              <div class="rent-detail-item">
                <span class="rent-detail-label">{{ t("profile.about.rotationLabel") }}</span>
                <span class="rent-detail-val text-sage">{{ t("profile.about.rotationValue") }}</span>
              </div>
              <div class="rent-detail-item">
                <span class="rent-detail-label">{{ t("profile.about.handlingLabel") }}</span>
                <span class="rent-detail-val">{{ t("profile.about.handlingValue") }}</span>
              </div>
              <div class="rent-detail-item">
                <span class="rent-detail-label">{{ t("profile.about.insuranceLabel") }}</span>
                <span class="rent-detail-val">{{ t("profile.about.insuranceValue") }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="rent-detail-actions">
          <RouterLink id="aboutModalExploreArtBtn" to="/artworks" class="btn-block" @click="close">
            <i class="ri-compass-3-line" />
            <span>{{ t("profile.about.exploreArtworks") }}</span>
          </RouterLink>
          <button type="button" class="rent-detail-close-link" @click="close">{{ t("common.action.close") }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
