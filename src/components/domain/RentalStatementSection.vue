<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { statementService, type StatementPdfPayload } from "@/services/statement.service";
import { useI18n } from "@/composables/useI18n";
import { extractErrorMessage } from "@/lib/api-error";

interface Props {
  modelValue: boolean;
  mode: "rent" | "buy";
  artworkId: string;
  artworkTitle: string;
  recipientName?: string;
  recipientPhone?: string;
  recipientAddress?: string;
  durationMonths?: number;
  paymentMethodId?: string | null;
  hasError?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  recipientName: "",
  recipientPhone: "",
  recipientAddress: "",
  durationMonths: 1,
  paymentMethodId: null,
  hasError: false,
});

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
}>();

const { t } = useI18n();

const loadingTnc = ref(true);
const downloadingPdf = ref(false);
const downloadError = ref("");
const rawTnc = ref("");

interface StatementPoint {
  index: string;
  title: string;
  items: string[];
}

function parseMarkdownToPoints(md: string): StatementPoint[] {
  if (!md) return [];
  const points: StatementPoint[] = [];
  const lines = md.split("\n");
  let current: StatementPoint | null = null;
  let counter = 1;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const isHeading = trimmed.startsWith("###") || /^\d+[\.\)]\s+[A-Za-z]/.test(trimmed);

    if (isHeading) {
      if (current) points.push(current);
      const headingMatch = trimmed.match(/^(?:###\s*)?(?:(\d+)[\.\)]\s*)?(.+)$/);
      const rawTitle = headingMatch?.[2]?.replace(/^#+\s*/, "").trim() ?? `Ketentuan ${counter}`;
      current = {
        index: String(counter).padStart(2, "0"),
        title: rawTitle,
        items: [],
      };
      counter++;
    } else if (trimmed.startsWith("-") || trimmed.startsWith("•") || trimmed.startsWith("*")) {
      const cleanBullet = trimmed.replace(/^[-•*]\s*/, "").trim();
      if (cleanBullet) {
        if (!current) {
          current = {
            index: String(counter).padStart(2, "0"),
            title: "Ketentuan Transaksi",
            items: [],
          };
          counter++;
        }
        current.items.push(cleanBullet);
      }
    } else {
      if (current) {
        current.items.push(trimmed);
      } else {
        current = {
          index: String(counter).padStart(2, "0"),
          title: trimmed,
          items: [],
        };
        counter++;
      }
    }
  }

  if (current) points.push(current);
  return points;
}

const points = computed<StatementPoint[]>(() => parseMarkdownToPoints(rawTnc.value));

async function fetchTnc() {
  loadingTnc.value = true;
  try {
    const data = await statementService.getTnc(props.mode);
    rawTnc.value = data.tnc;
  } catch (err) {
    rawTnc.value = "";
  } finally {
    loadingTnc.value = false;
  }
}

async function handleDownloadPdf() {
  if (downloadingPdf.value || !props.artworkId) return;
  downloadingPdf.value = true;
  downloadError.value = "";

  try {
    const payload: StatementPdfPayload = {
      mode: props.mode,
      artwork_id: props.artworkId,
      recipient_name: props.recipientName?.trim() || undefined,
      recipient_phone: props.recipientPhone?.trim() || undefined,
      recipient_address: props.recipientAddress?.trim() || undefined,
      duration_months: props.mode === "rent" ? props.durationMonths : undefined,
      payment_method_id: props.paymentMethodId || undefined,
    };

    const cleanTitle = props.artworkTitle.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 30);
    const filename = `Surat-Pernyataan-Airish-${props.mode.toUpperCase()}-${cleanTitle}.pdf`;

    await statementService.downloadCheckoutPdf(payload, filename);
  } catch (err) {
    downloadError.value = extractErrorMessage(err, "Gagal mengunduh surat pernyataan PDF");
  } finally {
    downloadingPdf.value = false;
  }
}

onMounted(() => {
  void fetchTnc();
});

watch(
  () => props.mode,
  () => {
    void fetchTnc();
  },
);

defineExpose({
  downloadPdf: handleDownloadPdf,
});
</script>

