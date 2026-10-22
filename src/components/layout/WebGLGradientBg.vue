<script setup lang="ts">
import { ref } from "vue";
import { useWebGLPosterGradient } from "@/composables/useWebGLPosterGradient";
import { useReducedMotion } from "@/composables/useA11ySettings";

const props = withDefaults(defineProps<{ pageRef?: HTMLElement | null }>(), {});

const canvas = ref<HTMLCanvasElement | null>(null);
const pageEl = ref<HTMLElement | null>(null);

const reducedMotion = useReducedMotion();
useWebGLPosterGradient(canvas, pageEl, reducedMotion);

defineExpose({ pageEl });
</script>

<template>
  <canvas
    ref="canvas"
    id="glCanvas"
    class="gradient-canvas"
    aria-hidden="true"
  />
</template>
