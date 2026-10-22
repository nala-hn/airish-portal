import { computed, ref } from "vue";
import { apiClient } from "@/lib/api-client";
import { unwrapArray } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { artistService } from "@/services/artist.service";
import { useArtistGallery } from "@/composables/useArtistGallery";
import { toArtistPinCard } from "@/mappers/artist.mapper";
import type { ArtistFilterKey, ArtistListItem, ArtistPinCard } from "@/types/artist";

interface PortalSectionItem {
  entity_id: string | null;
  sort_order: number;
}

interface PortalSectionPayload {
  items: PortalSectionItem[];
}

function curatedArtistIds(sections: Record<string, PortalSectionPayload>): string[] {
  const items = sections.home_our_artists?.items ?? [];
  return [...items]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((i) => i.entity_id)
    .filter(Boolean) as string[];
}

export function useHomeFeaturedArtists() {
  const featuredOnly = ref(true);
  const filter = ref<ArtistFilterKey>("all");
  const search = ref("");
  const gallery = useArtistGallery(filter, search, { featuredOnly });

  const curatedArtists = ref<ArtistPinCard[]>([]);
  const useCurated = ref(false);
  const curatedLoading = ref(false);
  const curatedError = ref<string | null>(null);

  async function init() {
    curatedLoading.value = true;
    curatedError.value = null;
    useCurated.value = false;
    curatedArtists.value = [];

    try {
      const { data } = await apiClient.get<{ data: Record<string, PortalSectionPayload> }>("/portal-sections");
      const ids = curatedArtistIds(data.data ?? {});

      if (ids.length > 0) {
        const response = await artistService.listByIds(ids);
        const items = unwrapArray<ArtistListItem>(response);
        curatedArtists.value = items.map(toArtistPinCard);
        useCurated.value = true;
        return;
      }
    } catch (e) {
      curatedError.value = extractErrorMessage(e, "Gagal memuat seniman unggulan");
    } finally {
      curatedLoading.value = false;
    }

    await gallery.init();
  }

  const artists = computed((): ArtistPinCard[] =>
    useCurated.value ? curatedArtists.value : gallery.artists.value,
  );

  const loading = computed(() => (useCurated.value ? curatedLoading.value : gallery.loading.value));

  const error = computed(() => (useCurated.value ? curatedError.value : gallery.error.value));

  const showEmpty = computed(() => {
    if (loading.value || error.value) return false;
    return artists.value.length === 0;
  });

  return {
    artists,
    loading,
    error,
    showEmpty,
    init,
    reload: init,
  };
}
