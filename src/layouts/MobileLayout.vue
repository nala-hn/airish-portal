<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import AmbientBackground from "@/components/layout/AmbientBackground.vue";
import BottomNav from "@/components/layout/BottomNav.vue";

const route = useRoute();
const isAuthPage = computed(() =>
  ["login", "register", "forgot-password", "reset-password"].includes(String(route.name)),
);
</script>

<template>
  <AmbientBackground v-if="!isAuthPage" />
  <div class="app-shell relative" :class="{ 'app-shell--auth': isAuthPage }">
    <router-view />
    <BottomNav v-if="!isAuthPage" />
  </div>
</template>
