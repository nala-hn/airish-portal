import { ref, watch, type Ref } from "vue";
import { artworkService } from "@/services/artwork.service";
import { unwrapList } from "@/lib/api-response";
import { toGalleryCard } from "@/mappers/artwork.mapper";
import type { GalleryArtworkCard } from "@/types/artwork";
import type { ArtworkListItem } from "@/types/artwork";

const GALLERY_LIMIT = 12;

export function useArtistGalleryArtworks(artistId: Ref<string | null>) {
  const artworks = ref<GalleryArtworkCard[]>([]);
  const loading = ref(false);

  async function load(id: string) {
    loading.value = true;
    try {
      const response = await artworkService.list({
        artist_id: id,
        limit: GALLERY_LIMIT,
        page: 1,
        sort_by: "created_at",
        sort_order: "desc",
      });
      const { items } = unwrapList<ArtworkListItem>(response);
      artworks.value = items
        .filter((item) => item.status !== "sold")
        .map((item, index) => toGalleryCard(item, index));
    } catch {
      artworks.value = [];
    } finally {
      loading.value = false;
    }
  }

  watch(
    artistId,
    (value) => {
      if (value) void load(value);
      else artworks.value = [];
    },
    { immediate: true },
  );

  return { artworks, loading };
}
