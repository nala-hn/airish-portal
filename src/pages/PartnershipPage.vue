<script setup lang="ts">
import { ref, computed, onMounted, reactive } from "vue";
import { useRouter } from "vue-router";
import AmbientArtworkStage from "@/components/layout/AmbientArtworkStage.vue";
import PaymentMethodModals from "@/components/domain/PaymentMethodModals.vue";
import PaymentMethodSelector from "@/components/domain/PaymentMethodSelector.vue";
import A11ySettingsDrawer from "@/components/domain/A11ySettingsDrawer.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import BaseFileUpload from "@/components/base/BaseFileUpload.vue";
import { formatIdr } from "@/lib/format-idr";
import { partnershipService } from "@/services/partnership.service";
import { paymentMethodService } from "@/services/payment-method.service";
import { useAuthStore } from "@/stores/auth.store";
import { useI18n } from "@/composables/useI18n";
import { useA11ySettings } from "@/composables/useA11ySettings";
import type { PaymentMethod } from "@/types/rental";

interface PartnershipPackage {
  id: string;
  type: "banner" | "sponsored_article";
  title: string;
  placement: string;
  description?: string | null;
  price: number;
  durationDays: number;
  duration_days?: number;
  benefits: string[];
  badge?: string | null;
  isActive: boolean;
  is_active?: boolean;
}

const router = useRouter();
const auth = useAuthStore();
const { t } = useI18n();
const { prefs, setLocale } = useA11ySettings();

const loading = ref(true);
const a11yOpen = ref(false);
const packages = ref<PartnershipPackage[]>([]);
const paymentMethods = ref<PaymentMethod[]>([]);
const tncText = ref("");
const tncOpen = ref(false);

const activeType = ref<"banner" | "sponsored_article">("banner");
const selectedPackageId = ref<string | null>(null);
const selectedPaymentId = ref<string | null>(null);

// ── 1. Form Pasang Banner Iklan ───────────────────────────────────────────────
const bannerForm = reactive({
  company_name: "",
  pic_name: "",
  pic_phone: "",
  pic_email: "",
  campaign_title: "",
  target_url: "",
  banner_image_url: "",
  notes: "",
});

// ── 2. Form Terbitkan Artikel CSR ─────────────────────────────────────────────
const articleForm = reactive({
  company_name: "",
  pic_name: "",
  pic_phone: "",
  pic_email: "",
  campaign_title: "",
  article_summary: "",
  article_cover_url: "",
  article_doc_url: "",
  target_url: "",
  notes: "",
});

const formError = ref("");
const submitting = ref(false);

// Payment modal state
const paymentModalOpen = ref(false);
const createdOrder = ref<{ id: string; orderCode: string; totalPrice: number } | null>(null);
const confirmingPayment = ref(false);

// Consultation modal state
const consultOpen = ref(false);
const consultSubmitting = ref(false);
const consultForm = reactive({
  company_name: "",
  pic_name: "",
  phone: "",
  email: "",
  message: "",
});

// Modern Notification Dialog modal state (replaces browser native alerts)
const notifDialog = reactive({
  open: false,
  type: "success" as "success" | "error" | "info",
  title: "",
  message: "",
});

function openNotif(type: "success" | "error" | "info", title: string, message: string) {
  notifDialog.type = type;
  notifDialog.title = title;
  notifDialog.message = message;
  notifDialog.open = true;
}

function closeNotif() {
  notifDialog.open = false;
  if (notifDialog.type === "success") {
    consultOpen.value = false;
  }
}

// Strict numeric-only sanitizer for WhatsApp numbers
function onPhoneInput(e: Event, target: "banner" | "article" | "consult") {
  const input = e.target as HTMLInputElement;
  const digits = input.value.replace(/\D/g, "");
  if (target === "banner") bannerForm.pic_phone = digits;
  else if (target === "article") articleForm.pic_phone = digits;
  else consultForm.phone = digits;
}

const filteredPackages = computed(() => {
  return packages.value.filter((p) => p.type === activeType.value && (p.isActive ?? p.is_active));
});

const selectedPackage = computed(() => {
  return packages.value.find((p) => p.id === selectedPackageId.value) ?? null;
});

const selectedPayment = computed(() => {
  return paymentMethods.value.find((m) => m.id === selectedPaymentId.value) ?? null;
});

async function loadData() {
  loading.value = true;
  try {
    const [pkgRes, pmRes, tncRes] = await Promise.all([
      partnershipService.listPackages(),
      paymentMethodService.list(),
      partnershipService.getTnc(),
    ]);

    packages.value = (pkgRes.data?.data ?? pkgRes.data ?? []) as PartnershipPackage[];
    paymentMethods.value = (pmRes.data?.data ?? pmRes.data ?? []) as PaymentMethod[];
    tncText.value = tncRes.data?.data?.tnc ?? "";

    if (paymentMethods.value.length > 0) {
      selectedPaymentId.value = paymentMethods.value[0].id;
    }

    if (filteredPackages.value.length > 0) {
      selectedPackageId.value = filteredPackages.value[0].id;
    }

    if (auth.isLoggedIn) {
      const userName = auth.profile.name ?? "";
      const userPhone = auth.profile.phone ?? "";
      const userEmail = auth.profile.email ?? "";

      bannerForm.pic_name = userName;
      bannerForm.pic_phone = userPhone;
      bannerForm.pic_email = userEmail;

      articleForm.pic_name = userName;
      articleForm.pic_phone = userPhone;
      articleForm.pic_email = userEmail;

      consultForm.pic_name = userName;
      consultForm.phone = userPhone;
      consultForm.email = userEmail;
    }
  } catch {
    packages.value = [];
  } finally {
    loading.value = false;
  }
}

