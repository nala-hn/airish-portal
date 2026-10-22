<script setup lang="ts">
import { ref } from "vue";
import AppLogo from "@/components/layout/AppLogo.vue";
import { useWebGLPosterGradient } from "@/composables/useWebGLPosterGradient";
import { useReducedMotion } from "@/composables/useA11ySettings";
import { authService } from "@/services/auth.service";
import { extractErrorMessage } from "@/lib/api-error";
import { useToast } from "@/composables/useToast";

const pageRef = ref<HTMLElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const reducedMotion = useReducedMotion();
useWebGLPosterGradient(canvasRef, pageRef, reducedMotion);

const email = ref("");
const sent = ref(false);
const loading = ref(false);
const error = ref<string | null>(null);
const toast = useToast();

async function submit() {
  if (!email.value.trim()) return;
  loading.value = true;
  error.value = null;
  try {
    await authService.forgotPassword(email.value.trim());
    sent.value = true;
    toast.success("Link reset berhasil dikirim", { title: "Email Terkirim" });
  } catch (e) {
    const msg = extractErrorMessage(e, "Gagal mengirim link reset password");
    error.value = msg;
    toast.error(msg, { title: "Gagal Kirim" });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div ref="pageRef" class="login-page">
    <Teleport to="body">
      <canvas ref="canvasRef" id="glCanvas" class="gradient-canvas" aria-hidden="true" />
    </Teleport>

    <div class="poster-viewport">
      <main class="login-stage-center">
        <div class="login-card">
          <div class="login-logo-wrap">
            <AppLogo class="login-logo-link" />
          </div>

          <div class="login-brand-header">
            <h1 class="login-title">Lupa Password</h1>
            <p class="login-subtitle">Masukkan email akun kamu dan kami akan mengirimkan link untuk mereset password.</p>
          </div>

          <div v-if="error" class="forgot-error" role="alert">
            <i class="ri-error-warning-line" /> {{ error }}
          </div>

          <form v-if="!sent" class="login-form" @submit.prevent="submit">
            <div class="form-group">
              <label for="forgotEmail" class="form-label">Email</label>
              <div class="input-icon-wrap">
                <i class="ri-mail-line input-icon" />
                <input
                  id="forgotEmail"
                  v-model="email"
                  type="email"
                  class="form-input"
                  placeholder="username@email.com"
                  required
                  autocomplete="email"
                  :disabled="loading"
                />
              </div>
            </div>

            <button type="submit" class="btn-login-submit" id="btnForgotSubmit" :disabled="loading">
              <span>{{ loading ? "Mengirim..." : "Kirim Link Reset" }}</span>
              <i class="ri-arrow-right-line" />
            </button>
          </form>

          <div v-else class="forgot-success">
            <i class="ri-mail-check-line forgot-success-icon" />
            <p class="login-subtitle">Link reset telah dikirim ke <strong>{{ email }}</strong></p>
          </div>

          <div class="register-cta-wrap">
            <RouterLink to="/login" class="link-register" id="btnBackToLogin">
              <i class="ri-arrow-left-line" /> Kembali ke Sign In
            </RouterLink>
          </div>
        </div>
      </main>

      <div class="login-collabs-wrap">
        <img src="/assets/images/logo-collabs.svg" alt="Collaboration Logo" class="login-collabs-logo" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-logo-link :deep(.login-logo-svg),
.login-logo-link :deep(.brand-logo-svg) {
  height: 24px;
  width: auto;
  max-width: 260px;
  display: block;
  filter: drop-shadow(0 2px 10px rgba(0, 0, 0, 0.4));
}

.login-card .login-logo-wrap {
  margin-bottom: 48px;
}

.login-brand-header {
  text-align: center;
  margin-bottom: 20px;
}

.forgot-error {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  padding: 10px 14px;
  border-radius: 13px;
  border: 1px solid rgba(255, 120, 120, 0.4);
  background: rgba(255, 80, 80, 0.1);
  color: #ffb4b4;
  font-size: 0.81rem;
}

.forgot-success {
  text-align: center;
  padding: 8px 0 4px;
}

.forgot-success-icon {
  font-size: 2.5rem;
  color: #ffffff;
}

.forgot-success p {
  margin-top: 10px;
}

.forgot-success strong {
  color: #ffffff;
}
</style>
