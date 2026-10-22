<script setup lang="ts">
import { ref, computed } from "vue";
import { partnershipService } from "@/services/partnership.service";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label: string;
    hint?: string;
    accept?: string;
    variant?: "image" | "document";
    required?: boolean;
    maxSizeMb?: number;
    recommendedSize?: string;
  }>(),
  {
    variant: "image",
    maxSizeMb: 10,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", url: string): void;
}>();

const inputRef = ref<HTMLInputElement | null>(null);
const uploading = ref(false);
const errorMessage = ref("");
const localFileName = ref("");
const localFileSize = ref("");

function triggerClick() {
  if (uploading.value) return;
  inputRef.value?.click();
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

async function handleFile(file: File) {
  errorMessage.value = "";
  if (file.size > props.maxSizeMb * 1024 * 1024) {
    errorMessage.value = `Ukuran file melebihi batas maksimal (${props.maxSizeMb} MB).`;
    return;
  }

  localFileName.value = file.name;
  localFileSize.value = formatBytes(file.size);
  uploading.value = true;

  try {
    const res = await partnershipService.uploadMaterial(file);
    emit("update:modelValue", res.url);
  } catch (e: any) {
    errorMessage.value = e.response?.data?.message || e.message || "Gagal mengunggah berkas ke Object Storage.";
  } finally {
    uploading.value = false;
  }
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    void handleFile(file);
  }
  // reset input so the same file can be re-selected if needed
  target.value = "";
}

function handleDrop(e: DragEvent) {
  e.preventDefault();
  const file = e.dataTransfer?.files?.[0];
  if (file) {
    void handleFile(file);
  }
}

function removeFile() {
  emit("update:modelValue", "");
  localFileName.value = "";
  localFileSize.value = "";
  errorMessage.value = "";
}

const isImage = computed(() => props.variant === "image");
</script>

<template>
  <div class="rent-input-group w-full">
    <div class="flex items-center justify-between">
      <label class="rent-input-label">
        <i :class="isImage ? 'ri-image-add-line' : 'ri-file-upload-line'" class="text-[var(--accent-sage)]" />
        <span>{{ label }}</span>
        <span v-if="required" class="text-rose-400 font-bold ml-0.5">*</span>
      </label>
      <span v-if="recommendedSize" class="text-[11px] text-[var(--accent-sage)] font-mono">
        {{ recommendedSize }}
      </span>
    </div>

    <input
      ref="inputRef"
      type="file"
      class="hidden"
      :accept="accept"
      @change="onFileChange"
    />

    <div
      v-if="modelValue && isImage"
      class="relative w-full rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-sunken)] p-2 group"
    >
      <div class="relative h-44 w-full rounded-lg overflow-hidden bg-black/40 flex items-center justify-center">
        <img
          :src="modelValue"
          alt="Preview"
          class="w-full h-full object-contain"
        />
        <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg bg-[var(--accent-sage)] text-white text-xs font-semibold flex items-center gap-1.5 hover:opacity-90"
            @click="triggerClick"
          >
            <i class="ri-refresh-line" /> Ganti Gambar
          </button>
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg bg-rose-500/80 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-rose-600"
            @click="removeFile"
          >
            <i class="ri-delete-bin-line" /> Hapus
          </button>
        </div>
      </div>
      <div class="mt-2 px-1 flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span class="truncate max-w-[70%] font-mono text-[11px] text-[var(--text-secondary)]">
          {{ localFileName || 'Berkas banner tersimpan di Object Storage' }}
        </span>
        <span class="text-emerald-400 flex items-center gap-1 text-[11px]">
          <i class="ri-checkbox-circle-fill" /> Terunggah
        </span>
      </div>
    </div>

    <div
      v-else-if="modelValue && !isImage"
      class="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-sunken)] p-3 flex items-center justify-between gap-3"
    >
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <div class="w-10 h-10 rounded-lg bg-[var(--accent-sage)]/15 text-[var(--accent-sage)] flex items-center justify-center text-xl shrink-0">
          <i class="ri-file-text-line" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold text-[var(--text-primary)] truncate font-mono">
            {{ localFileName || 'Dokumen Naskah Artikel' }}
          </p>
          <div class="flex items-center gap-2 mt-0.5 text-[11px] text-[var(--text-muted)]">
            <span v-if="localFileSize">{{ localFileSize }}</span>
            <span class="text-emerald-400 flex items-center gap-0.5">
              <i class="ri-checkbox-circle-fill" /> Tersimpan di Storage
            </span>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          class="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[var(--text-secondary)] hover:text-white transition-colors"
          title="Ganti Berkas"
          @click="triggerClick"
        >
          <i class="ri-refresh-line text-sm" />
        </button>
        <button
          type="button"
          class="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
          title="Hapus Berkas"
          @click="removeFile"
        >
          <i class="ri-delete-bin-line text-sm" />
        </button>
      </div>
    </div>

    <div
      v-else-if="uploading"
      class="w-full py-8 px-4 rounded-xl border border-dashed border-[var(--accent-sage)]/60 bg-[var(--accent-sage)]/5 flex flex-col items-center justify-center gap-2 text-center"
    >
      <i class="ri-loader-4-line text-2xl text-[var(--accent-sage)] animate-spin" />
      <span class="text-xs font-semibold text-[var(--text-primary)]">Mengunggah ke Object Storage...</span>
      <span class="text-[11px] text-[var(--text-muted)] font-mono">{{ localFileName }}</span>
    </div>

    <div
      v-else
      class="upload-dropzone w-full py-6 px-4 rounded-xl border border-dashed border-[var(--border-subtle)] hover:border-[var(--accent-sage)]/50 bg-[var(--surface-sunken)]/50 hover:bg-[var(--surface-sunken)] transition-all cursor-pointer flex flex-col items-center justify-center gap-2 text-center group"
      @click="triggerClick"
      @dragover.prevent
      @drop="handleDrop"
    >
      <div class="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-[var(--accent-sage)]/15 text-[var(--text-muted)] group-hover:text-[var(--accent-sage)] flex items-center justify-center text-xl transition-colors">
        <i :class="isImage ? 'ri-image-add-line' : 'ri-upload-cloud-2-line'" />
      </div>

      <div>
        <p class="text-xs font-semibold text-[var(--text-primary)]">
          Klik untuk memilih berkas <span class="text-[var(--text-muted)] font-normal">atau seret file ke sini</span>
        </p>
        <p class="text-[11px] text-[var(--text-muted)] mt-1">
          {{ hint || (isImage ? 'Format: JPG, PNG, WebP (Maks. ' + maxSizeMb + 'MB)' : 'Format: Word (.docx), PDF (Maks. ' + maxSizeMb + 'MB)') }}
        </p>
      </div>
    </div>

    <p v-if="errorMessage" class="text-xs text-rose-400 mt-1 flex items-center gap-1">
      <i class="ri-error-warning-line" /> {{ errorMessage }}
    </p>
  </div>
</template>

<style scoped>
.upload-dropzone {
  min-height: 110px;
}
</style>
