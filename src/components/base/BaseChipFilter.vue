<script setup lang="ts">
interface Chip {
  id: string;
  label: string;
}

interface Props {
  chips: Chip[];
  modelValue: string;
}
defineProps<Props>();
const emit = defineEmits<{ (e: "update:modelValue", v: string): void }>();
</script>

<template>
  <div class="section-scroll px-4">
    <button
      v-for="chip in chips"
      :key="chip.id"
      type="button"
      class="chip-btn"
      :class="{ active: modelValue === chip.id }"
      @click="emit('update:modelValue', chip.id)"
    >
      {{ chip.label }}
    </button>
  </div>
</template>
