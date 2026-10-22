<script setup lang="ts">
import { computed } from "vue";
import { useUiStore } from "@/stores/ui.store";
import AppLogo from "./AppLogo.vue";
import A11ySettingsDrawer from "@/components/domain/A11ySettingsDrawer.vue";
import { useVoiceNavigation } from "@/composables/useVoiceNavigation";
import { useI18n } from "@/composables/useI18n";

interface Props {
  showSearch?: boolean;
  searchPlaceholder?: string;
}
const props = withDefaults(defineProps<Props>(), {
  showSearch: true,
  searchPlaceholder: "",
});

const ui = useUiStore();
const { t } = useI18n();
const resolvedPlaceholder = computed(
  () => props.searchPlaceholder || t("common.header.searchPlaceholder"),
);
const a11yOpen = defineModel<boolean>("a11yOpen", { default: false });
const { isListening, toggleVoiceNavigation } = useVoiceNavigation();
</script>

<template>
  <header class="app-header">
    <div class="brand-wrapper">
      <h1 class="brand-heading"><AppLogo /></h1>
    </div>
    <div class="header-actions">
      <button v-if="showSearch" type="button" class="icon-btn" :aria-label="t('common.header.search')" @click="ui.toggleSearch()">
        <i class="ri-search-line home-header-icon" />
      </button>
      <button
        type="button"
        class="icon-btn"
        :class="{ active: isListening }"
        :aria-label="isListening ? t('common.header.voiceListening') : t('common.header.voiceActivate')"
        @click="toggleVoiceNavigation"
      >
        <i class="ri-mic-line home-header-icon" />
      </button>
      <button type="button" class="icon-btn" :aria-label="t('common.header.a11ySettings')" @click="a11yOpen = true">
        <i class="ri-settings-line home-header-icon" />
      </button>
    </div>
  </header>

  <section v-if="ui.searchOpen && showSearch" class="search-section open" :aria-label="t('common.header.searchSection')">
    <div class="search-bar">
      <i class="ri-search-line" />
      <input
        v-model="ui.searchQuery"
        type="search"
        class="search-input"
        :placeholder="resolvedPlaceholder"
        :aria-label="t('common.header.searchAria')"
      />
    </div>
  </section>

  <A11ySettingsDrawer v-model="a11yOpen" />
</template>
