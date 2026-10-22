<script setup lang="ts">
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import BaseInput from "@/components/base/BaseInput.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import WebGLGradientBg from "@/components/layout/WebGLGradientBg.vue";
import { authService } from "@/services/auth.service";
import { extractErrorMessage } from "@/lib/api-error";
import { useToast } from "@/composables/useToast";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const token = computed(() => String(route.query.token || ""));
const password = ref("");
const confirm = ref("");
const loading = ref(false);
const error = ref<string | null>(null);
const done = ref(false);

async function submit() {
  if (!token.value) {
    error.value = "Token reset tidak ditemukan atau link sudah kadaluarsa.";
    toast.error(error.value);
    return;
  }
  if (password.value.length < 8) {
    error.value = "Password minimal harus 8 karakter.";
    toast.error(error.value);
    return;
  }
  if (password.value !== confirm.value) {
    error.value = "Konfirmasi password tidak cocok.";
    toast.error(error.value);
    return;
  }

  loading.value = true;
  error.value = null;
  try {
    await authService.resetPassword({
      token: token.value,
      password: password.value,
    });
    done.value = true;
    toast.success("Password berhasil diperbarui!", { title: "Sukses" });
    setTimeout(() => router.replace("/login"), 1500);
  } catch (e) {
    const msg = extractErrorMessage(e, "Gagal mereset password");
    error.value = msg;
    toast.error(msg, { title: "Reset Gagal" });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="relative flex min-h-dvh flex-col">
    <WebGLGradientBg />
    <div class="relative z-10 flex flex-1 flex-col justify-center px-6">
      <div class="glass-panel mx-auto w-full max-w-sm p-6">
        <h1 class="text-xl font-bold">Reset Password</h1>
        <div v-if="error" class="mt-3 rounded-lg border border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 p-3 text-xs text-[var(--color-danger)]">
          {{ error }}
        </div>
        <div v-if="!done" class="mt-4">
          <form class="flex flex-col gap-4" @submit.prevent="submit">
            <BaseInput v-model="password" label="Password Baru" type="password" required />
            <BaseInput v-model="confirm" label="Konfirmasi Password" type="password" required />
            <BaseButton type="submit" :loading="loading" :disabled="loading" block>Simpan Password</BaseButton>
          </form>
        </div>
        <div v-else class="mt-4 text-center">
          <p class="text-sm text-[var(--accent-sage)]">Password berhasil diperbarui!</p>
        </div>
      </div>
    </div>
  </div>
</template>
