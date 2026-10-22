import { defineStore } from "pinia";
import { computed, ref } from "vue";
import router from "@/router";
import { favoriteService } from "@/services/favorite.service";
import { artworkService } from "@/services/artwork.service";
import { unwrapArray } from "@/lib/api-response";
import { extractFavoriteArtworkIds, toFavoriteArtworkCard } from "@/mappers/favorite.mapper";
import type { FavoriteArtworkCard } from "@/types/auth";
import type { ArtworkListItem } from "@/types/artwork";
import { authService } from "@/services/auth.service";
import { useToastStore } from "@/stores/toast.store";
import { extractErrorMessage } from "@/lib/api-error";

export const useFavoritesStore = defineStore("favorites", () => {
  const items = ref<FavoriteArtworkCard[]>([]);
  const ids = ref<string[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const initialized = ref(false);

  const favorites = computed(() => items.value);

  function isFavorite(id: string) {
    return ids.value.includes(id);
  }

  async function init() {
    if (!authService.hasSession()) {
      reset();
      return;
    }

    loading.value = true;
    error.value = null;
    try {
      const response = await favoriteService.list();
      const rows = unwrapArray<unknown>(response);
      const artworkIds = extractFavoriteArtworkIds(rows);
      if (!artworkIds.length) {
        items.value = [];
        ids.value = [];
        initialized.value = true;
        return;
      }

      const artworksResponse = await artworkService.listByIds(artworkIds);
      const artworks = unwrapArray<ArtworkListItem>(artworksResponse);
      const order = new Map(artworkIds.map((id, index) => [id, index]));
      items.value = artworks
        .slice()
        .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))
        .map(toFavoriteArtworkCard);
      ids.value = items.value.map((item) => item.id);
      initialized.value = true;
    } catch (e) {
      error.value = extractErrorMessage(e, "Gagal memuat daftar favorit");
      items.value = [];
      ids.value = [];
    } finally {
      loading.value = false;
    }
  }

  function reset() {
    items.value = [];
    ids.value = [];
    loading.value = false;
    error.value = null;
    initialized.value = false;
  }

  async function toggle(id: string): Promise<boolean> {
    const toast = useToastStore();

    if (!authService.hasSession()) {
      toast.warning("Silakan masuk (login) terlebih dahulu untuk menyimpan artwork ke favorit.", {
        title: "Perlu Masuk",
        duration: 5000,
        action: {
          label: "Masuk Sekarang",
          onClick: () => {
            const currentRoute = router.currentRoute.value;
            void router.push({
              name: "login",
              query: { redirect: currentRoute.fullPath },
            });
          },
        },
      });
      return false;
    }

    const prevIds = [...ids.value];
    const prevItems = [...items.value];

    if (ids.value.includes(id)) {
      try {
        await favoriteService.remove(id);
        ids.value = ids.value.filter((x) => x !== id);
        items.value = items.value.filter((item) => item.id !== id);
        toast.info("Artwork dihapus dari daftar favorit.", {
          title: "Favorit Dihapus",
          duration: 3000,
        });
        return true;
      } catch (e) {
        ids.value = prevIds;
        items.value = prevItems;
        const msg = extractErrorMessage(e, "Gagal menghapus karya dari favorit");
        toast.error(msg, { title: "Gagal Menyimpan" });
        return false;
      }
    }

    try {
      await favoriteService.add(id);
      ids.value = [...ids.value, id];
      const response = await artworkService.listByIds([id]);
      const artwork = unwrapArray<ArtworkListItem>(response)[0];
      if (artwork) items.value = [...items.value, toFavoriteArtworkCard(artwork)];
      toast.success("Artwork berhasil ditambahkan ke daftar favorit!", {
        title: "Disimpan ke Favorit",
        duration: 3500,
      });
      return true;
    } catch (e) {
      ids.value = prevIds;
      items.value = prevItems;
      const msg = extractErrorMessage(e, "Gagal menambahkan karya ke favorit");
      toast.error(msg, { title: "Gagal Menyimpan" });
      return false;
    }
  }

  return { ids, favorites, loading, error, initialized, isFavorite, toggle, init, reset };
});

