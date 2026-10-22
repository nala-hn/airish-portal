<script setup lang="ts">
import { computed, ref, watch } from "vue";
import BaseBottomSheet from "@/components/base/BaseBottomSheet.vue";
import BaseInput from "@/components/base/BaseInput.vue";
import BaseButton from "@/components/base/BaseButton.vue";
import { useLocalizedCorporatePackages } from "@/composables/useLocalizedCorporatePackages";
import { useAuthStore } from "@/stores/auth.store";
import { corporateInquiryService } from "@/services/corporate-inquiry.service";
import { extractErrorMessage } from "@/lib/api-error";
import {
  validateCorporateInquiryForm,
  hasCorporateInquiryFormErrors,
  buildCorporateInquiryPayload,
  type CorporateInquiryFormErrors,
  type CorporateInquiryFormFieldKey,
} from "@/lib/corporate-inquiry-form.validation";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
const auth = useAuthStore();

const validationMessages = computed(() => ({
  companyMin: t("profile.corporate.validation.companyMin"),
  companyMax: t("profile.corporate.validation.companyMax"),
  picMin: t("profile.corporate.validation.picMin"),
  picMax: t("profile.corporate.validation.picMax"),
  contactPhone: t("profile.corporate.validation.contactPhone"),
  contactPhoneOnlyEmail: t("profile.corporate.validation.contactPhoneOnlyEmail"),
  contactPhoneMax: t("profile.corporate.validation.contactPhoneMax"),
  contactEmailInvalid: t("profile.corporate.validation.contactEmailInvalid"),
}));
const { packages, getPackageById, load } = useLocalizedCorporatePackages();
const open = defineModel<boolean>({ default: false });
const props = defineProps<{ packageId?: string }>();
const company = ref("");
const contact = ref("");
const sent = ref(false);
const submitting = ref(false);
const submitError = ref("");
const errors = ref<CorporateInquiryFormErrors>({});

const selectedPackage = computed(() => {
  if (props.packageId) {
    return getPackageById(props.packageId) ?? packages.value[0];
  }
  return packages.value[0];
});

function clearFieldError(key: CorporateInquiryFormFieldKey) {
  if (errors.value[key]) {
    const next = { ...errors.value };
    delete next[key];
    errors.value = next;
  }
  submitError.value = "";
}

function resetForm() {
  company.value = "";
  contact.value = auth.profile.phone || auth.profile.email || "";
  sent.value = false;
  submitting.value = false;
  submitError.value = "";
  errors.value = {};
}

watch(open, (isOpen) => {
  if (isOpen) {
    void load();
    resetForm();
  } else {
    sent.value = false;
    submitting.value = false;
    submitError.value = "";
    errors.value = {};
  }
});

async function submit() {
  submitError.value = "";
  const formValues = {
    company: company.value,
    contact: contact.value,
    picName: auth.profile.name,
    packageId: selectedPackage.value?.id,
    packageTitle: selectedPackage.value?.title,
  };

  const nextErrors = validateCorporateInquiryForm(formValues, validationMessages.value);
  errors.value = nextErrors;
  if (hasCorporateInquiryFormErrors(nextErrors)) return;

  submitting.value = true;
  try {
    const payload = buildCorporateInquiryPayload(formValues);
    await corporateInquiryService.create(payload);
    sent.value = true;
  } catch (e) {
    submitError.value = extractErrorMessage(e, t("profile.corporate.submitError"));
  } finally {
    submitting.value = false;
  }
}

function closeSuccess() {
  open.value = false;
  sent.value = false;
}
</script>

<template>
  <BaseBottomSheet v-model="open" :title="t('profile.corporate.title')">
    <div v-if="!sent" class="flex flex-col gap-4">
      <div v-if="selectedPackage" class="glass-panel p-3">
        <p class="text-xs text-[var(--accent-sage)]">{{ selectedPackage.title }}</p>
        <p class="text-sm font-semibold">{{ selectedPackage.priceFormatted }}</p>
      </div>
      <p v-else class="text-sm text-[var(--text-muted)]">{{ t("profile.collabs.packagesEmpty") }}</p>

      <p v-if="errors.pic" class="text-xs text-[var(--color-danger)]">{{ errors.pic }}</p>

      <BaseInput
        v-model="company"
        :label="t('profile.corporate.companyLabel')"
        required
        :error="errors.company"
        @update:model-value="clearFieldError('company')"
      />
      <BaseInput
        v-model="contact"
        :label="t('profile.corporate.contactLabel')"
        required
        :error="errors.contact"
        @update:model-value="clearFieldError('contact')"
      />

      <p v-if="submitError" class="text-xs text-[var(--color-danger)]">{{ submitError }}</p>

      <BaseButton block :loading="submitting" :disabled="submitting || !selectedPackage" @click="submit">
        {{ t("profile.corporate.submit") }}
      </BaseButton>
    </div>
    <div v-else class="py-6 text-center">
      <i class="ri-mail-send-fill text-4xl text-[var(--accent-sage)]" />
      <p class="mt-3 text-sm">{{ t("profile.corporate.success", { company: company.trim() }) }}</p>
      <BaseButton block class="mt-4" @click="closeSuccess">{{ t("profile.corporate.close") }}</BaseButton>
    </div>
  </BaseBottomSheet>
</template>
