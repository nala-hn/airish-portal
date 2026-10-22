<script setup lang="ts">
import { ref, watch } from "vue";
import { formatIdr } from "@/lib/format-idr";
import { useUiStore } from "@/stores/ui.store";
import { useI18n } from "@/composables/useI18n";
import type { PaymentMethod } from "@/types/rental";

interface Props {
  total: number;
  paymentMethod: PaymentMethod | null;
  rentalCode: string | null;
  confirming?: boolean;
}

const props = defineProps<Props>();
const open = defineModel<boolean>({ default: false });
const emit = defineEmits<{ confirm: [] }>();

const ui = useUiStore();
const { t } = useI18n();
const copied = ref(false);

watch(open, (v) => ui.setOverlayOpen(!!v));

function close() {
  open.value = false;
  copied.value = false;
}

async function copyAccount(text: string) {
  try {
    await navigator.clipboard.writeText(text.replace(/\s/g, ""));
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    /* clipboard unavailable */
  }
}

function confirmPayment() {
  emit("confirm");
}
</script>

<template>
  <div
    class="rent-modal-backdrop"
    :class="{ show: open && paymentMethod }"
    role="dialog"
    aria-hidden="true"
    @click.self="close"
  >
    <div v-if="open && paymentMethod?.type === 'qris'" class="qris-modal-card">
      <button type="button" class="qris-modal-close" :aria-label="t('rent.modal.qris.close')" @click="close">
        <i class="ri-close-line" />
      </button>

      <div class="qris-card-frame">
        <div class="qris-header-banner">
          <div class="qris-brand-left">
            <img :src="'/assets/images/logo-qris.svg'" :alt="t('rent.modal.logoQris')" class="qris-brand-logo" width="70" height="26" />
            <span class="qris-tagline">{{ t("rent.modal.qris.tagline") }}</span>
          </div>
          <img :src="'/assets/images/logo-gpn.svg'" :alt="t('rent.modal.logoGpn')" class="qris-gpn-logo" width="25" height="32" />
        </div>

        <div class="qris-merchant-info">
          <strong class="qris-merchant-name">{{ paymentMethod.label }}</strong>
          <span v-if="rentalCode" class="qris-nmid">{{ rentalCode }}</span>
        </div>

        <div class="qris-code-wrapper">
          <img
            :src="paymentMethod.qrisImageUrl ?? '/assets/images/qris-placeholder.svg'"
            :alt="t('rent.modal.qris.qrAlt')"
            class="qris-qr-image"
            width="190"
            height="190"
          />
        </div>

        <div class="qris-amount-row">
          <span class="qris-amount-label">{{ t("rent.modal.qris.totalLabel") }}</span>
          <strong class="qris-amount-val">{{ formatIdr(total) }}</strong>
        </div>

        <p v-if="paymentMethod.instructions" class="text-sm text-[var(--text-muted)] px-2">
          {{ paymentMethod.instructions }}
        </p>

        <div class="qris-scan-instruction">
          <i class="ri-scan-2-line" />
          <span>{{ t("rent.modal.qris.scanInstruction") }}</span>
        </div>
      </div>

      <button type="button" class="btn btn-primary" :disabled="confirming" @click="confirmPayment">
        <i class="ri-checkbox-circle-fill" />
        <span>{{ confirming ? t("artworks.loadingAria") : t("rent.modal.confirmPayment") }}</span>
      </button>
    </div>

    <div v-else-if="open && paymentMethod?.type === 'bank_transfer'" class="bca-modal-card">
      <button type="button" class="qris-modal-close" :aria-label="t('rent.modal.bca.close')" @click="close">
        <i class="ri-close-line" />
      </button>

      <div class="bca-card-frame">
        <div class="bca-header-banner">
          <span class="payment-method-name">{{ paymentMethod.label }}</span>
          <span class="bca-va-badge">{{ paymentMethod.bankName ?? t("rent.payment.otherBank") }}</span>
        </div>

        <div class="bca-merchant-info">
          <strong class="qris-merchant-name">{{ paymentMethod.accountName }}</strong>
          <span v-if="rentalCode" class="qris-nmid">{{ rentalCode }}</span>
        </div>

        <div class="bca-va-box">
          <div class="bca-va-label-row">
            <span>{{ t("rent.modal.bca.vaLabel") }}</span>
          </div>
          <div class="bca-va-number-row">
            <span class="bca-va-code">{{ paymentMethod.accountNumber }}</span>
            <button
              v-if="paymentMethod.accountNumber"
              type="button"
              class="bca-copy-btn"
              :class="{ copied }"
              :title="t('rent.modal.bca.copyTitle')"
              @click="copyAccount(paymentMethod.accountNumber!)"
            >
              <i class="ri-file-copy-line" />
              <span>{{ copied ? t("rent.modal.bca.copied") : t("rent.modal.bca.copy") }}</span>
            </button>
          </div>
        </div>

        <div class="bca-details-grid">
          <div class="bca-detail-row">
            <span class="bca-detail-label">{{ t("rent.modal.bca.totalBill") }}</span>
            <strong class="bca-detail-val">{{ formatIdr(total) }}</strong>
          </div>
        </div>

        <div v-if="paymentMethod.instructions" class="bca-instructions-card">
          <div class="bca-instructions-title">
            <i class="ri-information-line" />
            <span>{{ t("rent.modal.bca.instructionsTitle") }}</span>
          </div>
          <p class="text-sm">{{ paymentMethod.instructions }}</p>
        </div>
      </div>

      <button type="button" class="btn btn-primary" :disabled="confirming" @click="confirmPayment">
        <i class="ri-checkbox-circle-fill" />
        <span>{{ confirming ? t("artworks.loadingAria") : t("rent.modal.confirmPayment") }}</span>
      </button>
    </div>
  </div>
</template>
