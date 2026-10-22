<script setup lang="ts">
import BaseEmptyState from "@/components/base/BaseEmptyState.vue";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
</script>

<template>
  <BaseEmptyState
    icon="ri-brush-line"
    :title="t('artworks.empty.title')"
    :description="t('artworks.empty.subtitle')"
  />
</template>
