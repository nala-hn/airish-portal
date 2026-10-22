<script setup lang="ts">
import type { Artist } from "@/data/mock";

interface Props {
  artist: Artist;
  compact?: boolean;
}
defineProps<Props>();
const emit = defineEmits<{ (e: "select", id: string): void }>();
</script>

<template>
  <button
    type="button"
    class="glass-panel flex shrink-0 flex-col items-center gap-2 p-3 text-center transition hover:glass-panel-active"
    :class="compact ? 'w-24' : 'w-full'"
    @click="emit('select', artist.id)"
  >
    <img :src="artist.avatar" :alt="artist.name" class="h-16 w-16 rounded-full object-cover ring-2 ring-[var(--accent-sage-soft)]" />
    <span class="line-clamp-2 text-xs font-medium">{{ artist.name }}</span>
    <span v-if="!compact" class="line-clamp-1 text-[10px] text-[var(--text-muted)]">{{ artist.diagnosisLabel }}</span>
  </button>
</template>
