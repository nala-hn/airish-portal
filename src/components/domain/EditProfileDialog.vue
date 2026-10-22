<script setup lang="ts">
import { reactive, watch } from "vue";
import BaseDialog from "@/components/base/BaseDialog.vue";
import BaseInput from "@/components/base/BaseInput.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import type { UserProfile } from "@/data/mock";
import { useAuthStore } from "@/stores/auth.store";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
const open = defineModel<boolean>({ default: false });
const props = defineProps<{ mode?: "view" | "edit"; initialData: UserProfile }>();
const auth = useAuthStore();
const form = reactive<UserProfile>({ ...props.initialData });

watch(
  () => props.initialData,
  (d) => Object.assign(form, d),
  { deep: true },
);

function save() {
  auth.updateProfile({ ...form, bioKey: undefined, locationKey: undefined });
  open.value = false;
}
</script>

<template>
  <BaseDialog v-model="open" :title="mode === 'view' ? t('profile.dialog.viewTitle') : t('profile.dialog.editTitle')">
    <form class="flex flex-col gap-3" @submit.prevent="save">
      <div class="flex justify-center">
        <img :src="form.avatar" alt="" class="h-20 w-20 rounded-full object-cover ring-2 ring-[var(--accent-sage-soft)]" />
      </div>
      <BaseInput v-model="form.name" :label="t('profile.dialog.name')" :readonly="mode === 'view'" />
      <BaseInput v-model="form.email" :label="t('profile.dialog.email')" type="email" :readonly="mode === 'view'" />
      <BaseInput v-model="form.phone" :label="t('profile.dialog.whatsapp')" :readonly="mode === 'view'" />
      <BaseInput v-model="form.location" :label="t('profile.dialog.location')" :readonly="mode === 'view'" />
      <label class="flex flex-col gap-1">
        <span class="text-xs text-[var(--text-secondary)]">{{ t("profile.dialog.bio") }}</span>
        <textarea v-model="form.bio" rows="3" class="rounded-[var(--radius-sm)] border border-[var(--glass-border)] bg-[var(--glass-bg-subtle)] p-3 text-sm" :readonly="mode === 'view'" />
      </label>
      <BaseButton v-if="mode !== 'view'" type="submit" block>{{ t("profile.dialog.save") }}</BaseButton>
    </form>
  </BaseDialog>
</template>
