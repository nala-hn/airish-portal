<script setup lang="ts">
import type { ArtistPinCard } from "@/types/artist";
import type { ArtistPinSelectPayload } from "@/components/cards/ArtistPinCard.vue";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();

defineProps<{ artists: ArtistPinCard[] }>();
const emit = defineEmits<{ select: [payload: ArtistPinSelectPayload] }>();

function onClick(e: MouseEvent, artist: ArtistPinCard) {
  e.preventDefault();
  const cardEl = e.currentTarget as HTMLElement;
  const imgEl = cardEl.querySelector<HTMLImageElement>(".artist-avatar-img");
  if (!imgEl) return;
  emit("select", { artist, cardEl, imgEl });
}
</script>

<template>
  <div class="artist-scroll">
    <a
      v-for="artist in artists"
      :key="artist.id"
      :href="`/artists?view=${encodeURIComponent(artist.slug)}`"
      class="artist-avatar-item"
      :aria-label="t('common.aria.viewArtist', { name: artist.name })"
      @click="onClick($event, artist)"
    >
      <div class="artist-avatar-ring">
        <img :src="artist.avatar" :alt="artist.name" class="artist-avatar-img" loading="lazy" />
      </div>
      <span class="artist-avatar-name">{{ artist.name.split(" ")[0] }}</span>
    </a>
  </div>
</template>
