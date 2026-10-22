import { ref, watch, type Ref } from "vue";
import { artworkService } from "@/services/artwork.service";
import { unwrapItem } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { toDetailViewModel } from "@/mappers/artwork.mapper";
import type { ArtworkDetail, ArtworkDetailViewModel } from "@/types/artwork";

export function useArtworkDetail(slug: Ref<string | null>) {
  const artwork = ref<ArtworkDetailViewModel | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function load(targetSlug: string) {
    loading.value = true;
    error.value = null;
    try {
      const response = await artworkService.getBySlug(targetSlug);
      const detail = unwrapItem<ArtworkDetail>(response);
      artwork.value = toDetailViewModel(detail);
    } catch (e) {
      error.value = extractErrorMessage(e, "Gagal memuat detail karya");
      artwork.value = null;
    } finally {
      loading.value = false;
    }
  }

  watch(
    slug,
    (value) => {
      if (value) void load(value);
      else artwork.value = null;
    },
    { immediate: true },
  );

  return { artwork, loading, error, reload: () => slug.value && load(slug.value) };
}
