<script setup lang="ts">
import BaseButton from "@/components/base/BaseButton.vue";

withDefaults(
  defineProps<{
    icon?: string;
    title: string;
    description?: string;
    compact?: boolean;
    actionLabel?: string;
  }>(),
  { icon: "ri-inbox-line", compact: false },
);

const emit = defineEmits<{ action: [] }>();
</script>

<template>
  <div class="ui-feedback-empty" :class="{ 'ui-feedback-empty--compact': compact }">
    <div class="ui-feedback-empty__box">
      <i :class="[icon, 'ui-feedback-empty__icon']" aria-hidden="true" />
      <span class="ui-feedback-empty__title">{{ title }}</span>
      <span v-if="description" class="ui-feedback-empty__desc">{{ description }}</span>
      <div v-if="actionLabel || $slots.action" class="ui-feedback__action">
        <slot name="action">
          <BaseButton v-if="actionLabel" variant="secondary" @click="emit('action')">
            {{ actionLabel }}
          </BaseButton>
        </slot>
      </div>
    </div>
  </div>
</template>

