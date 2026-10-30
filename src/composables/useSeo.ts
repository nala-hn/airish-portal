import { onBeforeUnmount, watchEffect, type MaybeRefOrGetter, toValue } from "vue";
import type { ArtworkDetailViewModel } from "@/types/artwork";
import type { ArtistDetailViewModel } from "@/types/artist";
import type { ArticleCard } from "@/types/article";

export interface SeoConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  url?: string;
  canonicalPath?: string;
  type?: "website" | "article" | "profile" | "product";
  noindex?: boolean;
  publishedTime?: string;
  author?: string;
  section?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const SITE_NAME = "Airish — Galeri Seni Inklusif & Sewa Lukisan ESG";
const DEFAULT_TITLE = "Airish — Galeri Seni Inklusif Anak Istimewa (ABK) & Sewa Lukisan Korporat ESG";
const DEFAULT_DESCRIPTION =
  "Platform galeri seni inklusif pertama di Indonesia oleh Paranjana × YEP Yogyakarta. Sewa atau beli lukisan autentik karya seniman cilik berkebutuhan khusus (ABK & neurodivergen) dengan fitur WebAR, kurator audio A11y, dan laporan dampak sosial ESG terukur.";
const DEFAULT_KEYWORDS = [
  "Airish",
  "seni inklusif",
  "lukisan anak berkebutuhan khusus",
  "seniman ABK",
  "seniman neurodivergen",
  "sewa lukisan kantor",
  "sewa karya seni korporat",
  "program CSR seni",
  "dampak sosial ESG",
  "terapi seni anak",
  "galeri seni Yogyakarta",
  "Paranjana",
  "Youth Exceeding Program",
  "lukisan autisme",
  "lukisan down syndrome",
  "WebAR lukisan",
];
const DEFAULT_IMAGE = "/assets/images/artwork-3.jpg";

export function getSiteOrigin(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "https://airish.id";
}

function resolveAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return getSiteOrigin();
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const origin = getSiteOrigin().replace(/\/$/, "");
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${cleanPath}`;
}

function setOrCreateMeta(attrName: "name" | "property", attrValue: string, content: string) {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function removeMeta(attrName: "name" | "property", attrValue: string) {
  if (typeof document === "undefined") return;
  const el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (el) el.remove();
}

function setCanonicalLink(url: string) {
  if (typeof document === "undefined") return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

function setDynamicJsonLd(data?: Record<string, unknown> | Array<Record<string, unknown>>) {
  if (typeof document === "undefined") return;
  const selector = 'script[type="application/ld+json"][data-seo-dynamic="true"]';
  let script = document.head.querySelector<HTMLScriptElement>(selector);

  if (!data) {
    if (script) script.remove();
    return;
  }

  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo-dynamic", "true");
    document.head.appendChild(script);
  }

  const payload = Array.isArray(data)
    ? { "@context": "https://schema.org", "@graph": data }
    : { "@context": "https://schema.org", ...data };

  script.textContent = JSON.stringify(payload);
}

export function applySeo(config: SeoConfig = {}) {
  if (typeof document === "undefined") return;

  const fullTitle = config.title
    ? config.title.includes("Airish")
      ? config.title
      : `${config.title} | Airish — Seni Inklusif`
    : DEFAULT_TITLE;

  const description = (config.description || DEFAULT_DESCRIPTION).trim();
  const keywords = config.keywords?.length
    ? Array.from(new Set([...config.keywords, ...DEFAULT_KEYWORDS])).join(", ")
    : DEFAULT_KEYWORDS.join(", ");

  const currentPath =
    config.canonicalPath ??
    config.url ??
    (typeof window !== "undefined" ? window.location.pathname : "/");

  const canonicalUrl = resolveAbsoluteUrl(currentPath);
  const imageUrl = resolveAbsoluteUrl(config.image || DEFAULT_IMAGE);
  const imageAlt = config.imageAlt || fullTitle;
  const ogType = config.type || "website";
  const robotsContent = config.noindex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

  document.title = fullTitle;

  setOrCreateMeta("name", "description", description);
  setOrCreateMeta("name", "keywords", keywords);
  setOrCreateMeta("name", "robots", robotsContent);
  setOrCreateMeta("name", "googlebot", robotsContent);
  setOrCreateMeta("name", "author", config.author || "Airish (Paranjana × YEP Yogyakarta)");

  setCanonicalLink(canonicalUrl);

  // Open Graph
  setOrCreateMeta("property", "og:site_name", SITE_NAME);
  setOrCreateMeta("property", "og:title", fullTitle);
  setOrCreateMeta("property", "og:description", description);
  setOrCreateMeta("property", "og:type", ogType);
  setOrCreateMeta("property", "og:url", canonicalUrl);
  setOrCreateMeta("property", "og:image", imageUrl);
  setOrCreateMeta("property", "og:image:alt", imageAlt);
  setOrCreateMeta("property", "og:locale", "id_ID");
  setOrCreateMeta("property", "og:locale:alternate", "en_US");

  // Twitter Card
  setOrCreateMeta("name", "twitter:card", "summary_large_image");
  setOrCreateMeta("name", "twitter:title", fullTitle);
  setOrCreateMeta("name", "twitter:description", description);
  setOrCreateMeta("name", "twitter:image", imageUrl);
  setOrCreateMeta("name", "twitter:image:alt", imageAlt);

  // Article specific metadata
  if (ogType === "article") {
    if (config.publishedTime) setOrCreateMeta("property", "article:published_time", config.publishedTime);
    if (config.author) setOrCreateMeta("property", "article:author", config.author);
    if (config.section) setOrCreateMeta("property", "article:section", config.section);
  } else {
    removeMeta("property", "article:published_time");
    removeMeta("property", "article:author");
    removeMeta("property", "article:section");
  }

  setDynamicJsonLd(config.jsonLd);
}

export function useSeo(source: MaybeRefOrGetter<SeoConfig | null | undefined>) {
  watchEffect(() => {
    const cfg = toValue(source);
    if (cfg) {
      applySeo(cfg);
    }
  });

  onBeforeUnmount(() => {
    setDynamicJsonLd(undefined);
  });
}

// ── Schema.org JSON-LD Builders for Rich Results & AI Search ─────────────────

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: resolveAbsoluteUrl(item.path),
    })),
  };
}

export function buildArtworkJsonLd(artwork: ArtworkDetailViewModel): Array<Record<string, unknown>> {
  const url = resolveAbsoluteUrl(`/artworks/${artwork.slug}`);
  const imageUrl = resolveAbsoluteUrl(artwork.image);
  const availability =
    artwork.status === "available"
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock";

  const offers: Array<Record<string, unknown>> = [];

  if (artwork.isForRent !== false && artwork.priceMonthly > 0) {
    offers.push({
      "@type": "Offer",
      name: "Sewa Karya Seni Bulanan (Termasuk Asuransi & Kurir White-Glove)",
      price: artwork.priceMonthly,
      priceCurrency: "IDR",
      availability,
      url: resolveAbsoluteUrl(`/rent/${artwork.slug}`),
      itemCondition: "https://schema.org/NewCondition",
      description: `Sewa karya "${artwork.title}" mulai Rp ${artwork.priceMonthly.toLocaleString("id-ID")}/bulan. Mendanai ${artwork.esgImpact.therapyHours} jam terapi sensorik & ${artwork.esgImpact.educationSavingPct} tabungan pendidikan anak.`,
    });
  }

  if (artwork.isForSale !== false && artwork.priceSell && artwork.priceSell > 0) {
    offers.push({
      "@type": "Offer",
      name: "Beli Hak Milik Penuh (Termasuk Sertifikat Keaslian / COA)",
      price: artwork.priceSell,
      priceCurrency: "IDR",
      availability,
      url: resolveAbsoluteUrl(`/rent/${artwork.slug}?mode=buy`),
      itemCondition: "https://schema.org/NewCondition",
    });
  }

  return [
    buildBreadcrumbJsonLd([
      { name: "Beranda", path: "/" },
      { name: "Galeri Karya", path: "/artworks" },
      { name: artwork.title, path: `/artworks/${artwork.slug}` },
    ]),
    {
      "@type": ["VisualArtwork", "Product"],
      "@id": `${url}#artwork`,
      name: artwork.title,
      url,
      image: artwork.images?.length ? artwork.images.map(resolveAbsoluteUrl) : [imageUrl],
      description:
        artwork.curatorNotes ||
        artwork.visualA11yDescription ||
        `Karya seni inklusif "${artwork.title}" oleh ${artwork.artistName} (${artwork.artistSpecialty}).`,
      artform: artwork.category || "Lukisan",
      artMedium: artwork.medium,
      surface: "Kanvas",
      width: artwork.dimensions,
      dateCreated: String(artwork.year || 2026),
      inLanguage: "id-ID",
      accessibilitySummary: artwork.visualA11yDescription,
      creator: {
        "@type": "Person",
        name: artwork.artistName,
        description: artwork.artistBio || `Seniman cilik berkebutuhan khusus (${artwork.artistSpecialty}) di Airish.`,
        homeLocation: artwork.artistCity
          ? { "@type": "Place", name: artwork.artistCity }
          : undefined,
      },
      brand: {
        "@type": "Brand",
        name: "Airish — Galeri Seni Inklusif",
      },
      additionalProperty: [
        {
          "@type": "PropertyValue",
          name: "Kondisi / Keistimewaan Seniman",
          value: artwork.artistSpecialty,
        },
        {
          "@type": "PropertyValue",
          name: "Gerakan Seni",
          value: artwork.artMovement,
        },
        {
          "@type": "PropertyValue",
          name: "Dimensi Fisik",
          value: artwork.dimensions,
        },
        {
          "@type": "PropertyValue",
          name: "Dampak ESG Terapi Sensorik",
          value: `${artwork.esgImpact.therapyHours} Jam Terapi`,
        },
        {
          "@type": "PropertyValue",
          name: "Dampak ESG Alat Seni Khusus",
          value: `${artwork.esgImpact.artKitUnits} Paket Kit Seni`,
        },
        {
          "@type": "PropertyValue",
          name: "Alokasi Tabungan Pendidikan Anak",
          value: artwork.esgImpact.educationSavingPct,
        },
      ],
      offers: offers.length === 1 ? offers[0] : offers,
    },
  ];
}

