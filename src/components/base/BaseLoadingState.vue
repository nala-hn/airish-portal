<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "@/composables/useI18n";

const props = withDefaults(
  defineProps<{
    variant?: "inline" | "section" | "page";
    message?: string;
    ariaLabel?: string;
  }>(),
  { variant: "section" },
);

const { t } = useI18n();

const displayMessage = computed(
  () => props.message ?? (props.variant === "page" ? t("common.feedback.loadingPage") : t("common.feedback.loading")),
);

const aria = computed(() => props.ariaLabel ?? displayMessage.value);
</script>

<template>
  <div
    class="ui-feedback-loading"
    :class="`ui-feedback-loading--${variant}`"
    role="status"
    aria-live="polite"
    :aria-label="aria"
  >
    <div class="ui-feedback-spinner" aria-hidden="true" />
    <span>{{ displayMessage }}</span>
  </div>
</template>
