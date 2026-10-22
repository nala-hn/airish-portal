import { computed, type Ref } from "vue";
import type { UserProfile } from "@/data/mock";
import { useI18n } from "@/composables/useI18n";

export function useLocalizedProfile(profile: Ref<UserProfile>) {
  const { t } = useI18n();

  const displayBio = computed(() =>
    profile.value.bioKey && !profile.value.bio ? t(profile.value.bioKey) : profile.value.bio,
  );

  const displayLocation = computed(() =>
    profile.value.locationKey && !profile.value.location
      ? t(profile.value.locationKey)
      : profile.value.location,
  );

  return { displayBio, displayLocation };
}
