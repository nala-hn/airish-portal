import { computed, ref } from "vue";
import { apiClient } from "@/lib/api-client";
import { articleService } from "@/services/article.service";
import { artworkService } from "@/services/artwork.service";
import { unwrapArray } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { toLiterasiCard } from "@/mappers/article.mapper";
import {
  homeCardToGalleryCard,
  toGalleryCard,
  toHomeArtworkCard,
  toSliderArtwork,
} from "@/mappers/artwork.mapper";
import type { ArticleListItem } from "@/types/article";
import type { ArtworkListItem, GalleryArtworkCard } from "@/types/artwork";
import { useI18n } from "@/composables/useI18n";
import {
  stageColorMap,
  type SliderArtwork,
  type HomeArtworkCard,
  type HomeLiterasiCard,
} from "@/data/mock-home";

interface PortalSectionPayload {
  item_type: string;
  items: { entity_id: string | null; sort_order: number; metadata?: { stage_color?: string; banner_url?: string } }[];
}

export function usePortalCuration() {
  const { locale } = useI18n();
  const loaded = ref(false);
  const useApi = ref(false);
  const portalError = ref<string | null>(null);

  const spotlight = ref<SliderArtwork[]>([]);
  const spotlightLoading = ref(false);
  const spotlightError = ref<string | null>(null);

  const newArt = ref<HomeArtworkCard[]>([]);
  const newArtLoading = ref(false);
  const newArtError = ref<string | null>(null);

  const foundHaven = ref<HomeArtworkCard[]>([]);
  const foundHavenLoading = ref(false);
  const foundHavenError = ref<string | null>(null);

  const bento = ref<HomeArtworkCard[]>([]);
  const bentoLoading = ref(false);
  const bentoError = ref<string | null>(null);

  const literasi = ref<HomeLiterasiCard[]>([]);
  const literasiLoading = ref(false);
  const literasiError = ref<string | null>(null);

  const colors = ref({ ...stageColorMap });

  const artworkById = new Map<string, GalleryArtworkCard>();
  let sectionIds: Record<string, string[]> = {};

  const spotlightEmpty = computed(
    () => useApi.value && !spotlightLoading.value && !spotlightError.value && spotlight.value.length === 0,
  );
  const newArtEmpty = computed(
    () => useApi.value && !newArtLoading.value && !newArtError.value && newArt.value.length === 0,
  );
  const foundHavenEmpty = computed(
    () => useApi.value && !foundHavenLoading.value && !foundHavenError.value && foundHaven.value.length === 0,
  );
  const bentoEmpty = computed(
    () => useApi.value && !bentoLoading.value && !bentoError.value && bento.value.length === 0,
  );
  const literasiEmpty = computed(
    () => useApi.value && !literasiLoading.value && !literasiError.value && literasi.value.length === 0,
  );

  function cacheArtworks(items: ArtworkListItem[]) {
    items.forEach((item, index) => {
      artworkById.set(item.id, toGalleryCard(item, index));
    });
  }

  async function loadArtworkSection<T>(
    ids: string[],
    mapItems: (items: ArtworkListItem[]) => T[],
    setItems: (items: T[]) => void,
    setLoading: (v: boolean) => void,
    setError: (v: string | null) => void,
  ) {
    if (!ids.length) {
      setItems([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await artworkService.listByIds(ids);
      const apiItems = unwrapArray<ArtworkListItem>(response).filter((item) => item.status !== "sold");
      cacheArtworks(apiItems);
      setItems(mapItems(apiItems));
    } catch (e) {
      setError(extractErrorMessage(e, "Gagal memuat karya kurasi"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadLiterasiSection(ids: string[]) {
    if (!ids.length) {
      literasi.value = [];
      literasiError.value = null;
      return;
    }

    literasiLoading.value = true;
    literasiError.value = null;
    try {
      const response = await articleService.listByIds(ids);
      const items = unwrapArray<ArticleListItem>(response).map((item) => toLiterasiCard(item, locale.value));
      literasi.value = items;
    } catch (e) {
      literasiError.value = extractErrorMessage(e, "Gagal memuat literasi");
      literasi.value = [];
    } finally {
      literasiLoading.value = false;
    }
  }

  async function loadAllSections() {
    const ids = (key: string) => sectionIds[key] ?? [];

    await Promise.all([
      loadArtworkSection(
        ids("home_spotlight"),
        (items) => items.map(toSliderArtwork),
        (v) => { spotlight.value = v; },
        (v) => { spotlightLoading.value = v; },
        (v) => { spotlightError.value = v; },
      ),
      loadArtworkSection(
        ids("home_new_artwork"),
        (items) => items.map((item) => toHomeArtworkCard(item)),
        (v) => { newArt.value = v; },
        (v) => { newArtLoading.value = v; },
        (v) => { newArtError.value = v; },
      ),
      loadArtworkSection(
        ids("home_found_haven"),
        (items) => items.map((item) => toHomeArtworkCard(item)),
        (v) => { foundHaven.value = v; },
        (v) => { foundHavenLoading.value = v; },
        (v) => { foundHavenError.value = v; },
      ),
      loadArtworkSection(
        ids("home_bento_discover"),
        (items) => items.map((item, index) => toHomeArtworkCard(item, index, true)),
        (v) => { bento.value = v; },
        (v) => { bentoLoading.value = v; },
        (v) => { bentoError.value = v; },
      ),
      loadLiterasiSection(ids("home_literasi")),
    ]);
  }

  async function init() {
    loaded.value = false;
    portalError.value = null;
    artworkById.clear();
    spotlight.value = [];
    newArt.value = [];
    foundHaven.value = [];
    bento.value = [];
    literasi.value = [];

    try {
      const { data } = await apiClient.get<{ data: Record<string, PortalSectionPayload> }>("/portal-sections");
      const sections = data.data;
      useApi.value = true;

      sectionIds = {
        home_spotlight: (sections.home_spotlight?.items ?? [])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((i) => i.entity_id)
          .filter(Boolean) as string[],
        home_new_artwork: (sections.home_new_artwork?.items ?? [])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((i) => i.entity_id)
          .filter(Boolean) as string[],
        home_found_haven: (sections.home_found_haven?.items ?? [])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((i) => i.entity_id)
          .filter(Boolean) as string[],
        home_bento_discover: (sections.home_bento_discover?.items ?? [])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((i) => i.entity_id)
          .filter(Boolean) as string[],
        home_literasi: (sections.home_literasi?.items ?? [])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((i) => i.entity_id)
          .filter(Boolean) as string[],
      };

      const nextColors = { ...stageColorMap };
      for (const item of sections.home_spotlight?.items ?? []) {
        if (item.entity_id && item.metadata?.stage_color && nextColors[item.entity_id]) {
          nextColors[item.entity_id] = {
            ...nextColors[item.entity_id]!,
            primary: item.metadata.stage_color,
          };
        }
      }
      colors.value = nextColors;

      await loadAllSections();
    } catch (e) {
      useApi.value = false;
      portalError.value = extractErrorMessage(e, "Gagal memuat kurasi portal");
    } finally {
      loaded.value = true;
    }
  }

  function getArtworkCardById(id: string): GalleryArtworkCard | undefined {
    const cached = artworkById.get(id);
    if (cached) return cached;

    const homeCard =
      newArt.value.find((c) => c.id === id) ??
      foundHaven.value.find((c) => c.id === id) ??
      bento.value.find((c) => c.id === id);
    if (homeCard) return homeCardToGalleryCard(homeCard);

    const slider = spotlight.value.find((c) => c.id === id);
    if (slider) {
      return homeCardToGalleryCard({
        id: slider.id,
        slug: slider.slug,
        title: slider.title,
        artistName: slider.artistName,
        artistAvatar: slider.artistAvatar,
        status: slider.status,
        image: slider.image,
      });
    }

    return undefined;
  }

  return {
    loaded,
    useApi,
    portalError,
    reloadAll: init,
    reloadSpotlight: () => loadArtworkSection(
      sectionIds.home_spotlight ?? [],
      (items) => items.map(toSliderArtwork),
      (v) => { spotlight.value = v; },
      (v) => { spotlightLoading.value = v; },
      (v) => { spotlightError.value = v; },
    ),
    reloadNewArt: () => loadArtworkSection(
      sectionIds.home_new_artwork ?? [],
      (items) => items.map((item) => toHomeArtworkCard(item)),
      (v) => { newArt.value = v; },
      (v) => { newArtLoading.value = v; },
      (v) => { newArtError.value = v; },
    ),
    reloadFoundHaven: () => loadArtworkSection(
      sectionIds.home_found_haven ?? [],
      (items) => items.map((item) => toHomeArtworkCard(item)),
      (v) => { foundHaven.value = v; },
      (v) => { foundHavenLoading.value = v; },
      (v) => { foundHavenError.value = v; },
    ),
    reloadBento: () => loadArtworkSection(
      sectionIds.home_bento_discover ?? [],
      (items) => items.map((item, index) => toHomeArtworkCard(item, index, true)),
      (v) => { bento.value = v; },
      (v) => { bentoLoading.value = v; },
      (v) => { bentoError.value = v; },
    ),
    reloadLiterasi: () => loadLiterasiSection(sectionIds.home_literasi ?? []),
    spotlight,
    spotlightLoading,
    spotlightError,
    spotlightEmpty,
    newArt,
    newArtLoading,
    newArtError,
    newArtEmpty,
    foundHaven,
    foundHavenLoading,
    foundHavenError,
    foundHavenEmpty,
    bento,
    bentoLoading,
    bentoError,
    bentoEmpty,
    literasi,
    literasiLoading,
    literasiError,
    literasiEmpty,
    colors,
    getArtworkCardById,
    init,
  };
}
