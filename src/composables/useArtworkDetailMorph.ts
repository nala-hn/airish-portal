import { onMounted, onUnmounted, ref, type Ref } from "vue";
import { useRoute } from "vue-router";
import type { ArtworkDetailOverlayExpose } from "@/components/artworks/ArtworkDetailOverlay.vue";
import type { GallerySelectPayload } from "@/components/artworks/GalleryDiscoverBatch.vue";
export function useArtworkDetailMorph(overlayRef: Ref<ArtworkDetailOverlayExpose | null>) {
  const route = useRoute();
  const isOverlayRoute = ref(false);

  function openDetail(payload: GallerySelectPayload) {
    overlayRef.value?.openWithMorph(payload);
    isOverlayRoute.value = true;
    const url = `/artworks?view=${encodeURIComponent(payload.artwork.slug)}`;
    history.pushState({ artworkOverlay: true, slug: payload.artwork.slug }, "", url);
  }

  function closeDetail(fromPopState = false) {
    overlayRef.value?.closeWithMorph(fromPopState);
    isOverlayRoute.value = false;
    if (!fromPopState && history.state?.artworkOverlay) {
      history.back();
    }
  }

  function onPopState() {
    if (overlayRef.value?.isOpen) {
      overlayRef.value.closeWithMorph(true);
      isOverlayRoute.value = false;
    }
  }

  function openFromQuerySlug() {
    const slug = route.query.view as string | undefined;
    if (!slug || overlayRef.value?.isOpen) return;
    overlayRef.value?.openWithoutMorph(slug);
    isOverlayRoute.value = true;
  }

  onMounted(() => {
    window.addEventListener("popstate", onPopState);
    openFromQuerySlug();
  });

  onUnmounted(() => window.removeEventListener("popstate", onPopState));

  return { openDetail, closeDetail, isOverlayRoute };
}
