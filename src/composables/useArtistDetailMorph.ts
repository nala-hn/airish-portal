import { onMounted, onUnmounted, ref, type Ref } from "vue";
import { useRoute } from "vue-router";
import type { ArtistDetailOverlayExpose } from "@/components/domain/ArtistDetailOverlay.vue";
import type { ArtistPinSelectPayload } from "@/components/cards/ArtistPinCard.vue";

export function useArtistDetailMorph(overlayRef: Ref<ArtistDetailOverlayExpose | null>) {
  const route = useRoute();
  const isOverlayRoute = ref(false);

  function openDetail(payload: ArtistPinSelectPayload) {
    overlayRef.value?.openWithMorph(payload);
    isOverlayRoute.value = true;
    const url = `/artists?view=${encodeURIComponent(payload.artist.slug)}`;
    history.pushState({ artistOverlay: true, artistSlug: payload.artist.slug }, "", url);
  }

  function closeDetail(fromPopState = false) {
    overlayRef.value?.closeWithMorph(fromPopState);
    isOverlayRoute.value = false;
    if (fromPopState) return;
    if (history.state?.artistOverlay) {
      history.back();
      return;
    }
    if (route.query.view || route.query.id) {
      const url = new URL(window.location.href);
      url.searchParams.delete("view");
      url.searchParams.delete("id");
      history.replaceState(null, "", url.pathname);
    }
  }

  function onPopState() {
    if (overlayRef.value?.isOpen) {
      overlayRef.value.closeWithMorph(true);
      isOverlayRoute.value = false;
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape" && overlayRef.value?.isOpen) {
      closeDetail(false);
    }
  }

  function openFromQuery() {
    const slug = (route.query.view ?? route.query.id) as string | undefined;
    if (!slug || overlayRef.value?.isOpen) return;
    void overlayRef.value?.openWithEnterMorph(slug);
    isOverlayRoute.value = true;
  }

  onMounted(() => {
    window.addEventListener("popstate", onPopState);
    window.addEventListener("keydown", onKeyDown);
    openFromQuery();
  });

  onUnmounted(() => {
    window.removeEventListener("popstate", onPopState);
    window.removeEventListener("keydown", onKeyDown);
  });

  return { openDetail, closeDetail, isOverlayRoute };
}
