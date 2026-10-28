<script setup lang="ts">
import { computed, ref } from "vue";
import type { SponsorCard } from "@/types/sponsor";
import { useI18n } from "@/composables/useI18n";
import HomeSectionHeader from "@/components/home/HomeSectionHeader.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";

interface Props {
  sponsors: SponsorCard[];
  loading?: boolean;
  error?: string | null;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  error: null,
});

const emit = defineEmits<{
  retry: [];
}>();

const { t } = useI18n();
const failedImages = ref<Set<string>>(new Set());

function onImageError(id: string) {
  failedImages.value.add(id);
}

/**
 * Repeat the sponsor items so that even with few sponsors (e.g. 1 or 2),
 * the marquee animation loops continuously and smoothly across mobile/desktop screen widths.
 */
const repeatedList = computed(() => {
  const list = props.sponsors;
  if (!list.length) return [];
  const targetMin = 8;
  const repeatCount = Math.max(1, Math.ceil(targetMin / list.length));
  const result: SponsorCard[] = [];
  for (let i = 0; i < repeatCount; i++) {
    result.push(...list);
  }
  return result;
});
</script>

<template>
  <section class="sponsor-slider-section" :aria-label="t('home.section.sponsorsAria')">
    <HomeSectionHeader
      :title="t('home.section.sponsors')"
      :badge="t('home.section.sponsorsBadge')"
      :subtitle="t('home.section.sponsors.subtittle')"
      class="mb-3"
    />

    <BaseLoadingState v-if="loading" variant="inline" :message="t('home.loadingSection')" />
    <BaseErrorState v-else-if="error" :message="error" compact @retry="emit('retry')" />

    <div v-else-if="sponsors.length" class="sponsor-slider-wrapper">
      <div class="sponsor-marquee-container">
        <div class="sponsor-marquee-track">
          <div class="sponsor-marquee-group">
            <component
              :is="item.websiteUrl ? 'a' : 'div'"
              v-for="(item, idx) in repeatedList"
              :key="`sp-1-${item.id}-${idx}`"
              :href="item.websiteUrl || undefined"
              :target="item.websiteUrl ? '_blank' : undefined"
              :rel="item.websiteUrl ? 'noopener noreferrer' : undefined"
              class="sponsor-item"
              :title="item.name"
            >
              <div class="sponsor-circle">
                <img
                  v-if="item.logoUrl && !failedImages.has(item.id)"
                  :src="item.logoUrl"
                  :alt="item.name"
                  class="sponsor-img"
                  loading="lazy"
                  @error="onImageError(item.id)"
                />
                <span v-else class="sponsor-fallback">
                  {{ item.name.charAt(0).toUpperCase() }}
                </span>
              </div>
              <span class="sponsor-name">{{ item.name }}</span>
            </component>
          </div>

          <div class="sponsor-marquee-group" aria-hidden="true">
            <component
              :is="item.websiteUrl ? 'a' : 'div'"
              v-for="(item, idx) in repeatedList"
              :key="`sp-2-${item.id}-${idx}`"
              :href="item.websiteUrl || undefined"
              :target="item.websiteUrl ? '_blank' : undefined"
              :rel="item.websiteUrl ? 'noopener noreferrer' : undefined"
              tabindex="-1"
              class="sponsor-item"
              :title="item.name"
            >
              <div class="sponsor-circle">
                <img
                  v-if="item.logoUrl && !failedImages.has(item.id)"
                  :src="item.logoUrl"
                  :alt="item.name"
                  class="sponsor-img"
                  loading="lazy"
                  @error="onImageError(item.id)"
                />
                <span v-else class="sponsor-fallback">
                  {{ item.name.charAt(0).toUpperCase() }}
                </span>
              </div>
              <span class="sponsor-name">{{ item.name }}</span>
            </component>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sponsor-slider-section {
  position: relative;
  width: 100%;
}

:deep(.sponsor-section-header) {
  margin-bottom: 10px;
}

.sponsor-slider-wrapper {
  position: relative;
  width: calc(100% + 40px);
  margin-left: -20px;
  margin-right: -20px;
  overflow: hidden;
}

.sponsor-marquee-container {
  position: relative;
  width: 100%;
  overflow: hidden;
  mask-image: linear-gradient(
    to right,
    transparent 0px,
    black 16px,
    black calc(100% - 24px),
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to right,
    transparent 0px,
    black 16px,
    black calc(100% - 24px),
    transparent 100%
  );
  padding: 4px 0 6px;
}

.sponsor-marquee-track {
  display: flex;
  width: max-content;
  padding-left: 20px;
  gap: 20px;
  animation: sponsor-scroll 24s linear infinite;
  will-change: transform;
}

.sponsor-marquee-container:hover .sponsor-marquee-track,
.sponsor-marquee-container:focus-within .sponsor-marquee-track {
  animation-play-state: paused;
}

.sponsor-marquee-group {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  flex-shrink: 0;
}

.sponsor-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 80px;
  flex-shrink: 0;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition: transform var(--transition-fast, 0.2s ease);
}

.sponsor-item:hover {
  transform: translateY(-2px);
}

.sponsor-circle {
  width: 80px;
  height: 80px;
  border-radius: 15px;
  background: transparent;
  box-shadow: none;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
  padding: 5px;
  box-sizing: border-box;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.sponsor-item:hover .sponsor-circle {
  border-color: var(--accent-sage, #52b788);
  box-shadow: 0 0 12px rgba(82, 183, 136, 0.35);
  transform: scale(1.05);
}

.sponsor-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 50%;
  display: block;
}

.sponsor-fallback {
  font-size: 14px;
  font-weight: 700;
  color: #1a202c;
  line-height: 1;
  text-transform: uppercase;
}

.sponsor-name {
  font-size: 10px;
  font-weight: 500;
  color: var(--text-secondary, #94a3b8);
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.2;
}

@keyframes sponsor-scroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sponsor-marquee-track {
    animation: none;
    overflow-x: auto;
    width: 100%;
  }
}
</style>
