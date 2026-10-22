<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import type { ToastItem } from "@/types/toast";

const props = defineProps<{
  toast: ToastItem;
}>();

const emit = defineEmits<{
  (e: "dismiss", id: string): void;
}>();

const isPaused = ref(false);
const remaining = ref(props.toast.duration);
let startTime = Date.now();
let timer: ReturnType<typeof setTimeout> | null = null;

function startTimer() {
  if (props.toast.duration <= 0) return;
  startTime = Date.now();
  timer = setTimeout(() => {
    emit("dismiss", props.toast.id);
  }, remaining.value);
}

function clearExistingTimer() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}

function pauseTimer() {
  if (props.toast.duration <= 0) return;
  isPaused.value = true;
  clearExistingTimer();
  const elapsed = Date.now() - startTime;
  remaining.value = Math.max(0, remaining.value - elapsed);
}

function resumeTimer() {
  if (props.toast.duration <= 0 || remaining.value <= 0) return;
  isPaused.value = false;
  startTimer();
}

onMounted(() => {
  startTimer();
});

onUnmounted(() => {
  clearExistingTimer();
});

const config = computed(() => {
  switch (props.toast.type) {
    case "success":
      return {
        icon: "ri-checkbox-circle-fill",
        borderColor: "rgba(82, 183, 136, 0.4)",
        glowColor: "rgba(82, 183, 136, 0.18)",
        accentColor: "#52b788",
        badgeBg: "rgba(82, 183, 136, 0.12)",
        actionBtnBg: "bg-[#52b788] hover:bg-[#40916c] text-[#07090e]",
        defaultTitle: "Berhasil",
      };
    case "error":
      return {
        icon: "ri-error-warning-fill",
        borderColor: "rgba(231, 111, 81, 0.45)",
        glowColor: "rgba(231, 111, 81, 0.22)",
        accentColor: "#e76f51",
        badgeBg: "rgba(231, 111, 81, 0.14)",
        actionBtnBg: "bg-[#e76f51] hover:bg-[#d65134] text-white",
        defaultTitle: "Terjadi Kesalahan",
      };
    case "warning":
      return {
        icon: "ri-alert-fill",
        borderColor: "rgba(244, 162, 97, 0.45)",
        glowColor: "rgba(244, 162, 97, 0.2)",
        accentColor: "#f4a261",
        badgeBg: "rgba(244, 162, 97, 0.14)",
        actionBtnBg: "bg-[#f4a261] hover:bg-[#e78b40] text-[#07090e]",
        defaultTitle: "Perhatian",
      };
    case "info":
    default:
      return {
        icon: "ri-information-fill",
        borderColor: "rgba(112, 214, 255, 0.4)",
        glowColor: "rgba(112, 214, 255, 0.18)",
        accentColor: "#70d6ff",
        badgeBg: "rgba(112, 214, 255, 0.12)",
        actionBtnBg: "bg-[#70d6ff] hover:bg-[#4cc5f5] text-[#07090e]",
        defaultTitle: "Informasi",
      };
  }
});

async function handleActionClick() {
  if (props.toast.action?.onClick) {
    try {
      await props.toast.action.onClick();
    } finally {
      emit("dismiss", props.toast.id);
    }
  }
}
</script>

<template>
  <div
    class="pointer-events-auto relative w-full overflow-hidden rounded-2xl border p-4 shadow-2xl transition-all duration-200"
    :style="{
      backgroundColor: 'rgba(11, 15, 23, 0.94)',
      borderColor: config.borderColor,
      boxShadow: `0 14px 38px -6px rgba(0, 0, 0, 0.7), 0 0 24px -4px ${config.glowColor}`,
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
    }"
    role="alert"
    aria-live="polite"
    @mouseenter="pauseTimer"
    @mouseleave="resumeTimer"
  >
    <div class="flex items-start gap-3.5">
      <div
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
        :style="{ backgroundColor: config.badgeBg, color: config.accentColor }"
      >
        <i :class="config.icon" class="text-xl" />
      </div>

      <!-- Content -->
      <div class="min-w-0 flex-1 pt-0.5">
        <h4
          v-if="toast.title || toast.type !== 'info'"
          class="text-sm font-semibold tracking-tight text-[#f8fafc]"
        >
          {{ toast.title || config.defaultTitle }}
        </h4>
        <p
          class="text-xs leading-relaxed text-[#cbd5e1]"
          :class="{ 'mt-1': toast.title || toast.type !== 'info' }"
        >
          {{ toast.message }}
        </p>

        <!-- Optional Action CTA button -->
        <div v-if="toast.action" class="mt-3 flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-md transition active:scale-95"
            :class="config.actionBtnBg"
            @click.stop="handleActionClick"
          >
            <span>{{ toast.action.label }}</span>
            <i class="ri-arrow-right-line text-[11px]" />
          </button>
        </div>
      </div>

      <!-- Close / Dismiss Button -->
      <button
        v-if="toast.dismissible"
        type="button"
        class="shrink-0 rounded-lg p-1 text-[#94a3b8] transition hover:bg-white/10 hover:text-white"
        aria-label="Tutup notifikasi"
        @click.stop="emit('dismiss', toast.id)"
      >
        <i class="ri-close-line text-lg" />
      </button>
    </div>

    <!-- Duration progress bar at the bottom -->
    <div
      v-if="toast.duration > 0"
      class="absolute bottom-0 left-0 h-[2.5px] w-full overflow-hidden bg-white/5"
    >
      <div
        class="h-full transition-all"
        :style="{
          backgroundColor: config.accentColor,
          width: '100%',
          animation: `toast-progress ${toast.duration}ms linear forwards`,
          animationPlayState: isPaused ? 'paused' : 'running',
        }"
      />
    </div>
  </div>
</template>

<style scoped>
@keyframes toast-progress {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}
</style>
