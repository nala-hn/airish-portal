<script setup lang="ts">
import type { ArtistPinCard as ArtistPinCardModel } from "@/types/artist";
import type { PinRatio } from "@/composables/useArtistMasonry";
import { getRegency } from "@/composables/useArtistMasonry";
import { useI18n } from "@/composables/useI18n";

export interface ArtistPinSelectPayload {
  artist: ArtistPinCardModel;
  cardEl: HTMLElement;
  imgEl: HTMLImageElement;
}

interface Props {
  artist: ArtistPinCardModel;
  ratio: PinRatio;
}

const props = defineProps<Props>();
const emit = defineEmits<{ select: [payload: ArtistPinSelectPayload]; imageLoad: [] }>();
const { t } = useI18n();

function onClick(e: MouseEvent) {
  e.preventDefault();
  const cardEl = e.currentTarget as HTMLElement;
  const imgEl = cardEl.querySelector<HTMLImageElement>(".artist-pin-img");
  if (!imgEl) return;
  emit("select", { artist: props.artist, cardEl, imgEl });
}
</script>

<template>
  <a
    :href="`/artists?view=${encodeURIComponent(artist.slug)}`"
    class="artist-pin-card"
    :data-artist-id="artist.id"
    :data-ratio="ratio"
    :aria-label="t('artists.pin.profileAria', { name: artist.name })"
    @click="onClick"
  >
    <div class="artist-pin-img-wrap">
      <img
        :src="artist.avatar"
        :alt="artist.name"
        class="artist-pin-img"
        loading="lazy"
        @load="emit('imageLoad')"
      />
      <div class="artist-pin-scrim" aria-hidden="true" />
      <span class="artist-pin-artworks">
        <i class="ri-image-circle-line" aria-hidden="true" />
        {{ artist.stats.artworksTotal }}
      </span>
      <div class="artist-pin-content">
        <h3 class="artist-pin-name">{{ artist.name }}</h3>
        <div class="artist-pin-loc-row">
          <span class="artist-pin-location">
            <i class="ri-map-pin-line" aria-hidden="true" />
            {{ getRegency(artist.city) }}
          </span>
        </div>
        <div class="artist-pin-meta-row">
          <span class="artist-pin-badge">{{ artist.diagnosisLabel }}</span>
          <span class="artist-pin-age">{{ artist.age }} {{ t("common.age.years") }}</span>
        </div>
      </div>
    </div>
  </a>
</template>
