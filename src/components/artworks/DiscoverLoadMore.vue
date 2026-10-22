<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useI18n } from "@/composables/useI18n";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";

const props = defineProps<{
  loading?: boolean;
  hasNext?: boolean;
}>();

const emit = defineEmits<{ "load-more": [] }>();

const { t } = useI18n();
const sentinelRef = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting && props.hasNext && !props.loading) {
        emit("load-more");
      }
    },
    { rootMargin: "120px" },
  );
  if (sentinelRef.value) observer.observe(sentinelRef.value);
});

onUnmounted(() => {
  observer?.disconnect();
});
</script>

<template>
  <div
    v-if="hasNext || loading"
    ref="sentinelRef"
    class="discover-loadmore-wrap"
    aria-live="polite"
  >
    <BaseLoadingState v-if="loading" variant="inline" :message="t('artworks.loadingAria')" />
    <span v-if="hasNext" class="loadmore-text">
      {{ t("artworks.loadMore") }}
      <span class="loadmore-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>
    </span>
  </div>
</template>
