import { computed, ref, watch, type Ref } from "vue";
import { artworkService } from "@/services/artwork.service";
import { unwrapList } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import {
  filterKeyToApiParams,
  discoverMidSplitIndex,
  splitIntoColumns,
  toGalleryCard,
  toNewArtworkCard,
} from "@/mappers/artwork.mapper";
import type { GalleryArtworkCard, GalleryFilterKey, NewArtworkCard } from "@/types/artwork";
import type { ArtworkListItem } from "@/types/artwork";
import { usePaginatedFetch } from "@/composables/usePaginatedFetch";

const NEW_ART_LIMIT = 12;
const DISCOVER_LIMIT = 20;

async function fetchArtworks(params: Record<string, unknown>) {
  const response = await artworkService.list(params);
  const { items, pagination } = unwrapList<ArtworkListItem>(response);
  return { items, pagination };
}

export function useArtworkGallery(activeFilter: Ref<GalleryFilterKey>, searchQuery: Ref<string>) {
  const newArtItems = ref<NewArtworkCard[]>([]);
  const newArtLoading = ref(false);
  const newArtError = ref<string | null>(null);

  const listParams = () => ({
    search: searchQuery.value.trim() || undefined,
    ...filterKeyToApiParams(activeFilter.value),
  });

  const discover = usePaginatedFetch<ArtworkListItem, ReturnType<typeof listParams>>(
    async (params) => fetchArtworks({ ...params, sort_by: "created_at", sort_order: "desc" }),
    listParams,
    DISCOVER_LIMIT,
  );

  const isFiltered = computed(
    () => activeFilter.value !== "all" || searchQuery.value.trim() !== "",
  );

  const galleryItems = computed(() =>
    discover.items.value
      .filter((item) => item.status !== "sold")
      .map((item, index) => toGalleryCard(item, index)),
  );

  const filteredColumns = computed(() => splitIntoColumns(galleryItems.value));

  const midSplit = computed(() => discoverMidSplitIndex(galleryItems.value.length));

  const batch1Columns = computed((): [GalleryArtworkCard[], GalleryArtworkCard[]] => {
    const first = galleryItems.value.slice(0, midSplit.value);
    return splitIntoColumns(first);
  });

  const batch2Columns = computed((): [GalleryArtworkCard[], GalleryArtworkCard[]] => {
    const rest = galleryItems.value.slice(midSplit.value);
    return splitIntoColumns(rest);
  });

  const hasDiscoverBatch2 = computed(() => galleryItems.value.length > midSplit.value);

  const showEmpty = computed(
    () => isFiltered.value && !discover.loading.value && galleryItems.value.length === 0,
  );

  async function loadNewArt() {
    newArtLoading.value = true;
    newArtError.value = null;
    try {
      const { items } = await fetchArtworks({
        sort_by: "created_at",
        sort_order: "desc",
        limit: NEW_ART_LIMIT,
        page: 1,
        search: searchQuery.value.trim() || undefined,
      });
      newArtItems.value = items.filter((item) => item.status !== "sold").map(toNewArtworkCard);
    } catch (e) {
      newArtError.value = extractErrorMessage(e, "Gagal memuat karya seni");
      newArtItems.value = [];
    } finally {
      newArtLoading.value = false;
    }
  }

  async function init() {
    await Promise.all([loadNewArt(), discover.fetchFirst()]);
  }

  watch([activeFilter, searchQuery], () => {
    void Promise.all([loadNewArt(), discover.reset()]);
  });

  function getCardById(id: string): GalleryArtworkCard | undefined {
    return galleryItems.value.find((item) => item.id === id);
  }

  return {
    newArtItems,
    newArtLoading,
    newArtError,
    isFiltered,
    galleryItems,
    filteredColumns,
    batch1Columns,
    batch2Columns,
    hasDiscoverBatch2,
    showEmpty,
    discoverLoading: discover.loading,
    discoverError: discover.error,
    hasNext: discover.hasNext,
    fetchNext: discover.fetchNext,
    init,
    getCardById,
  };
}
