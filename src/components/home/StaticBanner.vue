<script setup lang="ts">
interface Props {
  src: string;
  alt: string;
  variant?: "mid" | "footer";
}
withDefaults(defineProps<Props>(), { variant: "mid" });
</script>

<template>
  <section class="static-banner-wrapper" :class="variant === 'footer' ? 'home-footer-banner' : 'home-mid-banner'" :aria-label="alt">
    <div :class="variant === 'footer' ? 'footer-artwork-banner' : 'static-artwork-banner'">
      <img :src="src" :alt="alt" :class="variant === 'footer' ? 'footer-banner-img' : 'static-banner-img'" loading="lazy" />
    </div>
  </section>
</template>
