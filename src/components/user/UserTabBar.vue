<script setup lang="ts">
import { userTabs, type UserTabId } from "@/composables/useUserTabs";
import { useI18n } from "@/composables/useI18n";

defineProps<{ activeTab: UserTabId }>();
const emit = defineEmits<{ (e: "change", tab: UserTabId): void }>();
const { t } = useI18n();
</script>

<template>
  <nav class="user-tab-bar" :aria-label="t('profile.tabs.aria')">
    <button
      v-for="tab in userTabs"
      :key="tab.id"
      type="button"
      class="user-tab-btn"
      :class="{ 'is-active': activeTab === tab.id }"
      :aria-label="t(tab.labelKey)"
      @click="emit('change', tab.id)"
    >
      <i :class="tab.icon" />
      <span class="user-tab-label">{{ t(tab.labelKey) }}</span>
    </button>
  </nav>
</template>