function selectType(typeKey: "banner" | "sponsored_article") {
  activeType.value = typeKey;
  formError.value = "";
  const match = filteredPackages.value;
  if (match.length > 0) {
    selectedPackageId.value = match[0].id;
  } else {
    selectedPackageId.value = null;
  }
}

function selectPackage(pkg: PartnershipPackage) {
  selectedPackageId.value = pkg.id;
  formError.value = "";
}

function validateForm(): boolean {
  formError.value = "";

  if (!selectedPackage.value) {
    formError.value = t("partnership.validation.packageRequired");
    return false;
  }

  if (activeType.value === "banner") {
    if (!bannerForm.company_name.trim()) {
      formError.value = t("partnership.validation.bannerCompany");
      return false;
    }
    if (!bannerForm.pic_name.trim()) {
      formError.value = t("partnership.validation.bannerPic");
      return false;
    }
    const cleanBannerPhone = bannerForm.pic_phone.replace(/\D/g, "");
    if (!cleanBannerPhone) {
      formError.value = t("partnership.validation.bannerPhone");
      return false;
    }
    if (cleanBannerPhone.length < 9 || cleanBannerPhone.length > 15) {
      formError.value = t("partnership.validation.bannerPhoneDigits");
      return false;
    }
    bannerForm.pic_phone = cleanBannerPhone;

    if (!bannerForm.pic_email.trim()) {
      formError.value = t("partnership.validation.bannerEmail");
      return false;
    }
    if (!bannerForm.campaign_title.trim()) {
      formError.value = t("partnership.validation.bannerTitle");
      return false;
    }
    if (!bannerForm.target_url.trim()) {
      formError.value = t("partnership.validation.bannerUrl");
      return false;
    }
    if (!bannerForm.banner_image_url.trim()) {
      formError.value = t("partnership.validation.bannerImage");
      return false;
    }
  } else {
    // Sponsored Article
    if (!articleForm.company_name.trim()) {
      formError.value = t("partnership.validation.articleCompany");
      return false;
    }
    if (!articleForm.pic_name.trim()) {
      formError.value = t("partnership.validation.articlePic");
      return false;
    }
    const cleanArticlePhone = articleForm.pic_phone.replace(/\D/g, "");
    if (!cleanArticlePhone) {
      formError.value = t("partnership.validation.articlePhone");
      return false;
    }
    if (cleanArticlePhone.length < 9 || cleanArticlePhone.length > 15) {
      formError.value = t("partnership.validation.articlePhoneDigits");
      return false;
    }
    articleForm.pic_phone = cleanArticlePhone;

    if (!articleForm.pic_email.trim()) {
      formError.value = t("partnership.validation.articleEmail");
      return false;
    }
    if (!articleForm.campaign_title.trim()) {
      formError.value = t("partnership.validation.articleTitle");
      return false;
    }
    if (!articleForm.article_summary.trim()) {
      formError.value = t("partnership.validation.articleSummary");
      return false;
    }
    if (!articleForm.article_cover_url.trim()) {
      formError.value = t("partnership.validation.articleCover");
      return false;
    }
    if (!articleForm.article_doc_url.trim()) {
      formError.value = t("partnership.validation.articleDoc");
      return false;
    }
  }

  if (!selectedPaymentId.value) {
    formError.value = t("partnership.validation.paymentRequired");
    return false;
  }

  return true;
}

