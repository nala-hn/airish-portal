<script setup lang="ts">
import { computed } from "vue";
import BaseButton from "@/components/base/BaseButton.vue";
import { useI18n } from "@/composables/useI18n";

const props = withDefaults(
  defineProps<{
    title?: string;
    message: string;
    retryLabel?: string;
    showRetry?: boolean;
    compact?: boolean;
  }>(),
  { showRetry: true, compact: false },
);

const emit = defineEmits<{ retry: [] }>();
const { t } = useI18n();

const displayTitle = computed(() => props.title ?? t("common.feedback.errorTitle"));
const displayRetry = computed(() => props.retryLabel ?? t("common.feedback.retry"));
</script>

<template>
  <div class="ui-feedback-error" :class="{ 'ui-feedback-error--compact': compact }">
    <div class="ui-feedback-error__box">
      <i class="ri-error-warning-line ui-feedback-error__icon" aria-hidden="true" />
      <p class="ui-feedback-error__title">{{ displayTitle }}</p>
      <p class="ui-feedback-error__message">{{ message }}</p>
      <div v-if="showRetry || $slots.action" class="ui-feedback__action">
        <slot name="action">
          <BaseButton v-if="showRetry" variant="secondary" @click="emit('retry')">
            {{ displayRetry }}
          </BaseButton>
        </slot>
      </div>
    </div>
  </div>
</template>
