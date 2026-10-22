<script setup lang="ts">
interface Props {
  variant?: "primary" | "secondary" | "dark" | "ghost";
  type?: "button" | "submit";
  loading?: boolean;
  block?: boolean;
}
const props = withDefaults(defineProps<Props>(), {
  variant: "primary",
  type: "button",
  loading: false,
  block: false,
});

const classes: Record<string, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  dark: "btn-dark",
  ghost: "bg-transparent text-text-secondary hover:text-white",
};
</script>

<template>
  <button
    :type="props.type"
    :disabled="props.loading"
    class="inline-flex items-center justify-center gap-2 text-sm font-medium transition disabled:opacity-50"
    :class="[classes[props.variant], props.block ? 'w-full' : '']"
  >
    <i v-if="props.loading" class="ri-loader-4-line animate-spin" />
    <slot />
  </button>
</template>
