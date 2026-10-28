import { computed, ref } from "vue";
import { sponsorService } from "@/services/sponsor.service";
import { extractErrorMessage } from "@/lib/api-error";
import type { SponsorCard, SponsorItem } from "@/types/sponsor";

export function useHomeSponsors() {
  const rawSponsors = ref<SponsorItem[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function init() {
    loading.value = true;
    error.value = null;

    try {
      const response = await sponsorService.list();
      const list = response.data?.data ?? [];
      rawSponsors.value = Array.isArray(list) ? list : [];
    } catch (e) {
      error.value = extractErrorMessage(e, "Gagal memuat sponsor");
    } finally {
      loading.value = false;
    }
  }

  const sponsors = computed<SponsorCard[]>(() => {
    return rawSponsors.value
      .filter((item) =>
        item.isActive !== undefined
          ? item.isActive
          : item.is_active !== undefined
            ? item.is_active
            : true,
      )
      .map((item) => ({
        id: item.id,
        name: item.name,
        logoUrl: item.logoUrl || item.logo_url || "",
        websiteUrl: item.websiteUrl || item.website_url || null,
        tier: item.tier || "partner",
        description: item.description ?? null,
      }));
  });

  const showEmpty = computed(() => !loading.value && !error.value && sponsors.value.length === 0);

  return {
    sponsors,
    loading,
    error,
    showEmpty,
    init,
    reload: init,
  };
}
