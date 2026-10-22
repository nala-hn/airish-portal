import { computed, watch, type Ref } from "vue";
import { artistService } from "@/services/artist.service";
import { unwrapList } from "@/lib/api-response";
import { filterKeyToApiParams, toArtistPinCard } from "@/mappers/artist.mapper";
import type { ArtistFilterKey, ArtistListItem, ArtistPinCard } from "@/types/artist";
import { usePaginatedFetch } from "@/composables/usePaginatedFetch";

const ARTIST_LIMIT = 24;

async function fetchArtists(params: Record<string, unknown>) {
  const response = await artistService.list(params);
  const { items, pagination } = unwrapList<ArtistListItem>(response);
  return { items, pagination };
}

export interface UseArtistGalleryOptions {
  featuredOnly?: Ref<boolean>;
}

export function useArtistGallery(
  activeFilter: Ref<ArtistFilterKey>,
  searchQuery: Ref<string>,
  options: UseArtistGalleryOptions = {},
) {
  const listParams = () => ({
    search: searchQuery.value.trim() || undefined,
    ...filterKeyToApiParams(activeFilter.value),
    ...(options.featuredOnly?.value ? { is_featured: true } : {}),
    sort_by: "created_at",
    sort_order: "desc" as const,
  });

  const gallery = usePaginatedFetch<ArtistListItem, ReturnType<typeof listParams>>(
    async (params) => fetchArtists(params),
    listParams,
    ARTIST_LIMIT,
  );

  const isFiltered = computed(
    () => activeFilter.value !== "all" || searchQuery.value.trim() !== "" || !!options.featuredOnly?.value,
  );

  const artists = computed((): ArtistPinCard[] => gallery.items.value.map(toArtistPinCard));

  const showEmpty = computed(
    () => isFiltered.value && !gallery.loading.value && artists.value.length === 0,
  );

  const showGalleryEmpty = computed(
    () =>
      !isFiltered.value &&
      !gallery.loading.value &&
      !gallery.error.value &&
      artists.value.length === 0,
  );

  async function init() {
    await gallery.fetchFirst();
  }

  watch([activeFilter, searchQuery, ...(options.featuredOnly ? [options.featuredOnly] : [])], () => {
    void gallery.reset();
  });

  return {
    artists,
    loading: gallery.loading,
    error: gallery.error,
    hasNext: gallery.hasNext,
    fetchNext: gallery.fetchNext,
    init,
    showEmpty,
    showGalleryEmpty,
    isFiltered,
  };
}
