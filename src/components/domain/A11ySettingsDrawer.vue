<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from "vue";
import { useScrollLock } from "@vueuse/core";
import { type FontScalePreset, type AppLocale, useA11ySettings } from "@/composables/useA11ySettings";
import { useVoiceNavigation } from "@/composables/useVoiceNavigation";
import { useI18n } from "@/composables/useI18n";
import { useUiStore } from "@/stores/ui.store";

const open = defineModel<boolean>({ default: false });

const ui = useUiStore();
const locked = useScrollLock(document.body);

const {
  prefs,
  toggleHighContrast,
  toggleReduceMotion,
  toggleDyslexiaFriendly,
  toggleHighlightFocus,
  setFontScale,
  setLocale,
  resetSettings,
} = useA11ySettings();

const { isListening, toggleVoiceNavigation } = useVoiceNavigation();
const { t } = useI18n();

const fontOptions = computed(() => [
  { scale: 1 as FontScalePreset, percent: "100%", name: t("common.a11y.fontNormal") },
  { scale: 1.15 as FontScalePreset, percent: "115%", name: t("common.a11y.fontLarge") },
  { scale: 1.3 as FontScalePreset, percent: "130%", name: t("common.a11y.fontExtra") },
]);

const localeOptions = computed(() => [
  { value: "id" as AppLocale, label: "ID", sub: t("common.a11y.langId") },
  { value: "en" as AppLocale, label: "EN", sub: t("common.a11y.langEn") },
]);

watch(open, (isOpen) => {
  ui.setOverlayOpen(isOpen);
  locked.value = isOpen;
});

function close() {
  open.value = false;
}

function onBackdropClick(e: MouseEvent) {
  if (e.target === e.currentTarget) close();
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape" && open.value) {
    e.preventDefault();
    close();
    return;
  }

  if ((e.altKey || e.metaKey) && e.key.toLowerCase() === "a") {
    e.preventDefault();
    open.value = !open.value;
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
  if (open.value) {
    ui.setOverlayOpen(false);
    locked.value = false;
  }
});
</script>