<template>
  <section id="statementAgreementSection" class="rent-card-section statement-agreement-section">
    <div class="rent-section-header">
      <div class="rent-section-title-wrap">
        <h2>
          <i class="ri-file-shield-2-line text-[var(--accent-sage)]" />
          {{ mode === "buy" ? t("rent.statement.sectionTitleBuy") : t("rent.statement.sectionTitleRent") }}
        </h2>
        <span class="rent-section-subtitle">{{ t("rent.statement.subtitle") }}</span>
      </div>
      <button
        type="button"
        class="statement-pdf-top-btn"
        :disabled="downloadingPdf"
        :title="t('rent.statement.downloadBtn')"
        @click="handleDownloadPdf"
      >
        <i v-if="downloadingPdf" class="ri-loader-4-line animate-spin" />
        <i v-else class="ri-download-2-line" />
        <span>{{ downloadingPdf ? t("rent.statement.downloading") : t("rent.statement.downloadShort") }}</span>
      </button>
    </div>

    <div class="rent-statement-scroll-box" tabindex="0" aria-label="Statement & Agreement Terms">
      <div v-if="loadingTnc" class="flex flex-col gap-3 py-6 text-center text-xs text-[var(--text-muted)]">
        <i class="ri-loader-4-line animate-spin text-xl text-[var(--accent-sage)] mx-auto" />
        <span>Memuat butir pernyataan & ketentuan...</span>
      </div>

      <div v-else-if="points.length" class="space-y-4">
        <div
          v-for="point in points"
          :key="point.index"
          class="statement-point-item"
        >
          <div class="statement-point-header">
            <span class="statement-point-badge">{{ point.index }}</span>
            <h3 class="statement-point-title">{{ point.title }}</h3>
          </div>
          <ul v-if="point.items.length" class="statement-point-bullets">
            <li v-for="(item, idx) in point.items" :key="idx" class="statement-point-bullet">
              <i class="ri-checkbox-blank-circle-fill text-[4px] mt-1.5 text-[var(--accent-sage)]" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div v-else class="py-4 text-xs text-[var(--text-muted)] text-center">
        Ketentuan transaksi sedang dimuat.
      </div>
    </div>

    <div
      class="rent-statement-agree-box"
      :class="{ 'has-error': hasError && !modelValue, checked: modelValue }"
    >
      <label class="statement-checkbox-label">
        <input
          id="chkAgreeStatement"
          type="checkbox"
          class="statement-checkbox-input"
          :checked="modelValue"
          @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
        />
        <span class="statement-checkbox-text">
          <strong>{{ t("rent.statement.agreeCheckbox") }}</strong>
        </span>
      </label>
    </div>

    <p v-if="hasError && !modelValue" class="mt-2 text-xs font-medium text-[var(--color-danger)] flex items-center gap-1.5">
      <i class="ri-error-warning-line text-sm" />
      {{ t("rent.validation.statementRequired") }}
    </p>

    <p v-if="downloadError" class="mt-2 text-xs text-[var(--color-danger)]">
      {{ downloadError }}
    </p>

    <div class="statement-bottom-bar">
      <div class="statement-notice-pill">
        <i class="ri-information-line text-[var(--accent-sage)] text-base shrink-0" />
        <span class="text-xs text-[var(--text-secondary)] leading-relaxed">
          {{ t("rent.statement.infoNotice") }}
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.statement-agreement-section {
  position: relative;
}

.statement-pdf-top-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 9999px;
  color: var(--accent-sage, #94d2bd);
  background: rgba(148, 210, 189, 0.1);
  border: 1px solid rgba(148, 210, 189, 0.28);
  transition: all 0.2s ease;
  cursor: pointer;
  white-space: nowrap;
}

.statement-pdf-top-btn:hover:not(:disabled) {
  background: rgba(148, 210, 189, 0.2);
  border-color: var(--accent-sage, #94d2bd);
  transform: translateY(-1px);
}

.statement-pdf-top-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.rent-statement-scroll-box {
  max-height: 250px;
  overflow-y: auto;
  border-radius: 12px;
  padding: 14px 16px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.25);
}

.rent-statement-scroll-box::-webkit-scrollbar {
  width: 6px;
}

.rent-statement-scroll-box::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 4px;
}

.rent-statement-scroll-box::-webkit-scrollbar-thumb {
  background: var(--accent-sage, #94d2bd);
  border-radius: 4px;
}

.statement-point-item {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  padding-bottom: 12px;
}

.statement-point-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.statement-point-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.statement-point-badge {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(148, 210, 189, 0.15);
  color: var(--accent-sage, #94d2bd);
  border: 1px solid rgba(148, 210, 189, 0.3);
}

.statement-point-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.statement-point-bullets {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.statement-point-bullet {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.78rem;
  line-height: 1.45;
  color: var(--text-secondary, #cbd5e1);
}

.rent-statement-agree-box {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.2s ease;
}

.rent-statement-agree-box.checked {
  border-color: rgba(148, 210, 189, 0.5);
  background: rgba(148, 210, 189, 0.06);
}

.rent-statement-agree-box.has-error {
  border-color: var(--color-danger, #ef4444);
  background: rgba(239, 68, 68, 0.08);
}

.statement-checkbox-label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.statement-checkbox-input {
  margin-top: 3px;
  width: 16px;
  height: 16px;
  accent-color: var(--accent-sage, #94d2bd);
  cursor: pointer;
}

.statement-checkbox-text {
  font-size: 0.82rem;
  color: var(--text-primary, #ffffff);
  line-height: 1.4;
}

.statement-bottom-bar {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (min-width: 640px) {
  .statement-bottom-bar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.statement-notice-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.statement-pdf-download-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 16px;
  font-size: 0.8rem;
  font-weight: 600;
  border-radius: 10px;
  color: #ffffff;
  background: var(--surface-button, rgba(255, 255, 255, 0.08));
  border: 1px solid rgba(255, 255, 255, 0.14);
  transition: all 0.2s ease;
  cursor: pointer;
}

.statement-pdf-download-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
  border-color: var(--accent-sage, #94d2bd);
  color: var(--accent-sage, #94d2bd);
}

.statement-pdf-download-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
