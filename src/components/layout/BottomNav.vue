<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useUiStore } from "@/stores/ui.store";
import { useI18n } from "@/composables/useI18n";

const route = useRoute();
const ui = useUiStore();
const { t } = useI18n();

const tabs = computed(() => [
  { name: "home", path: "/", icon: "ri-home-5-line", label: t("common.nav.home") },
  { name: "artworks", path: "/artworks", icon: "ri-nft-line", label: t("common.nav.artworks") },
  { name: "artists", path: "/artists", icon: "ri-user-smile-line", label: t("common.nav.artists") },
  // { name: "articles", path: "/articles", icon: "ri-menu-5-line", label: t("common.nav.articles") },
  { name: "me", path: "/me", icon: "ri-user-3-line", label: t("common.nav.user") },
]);

const hidden = computed(() => ui.isOverlayOpen || ["login", "register", "forgot-password", "reset-password", "rent"].includes(String(route.name)));

function isActive(path: string) {
  if (path === "/") return route.path === "/";
  return route.path.startsWith(path);
}
</script>

<template>
  <div v-show="!hidden" class="bottom-nav-container">
    <nav class="bottom-nav" :aria-label="t('common.nav.aria')">
      <RouterLink
        v-for="tab in tabs"
        :key="tab.name"
        :to="tab.path"
        class="nav-item"
        :class="{ active: isActive(tab.path) }"
        :aria-label="tab.label"
      >
        <i :class="tab.icon" />
        <span class="nav-label">{{ tab.label }}</span>
      </RouterLink>
    </nav>
  </div>
</template>
