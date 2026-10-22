<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import { EffectCards } from "swiper/modules";
import type { Artwork } from "@/data/mock";
import { useFavoritesStore } from "@/stores/favorites.store";
import "swiper/css";
import "swiper/css/effect-cards";

defineProps<{ artworks: Artwork[] }>();
const emit = defineEmits<{ (e: "select", slug: string): void }>();
const favorites = useFavoritesStore();
const modules = [EffectCards];
</script>

<template>
  <Swiper effect="cards" grab-cursor :modules="modules" class="mx-auto !w-56 !overflow-visible">
    <SwiperSlide v-for="a in artworks" :key="a.id">
      <button type="button" class="glass-panel block w-full overflow-hidden text-left" @click="emit('select', a.slug)">
        <img :src="a.image" :alt="a.title" class="aspect-[3/4] w-full object-cover" />
        <div class="p-3">
          <p class="line-clamp-1 text-sm font-semibold">{{ a.title }}</p>
          <div class="mt-1 flex items-center justify-between">
            <span class="text-xs text-[var(--accent-sage)]">{{ a.priceFormatted }}</span>
            <span
              class="text-[var(--text-muted)]"
              @click.stop="favorites.toggle(a.id)"
            >
              <i :class="favorites.isFavorite(a.id) ? 'ri-heart-fill text-[var(--color-danger)]' : 'ri-heart-line'" />
            </span>
          </div>
        </div>
      </button>
    </SwiperSlide>
  </Swiper>
</template>