<template>
  <Teleport to="body">
    <div
      id="a11yModalBackdrop"
      class="a11y-modal-backdrop"
      :class="{ open }"
      role="dialog"
      aria-modal="true"
      :aria-label="t('common.a11y.dialogLabel')"
      @click="onBackdropClick"
    >
      <div class="a11y-modal-card">
        <div class="a11y-modal-header">
          <div class="a11y-modal-header-left">
            <div>
              <h3 class="a11y-modal-title">{{ t("common.a11y.title") }}</h3>
              <span class="a11y-modal-subtitle">{{ t("common.a11y.subtitle") }}</span>
            </div>
          </div>
          <button
            type="button"
            class="a11y-modal-close-btn"
            :aria-label="t('common.a11y.close')"
            @click="close"
          >
            <i class="ri-close-line" />
          </button>
        </div>

        <!-- Section 1: Visual & Penglihatan -->
        <div class="a11y-section-title">
          <i class="ri-eye-line" />
          <span>{{ t("common.a11y.sectionVisual") }}</span>
        </div>

        <div
          class="a11y-card-item clickable-row"
          role="button"
          tabindex="0"
          @click="toggleHighContrast"
          @keydown.enter.prevent="toggleHighContrast"
          @keydown.space.prevent="toggleHighContrast"
        >
          <div class="a11y-item-info">
            <span class="a11y-item-name">{{ t("common.a11y.highContrastName") }}</span>
            <span class="a11y-item-desc">{{ t("common.a11y.highContrastDesc") }}</span>
          </div>
          <div
            class="a11y-toggle-switch"
            :class="{ active: prefs.highContrast }"
            role="switch"
            :aria-checked="prefs.highContrast"
            tabindex="-1"
          >
            <div class="a11y-toggle-knob" />
          </div>
        </div>

        <div class="a11y-card-item" style="flex-direction: column; align-items: stretch">
          <div class="a11y-item-info">
            <span class="a11y-item-name">{{ t("common.a11y.fontScaleName") }}</span>
            <span class="a11y-item-desc">{{ t("common.a11y.fontScaleDesc") }}</span>
          </div>
          <div class="a11y-font-grid">
            <button
              v-for="opt in fontOptions"
              :key="opt.scale"
              type="button"
              class="a11y-font-chip"
              :class="{ active: prefs.fontScale === opt.scale }"
              @click="setFontScale(opt.scale)"
            >
              <span class="a11y-font-percent">{{ opt.percent }}</span>
              <span class="a11y-font-name">{{ opt.name }}</span>
            </button>
          </div>
        </div>

        <div
          class="a11y-card-item clickable-row"
          role="button"
          tabindex="0"
          @click="toggleDyslexiaFriendly"
          @keydown.enter.prevent="toggleDyslexiaFriendly"
          @keydown.space.prevent="toggleDyslexiaFriendly"
        >
          <div class="a11y-item-info">
            <span class="a11y-item-name">{{ t("common.a11y.dyslexiaName") }}</span>
            <span class="a11y-item-desc">{{ t("common.a11y.dyslexiaDesc") }}</span>
          </div>
          <div
            class="a11y-toggle-switch"
            :class="{ active: prefs.dyslexiaFriendly }"
            role="switch"
            :aria-checked="prefs.dyslexiaFriendly"
            tabindex="-1"
          >
            <div class="a11y-toggle-knob" />
          </div>
        </div>

        <!-- Section 2: Kenyamanan Sensorik & Kognitif -->
        <div class="a11y-section-title">
          <i class="ri-sparkling-line" />
          <span>{{ t("common.a11y.sectionSensory") }}</span>
        </div>

        <div
          class="a11y-card-item clickable-row"
          role="button"
          tabindex="0"
          @click="toggleReduceMotion"
          @keydown.enter.prevent="toggleReduceMotion"
          @keydown.space.prevent="toggleReduceMotion"
        >
          <div class="a11y-item-info">
            <span class="a11y-item-name">{{ t("common.a11y.reduceMotionName") }}</span>
            <span class="a11y-item-desc">{{ t("common.a11y.reduceMotionDesc") }}</span>
          </div>
          <div
            class="a11y-toggle-switch"
            :class="{ active: prefs.reduceMotion }"
            role="switch"
            :aria-checked="prefs.reduceMotion"
            tabindex="-1"
          >
            <div class="a11y-toggle-knob" />
          </div>
        </div>

        <!-- Section 3: Bantuan Suara & Motorik -->
        <div class="a11y-section-title">
          <i class="ri-mic-line" />
          <span>{{ t("common.a11y.sectionVoice") }}</span>
        </div>

        <div
          class="a11y-card-item clickable-row"
          role="button"
          tabindex="0"
          @click="toggleHighlightFocus"
          @keydown.enter.prevent="toggleHighlightFocus"
          @keydown.space.prevent="toggleHighlightFocus"
        >
          <div class="a11y-item-info">
            <span class="a11y-item-name">{{ t("common.a11y.highlightFocusName") }}</span>
            <span class="a11y-item-desc">{{ t("common.a11y.highlightFocusDesc") }}</span>
          </div>
          <div
            class="a11y-toggle-switch"
            :class="{ active: prefs.highlightFocus }"
            role="switch"
            :aria-checked="prefs.highlightFocus"
            tabindex="-1"
          >
            <div class="a11y-toggle-knob" />
          </div>
        </div>

        <div class="a11y-voice-action-box">
          <div class="a11y-item-info">
            <span class="a11y-item-name">{{ t("common.a11y.voiceNavName") }}</span>
            <span class="a11y-item-desc">{{ t("common.a11y.voiceNavDesc") }}</span>
          </div>
          <button
            type="button"
            class="a11y-voice-mic-btn"
            :class="{ active: isListening }"
            :title="t('common.a11y.voiceMicTitle')"
            :aria-label="t('common.a11y.voiceMicAria')"
            @click.stop="toggleVoiceNavigation"
          >
            <i class="ri-mic-line" />
          </button>
        </div>

        <!-- Section 4: Bahasa (extra, not in mockup) -->
        <div class="a11y-section-title">
          <i class="ri-translate-2" />
          <span>{{ t("common.a11y.sectionLanguage") }}</span>
        </div>

        <div class="a11y-card-item" style="flex-direction: column; align-items: stretch">
          <div class="a11y-item-info">
            <span class="a11y-item-name">{{ t("common.a11y.languageName") }}</span>
            <span class="a11y-item-desc">{{ t("common.a11y.languageDesc") }}</span>
          </div>
          <div class="a11y-font-grid a11y-lang-grid">
            <button
              v-for="opt in localeOptions"
              :key="opt.value"
              type="button"
              class="a11y-font-chip"
              :class="{ active: prefs.locale === opt.value }"
              @click="setLocale(opt.value)"
            >
              <span class="a11y-font-percent">{{ opt.label }}</span>
              <span class="a11y-font-name">{{ opt.sub }}</span>
            </button>
          </div>
        </div>

        <button type="button" class="a11y-reset-btn" @click="resetSettings">
          <i class="ri-refresh-line" />
          <span>{{ t("common.a11y.reset") }}</span>
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.a11y-lang-grid {
  grid-template-columns: repeat(2, 1fr);
}
</style>
