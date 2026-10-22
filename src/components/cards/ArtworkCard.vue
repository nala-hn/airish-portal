<script setup lang="ts">
import type { Artwork } from "@/data/mock";
import BadgeTag from "@/components/base/BadgeTag.vue";
import { useFavoritesStore } from "@/stores/favorites.store";

interface Props {
  artwork: Artwork;
  variant?: "grid" | "slider";
}
defineProps<Props>();
const emit = defineEmits<{ (e: "openLightbox", url: string): void }>();
const favorites = useFavoritesStore();
</script>

<template>
  <article class="glass-panel group relative overflow-hidden" :class="variant === 'slider' ? 'w-40 shrink-0' : ''">
    <RouterLink :to="`/artworks/${artwork.slug}`" class="block">
      <div class="relative aspect-[4/5] overflow-hidden">
        <img :src="artwork.image" :alt="artwork.visualA11yDescription" class="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" />
        <div class="absolute left-2 top-2">
          <BadgeTag :status="artwork.status === 'rented' ? 'rented' : 'available'" />
        </div>
        <button
          type="button"
          class="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 backdrop-blur"
          @click.prevent="favorites.toggle(artwork.id)"
        >
          <i :class="favorites.isFavorite(artwork.id) ? 'ri-heart-fill text-[var(--color-danger)]' : 'ri-heart-line'" />
        </button>
      </div>
      <div class="p-3">
        <h3 class="line-clamp-1 text-sm font-semibold">{{ artwork.title }}</h3>
        <p class="text-xs text-[var(--text-muted)]">{{ artwork.artistName }}</p>
        <p class="mt-1 text-xs font-medium text-[var(--accent-sage)]">{{ artwork.priceFormatted }}</p>
      </div>
    </RouterLink>
    <button type="button" class="absolute bottom-14 right-2 text-[10px] text-[var(--accent-cyan)] underline" @click.prevent="emit('openLightbox', artwork.image)">
      Zoom
    </button>
  </article>
</template>