export function buildArtistJsonLd(artist: ArtistDetailViewModel): Array<Record<string, unknown>> {
  const url = resolveAbsoluteUrl(`/artists?view=${encodeURIComponent(artist.slug)}`);
  const imageUrl = resolveAbsoluteUrl(artist.heroImage || artist.avatar);

  return [
    buildBreadcrumbJsonLd([
      { name: "Beranda", path: "/" },
      { name: "Seniman Kami", path: "/artists" },
      { name: artist.name, path: `/artists?view=${encodeURIComponent(artist.slug)}` },
    ]),
    {
      "@type": "ProfilePage",
      "@id": `${url}#profile`,
      name: `${artist.name} — Profil Seniman Inklusif Airish`,
      url,
      mainEntity: {
        "@type": "Person",
        name: artist.name,
        image: imageUrl,
        description: `${artist.bio} ${artist.uniqueStory || ""}`.trim(),
        jobTitle: `Seniman Muda Inklusif (${artist.diagnosisLabel})`,
        homeLocation: {
          "@type": "Place",
          name: artist.city,
        },
        knowsAbout: [artist.diagnosisLabel, "Seni Lukis Inklusif", ...(artist.tags || [])],
        memberOf: {
          "@type": "Organization",
          name: "Airish — Galeri Seni Inklusif",
        },
      },
    },
  ];
}

export function buildArticleJsonLd(article: ArticleCard): Array<Record<string, unknown>> {
  const url = resolveAbsoluteUrl(`/articles/${article.slug}`);
  const imageUrl = resolveAbsoluteUrl(article.image);

  return [
    buildBreadcrumbJsonLd([
      { name: "Beranda", path: "/" },
      { name: "Artikel & Literasi", path: "/articles" },
      { name: article.title, path: `/articles/${article.slug}` },
    ]),
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: article.title,
      description: article.summary,
      image: [imageUrl],
      author: {
        "@type": "Person",
        name: article.author,
      },
      publisher: {
        "@type": "Organization",
        name: "Airish — Galeri Seni Inklusif",
        logo: {
          "@type": "ImageObject",
          url: resolveAbsoluteUrl("/assets/images/favicon.svg"),
        },
      },
      articleSection: article.category || "Seni Inklusif & Dampak ESG",
      inLanguage: "id-ID",
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": url,
      },
    },
  ];
}

