<script setup lang="ts">
import { useI18n } from "@/composables/useI18n";
import { useTextToSpeech } from "@/composables/useTextToSpeech";

interface Props {
  text: string;
}
const props = defineProps<Props>();

const { t } = useI18n();
const tts = useTextToSpeech("id-ID");

function toggle() {
  if (!props.text) return;
  tts.toggle(props.text, "id-ID");
}
</script>

<template>
  <div class="glass-panel flex items-start gap-3 p-4">
    <button
      type="button"
      class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] transition hover:scale-105"
      :class="{ 'ring-2 ring-[var(--accent-sage)]': tts.isPlaying.value }"
      :aria-label="tts.isPlaying.value ? 'Jeda narasi' : tts.isPaused.value ? 'Lanjutkan narasi' : 'Putar narasi'"
      @click="toggle"
    >
      <i :class="tts.isPlaying.value ? 'ri-pause-fill' : 'ri-play-fill'" class="text-xl" />
    </button>
    <div class="flex-1">
      <div class="flex items-center justify-between">
        <p class="text-xs font-semibold uppercase text-[var(--accent-sage)]">{{ t("artworks.audio.narratorLabel") }}</p>
        <button
          v-if="tts.isSpeaking.value"
          type="button"
          class="text-[11px] text-[var(--text-muted)] hover:text-white transition underline"
          @click.stop="tts.stop()"
        >
          Hentikan
        </button>
      </div>
      <p class="mt-1 text-sm text-[var(--text-secondary)]">{{ text }}</p>
      <p v-if="tts.isPaused.value" class="mt-1 text-xs text-[var(--color-warning)]">
        Audio dijeda. Klik tombol play untuk melanjutkan.
      </p>
    </div>
  </div>
</template>
