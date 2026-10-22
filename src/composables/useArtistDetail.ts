import { ref, watch, type Ref } from "vue";
import { artistService } from "@/services/artist.service";
import { unwrapItem } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { toDetailViewModel } from "@/mappers/artist.mapper";
import type { ArtistDetail, ArtistDetailViewModel } from "@/types/artist";

export function useArtistDetail(slug: Ref<string | null>) {
  const artist = ref<ArtistDetailViewModel | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function load(targetSlug: string) {
    loading.value = true;
    error.value = null;
    try {
      const response = await artistService.getBySlug(targetSlug);
      const detail = unwrapItem<ArtistDetail>(response);
      artist.value = toDetailViewModel(detail);
    } catch (e) {
      error.value = extractErrorMessage(e, "Gagal memuat detail seniman");
      artist.value = null;
    } finally {
      loading.value = false;
    }
  }

  watch(
    slug,
    (value) => {
      if (value) void load(value);
      else artist.value = null;
    },
    { immediate: true },
  );

  return {
    artist,
    loading,
    error,
    reload: () => slug.value && load(slug.value),
  };
}
