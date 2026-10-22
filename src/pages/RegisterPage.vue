<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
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
const auth = useAuthStore();
const { t } = useI18n();
const toast = useToast();
const { submitting, error, clearError, runSubmit } = useAuthForm();
const googleHostRef = ref<HTMLElement | null>(null);

async function completeGoogleSignIn(idToken: string) {
  if (!form.terms) {
    const termsMsg = t("auth.register.termsRequired");
    error.value = termsMsg;
    toast.warning(termsMsg, { title: "Syarat & Ketentuan" });
    return;
  }
  clearError();
  submitting.value = true;
  try {
    await auth.loginWithGoogle(idToken);
    toast.success(t("auth.google.success"), { title: "Berhasil Masuk" });
    setTimeout(() => {
      router.push("/");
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
);

function onGoogleAreaClick() {
  if (!form.terms) {
    const termsMsg = t("auth.register.termsRequired");
    error.value = termsMsg;
    toast.warning(termsMsg, { title: "Syarat & Ketentuan" });
  }
}

const pageRef = ref<HTMLElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const reducedMotion = useReducedMotion();
useWebGLPosterGradient(canvasRef, pageRef, reducedMotion, { initialPaletteIndex: 1 });

const form = reactive({ name: "", email: "", password: "", terms: false });
const showPassword = ref(false);

async function register() {
  clearError();
  if (!form.terms) {
    const termsMsg = t("auth.register.termsRequired");
    error.value = termsMsg;
    toast.warning(termsMsg, { title: "Syarat & Ketentuan" });
    return;
  }

  try {
    await runSubmit(async () => {
      await auth.register({ name: form.name, email: form.email, password: form.password });
    });
    toast.success(t("auth.register.success"), { title: "Akun Berhasil Dibuat" });
    setTimeout(() => {
      router.push("/");
    }, 600);
  } catch (e) {
    const errorMsg = extractErrorMessage(e, t("auth.register.error"));
    toast.error(errorMsg, { title: "Pendaftaran Gagal" });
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
        <div class="login-card login-card--register">
          <div class="login-brand-header login-brand-header--register">
            <AppLogo class="login-logo-link" />
            <h1 class="login-title">Create an Account</h1>
            <p class="login-subtitle">Be Part of a More Inclusive Art World</p>
          </div>

          <form id="registerForm" class="login-form" novalidate @submit.prevent="register">
            <div class="form-group">
              <label for="regName" class="form-label">Full Name</label>
              <div class="input-icon-wrap">
                <i class="ri-user-3-line input-icon" />
                <input
                  id="regName"
                  v-model="form.name"
                  type="text"
                  class="form-input"
                  placeholder="e.g. Jane Doe"
                  required
                  autocomplete="name"
                  :disabled="submitting"
                />
              </div>
            </div>

            <div class="form-group">
              <label for="regEmail" class="form-label">Email Address</label>
              <div class="input-icon-wrap">
                <i class="ri-mail-line input-icon" />
                <input
                  id="regEmail"
                  v-model="form.email"
                  type="email"
                  class="form-input"
                  placeholder="name@email.com"
                  required
                  autocomplete="email"
                  :disabled="submitting"
                />
              </div>
            </div>

            <div class="form-group">
              <label for="regPassword" class="form-label">Password</label>
              <div class="input-icon-wrap">
                <i class="ri-lock-2-line input-icon" />
                <input
                  id="regPassword"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  class="form-input"
                  placeholder="At least 8 characters"
                  required
                  autocomplete="new-password"
                  minlength="8"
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

            <div class="form-group" style="margin-top: 2px">
              <label class="remember-checkbox-label" style="align-items: center; line-height: 1.4">
                <input v-model="form.terms" type="checkbox" id="regTerms" required :disabled="submitting" />
                <span>
                  I agree to the
                  <a href="#" class="terms-inline-link" @click.prevent>Terms &amp; Conditions</a>
                  and
                  <a href="#" class="terms-inline-link" @click.prevent>Privacy Policy</a>
                  of AIRISH.
                </span>
              </label>
            </div>

            <BaseErrorState v-if="error" :message="error" compact @retry="register" />

            <button
              type="submit"
              class="btn-login-submit"
              id="btnRegisterSubmit"
              :disabled="!form.terms || submitting"
            >
              <span>{{ submitting ? t("auth.register.submitting") : "Sign Up" }}</span>
              <i class="ri-arrow-right-line" />
            </button>

            <div class="login-divider">
              <span>or continue with</span>
            </div>

            <p v-if="!form.terms" class="social-terms-hint">{{ t("auth.google.termsHint") }}</p>

            <p v-if="googleMountError" class="social-terms-hint">{{ googleMountError }}</p>

            <div class="social-login-grid">
              <div
                v-if="googleAvailable"
                class="btn-social-wrap"
                @click.capture="onGoogleAreaClick"
              >
                <div
                  class="btn-social btn-social--google-custom"
                  :class="{ 'is-blocked': !form.terms || submitting }"
                  :aria-label="t('auth.google.continue')"
                >
                  <i class="ri-google-fill" aria-hidden="true" />
                  <div
                    ref="googleHostRef"
                    class="google-signin-overlay"
                    :class="{ 'is-blocked': !form.terms || submitting }"
                  />
                </div>
              </div>
              <button
                v-else
                type="button"
                class="btn-social"
                :aria-label="t('auth.google.continue')"
                :title="t('auth.google.missingClientId')"
                disabled
                aria-disabled="true"
              >
                <i class="ri-google-fill" />
              </button>
              <button type="button" class="btn-social" aria-label="Continue with Facebook" title="Facebook" disabled aria-disabled="true">
                <i class="ri-facebook-fill" />
              </button>
              <button type="button" class="btn-social" aria-label="Continue with Twitter" title="Twitter" disabled aria-disabled="true">
                <i class="ri-twitter-fill" />
              </button>
            </div>

            <div class="register-cta-wrap">
              <span class="register-text">Already have an account?</span>
              <RouterLink to="/login" class="btn-link-register">
                <span>&nbsp;LogIn Now!</span>
              </RouterLink>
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
