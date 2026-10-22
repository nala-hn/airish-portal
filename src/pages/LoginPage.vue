<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppLogo from "@/components/layout/AppLogo.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import { useWebGLPosterGradient } from "@/composables/useWebGLPosterGradient";
import { useReducedMotion } from "@/composables/useA11ySettings";
import { useAuthForm } from "@/composables/useAuthForm";
import { useGoogleSignInButton } from "@/composables/useGoogleSignIn";
import { useAuthStore } from "@/stores/auth.store";
import { useI18n } from "@/composables/useI18n";
import { useToast } from "@/composables/useToast";
import { extractErrorMessage } from "@/lib/api-error";

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const { t } = useI18n();
const toast = useToast();
const { submitting, error, clearError, runSubmit } = useAuthForm();
const googleHostRef = ref<HTMLElement | null>(null);

async function completeGoogleSignIn(idToken: string) {
  clearError();
  submitting.value = true;
  try {
    await auth.loginWithGoogle(idToken);
    toast.success(t("auth.google.success"), { title: "Berhasil Masuk" });
    setTimeout(() => {
      const redirect = route.query.redirect ? String(route.query.redirect) : "/";
      router.push(redirect);
    }, 600);
  } catch (e) {
    const errorMsg = extractErrorMessage(e, t("auth.google.error"));
    error.value = errorMsg;
    toast.error(errorMsg, { title: "Gagal Masuk" });
  } finally {
    submitting.value = false;
  }
}

const { available: googleAvailable, mountError: googleMountError } = useGoogleSignInButton(
  googleHostRef,
  completeGoogleSignIn,
  {
    type: "standard",
    shape: "pill",
    theme: "filled_black",
    size: "large",
    width: 400,
  },
);

const pageRef = ref<HTMLElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const reducedMotion = useReducedMotion();
useWebGLPosterGradient(canvasRef, pageRef, reducedMotion);

const form = reactive({ email: "", password: "" });
const rememberMe = ref(true);
const showPassword = ref(false);

async function onSubmit() {
  clearError();
  try {
    await runSubmit(async () => {
      await auth.login(form.email, form.password);
    });
    toast.success(t("auth.login.success"), { title: "Berhasil Masuk" });
    setTimeout(() => {
      const redirect = route.query.redirect ? String(route.query.redirect) : "/";
      router.push(redirect);
    }, 600);
  } catch (e) {
    const errorMsg = extractErrorMessage(e, t("auth.login.error"));
    toast.error(errorMsg, { title: "Gagal Masuk" });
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

          <form id="loginForm" class="login-form" novalidate @submit.prevent="onSubmit">
            <div class="form-group">
              <label for="loginEmail" class="form-label">Email or Username</label>
              <div class="input-icon-wrap">
                <i class="ri-user-3-line input-icon" />
                <input
                  id="loginEmail"
                  v-model="form.email"
                  type="text"
                  class="form-input"
                  placeholder="username@email.com"
                  required
                  autocomplete="username"
                  :disabled="submitting"
                />
              </div>
            </div>

            <div class="form-group">
              <label for="loginPassword" class="form-label">Password</label>
              <div class="input-icon-wrap">
                <i class="ri-lock-2-line input-icon" />
                <input
                  id="loginPassword"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  class="form-input"
                  placeholder="••••••••"
                  required
                  autocomplete="current-password"
                  :disabled="submitting"
                />
                <button
                  type="button"
                  class="toggle-pwd-btn"
                  aria-label="Toggle password visibility"
                  @click="showPassword = !showPassword"
                >
                  <i :class="showPassword ? 'ri-eye-off-line' : 'ri-eye-line'" />
                </button>
              </div>
            </div>

            <div class="login-options-row">
              <label class="remember-checkbox-label">
                <input v-model="rememberMe" type="checkbox" id="rememberMe" />
                <span>Remember me</span>
              </label>
              <RouterLink to="/forgot-password" class="forgot-password-link">Forgot password?</RouterLink>
            </div>

            <BaseErrorState
              v-if="error"
              :message="error"
              compact
              @retry="onSubmit"
            />

            <button type="submit" class="btn-login-submit" id="btnLoginSubmit" :disabled="submitting">
              <span>{{ submitting ? t("auth.login.submitting") : "Sign In" }}</span>
              <i class="ri-arrow-right-line" />
            </button>

            <div class="login-divider">
              <span>or continue with</span>
            </div>

            <p v-if="googleMountError" class="social-terms-hint">{{ googleMountError }}</p>

            <!-- Full-width Google Social Login -->
            <div class="social-login-wrap">
              <div
                v-if="googleAvailable"
                class="btn-login-google"
                :class="{ 'is-disabled': submitting }"
                :aria-label="t('auth.google.continue')"
                role="button"
                tabindex="0"
                title="Google"
              >
                <i class="ri-google-fill" aria-hidden="true" />
                <span>Google</span>
                <div
                  ref="googleHostRef"
                  class="google-signin-overlay"
                  :class="{ 'is-disabled': submitting }"
                />
              </div>
              <button
                v-else
                type="button"
                class="btn-login-google"
                :aria-label="t('auth.google.continue')"
                :title="t('auth.google.missingClientId')"
                disabled
                aria-disabled="true"
              >
                <i class="ri-google-fill" aria-hidden="true" />
                <span>Google</span>
              </button>
            </div>

            <div class="register-cta-wrap">
              <span class="register-text">
                Don't have an account?
                <RouterLink to="/register" class="link-register" id="btnRegisterLink">
                  Sign Up <i class="ri-arrow-right-up-line" />
                </RouterLink>
              </span>
            </div>
          </form>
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
</style>
