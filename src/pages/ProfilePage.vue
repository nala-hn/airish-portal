<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import UserAmbientStage from "@/components/user/UserAmbientStage.vue";
import UserProfileHeader from "@/components/user/UserProfileHeader.vue";
import UserTabBar from "@/components/user/UserTabBar.vue";
import UserRentedTab from "@/components/user/UserRentedTab.vue";
import UserFavoriteTab from "@/components/user/UserFavoriteTab.vue";
import UserProfileTab from "@/components/user/UserProfileTab.vue";
import UserCollabsTab from "@/components/user/UserCollabsTab.vue";
import UserToast from "@/components/user/UserToast.vue";
import UserAboutSheet from "@/components/user/UserAboutSheet.vue";
import UserImpactSheet from "@/components/user/UserImpactSheet.vue";
import RentalDetailSheet from "@/components/domain/RentalDetailSheet.vue";
import BaseLoadingState from "@/components/base/BaseLoadingState.vue";
import BaseErrorState from "@/components/base/BaseErrorState.vue";
import { useUserTabs, type UserTabId } from "@/composables/useUserTabs";
import { useUserToast } from "@/composables/useUserToast";
import { useUserRentals } from "@/composables/useUserRentals";
import { useAuthStore } from "@/stores/auth.store";
import { useI18n } from "@/composables/useI18n";

const { t } = useI18n();
const router = useRouter();
const auth = useAuthStore();
const {
  activeRentals,
  latestRental,
  totalRentCount,
  lastRentLabel,
  loading: rentalsLoading,
  error: rentalsError,
  init: initRentals,
} = useUserRentals();
const { activeTab, setTab } = useUserTabs("rented");
const { message, visible, show } = useUserToast();

const profileTabRef = ref<InstanceType<typeof UserProfileTab> | null>(null);
const aboutOpen = ref(false);
const impactOpen = ref(false);
const rentalDetailOpen = ref(false);
const selectedRentalId = ref<string | null>(null);
const rentedSectionRef = ref<HTMLElement | null>(null);

const pageLoading = computed(() => !auth.profileReady || auth.profileLoading || rentalsLoading.value);
const pageError = computed(() => auth.profileError || rentalsError.value);

const activeRentCount = computed(() => activeRentals.value.length);

onMounted(() => {
  void Promise.all([auth.hydrateProfile(), initRentals()]);
});

function reloadPage() {
  void Promise.all([auth.hydrateProfile(), initRentals()]);
}

function openRental(id: string) {
  selectedRentalId.value = id;
  rentalDetailOpen.value = true;
}

function onEditProfile() {
  setTab("profile");
  setTimeout(() => profileTabRef.value?.focusName(), 120);
}

function onStatActive() {
  setTab("rented");
  show(t("profile.page.toast.activeRent", { count: activeRentCount.value }));
  setTimeout(() => rentedSectionRef.value?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
}

function onStatLast() {
  show(
    t("profile.page.toast.lastRent", {
      date: lastRentLabel.value,
      title: latestRental.value?.artworkTitle ?? "—",
    }),
  );
}

function onStatTotal() {
  impactOpen.value = true;
  show(
    t("profile.page.toast.totalImpact", {
      rentCount: totalRentCount.value,
      hours: totalRentCount.value * 2,
    }),
  );
}

function onProfileSaved(_name: string) {
  show(t("profile.page.toast.saved"));
}

function onAvatarUpdated() {
  show(t("profile.page.toast.avatarSaved"));
}

function onAvatarError(message: string) {
  show(message);
}

async function logout() {
  await auth.logout();
  await router.replace("/login");
}

function onTabChange(tab: UserTabId) {
  setTab(tab);
}
</script>

<template>
  <main class="main-content user-main-content">
    <div v-if="pageLoading" class="user-loading-shell">
      <BaseLoadingState variant="page" :message="t('common.feedback.loadingPage')" />
    </div>

    <BaseErrorState
      v-else-if="pageError"
      :message="pageError"
      @retry="reloadPage"
    />

    <template v-else>
      <UserAmbientStage :avatar-url="auth.profile.avatar" />

      <UserProfileHeader
        :profile="auth.profile"
        :active-rent-count="activeRentCount"
        :last-rent-label="lastRentLabel"
        :total-rent-count="totalRentCount"
        @stat-active="onStatActive"
        @stat-last="onStatLast"
        @stat-total="onStatTotal"
        @edit-profile="onEditProfile"
        @about-us="aboutOpen = true"
        @logout="logout"
        @avatar-updated="onAvatarUpdated"
        @avatar-error="onAvatarError"
      />

      <UserTabBar :active-tab="activeTab" @change="onTabChange" />

      <div ref="rentedSectionRef" class="user-tab-stack">
        <UserRentedTab
          v-show="activeTab === 'rented'"
          class="user-tab-pane"
          :class="{ 'is-active': activeTab === 'rented' }"
          :rentals="activeRentals"
          @open="openRental"
        />
        <UserFavoriteTab v-show="activeTab === 'favorite'" class="user-tab-pane" :class="{ 'is-active': activeTab === 'favorite' }" />
        <UserProfileTab
          v-show="activeTab === 'profile'"
          ref="profileTabRef"
          class="user-tab-pane"
          :class="{ 'is-active': activeTab === 'profile' }"
          :profile="auth.profile"
          @saved="onProfileSaved"
        />
        <UserCollabsTab v-show="activeTab === 'collabs'" class="user-tab-pane" :class="{ 'is-active': activeTab === 'collabs' }" />
      </div>

      <UserToast :message="message" :visible="visible" />

      <RentalDetailSheet v-model="rentalDetailOpen" :rental-id="selectedRentalId" />
      <UserAboutSheet v-model="aboutOpen" />
      <UserImpactSheet v-model="impactOpen" />
    </template>
  </main>
</template>

<style scoped>
.user-loading-shell {
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
