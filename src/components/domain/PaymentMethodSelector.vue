<script setup lang="ts">
import type { PaymentMethod } from "@/types/rental";

interface Props {
  methods: PaymentMethod[];
  title?: string;
  subtitle?: string;
}

withDefaults(defineProps<Props>(), {
  title: "",
  subtitle: "",
});

const modelValue = defineModel<string | null>({ default: null });
</script>

<template>
  <section class="rent-card-section">
    <div v-if="title || subtitle" class="rent-section-header">
      <div class="rent-section-title-wrap">
        <h2 v-if="title">
          <i class="ri-bank-card-line" />
          <span>{{ title }}</span>
        </h2>
        <span v-if="subtitle" class="rent-section-subtitle">{{ subtitle }}</span>
      </div>
    </div>

    <div id="paymentGrid" class="payment-methods-grid">
      <button
        v-for="method in methods"
        :key="method.id"
        type="button"
        class="payment-method-card"
        :class="{ active: modelValue === method.id }"
        @click="modelValue = method.id"
      >
        <div class="payment-method-icon">
          <i :class="method.type === 'qris' ? 'ri-qr-code-line' : 'ri-bank-line'" />
        </div>
        <div class="payment-method-info">
          <span class="payment-method-name">{{ method.label }}</span>
          <span class="payment-method-desc">{{ method.bankName ?? method.type }}</span>
        </div>
      </button>
    </div>
  </section>
</template>
