<script setup lang="ts">
import { computed, onMounted } from "vue";
import BaseEmptyState from "@/components/base/BaseEmptyState.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import { useFavoritesStore } from "@/stores/favorites.store";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
const favorites = useFavoritesStore();

const featured = computed(() => favorites.favorites[0] ?? null);
const rest = computed(() => favorites.favorites.slice(1, 3));

onMounted(() => {
  if (!favorites.initialized) void favorites.init();
});

function statusLabel(status: "available" | "rented" | "on_hold") {
  if (status === "available") return t("common.status.available");
  if (status === "rented") return t("common.status.rented");
  return t("common.status.onHold");
}

async function toggleLike(e: Event, id: string) {
  e.preventDefault();
  e.stopPropagation();
  try {
    await favorites.toggle(id);
  } catch {
    /* store handles optimistic state on success only */
  }
}
</script>

<template>
  <div id="tabFavorite" class="user-tab-pane">
    <BaseLoadingState v-if="favorites.loading" variant="inline" :message="t('common.feedback.loading')" />
    <BaseErrorState
      v-else-if="favorites.error"
      :message="favorites.error"
      compact
      @retry="favorites.init()"
    />
    <div v-else class="user-favorite-trio user-widgets-grid">
      <RouterLink
        v-if="featured"
        :to="`/artworks/${featured.slug}`"
        class="bento-card discover-item bento-card-featured"
        :aria-label="t('common.aria.openDetail', { title: featured.title })"
      >
        <div class="bento-img-wrap">
          <img :src="featured.image" :alt="featured.title" class="bento-card-img" />
          <div class="new-art-scrim" />
          <div class="new-art-badges">
            <span class="new-art-badge available">{{ statusLabel(featured.status) }}</span>
            <button
              type="button"
              class="new-art-like-btn is-liked"
              :aria-label="t('common.action.removeFavorite')"
              @click="toggleLike($event, featured.id)"
            >
              <i class="ri-heart-3-fill" style="color: #f43f5e" />
            </button>
          </div>
        </div>
        <div class="new-art-info">
          <h4 class="new-art-title">{{ featured.title }}</h4>
          <div class="new-art-artist">
            <img :src="featured.image" :alt="featured.artistName" class="new-art-avatar" loading="lazy" />
            <span class="new-art-name">{{ featured.artistName.split(" ")[0] }}</span>
            <span v-if="featured.artistAge" class="new-art-dot">•</span>
            <span v-if="featured.artistAge" class="new-art-age">{{ featured.artistAge }} {{ t("common.age.years") }}</span>
          </div>
        </div>
      </RouterLink>

      <RouterLink
        v-for="art in rest"
        :key="art.id"
        :to="`/artworks/${art.slug}`"
        class="bento-card discover-item"
        :aria-label="t('common.aria.openDetail', { title: art.title })"
      >
        <div class="bento-img-wrap aspect-1-1">
          <img :src="art.image" :alt="art.title" class="bento-card-img" />
          <div class="new-art-scrim" />
          <div class="new-art-badges">
            <span class="new-art-badge available">{{ statusLabel(art.status) }}</span>
            <button
              type="button"
              class="new-art-like-btn is-liked"
              :aria-label="t('common.action.removeFavorite')"
              @click="toggleLike($event, art.id)"
            >
              <i class="ri-heart-3-fill" style="color: #f43f5e" />
            </button>
          </div>
        </div>
        <div class="new-art-info">
          <h4 class="new-art-title">{{ art.title }}</h4>
          <div class="new-art-artist">
            <img :src="art.image" :alt="art.artistName" class="new-art-avatar" loading="lazy" />
            <span class="new-art-name">{{ art.artistName.split(" ")[0] }}</span>
            <span v-if="art.artistAge" class="new-art-dot">•</span>
            <span v-if="art.artistAge" class="new-art-age">{{ art.artistAge }} {{ t("common.age.years") }}</span>
          </div>
        </div>
      </RouterLink>

      <BaseEmptyState
        v-if="!favorites.favorites.length"
        icon="ri-heart-line"
        :title="t('profile.favorite.empty')"
        compact
        class="col-span-2"
      />
    </div>
  </div>
</template>
