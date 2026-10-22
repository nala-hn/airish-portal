<script setup lang="ts">
import { useI18n } from "@/composables/useI18n";

interface Props {
  title: string;
  subtitle?: string;
  linkTo?: string;
  linkLabel?: string;
  headerClass?: string;
}
defineProps<Props>();

const { t } = useI18n();
</script>

<template>
  <div class="section-header" :class="headerClass">
    <div>
      <h2 class="section-title"><span>{{ title }}</span></h2>
      <span v-if="subtitle" class="home-subtitle-muted">{{ subtitle }}</span>
    </div>
    <RouterLink v-if="linkTo" :to="linkTo" class="section-link">
      <span class="section-link-text">{{ linkLabel ?? t("home.link.viewMore") }}</span>
      <i class="ri-arrow-right-up-line section-link-icon" />
    </RouterLink>
  </div>
</template>
