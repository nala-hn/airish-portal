import { onMounted, onUnmounted, ref, type Ref } from "vue";
import { useRoute } from "vue-router";
import type { ArticleDetailOverlayExpose } from "@/components/articles/ArticleDetailOverlay.vue";
import type { ArticleBentoSelectPayload } from "@/components/cards/ArticleBentoCard.vue";
import type { LiterasiSelectPayload } from "@/components/home/NewArtworkRow.vue";

export type ArticleSelectPayload =
  | ArticleBentoSelectPayload
  | (LiterasiSelectPayload & { article: ArticleBentoSelectPayload["article"] });

export function useArticleDetailMorph(overlayRef: Ref<ArticleDetailOverlayExpose | null>) {
  const route = useRoute();
  const isOverlayRoute = ref(false);

  function openDetail(payload: ArticleBentoSelectPayload) {
    overlayRef.value?.openWithMorph(payload);
    isOverlayRoute.value = true;
    const url = `/articles?view=${encodeURIComponent(payload.article.slug)}`;
    history.pushState({ articleOverlay: true, slug: payload.article.slug }, "", url);
  }

  function closeDetail(fromPopState = false) {
    overlayRef.value?.closeWithMorph(fromPopState);
    isOverlayRoute.value = false;
    if (fromPopState) return;
    if (history.state?.articleOverlay) {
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
    const slugOrId = (route.query.view ?? route.query.id) as string | undefined;
    if (!slugOrId || overlayRef.value?.isOpen) return;
    overlayRef.value?.openWithoutMorph(slugOrId);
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
