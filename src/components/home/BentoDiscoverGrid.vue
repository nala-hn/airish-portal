<script setup lang="ts">
import { computed } from "vue";
import type { HomeArtworkCard } from "@/data/mock-home";
import { useI18n } from "@/composables/useI18n";
import { useFavoritesStore } from "@/stores/favorites.store";

export interface BentoSelectPayload {
  artwork: HomeArtworkCard;
  cardEl: HTMLElement;
  imgEl: HTMLImageElement;
}

const props = withDefaults(defineProps<{ artworks: HomeArtworkCard[]; overlayMode?: boolean }>(), {
  overlayMode: false,
});

const emit = defineEmits<{ select: [payload: BentoSelectPayload] }>();
const favorites = useFavoritesStore();
const { t } = useI18n();

function statusLabel(status: string) {
  if (status === "rented") return t("common.status.rented");
  if (status === "sold") return t("common.status.sold");
  if (status === "on_hold") return t("common.status.onHold");
  return t("common.status.available");
}

const columns = computed(() => {
  const col0: HomeArtworkCard[] = [];
  const col1: HomeArtworkCard[] = [];
  let h0 = 0;
  let h1 = 0;

  props.artworks.slice(0, 10).forEach((art) => {
    const ratio = art.aspectRatio ?? 1;
    if (h0 <= h1) {
      col0.push(art);
      h0 += ratio;
    } else {
      col1.push(art);
      h1 += ratio;
    }
  });

  return [col0, col1];
});

function onCardClick(e: MouseEvent, art: HomeArtworkCard) {
  if (!props.overlayMode) return;
  if ((e.target as HTMLElement).closest(".new-art-like-btn")) return;
  const cardEl = e.currentTarget as HTMLElement;
  const imgEl = cardEl.querySelector<HTMLImageElement>(".bento-card-img");
  if (!imgEl) return;
  e.preventDefault();
  emit("select", { artwork: art, cardEl, imgEl });
}
</script>

<template>
  <div class="bento-grid discover-batch">
    <div v-for="(col, ci) in columns" :key="ci" class="bento-col">
      <component
        :is="overlayMode ? 'a' : 'RouterLink'"
        v-for="art in col"
        :key="art.id"
        :to="overlayMode ? undefined : `/artworks/${art.slug}`"
        :href="overlayMode ? `/artworks/${art.slug}` : undefined"
        class="bento-card"
        :aria-label="t('common.aria.openDetail', { title: art.title })"
        @click="onCardClick($event, art)"
      >
        <div class="bento-img-wrap" :style="{ aspectRatio: `1 / ${art.aspectRatio ?? 1}` }">
          <img :src="art.image" :alt="art.title" class="bento-card-img" loading="lazy" />
          <div class="new-art-scrim" />
          <div class="new-art-badges">
            <span class="new-art-badge" :class="art.status === 'rented' ? 'rented' : art.status === 'sold' ? 'sold' : art.status === 'on_hold' ? 'on-hold' : 'available'">
              {{ statusLabel(art.status) }}
            </span>
            <button
              type="button"
              class="new-art-like-btn"
              :class="{ liked: favorites.isFavorite(art.id) }"
              @click.prevent="favorites.toggle(art.id)"
            >
              <i :class="favorites.isFavorite(art.id) ? 'ri-heart-fill' : 'ri-heart-line'" />
            </button>
          </div>
        </div>
        <div class="new-art-info">
          <h4 class="new-art-title">{{ art.title }}</h4>
          <div class="new-art-artist">
            <img :src="art.artistAvatar" :alt="art.artistName" class="new-art-avatar" />
            <span class="new-art-name">{{ art.artistName.split(" ")[0] }}</span>
            <template v-if="art.artistAge != null">
              <span class="new-art-dot">•</span>
              <span class="new-art-age">{{ art.artistAge }} {{ t("common.age.years") }}</span>
            </template>
          </div>
        </div>
      </component>
    </div>
  </div>
</template>
