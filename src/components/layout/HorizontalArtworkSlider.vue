<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import type { Artwork } from "@/data/mock";
import ArtworkCard from "@/components/cards/ArtworkCard.vue";
import "swiper/css";

defineProps<{ artworks: Artwork[]; title?: string }>();
const emit = defineEmits<{ (e: "openLightbox", url: string): void }>();
</script>

<template>
  <Swiper :slides-per-view="'auto'" :space-between="12" class="!overflow-visible">
    <SwiperSlide v-for="a in artworks" :key="a.id" class="!w-auto">
      <ArtworkCard :artwork="a" variant="slider" @open-lightbox="emit('openLightbox', $event)" />
    </SwiperSlide>
  </Swiper>
</template>