async function handleCheckout() {
  if (!validateForm()) {
    document.getElementById("partnershipFormSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  submitting.value = true;
  formError.value = "";

  try {
    let payload: Record<string, unknown>;

    if (activeType.value === "banner") {
      payload = {
        package_id: selectedPackageId.value,
        company_name: bannerForm.company_name.trim(),
        pic_name: bannerForm.pic_name.trim(),
        pic_phone: bannerForm.pic_phone.trim(),
        pic_email: bannerForm.pic_email.trim() || undefined,
        campaign_title: bannerForm.campaign_title.trim(),
        target_url: bannerForm.target_url.trim() || undefined,
        banner_image_url: bannerForm.banner_image_url.trim() || undefined,
        attachment_url: bannerForm.banner_image_url.trim() || undefined,
        notes: bannerForm.notes.trim() || undefined,
        payment_method_id: selectedPaymentId.value,
      };
    } else {
      payload = {
        package_id: selectedPackageId.value,
        company_name: articleForm.company_name.trim(),
        pic_name: articleForm.pic_name.trim(),
        pic_phone: articleForm.pic_phone.trim(),
        pic_email: articleForm.pic_email.trim() || undefined,
        campaign_title: articleForm.campaign_title.trim(),
        article_summary: articleForm.article_summary.trim() || undefined,
        article_cover_url: articleForm.article_cover_url.trim() || undefined,
        article_doc_url: articleForm.article_doc_url.trim() || undefined,
        attachment_url: articleForm.article_doc_url.trim() || undefined,
        target_url: articleForm.target_url.trim() || undefined,
        notes: articleForm.notes.trim() || undefined,
        payment_method_id: selectedPaymentId.value,
      };
    }

    const res = await partnershipService.checkout(payload);
    const orderData = res.data?.data;
    createdOrder.value = {
      id: orderData.id,
      orderCode: orderData.orderCode,
      totalPrice: Number(orderData.totalPrice),
    };
    paymentModalOpen.value = true;
  } catch (e: any) {
    formError.value = e.response?.data?.message ?? e.message ?? t("partnership.feedback.generalError");
  } finally {
    submitting.value = false;
  }
}

async function handleConfirmPayment() {
  if (!createdOrder.value) return;
  confirmingPayment.value = true;
  try {
    const res = await partnershipService.confirmPayment(createdOrder.value.id);
    const waUrl = (res.data?.data?.whatsapp_redirect_url ?? res.data?.whatsapp_redirect_url) as string | undefined;

    if (waUrl) {
      window.location.href = waUrl;
    } else {
      // Fallback
      const phone = "6281234567890";
      const partnerName = activeType.value === "banner" ? bannerForm.company_name : articleForm.company_name;
      const picName = activeType.value === "banner" ? bannerForm.pic_name : articleForm.pic_name;
      const msg = t("partnership.whatsapp.msg", {
        code: createdOrder.value.orderCode,
        total: formatIdr(createdOrder.value.totalPrice),
        company: partnerName,
        pic: picName,
      });
      window.location.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    }
  } catch {
    openNotif("error", t("partnership.dialog.errorTitle"), t("partnership.feedback.confirmError"));
  } finally {
    confirmingPayment.value = false;
  }
}

async function handleConsultationSubmit() {
  if (!consultForm.company_name.trim() || !consultForm.pic_name.trim() || !consultForm.phone.trim()) {
    openNotif("error", t("partnership.dialog.errorTitle"), t("partnership.feedback.consultIncomplete"));
    return;
  }

  const cleanPhone = consultForm.phone.replace(/\D/g, "");
  if (cleanPhone.length < 9 || cleanPhone.length > 15) {
    openNotif("error", t("partnership.dialog.errorTitle"), t("partnership.validation.consultPhoneDigits"));
    return;
  }
  consultForm.phone = cleanPhone;

  consultSubmitting.value = true;
  try {
    await partnershipService.submitConsultation({
      package_id: selectedPackageId.value || undefined,
      company_name: consultForm.company_name.trim(),
      pic_name: consultForm.pic_name.trim(),
      phone: consultForm.phone.trim(),
      email: consultForm.email.trim() || undefined,
      message: consultForm.message.trim() || undefined,
    });
    // Close input modal and reset form
    consultOpen.value = false;
    consultForm.company_name = "";
    consultForm.message = "";
    // Trigger custom notification dialog modal
    openNotif("success", t("partnership.dialog.successTitle"), t("partnership.feedback.consultSuccess"));
  } catch (e: any) {
    openNotif("error", t("partnership.dialog.errorTitle"), e.response?.data?.message ?? t("partnership.feedback.consultError"));
  } finally {
    consultSubmitting.value = false;
  }
}

onMounted(() => {
  void loadData();
});
</script>

<template>
  <div class="relative">
    <AmbientArtworkStage image-url="" artwork-id="" />

    <!-- Navigation Header -->
    <header class="app-header detail-header">
      <div class="header-actions min-w-0 flex-1">
        <button
          type="button"
          class="icon-btn shrink-0"
          :aria-label="t('partnership.header.backAria')"
          @click="router.push('/articles')"
        >
          <i class="ri-arrow-left-line" />
        </button>
        <span class="detail-nav-title truncate">{{ t("partnership.header.title") }}</span>
      </div>

        <div class="rent-verified-pill hidden md:inline-flex">
          <i class="ri-shield-check-fill" />
          <span>{{ t("partnership.header.verifiedBadge") }}</span>
        </div>

    </header>

    <!-- Loading State -->
    <div v-if="loading" class="page-content py-20 flex justify-center">
      <BaseLoadingState variant="page" :message="t('partnership.loading')" />
    </div>

    <!-- Main Content -->
    <main v-else class="main-content detail-main-content rent-main-content page-content flex flex-col gap-6 pb-36">
      <!-- Section 1: Hero Banner -->
      <section class="corporate-summary-card bento-card p-4 sm:p-5 text-center">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-sage)]/15 border border-[var(--accent-sage)]/30 text-xs font-semibold text-[var(--accent-sage)] mb-2.5">
          <i class="ri-sparkling-fill text-xs" />
          {{ t("partnership.hero.tag") }}
        </div>

        <h1 class="text-xl sm:text-2xl font-bold font-display text-[var(--text-primary)] leading-snug">
          {{ t("partnership.hero.title") }} <br />
          <span class="text-[var(--accent-sage)]">{{ t("partnership.hero.titleHighlight") }}</span>
        </h1>

        <p class="text-xs sm:text-sm text-[var(--text-muted)] mt-2 leading-relaxed max-w-xl mx-auto">
          {{ t("partnership.hero.desc") }}
        </p>
      </section>

      <!-- Section 2: Syarat & Ketentuan (T&C) Accordion -->
      <section class="rent-card-section overflow-hidden">
        <button
          type="button"
          class="w-full flex items-center justify-between text-left p-1 cursor-pointer"
          @click="tncOpen = !tncOpen"
        >
          <div class="flex items-center gap-3">
            <div class="h-9 w-9 rounded-xl bg-[var(--accent-sage)]/15 text-[var(--accent-sage)] flex items-center justify-center text-lg shrink-0">
              <i class="ri-file-shield-line" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-[var(--text-primary)]">
                {{ t("partnership.tnc.title") }}
              </h2>
              <p class="text-[11px] text-[var(--text-muted)]">
                {{ t("partnership.tnc.subtitle") }}
              </p>
            </div>
          </div>
          <i
            class="ri-arrow-down-s-line text-xl text-[var(--text-muted)] transition-transform duration-200"
            :class="{ 'rotate-180': tncOpen }"
          />
        </button>

        <div
          v-show="tncOpen"
          class="mt-4 pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-2.5 leading-relaxed whitespace-pre-line bg-black/20 p-3.5 rounded-xl"
        >
          {{ tncText || 'Ketentuan materi iklan dan kemitraan CSR resmi Airish.' }}
        </div>
      </section>

      <!-- Section 3: Segmented Model Switcher -->
      <section class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-apps-2-line" /> {{ t("partnership.types.sectionTitle") }}</h2>
            <span class="rent-section-subtitle">{{ t("partnership.types.sectionSubtitle") }}</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--surface-sunken)] border border-[var(--border-subtle)]">
          <button
            type="button"
            class="py-2.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2"
            :class="activeType === 'banner'
              ? 'bg-[var(--accent-sage)] text-white shadow-md'
              : 'text-[var(--text-secondary)] hover:text-white'"
            @click="selectType('banner')"
          >
            <i class="ri-advertisement-line text-sm" />
            <span>{{ t("partnership.types.banner") }}</span>
          </button>

          <button
            type="button"
            class="py-2.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2"
            :class="activeType === 'sponsored_article'
              ? 'bg-[var(--accent-sage)] text-white shadow-md'
              : 'text-[var(--text-secondary)] hover:text-white'"
            @click="selectType('sponsored_article')"
          >
            <i class="ri-article-line text-sm" />
            <span>{{ t("partnership.types.article") }}</span>
          </button>
        </div>
      </section>

      <!-- Section 4: Packages Selection Stack -->
      <section class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2>
              <i :class="activeType === 'banner' ? 'ri-advertisement-line' : 'ri-article-line'" />
              {{ activeType === 'banner' ? t("partnership.packages.bannerTitle") : t("partnership.packages.articleTitle") }}
            </h2>
            <span class="rent-section-subtitle">
              {{ activeType === 'banner' ? t("partnership.packages.bannerSubtitle") : t("partnership.packages.articleSubtitle") }}
            </span>
          </div>
        </div>

        <div v-if="filteredPackages.length === 0" class="py-8 text-center text-xs text-[var(--text-muted)]">
          {{ t("partnership.packages.empty") }}
        </div>

        <!-- Vertical Stacked Cards (Full Width & Spacious) -->
        <div v-else class="flex flex-col gap-3">
          <div
            v-for="pkg in filteredPackages"
            :key="pkg.id"
            class="p-4 rounded-xl border transition-all cursor-pointer relative"
            :class="selectedPackageId === pkg.id
              ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)]/10 shadow-lg'
              : 'border-[var(--border-subtle)] bg-[var(--surface-sunken)] hover:border-white/20'"
            @click="selectPackage(pkg)"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <span v-if="pkg.badge" class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--accent-gold)]/20 text-[var(--accent-gold)] border border-[var(--accent-gold)]/30">
                    {{ pkg.badge }}
                  </span>
                  <span class="text-xs text-[var(--text-muted)] font-medium">
                    {{ t("partnership.packages.daysFormat", { days: pkg.durationDays ?? pkg.duration_days ?? 30 }) }}
                  </span>
                </div>

                <h3 class="text-base font-bold text-[var(--text-primary)]">
                  {{ pkg.title }}
                </h3>

                <p class="text-xs text-[var(--accent-sage)] mt-0.5 flex items-center gap-1 font-medium">
                  <i class="ri-map-pin-2-line text-xs" /> {{ pkg.placement }}
                </p>

                <p v-if="pkg.description" class="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                  {{ pkg.description }}
                </p>
              </div>

              <!-- Price & Radio indicator -->
              <div class="text-right shrink-0">
                <div class="flex items-center justify-end gap-1.5 mb-1">
                  <i
                    :class="selectedPackageId === pkg.id ? 'ri-checkbox-circle-fill text-[var(--accent-sage)] text-xl' : 'ri-checkbox-blank-circle-line text-white/30 text-xl'"
                  />
                </div>
                <strong class="text-base sm:text-lg font-bold font-mono text-white block">
                  {{ formatIdr(pkg.price) }}
                </strong>
                <span class="text-[11px] text-[var(--text-muted)] block">{{ t("partnership.packages.oneTime") }}</span>
              </div>
            </div>

            <!-- Benefits Checklist -->
            <div v-if="pkg.benefits && pkg.benefits.length > 0" class="mt-3 pt-3 border-t border-[var(--border-subtle)]/60">
              <ul class="space-y-1.5">
                <li
                  v-for="(b, bIdx) in pkg.benefits"
                  :key="bIdx"
                  class="text-xs text-[var(--text-secondary)] flex items-start gap-2"
                >
                  <i class="ri-check-line text-[var(--accent-sage)] font-bold text-sm shrink-0 mt-0.5" />
                  <span>{{ b }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 5: Differentiated Form Fields (Strictly 1 Field 1 Row) -->
      <section id="partnershipFormSection" class="rent-card-section">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2>
              <i class="ri-file-edit-line" />
              {{ activeType === 'banner' ? t("partnership.form.bannerTitle") : t("partnership.form.articleTitle") }}
            </h2>
            <span class="rent-section-subtitle">
              {{ t("partnership.form.subtitle") }}
            </span>
          </div>
        </div>

        <form class="rent-form-grid" @submit.prevent="handleCheckout">
          <!-- A. FORM KHUSUS PASANG BANNER IKLAN -->
          <template v-if="activeType === 'banner'">
            <!-- 1. Nama Perusahaan -->
            <div class="rent-input-group">
              <label for="bannerCompanyName" class="rent-input-label">
                <i class="ri-building-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.bannerCompanyLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="bannerCompanyName"
                v-model="bannerForm.company_name"
                type="text"
                class="rent-input-field"
                :placeholder="t('partnership.form.bannerCompanyPlaceholder')"
                required
              />
            </div>

            <!-- 2. Nama PIC -->
            <div class="rent-input-group">
              <label for="bannerPicName" class="rent-input-label">
                <i class="ri-user-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.bannerPicLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="bannerPicName"
                v-model="bannerForm.pic_name"
                type="text"
                class="rent-input-field"
                :placeholder="t('partnership.form.bannerPicPlaceholder')"
                required
              />
            </div>

            <!-- 3. WhatsApp PIC -->
            <div class="rent-input-group">
              <label for="bannerPicPhone" class="rent-input-label">
                <i class="ri-whatsapp-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.bannerPhoneLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="bannerPicPhone"
                v-model="bannerForm.pic_phone"
                type="tel"
                inputmode="numeric"
                pattern="[0-9]*"
                maxlength="15"
                class="rent-input-field"
                :placeholder="t('partnership.form.bannerPhonePlaceholder')"
                required
                @input="(e) => onPhoneInput(e, 'banner')"
                @keypress="(e: KeyboardEvent) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }"
              />
            </div>

            <!-- 4. Email PIC -->
            <div class="rent-input-group">
              <label for="bannerPicEmail" class="rent-input-label">
                <i class="ri-mail-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.bannerEmailLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="bannerPicEmail"
                v-model="bannerForm.pic_email"
                type="email"
                class="rent-input-field"
                :placeholder="t('partnership.form.bannerEmailPlaceholder')"
                required
              />
            </div>

            <!-- 5. Judul Kampanye / Promo Banner -->
            <div class="rent-input-group">
              <label for="bannerCampaignTitle" class="rent-input-label">
                <i class="ri-megaphone-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.bannerCampaignLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="bannerCampaignTitle"
                v-model="bannerForm.campaign_title"
                type="text"
                class="rent-input-field"
                :placeholder="t('partnership.form.bannerCampaignPlaceholder')"
                required
              />
            </div>

            <!-- 6. Upload Berkas Banner Gambar (Object Storage) -->
            <BaseFileUpload
              v-model="bannerForm.banner_image_url"
              :label="t('partnership.form.bannerUploadLabel')"
              variant="image"
              accept="image/png,image/jpeg,image/webp"
              :max-size-mb="5"
              :recommended-size="t('partnership.form.bannerUploadRec')"
              :hint="t('partnership.form.bannerUploadHint')"
              required
            />

            <!-- 7. URL Tujuan Klik Banner -->
            <div class="rent-input-group">
              <label for="bannerTargetUrl" class="rent-input-label">
                <i class="ri-link-m text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.bannerUrlLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="bannerTargetUrl"
                v-model="bannerForm.target_url"
                type="url"
                class="rent-input-field"
                :placeholder="t('partnership.form.bannerUrlPlaceholder')"
                required
              />
            </div>

            <!-- 8. Catatan Tambahan (Opsional) -->
            <div class="rent-input-group">
              <label for="bannerNotes" class="rent-input-label">
                <i class="ri-chat-1-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.bannerNotesLabel") }}</span>
              </label>
              <textarea
                id="bannerNotes"
                v-model="bannerForm.notes"
                class="rent-input-field"
                rows="2"
                :placeholder="t('partnership.form.bannerNotesPlaceholder')"
              />
            </div>
          </template>

          <!-- B. FORM KHUSUS ARTIKEL CSR -->
          <template v-else>
            <!-- 1. Nama Perusahaan / Instansi -->
            <div class="rent-input-group">
              <label for="articleCompanyName" class="rent-input-label">
                <i class="ri-community-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.articleCompanyLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="articleCompanyName"
                v-model="articleForm.company_name"
                type="text"
                class="rent-input-field"
                :placeholder="t('partnership.form.articleCompanyPlaceholder')"
                required
              />
            </div>

            <!-- 2. Nama PIC -->
            <div class="rent-input-group">
              <label for="articlePicName" class="rent-input-label">
                <i class="ri-user-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.articlePicLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="articlePicName"
                v-model="articleForm.pic_name"
                type="text"
                class="rent-input-field"
                :placeholder="t('partnership.form.articlePicPlaceholder')"
                required
              />
            </div>

            <!-- 3. WhatsApp PIC -->
            <div class="rent-input-group">
              <label for="articlePicPhone" class="rent-input-label">
                <i class="ri-whatsapp-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.articlePhoneLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="articlePicPhone"
                v-model="articleForm.pic_phone"
                type="tel"
                inputmode="numeric"
                pattern="[0-9]*"
                maxlength="15"
                class="rent-input-field"
                :placeholder="t('partnership.form.articlePhonePlaceholder')"
                required
                @input="(e) => onPhoneInput(e, 'article')"
                @keypress="(e: KeyboardEvent) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }"
              />
            </div>

            <!-- 4. Email PIC -->
            <div class="rent-input-group">
              <label for="articlePicEmail" class="rent-input-label">
                <i class="ri-mail-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.articleEmailLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="articlePicEmail"
                v-model="articleForm.pic_email"
                type="email"
                class="rent-input-field"
                :placeholder="t('partnership.form.articleEmailPlaceholder')"
                required
              />
            </div>

            <!-- 5. Judul Artikel CSR -->
            <div class="rent-input-group">
              <label for="articleCampaignTitle" class="rent-input-label">
                <i class="ri-article-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.articleCampaignLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <input
                id="articleCampaignTitle"
                v-model="articleForm.campaign_title"
                type="text"
                class="rent-input-field"
                :placeholder="t('partnership.form.articleCampaignPlaceholder')"
                required
              />
            </div>

            <!-- 6. Ringkasan Program CSR -->
            <div class="rent-input-group">
              <label for="articleSummary" class="rent-input-label">
                <i class="ri-file-list-3-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.articleSummaryLabel") }}</span>
                <span class="text-rose-400 font-bold">*</span>
              </label>
              <textarea
                id="articleSummary"
                v-model="articleForm.article_summary"
                class="rent-input-field"
                rows="3"
                :placeholder="t('partnership.form.articleSummaryPlaceholder')"
                required
              />
            </div>

            <!-- 7. Upload Cover Utama Artikel (Image) -->
            <BaseFileUpload
              v-model="articleForm.article_cover_url"
              :label="t('partnership.form.articleCoverUploadLabel')"
              variant="image"
              accept="image/png,image/jpeg,image/webp"
              :max-size-mb="5"
              :recommended-size="t('partnership.form.articleCoverUploadRec')"
              :hint="t('partnership.form.articleCoverUploadHint')"
              required
            />

            <!-- 8. Upload Draf Naskah Artikel (Word / PDF) -->
            <BaseFileUpload
              v-model="articleForm.article_doc_url"
              :label="t('partnership.form.articleDocUploadLabel')"
              variant="document"
              accept=".docx,.doc,.pdf,.txt"
              :max-size-mb="15"
              :hint="t('partnership.form.articleDocUploadHint')"
              required
            />

            <!-- 9. Tautan Program CSR Eksternal -->
            <div class="rent-input-group">
              <label for="articleTargetUrl" class="rent-input-label">
                <i class="ri-global-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.articleUrlLabel") }}</span>
              </label>
              <input
                id="articleTargetUrl"
                v-model="articleForm.target_url"
                type="url"
                class="rent-input-field"
                :placeholder="t('partnership.form.articleUrlPlaceholder')"
              />
            </div>

            <!-- 10. Catatan Redaksi -->
            <div class="rent-input-group">
              <label for="articleNotes" class="rent-input-label">
                <i class="ri-chat-1-line text-[var(--accent-sage)]" />
                <span>{{ t("partnership.form.articleNotesLabel") }}</span>
              </label>
              <textarea
                id="articleNotes"
                v-model="articleForm.notes"
                class="rent-input-field"
                rows="2"
                :placeholder="t('partnership.form.articleNotesPlaceholder')"
              />
            </div>
          </template>

          <!-- Error Alert Banner -->
          <div
            v-if="formError"
            class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2"
          >
            <i class="ri-error-warning-fill text-base shrink-0" />
            <span>{{ formError }}</span>
          </div>
        </form>
      </section>

      <!-- Section 6: Metode Pembayaran (Standard Reusable Component) -->
      <PaymentMethodSelector
        v-model="selectedPaymentId"
        :methods="paymentMethods"
        :title="t('partnership.payment.title')"
        :subtitle="t('partnership.payment.subtitle')"
      />

      <!-- Section 7: Ringkasan Investasi Kemitraan -->
      <section v-if="selectedPackage" class="rent-card-section bg-[var(--surface-sunken)]/70">
        <div class="rent-section-header">
          <div class="rent-section-title-wrap">
            <h2><i class="ri-receipt-line" /> {{ t("partnership.summary.title") }}</h2>
            <span class="rent-section-subtitle">{{ t("partnership.summary.subtitle") }}</span>
          </div>
        </div>

        <div class="rent-price-breakdown">
          <div class="rent-price-row">
            <span>{{ t("partnership.summary.package") }}</span>
            <span class="val font-semibold text-white">{{ selectedPackage.title }}</span>
          </div>
          <div class="rent-price-row">
            <span>{{ t("partnership.summary.duration") }}</span>
            <span class="val">{{ (selectedPackage.durationDays ?? selectedPackage.duration_days ?? 30) + ' ' + t("partnership.packages.daysUnit") }}</span>
          </div>
          <div class="rent-price-row included">
            <span>{{ t("partnership.summary.tax") }}</span>
            <span class="val text-emerald-400">{{ t("partnership.summary.includedFree") }}</span>
          </div>
          <div class="rent-price-row included">
            <span>{{ t("partnership.summary.analytics") }}</span>
            <span class="val text-emerald-400">{{ t("partnership.summary.included") }}</span>
          </div>
          <div class="rent-price-divider" />
          <div class="rent-price-row total">
            <span class="font-bold text-white">{{ t("partnership.summary.total") }}</span>
            <span class="val text-lg font-bold font-mono text-[var(--accent-sage)]">
              {{ formatIdr(selectedPackage.price) }}
            </span>
          </div>
        </div>
      </section>

      <!-- Section 8: Konsultasi Kemitraan Kustom Banner -->
      <section class="corporate-summary-card bento-card p-4 text-center space-y-2">
        <div class="w-10 h-10 rounded-xl bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] flex items-center justify-center text-xl mx-auto">
          <i class="ri-customer-service-2-line" />
        </div>
        <h3 class="text-sm font-bold text-white">{{ t("partnership.consult.title") }}</h3>
        <p class="text-xs text-[var(--text-muted)] leading-relaxed">
          {{ t("partnership.consult.desc") }}
        </p>
        <div class="pt-2">
          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
            @click="consultOpen = true"
          >
            <i class="ri-chat-voice-line text-sm" /> {{ t("partnership.consult.cta") }}
          </button>
        </div>
      </section>
    </main>

    <!-- Floating Bottom Action Bar (Identical to RentPage.vue, Prevents Text Overlap) -->
    <div id="detailFloatingBar" class="detail-price-bar detail-cascade-item is-visible">
      <div>
        <span class="detail-price-label">{{ t("partnership.footer.total") }}</span>
        <div class="flex items-baseline gap-1.5 flex-wrap">
          <strong id="detailPriceBar">{{ formatIdr(selectedPackage ? selectedPackage.price : 0) }}</strong>
          <span class="detail-price-unit opacity-80">
            / {{ selectedPackage ? (selectedPackage.durationDays ?? selectedPackage.duration_days ?? 30) + ' ' + t("partnership.packages.daysUnit") : '-' }}
          </span>
        </div>
      </div>

      <button
        id="btnDetailOpenRentalSheet"
        type="button"
        class="btn btn-primary"
        :disabled="submitting || !selectedPackage"
        @click="handleCheckout"
      >
        <i v-if="submitting" class="ri-loader-4-line animate-spin" />
        <i v-else class="ri-contract-line" />
        <span>{{ submitting ? t("partnership.footer.processing") : t("partnership.footer.processNow") }}</span>
      </button>
    </div>

    <!-- Payment Modals (QRIS / Bank Transfer with WhatsApp confirmation) -->
    <PaymentMethodModals
      v-model="paymentModalOpen"
      :total="createdOrder?.totalPrice ?? 0"
      :payment-method="selectedPayment"
      :rental-code="createdOrder?.orderCode ?? null"
      :confirming="confirmingPayment"
      @confirm="handleConfirmPayment"
    />

    <!-- Consultation Modal Dialog -->
    <div
      v-if="consultOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      @click.self="consultOpen = false"
    >
      <div class="w-full max-w-md rounded-2xl bg-[var(--surface-primary,#111827)] border border-[var(--border-subtle)] p-5 space-y-4 shadow-2xl">
        <div class="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-[var(--accent-sage)]/15 text-[var(--accent-sage)] flex items-center justify-center text-lg">
              <i class="ri-chat-voice-line" />
            </div>
            <div>
              <h3 class="font-bold text-sm text-white">{{ t("partnership.modalConsult.title") }}</h3>
              <p class="text-[11px] text-[var(--text-muted)]">{{ t("partnership.modalConsult.subtitle") }}</p>
            </div>
          </div>
          <button
            type="button"
            class="text-[var(--text-muted)] hover:text-white"
            @click="consultOpen = false"
          >
            <i class="ri-close-line text-lg" />
          </button>
        </div>

        <form class="rent-form-grid" @submit.prevent="handleConsultationSubmit">
          <div class="rent-input-group">
            <label class="rent-input-label">{{ t("partnership.modalConsult.companyLabel") }}</label>
            <input
              v-model="consultForm.company_name"
              type="text"
              class="rent-input-field"
              :placeholder="t('partnership.modalConsult.companyPlaceholder')"
              required
            />
          </div>

          <div class="rent-input-group">
            <label class="rent-input-label">{{ t("partnership.modalConsult.picLabel") }}</label>
            <input
              v-model="consultForm.pic_name"
              type="text"
              class="rent-input-field"
              :placeholder="t('partnership.modalConsult.picPlaceholder')"
              required
            />
          </div>

          <div class="rent-input-group">
            <label class="rent-input-label">{{ t("partnership.modalConsult.phoneLabel") }}</label>
            <input
              v-model="consultForm.phone"
              type="tel"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="15"
              class="rent-input-field"
              :placeholder="t('partnership.modalConsult.phonePlaceholder')"
              required
              @input="(e) => onPhoneInput(e, 'consult')"
              @keypress="(e: KeyboardEvent) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }"
            />
          </div>

          <div class="rent-input-group">
            <label class="rent-input-label">{{ t("partnership.modalConsult.emailLabel") }}</label>
            <input
              v-model="consultForm.email"
              type="email"
              class="rent-input-field"
              :placeholder="t('partnership.modalConsult.emailPlaceholder')"
            />
          </div>

          <div class="rent-input-group">
            <label class="rent-input-label">{{ t("partnership.modalConsult.msgLabel") }}</label>
            <textarea
              v-model="consultForm.message"
              class="rent-input-field"
              rows="3"
              :placeholder="t('partnership.modalConsult.msgPlaceholder')"
            />
          </div>

          <div class="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              class="btn-ghost px-4 py-2 text-xs text-[var(--text-muted)] cursor-pointer"
              @click="consultOpen = false"
            >
              {{ t("partnership.modalConsult.cancel") }}
            </button>
            <BaseButton
              type="submit"
              variant="primary"
              :loading="consultSubmitting"
            >
              {{ consultSubmitting ? t("partnership.modalConsult.submitting") : t("partnership.modalConsult.submit") }}
            </BaseButton>
          </div>
        </form>
      </div>
    </div>

    <!-- Modern Notification Dialog Modal (Replaces Browser Alerts) -->
    <div
      v-if="notifDialog.open"
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      @click.self="closeNotif"
    >
      <div
        class="w-full max-w-sm rounded-2xl bg-[var(--surface-primary,#111827)] border border-[var(--border-subtle)] p-6 text-center shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200"
      >
        <!-- Icon Badge -->
        <div
          v-if="notifDialog.type === 'success'"
          class="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-3xl mx-auto shadow-[0_0_35px_rgba(16,185,129,0.25)]"
        >
          <i class="ri-checkbox-circle-fill" />
        </div>
        <div
          v-else-if="notifDialog.type === 'error'"
          class="w-16 h-16 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center justify-center text-3xl mx-auto shadow-[0_0_35px_rgba(244,63,94,0.25)]"
        >
          <i class="ri-error-warning-fill" />
        </div>
        <div
          v-else
          class="w-16 h-16 rounded-full bg-[var(--accent-sage)]/15 text-[var(--accent-sage)] border border-[var(--accent-sage)]/30 flex items-center justify-center text-3xl mx-auto"
        >
          <i class="ri-information-fill" />
        </div>

        <!-- Texts -->
        <div class="space-y-1.5">
          <h3 class="text-base font-bold text-white tracking-wide">
            {{ notifDialog.title }}
          </h3>
          <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
            {{ notifDialog.message }}
          </p>
        </div>

        <!-- Action Button -->
        <div class="pt-2">
          <button
            type="button"
            class="w-full py-2.5 px-4 rounded-xl font-semibold text-xs transition-all shadow-md cursor-pointer"
            :class="notifDialog.type === 'error'
              ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30'
              : 'bg-[var(--accent-sage)] text-white hover:brightness-110 shadow-[0_0_20px_rgba(42,157,143,0.3)]'"
            @click="closeNotif"
          >
            {{ t("partnership.dialog.closeBtn") }}
          </button>
        </div>
      </div>
    </div>

    <!-- Accessibility & Language Settings Drawer -->
    <A11ySettingsDrawer v-model="a11yOpen" />
  </div>
</template>
