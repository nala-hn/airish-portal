<script setup lang="ts">
import { watch } from "vue";
import { userStatsMock } from "@/data/mock";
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
      id="impactModalOverlay"
      class="user-modal-overlay"
      :class="{ 'is-active': open }"
      role="dialog"
      aria-modal="true"
      :aria-label="t('profile.impact.aria')"
      @click.self="close"
    >
      <div class="user-modal-sheet">
        <div class="user-modal-header">
          <h3 class="user-modal-title">
            <i class="ri-hand-heart-fill" style="color: var(--accent-sage)" /> {{ t("profile.impact.title") }}
          </h3>
          <button type="button" class="user-modal-close" :aria-label="t('profile.impact.closeAria')" @click="close">✕</button>
        </div>

        <div class="user-wallet-stat-card">
          <span class="user-wallet-stat-label">{{ t("profile.impact.walletLabel") }}</span>
          <div class="user-wallet-balance">{{ t("profile.impact.walletHours", { hours: userStatsMock.therapyHours }) }}</div>
          <div class="user-wallet-impact-row">
            <span style="color: var(--text-secondary)">{{ t("profile.impact.beneficiariesLabel") }}</span>
            <strong style="color: var(--accent-sage)"><i class="ri-user-heart-line" /> {{ t("profile.impact.beneficiariesValue") }}</strong>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px">
          <div style="padding: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; text-align: center">
            <div style="font-size: 18px; font-weight: 700; color: #fff">{{ t("profile.impact.kitsCount") }}</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px">{{ t("profile.impact.kitsLabel") }}</div>
          </div>
          <div style="padding: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; text-align: center">
            <div style="font-size: 18px; font-weight: 700; color: var(--accent-gold)">{{ t("profile.impact.royaltyCount") }}</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px">{{ t("profile.impact.royaltyLabel") }}</div>
          </div>
        </div>

        <h4 style="font-size: 13px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 10px">
          {{ t("profile.impact.recentTitle") }}
        </h4>
        <div style="display: flex; flex-direction: column; gap: 10px; font-size: 13px; margin-bottom: 18px">
          <div style="display: flex; justify-content: space-between; padding: 10px; background: rgba(255,255,255,0.03); border-radius: 10px">
            <div>
              <strong style="color: #fff; display: block">{{ t("profile.impact.disbursement1Title") }}</strong>
              <span style="color: var(--text-muted); font-size: 11px">{{ t("profile.impact.disbursement1Meta") }}</span>
            </div>
            <span style="color: #4ade80; font-weight: 600">{{ t("profile.impact.disbursement1Amount") }}</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 10px; background: rgba(255,255,255,0.03); border-radius: 10px">
            <div>
              <strong style="color: #fff; display: block">{{ t("profile.impact.disbursement2Title") }}</strong>
              <span style="color: var(--text-muted); font-size: 11px">{{ t("profile.impact.disbursement2Meta") }}</span>
            </div>
            <span style="color: var(--accent-sage); font-weight: 600">{{ t("profile.impact.disbursement2Status") }}</span>
          </div>
        </div>

        <p class="text-center text-xs text-[var(--text-muted)]">
          {{ t("profile.impact.footer", { rentCount: userStatsMock.totalRent, hours: userStatsMock.therapyHours }) }}
        </p>
      </div>
    </div>
  </Teleport>
</template>
