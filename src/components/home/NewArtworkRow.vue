<script setup lang="ts">
import type { HomeArtworkCard, HomeLiterasiCard } from "@/data/mock-home";
import { useI18n } from "@/composables/useI18n";
import { useTextToSpeech } from "@/composables/useTextToSpeech";
import { useFavoritesStore } from "@/stores/favorites.store";

type RowVariant = "square" | "portrait" | "landscape";

export interface NewArtworkSelectPayload {
  item: HomeArtworkCard;
  cardEl: HTMLElement;
  imgEl: HTMLImageElement;
}

export interface LiterasiSelectPayload {
  item: HomeLiterasiCard;
  cardEl: HTMLElement;
  imgEl: HTMLImageElement;
}

interface Props {
  items: HomeArtworkCard[] | HomeLiterasiCard[];
  variant?: RowVariant;
  literasi?: boolean;
  overlayMode?: boolean;
}
const props = withDefaults(defineProps<Props>(), { variant: "square", literasi: false, overlayMode: false });

const emit = defineEmits<{ select: [payload: NewArtworkSelectPayload | LiterasiSelectPayload] }>();

const favorites = useFavoritesStore();
const { t } = useI18n();
const tts = useTextToSpeech("id-ID");

function statusLabel(status: string) {
  if (status === "rented") return t("common.status.rented");
  if (status === "sold") return t("common.status.sold");
  if (status === "on_hold") return t("common.status.onHold");
  return t("common.status.available");
}

const sectionClass = props.variant === "portrait" ? "found-haven-section" : props.literasi ? "literasi-section" : "new-artwork-section";

function isArtwork(item: HomeArtworkCard | HomeLiterasiCard): item is HomeArtworkCard {
  return "artistAge" in item;
}

function itemLink(item: HomeArtworkCard | HomeLiterasiCard) {
  return props.literasi ? `/articles/${item.slug}` : `/artworks/${(item as HomeArtworkCard).slug}`;
}

function speakArticle(text: string) {
  if (!text) return;
  tts.toggle(text, "id-ID");
}

function onCardClick(e: MouseEvent, item: HomeArtworkCard | HomeLiterasiCard) {
  if (!props.overlayMode) return;
  if ((e.target as HTMLElement).closest(".new-art-like-btn, .literasi-audio-badge")) return;
  const cardEl = e.currentTarget as HTMLElement;
  const imgEl = cardEl.querySelector("img") as HTMLImageElement | null;
  if (!imgEl) return;
  e.preventDefault();
  if (props.literasi) {
    emit("select", { item: item as HomeLiterasiCard, cardEl, imgEl });
    return;
  }
  if ("artistAge" in item) {
    emit("select", { item: item as HomeArtworkCard, cardEl, imgEl });
  }
}
</script>

<template>
  <component :is="overlayMode ? 'div' : 'section'" :class="sectionClass" :aria-label="overlayMode ? undefined : t('artworks.section.artworkRowAria')">
    <div class="new-artwork-scroll">
      <component
        :is="overlayMode ? 'a' : 'RouterLink'"
        v-for="item in items"
        :key="item.id"
        :to="overlayMode ? undefined : itemLink(item)"
        :href="overlayMode ? itemLink(item) : undefined"
        class="new-art-card"
        @click="onCardClick($event, item)"
      >
        <div class="new-art-media">
          <img :src="item.image" :alt="item.title" class="new-art-img" loading="lazy" />
          <div class="new-art-scrim" />
          <div class="new-art-badges">
            <template v-if="literasi">
              <button
                type="button"
                class="literasi-audio-badge"
                :aria-label="t('common.aria.listenArticle', { title: item.title })"
                @click.prevent="speakArticle((item as HomeLiterasiCard).speechText)"
              >
                <i class="ri-volume-up-fill" /><span>{{ t("common.badge.audio") }}</span>
              </button>
            </template>
            <template v-else-if="isArtwork(item)">
              <span class="new-art-badge" :class="item.status === 'rented' ? 'rented' : item.status === 'sold' ? 'sold' : item.status === 'on_hold' ? 'on-hold' : 'available'">
                {{ statusLabel(item.status) }}
              </span>
              <button
                type="button"
                class="new-art-like-btn"
                :class="{ liked: favorites.isFavorite(item.id) }"
                @click.prevent="favorites.toggle(item.id)"
              >
                <i :class="favorites.isFavorite(item.id) ? 'ri-heart-fill' : 'ri-heart-line'" />
              </button>
            </template>
          </div>
        </div>
        <div class="new-art-info">
          <h4 class="new-art-title">{{ item.title }}</h4>
          <div class="new-art-artist article-meta">
            <img
              :src="literasi ? (item as HomeLiterasiCard).authorAvatar : (item as HomeArtworkCard).artistAvatar"
              alt=""
              class="new-art-avatar"
            />
            <span :class="literasi ? 'article-author' : 'new-art-name'">
              {{ literasi ? (item as HomeLiterasiCard).author : (item as HomeArtworkCard).artistName.split(" ")[0] }}
            </span>
            <span v-if="literasi" class="article-dot">•</span>
            <span v-if="literasi" class="article-date">{{ (item as HomeLiterasiCard).date }}</span>
            <template v-else-if="isArtwork(item) && item.artistAge != null">
              <span class="new-art-dot">•</span>
              <span class="new-art-age">{{ item.artistAge }} {{ t("common.age.years") }}</span>
            </template>
          </div>
        </div>
      </component>
    </div>
  </component>
</template>
