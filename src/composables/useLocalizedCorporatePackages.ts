import { ref } from "vue";
import { corporatePackageService } from "@/services/corporate-package.service";
import { unwrapArray } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import { toCorporatePackageCard } from "@/mappers/corporate-package.mapper";
import { useI18n } from "@/composables/useI18n";
import type { CorporatePackageApi, CorporatePackageCard } from "@/types/corporate-package";

const packages = ref<CorporatePackageCard[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
let loaded = false;
let loadPromise: Promise<void> | null = null;

export function useLocalizedCorporatePackages() {
  const { t } = useI18n();

  async function load(force = false) {
    if (loadPromise && !force) return loadPromise;
    if (loaded && !force) return;

    loading.value = true;
    error.value = null;

    loadPromise = (async () => {
      try {
        const response = await corporatePackageService.list();
        const rows = unwrapArray<CorporatePackageApi>(response);
        const suffix = t("profile.collabs.pricePerMonth");
        packages.value = rows.map((row) => toCorporatePackageCard(row, suffix));
        loaded = true;
      } catch (e) {
        error.value = extractErrorMessage(e, "Gagal memuat paket");
        packages.value = [];
        loaded = false;
      } finally {
        loading.value = false;
        loadPromise = null;
      }
    })();

    return loadPromise;
  }

  function getPackageById(id: string) {
    return packages.value.find((p) => p.id === id);
  }

  return { packages, loading, error, load, getPackageById };
}
