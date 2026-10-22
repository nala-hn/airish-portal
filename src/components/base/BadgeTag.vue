<script setup lang="ts">
import { useI18n } from "@/composables/useI18n";

interface Props {
  status: "available" | "rented" | "on_hold" | "sold";
}
defineProps<Props>();

const { t } = useI18n();
</script>

<template>
  <span :class="status === 'available' ? 'badge-available' : 'badge-rented'">
    {{
      status === "available"
        ? t("common.status.available")
        : status === "rented"
          ? t("common.status.rented")
          : status === "sold"
            ? t("common.status.sold")
            : t("common.status.onHold")
    }}
  </span>
</template>
