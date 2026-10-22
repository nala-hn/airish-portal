import { computed, ref } from "vue";
import { artworks, artworkFilterChips, getArtworkBySlug, type Artwork } from "@/data/mock";
import { useUiStore } from "@/stores/ui.store";

export function useMockArtworks() {
  const ui = useUiStore();
  const activeChip = ref("all");

  const filtered = computed(() => {
    let list: Artwork[] = [...artworks];
    const q = ui.searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.artistName.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q),
      );
    }
    if (activeChip.value === "available") list = list.filter((a) => a.status === "available");
    else if (activeChip.value === "lukisan") list = list.filter((a) => a.category === "lukisan");
    else if (activeChip.value === "corporate") list = list.filter((a) => a.isCorporateFavorite);
    return list;
  });

  return { artworks, filtered, activeChip, chips: artworkFilterChips, getArtworkBySlug };
}
