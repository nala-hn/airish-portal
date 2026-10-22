<script setup lang="ts">
import { ref } from "vue";

interface Props {
  modelValue: string;
  label?: string;
  type?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  readonly?: boolean;
}
const props = withDefaults(defineProps<Props>(), { type: "text" });
const emit = defineEmits<{ (e: "update:modelValue", v: string): void }>();

const showPassword = ref(false);
const inputType = () => (props.type === "password" && showPassword.value ? "text" : props.type);
</script>

<template>
  <label class="flex flex-col gap-1.5">
    <span v-if="label" class="text-xs font-medium text-[var(--text-secondary)]">
      {{ label }}<span v-if="required" class="text-[var(--accent-sage)]"> *</span>
    </span>
    <div class="relative">
      <input
        :type="inputType()"
        :value="modelValue"
        :placeholder="placeholder"
        class="w-full rounded-[var(--radius-sm)] border border-[var(--glass-border)] bg-[var(--glass-bg-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-sage)] focus:outline-none"
        :readonly="readonly"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <button
        v-if="type === 'password'"
        type="button"
        class="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
        @click="showPassword = !showPassword"
      >
        <i :class="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'" />
      </button>
    </div>
    <span v-if="error" class="text-xs text-[var(--color-danger)]">{{ error }}</span>
  </label>
</template>
