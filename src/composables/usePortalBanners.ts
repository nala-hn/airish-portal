import { ref } from "vue";
import { apiClient } from "@/lib/api-client";
import { extractErrorMessage } from "@/lib/api-error";

interface PortalBannerMetadata {
  banner_url?: string;
  alt?: string;
}

interface PortalSectionPayload {
  item_type: string;
  items: { entity_id: string | null; sort_order: number; metadata?: PortalBannerMetadata }[];
}

export interface PortalBannerKeys {
  midKey?: string;
  footerKey?: string;
}

interface BannerSlot {
  url: string | null;
  alt: string | null;
}

interface BannerCache {
  mid: BannerSlot;
  footer: BannerSlot;
}

const DEFAULT_KEYS: Required<PortalBannerKeys> = {
  midKey: "home_banner_mid",
  footerKey: "home_banner_footer",
};

let cache: BannerCache | null = null;
let fetchPromise: Promise<BannerCache> | null = null;

function parseBanner(section: PortalSectionPayload | undefined): BannerSlot {
  const metadata = section?.items?.[0]?.metadata;
  const url = metadata?.banner_url?.trim() || null;
  const alt = metadata?.alt?.trim() || null;
  return { url, alt };
}

async function fetchBanners(keys: Required<PortalBannerKeys>): Promise<BannerCache> {
  const { data } = await apiClient.get<{ data: Record<string, PortalSectionPayload> }>("/portal-sections");
  const sections = data.data;
  return {
    mid: parseBanner(sections[keys.midKey]),
    footer: parseBanner(sections[keys.footerKey]),
  };
}

export function usePortalBanners(keys: PortalBannerKeys = {}) {
  const resolvedKeys: Required<PortalBannerKeys> = {
    midKey: keys.midKey ?? DEFAULT_KEYS.midKey,
    footerKey: keys.footerKey ?? DEFAULT_KEYS.footerKey,
  };

  const mid = ref<string | null>(null);
  const footer = ref<string | null>(null);
  const midAlt = ref<string | null>(null);
  const footerAlt = ref<string | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  function applyCache(result: BannerCache) {
    mid.value = result.mid.url;
    footer.value = result.footer.url;
    midAlt.value = result.mid.alt;
    footerAlt.value = result.footer.alt;
  }

  async function init() {
    if (cache) {
      applyCache(cache);
      return;
    }

    loading.value = true;
    error.value = null;

    try {
      if (!fetchPromise) {
        fetchPromise = fetchBanners(resolvedKeys).then((result) => {
          cache = result;
          return result;
        });
      }
      applyCache(await fetchPromise);
    } catch (e) {
      error.value = extractErrorMessage(e, "Gagal memuat banner");
      mid.value = null;
      footer.value = null;
      midAlt.value = null;
      footerAlt.value = null;
    } finally {
      loading.value = false;
    }
  }

  return {
    mid,
    footer,
    midAlt,
    footerAlt,
    loading,
    error,
    init,
  };
}
