<script setup lang="ts">
import { toRef } from "vue";
import type { UserProfile } from "@/data/mock";
import { useI18n } from "@/composables/useI18n";
import { useLocalizedProfile } from "@/composables/useLocalizedProfile";
import { useProfileAvatarUpload } from "@/composables/useProfileAvatarUpload";

const props = defineProps<{
  profile: UserProfile;
  activeRentCount: number;
  lastRentLabel: string;
  totalRentCount: number;
}>();

const { t } = useI18n();
const { displayBio, displayLocation } = useLocalizedProfile(toRef(props, "profile"));
const { fileInputRef, uploading, openPicker, onFileChange, acceptImages } = useProfileAvatarUpload();

const emit = defineEmits<{
  statActive: [];
  statLast: [];
  statTotal: [];
  editProfile: [];
  aboutUs: [];
  logout: [];
  avatarUpdated: [];
  avatarError: [message: string];
}>();

async function handleFileChange(e: Event) {
  const result = await onFileChange(e);
  if (result.ok) {
    emit("avatarUpdated");
  } else if (result.message) {
    emit("avatarError", result.message);
  }
}
</script>

<template>
  <section class="user-profile-center" :aria-label="t('profile.header.aria')">
    <button
      type="button"
      class="user-avatar-wrap"
      :disabled="uploading"
      :aria-label="t('profile.header.changeAvatarAria')"
      @click="openPicker"
    >
      <img :src="profile.avatar" :alt="profile.name" class="user-avatar-img" />
      <span v-if="uploading" class="user-avatar-loading" aria-hidden="true">
        <span class="user-avatar-spinner" />
      </span>
      <span v-else class="user-avatar-edit-hint" aria-hidden="true">
        <i class="ri-camera-line" />
      </span>
    </button>
    <input
      ref="fileInputRef"
      type="file"
      class="user-avatar-file-input"
      :accept="acceptImages"
      @change="handleFileChange"
    />

    <h1 class="user-display-name">{{ profile.name }}</h1>
    <div v-if="displayLocation" class="user-location">
      <i class="ri-map-pin-2-line" />
      <span>{{ displayLocation }}</span>
    </div>

    <p v-if="displayBio" class="user-bio">{{ displayBio }}</p>

    <div class="user-stats-row" :aria-label="t('profile.header.statsAria')">
      <div
        class="user-stat-col"
        role="button"
        tabindex="0"
        :title="t('profile.header.tooltipActive')"
        @click="emit('statActive')"
        @keydown.enter="emit('statActive')"
      >
        <span class="user-stat-num">{{ activeRentCount }}</span>
        <span class="user-stat-label">{{ t("profile.header.statActive") }}</span>
      </div>
      <div class="user-stat-divider" aria-hidden="true" />
      <div
        class="user-stat-col"
        role="button"
        tabindex="0"
        :title="t('profile.header.tooltipLast')"
        @click="emit('statLast')"
        @keydown.enter="emit('statLast')"
      >
        <span class="user-stat-num">{{ lastRentLabel }}</span>
        <span class="user-stat-label">{{ t("profile.header.statLast") }}</span>
      </div>
      <div class="user-stat-divider" aria-hidden="true" />
      <div
        class="user-stat-col"
        role="button"
        tabindex="0"
        :title="t('profile.header.tooltipTotal')"
        @click="emit('statTotal')"
        @keydown.enter="emit('statTotal')"
      >
        <span class="user-stat-num">{{ totalRentCount }}</span>
        <span class="user-stat-label">{{ t("profile.header.statTotal") }}</span>
      </div>
    </div>

    <div class="user-actions-row">
      <button type="button" class="user-btn-pill user-btn-edit" :aria-label="t('profile.header.editProfileAria')" @click="emit('editProfile')">
        <i class="ri-pencil-line" />
        <span>{{ t("profile.header.editProfile") }}</span>
      </button>
      <button type="button" class="user-btn-pill user-btn-about" :aria-label="t('profile.header.aboutUsAria')" @click="emit('aboutUs')">
        <i class="ri-user-4-line" />
        <span>{{ t("profile.header.aboutUs") }}</span>
      </button>
    </div>

    <button type="button" class="user-btn-logout" :aria-label="t('profile.header.logoutAria')" @click="emit('logout')">
      <span class="user-logout-dot" aria-hidden="true">&middot;</span>
      <span class="user-logout-text">{{ t("profile.header.logout") }}</span>
      <span class="user-logout-dot" aria-hidden="true">&middot;</span>
    </button>
  </section>
</template>
