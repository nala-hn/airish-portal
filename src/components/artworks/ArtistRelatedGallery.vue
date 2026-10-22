<script setup lang="ts">
import { computed } from "vue";
import { useArtistGalleryArtworks } from "@/composables/useArtistGalleryArtworks";
import { useFavoritesStore } from "@/stores/favorites.store";
import { useI18n } from "@/composables/useI18n";
import type { GalleryArtworkCard } from "@/types/artwork";

const props = withDefaults(
  defineProps<{
    artistId: string;
    artistName: string;
    artistAvatar: string;
    currentArtworkSlug?: string | null;
  }>(),
  { currentArtworkSlug: null },
);

const emit = defineEmits<{ select: [slug: string] }>();

const { t } = useI18n();
const favorites = useFavoritesStore();
const artistIdRef = computed(() => props.artistId || null);
const { artworks: artistArtworks } = useArtistGalleryArtworks(artistIdRef);

const artistFirstName = computed(() => props.artistName.split(" ")[0] ?? props.artistName);

function isCurrentViewing(card: GalleryArtworkCard) {
  return !!props.currentArtworkSlug && card.slug === props.currentArtworkSlug;
}

function galleryStatusClass(status: GalleryArtworkCard["status"]) {
  if (status === "rented") return "rented";
  if (status === "on_hold") return "on-hold";
  return "available";
}

function galleryStatusLabel(status: GalleryArtworkCard["status"]) {
  if (status === "rented") return t("common.status.rented");
  if (status === "on_hold") return t("common.status.onHold");
  return t("common.status.available");
}

function badgeClass(card: GalleryArtworkCard) {
  if (isCurrentViewing(card)) return "active-now";
  return galleryStatusClass(card.status);
}

function badgeLabel(card: GalleryArtworkCard) {
  if (isCurrentViewing(card)) return t("artworks.detail.viewingNow");
  return galleryStatusLabel(card.status);
}
</script>

<template>
  <section v-if="artistId" id="detailArtistGallerySection" class="artist-gallery-section">
    <div class="gallery-section-header">
      <div>
        <h3 class="section-title">{{ t("artists.detail.galleryTitle") }}</h3>
        <span id="detailArtistGallerySubtitle" class="gallery-sub-curated">
          {{ t("artists.detail.gallerySub", { name: artistFirstName }) }}
        </span>
      </div>
      <span id="detailArtistGalleryBadgeCount" class="gallery-badge-count">
        {{ t("artists.detail.worksCount", { count: artistArtworks.length }) }}
      </span>
    </div>
    <div v-if="artistArtworks.length" id="detailArtistGalleryScroll" class="new-artwork-scroll">
      <a
        v-for="aa in artistArtworks"
        :key="aa.id"
        href="#"
        class="new-art-card"
        :class="{ 'current-viewing': isCurrentViewing(aa) }"
        @click.prevent="emit('select', aa.slug)"
      >
        <div class="new-art-media">
          <img
            :src="aa.image"
            :alt="t('artists.detail.artworkAlt', { title: aa.title, artist: artistName })"
            class="new-art-img"
            loading="lazy"
          />
          <div class="new-art-scrim" />
          <div class="new-art-badges">
            <span class="new-art-badge" :class="badgeClass(aa)">
              {{ badgeLabel(aa) }}
            </span>
            <button
              type="button"
              class="new-art-like-btn"
              :class="{ liked: favorites.isFavorite(aa.id) }"
              @click.prevent="favorites.toggle(aa.id)"
            >
              <i :class="favorites.isFavorite(aa.id) ? 'ri-heart-3-fill' : 'ri-heart-line'" />
            </button>
          </div>
        </div>
        <div class="new-art-info">
          <h4 class="new-art-title">{{ aa.title }}</h4>
          <div class="new-art-artist">
            <img :src="artistAvatar" :alt="artistName" class="new-art-avatar" loading="lazy" />
            <span class="new-art-name">{{ artistFirstName }}</span>
            <span class="new-art-dot">•</span>
            <span class="new-art-age">{{ aa.artistName }}</span>
          </div>
        </div>
      </a>
    </div>
    <p v-else class="text-center text-xs text-[var(--text-muted)]">
      {{ t("artists.detail.galleryEmpty") }}
    </p>
  </section>
</template>
