import { computed, type Ref } from "vue";
import type { GalleryArtworkCard, GalleryFilterKey } from "@/data/mock-artworks-gallery";
import type { HomeArtworkCard } from "@/data/mock-home";

export function useGalleryDiscoverFilter(
  activeFilter: Ref<GalleryFilterKey>,
  searchQuery: Ref<string>,
  newArtItems: HomeArtworkCard[],
  allDiscoverItems: GalleryArtworkCard[],
  batch1: GalleryArtworkCard[],
  batch2: GalleryArtworkCard[],
) {
  const isFiltered = computed(() => activeFilter.value !== "all" || searchQuery.value.trim() !== "");

  const visibleNewArt = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    if (!q) return newArtItems;
    return newArtItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.artistName.toLowerCase().includes(q),
    );
  });

  function matchesFilter(item: GalleryArtworkCard): boolean {
    if (activeFilter.value === "all") return true;
    if (activeFilter.value === "available") return item.status === "available";
    return item.specialtyFilter === activeFilter.value;
  }

  function matchesQuery(item: GalleryArtworkCard): boolean {
    const q = searchQuery.value.trim().toLowerCase();
    if (!q) return true;
    const firstName = item.artistName.split(" ")[0]!.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      firstName.includes(q) ||
      item.artistName.toLowerCase().includes(q)
    );
  }

  const filteredDiscoverItems = computed(() =>
    allDiscoverItems.filter((item) => matchesFilter(item) && matchesQuery(item)),
  );

  const filteredColumns = computed((): [GalleryArtworkCard[], GalleryArtworkCard[]] => {
    const col0: GalleryArtworkCard[] = [];
    const col1: GalleryArtworkCard[] = [];
    filteredDiscoverItems.value.forEach((item, idx) => {
      if (idx % 2 === 0) col0.push(item);
      else col1.push(item);
    });
    return [col0, col1];
  });

  const showEmpty = computed(() => isFiltered.value && filteredDiscoverItems.value.length === 0);

  function splitByCol(items: GalleryArtworkCard[]): [GalleryArtworkCard[], GalleryArtworkCard[]] {
    return [
      items.filter((i) => i.bentoCol === 0),
      items.filter((i) => i.bentoCol === 1),
    ];
  }

  const batch1Columns = computed(() => splitByCol(batch1));
  const batch2Columns = computed(() => splitByCol(batch2));

  return {
    isFiltered,
    visibleNewArt,
    filteredColumns,
    filteredDiscoverItems,
    showEmpty,
    batch1Columns,
    batch2Columns,
  };
}
