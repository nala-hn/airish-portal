<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import type { UserProfile } from "@/data/mock";
import { useAuthStore } from "@/stores/auth.store";
import { useI18n } from "@/composables/useI18n";
import { extractErrorMessage } from "@/lib/api-error";
import BaseErrorState from "@/components/base/BaseErrorState.vue";

const props = defineProps<{ profile: UserProfile }>();
const emit = defineEmits<{ (e: "saved", name: string): void }>();

const { t } = useI18n();
const auth = useAuthStore();
const saving = ref(false);
const saveError = ref<string | null>(null);
const form = reactive({
  name: "",
  birthDate: "",
  gender: "" as "male" | "female" | "",
  email: "",
  phone: "",
  location: "",
  bio: "",
});

watch(
  () => props.profile,
  (p) => {
    form.name = p.name;
    form.birthDate = p.birthDate;
    form.gender = p.gender;
    form.email = p.email;
    form.phone = p.phone;
    form.location = p.location;
    form.bio = p.bio;
  },
  { immediate: true },
);

function genderDisplay(value: "male" | "female" | "") {
  if (value === "female") return t("profile.form.gender.female");
  if (value === "male") return t("profile.form.gender.male");
  return "";
}

function onGenderInput(e: Event) {
  const val = (e.target as HTMLInputElement).value.trim().toLowerCase();
  if (val === t("profile.form.gender.female").toLowerCase() || val === "female" || val === "perempuan") {
    form.gender = "female";
  } else if (val === t("profile.form.gender.male").toLowerCase() || val === "male" || val === "laki-laki") {
    form.gender = "male";
  }
}

async function onSubmit() {
  saving.value = true;
  saveError.value = null;
  try {
    await auth.updateProfile({
      name: form.name,
      birthDate: form.birthDate,
      gender: form.gender === "female" ? "female" : "male",
      phone: form.phone,
      location: form.location,
      bio: form.bio,
    });
    emit("saved", form.name);
  } catch (e) {
    saveError.value = extractErrorMessage(e, t("common.feedback.errorGeneric"));
  } finally {
    saving.value = false;
  }
}

defineExpose({
  focusName() {
    const el = document.getElementById("profileName") as HTMLInputElement | null;
    el?.focus();
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  },
});
</script>

<template>
  <div id="tabProfile" class="user-tab-pane">
    <form class="user-detail-form" @submit.prevent="onSubmit">
      <div class="user-form-field">
        <label class="user-field-label" for="profileName">{{ t("profile.form.name") }}</label>
        <input id="profileName" v-model="form.name" type="text" class="user-field-input" :placeholder="t('profile.form.namePlaceholder')" :disabled="saving" />
      </div>

      <div class="user-form-row">
        <div class="user-form-field">
          <label class="user-field-label" for="profileBirthDate">{{ t("profile.form.birthDate") }}</label>
          <input id="profileBirthDate" v-model="form.birthDate" type="text" class="user-field-input" :placeholder="t('profile.form.birthDatePlaceholder')" :disabled="saving" />
        </div>
        <div class="user-form-field">
          <label class="user-field-label" for="profileGender">{{ t("profile.form.gender") }}</label>
          <input
            id="profileGender"
            :value="genderDisplay(form.gender)"
            type="text"
            class="user-field-input"
            :placeholder="t('profile.form.genderPlaceholder')"
            :disabled="saving"
            @input="onGenderInput"
          />
        </div>
      </div>

      <div class="user-form-field">
        <label class="user-field-label" for="profileEmail">{{ t("profile.form.email") }}</label>
        <div class="user-input-with-icon">
          <input id="profileEmail" v-model="form.email" type="email" class="user-field-input" :placeholder="t('profile.form.emailPlaceholder')" readonly />
          <i class="ri-checkbox-circle-fill verified-badge-icon" :aria-label="t('profile.form.verifiedAria')" />
        </div>
      </div>

      <div class="user-form-field">
        <label class="user-field-label" for="profileMobile">{{ t("profile.form.mobile") }}</label>
        <input id="profileMobile" v-model="form.phone" type="tel" class="user-field-input" :placeholder="t('profile.form.mobilePlaceholder')" :disabled="saving" />
      </div>

      <div class="user-form-field">
        <label class="user-field-label" for="profileLocation">{{ t("profile.form.location") }}</label>
        <div class="user-input-with-icon">
          <input
            id="profileLocation"
            v-model="form.location"
            type="text"
            class="user-field-input"
            :placeholder="t('profile.form.locationPlaceholder')"
            :disabled="saving"
          />
          <i class="ri-map-pin-2-line user-field-inline-icon" aria-hidden="true" />
        </div>
      </div>

      <div class="user-form-field">
        <label class="user-field-label" for="profileBio">{{ t("profile.form.bio") }}</label>
        <textarea
          id="profileBio"
          v-model="form.bio"
          rows="3"
          class="user-field-textarea"
          :placeholder="t('profile.form.bioPlaceholder')"
          :disabled="saving"
        />
      </div>

      <BaseErrorState
        v-if="saveError"
        :message="saveError"
        compact
        @retry="onSubmit"
      />

      <button type="submit" class="user-save-btn" :disabled="saving">
        <i class="ri-check-line" /> {{ saving ? t("common.feedback.loading") : t("profile.form.save") }}
      </button>
    </form>
  </div>
</template>
