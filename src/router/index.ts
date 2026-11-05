import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth.store";
import { useUiStore } from "@/stores/ui.store";
import { applySeo, buildBreadcrumbJsonLd, type SeoConfig } from "@/composables/useSeo";

export const routeSeoMap: Record<string, SeoConfig> = {
  home: {
    title: "Airish — Galeri Seni Inklusif Anak Istimewa (ABK) & Sewa Lukisan Korporat ESG",
    description:
      "Platform galeri seni inklusif pertama di Indonesia oleh Paranjana × YEP Yogyakarta. Sewa atau beli lukisan autentik karya seniman cilik berkebutuhan khusus (ABK & neurodivergen) dengan fitur WebAR, kurator audio A11y, dan dampak sosial ESG terukur.",
    canonicalPath: "/",
    jsonLd: buildBreadcrumbJsonLd([{ name: "Beranda", path: "/" }]),
  },
  artworks: {
    title: "Galeri Karya Lukisan Inklusif — Sewa & Koleksi Karya Seniman ABK",
    description:
      "Jelajahi katalog lukisan dan karya seni terkurasi oleh seniman cilik berkebutuhan khusus (Down Syndrome, Spektrum Autisme, ADHD, Cerebral Palsy, Low Vision, Tunarungu). Tersedia untuk sewa bulanan kantor/rumah maupun pembelian hak milik dengan WebAR.",
    canonicalPath: "/artworks",
    jsonLd: [
      buildBreadcrumbJsonLd([
        { name: "Beranda", path: "/" },
        { name: "Galeri Karya", path: "/artworks" },
      ]),
      {
        "@type": "CollectionPage",
        name: "Galeri Karya Seni Inklusif Airish",
        description:
          "Katalog kurasi lukisan anak berkebutuhan khusus (ABK & neurodivergen) untuk sewa korporat dan koleksi pribadi.",
        url: "https://airish.id/artworks",
      },
    ],
  },
  artists: {
    title: "Profil Seniman Cilik & Neurodivergen — Talenta Istimewa Airish",
    description:
      "Kenali lebih dekat para seniman muda berkebutuhan khusus (Spektrum Autisme, Down Syndrome, Cerebral Palsy, ADHD, Low Vision, Tunarungu) di balik mahakarya seni inklusif Airish Yogyakarta.",
    canonicalPath: "/artists",
    jsonLd: [
      buildBreadcrumbJsonLd([
        { name: "Beranda", path: "/" },
        { name: "Seniman Kami", path: "/artists" },
      ]),
      {
        "@type": "CollectionPage",
        name: "Direktori Seniman Muda Inklusif Airish",
        description:
          "Profil, kisah inspiratif, proses kreatif, dan kontribusi jam terapi seniman cilik berkebutuhan khusus binaan Airish.",
        url: "https://airish.id/artists",
      },
    ],
  },
  articles: {
    title: "Literasi Seni Inklusif, Liputan Pameran & Laporan Dampak CSR / ESG",
    description:
      "Baca cerita pendampingan komunitas ABK di Yogyakarta, studi kasus kolaborasi CSR & ESG korporat, liputan pameran seni inklusif, dan laporan transparansi donasi terapi Airish.",
    canonicalPath: "/articles",
    jsonLd: [
      buildBreadcrumbJsonLd([
        { name: "Beranda", path: "/" },
        { name: "Artikel & Literasi", path: "/articles" },
      ]),
      {
        "@type": "Blog",
        name: "Literasi & Wawasan Seni Inklusif Airish",
        description:
          "Kumpulan artikel edukasi seni inklusif, kisah seniman neurodivergen, dan laporan dampak sosial ESG.",
        url: "https://airish.id/articles",
      },
    ],
  },
  partnership: {
    title: "Kemitraan Korporat, Publikasi Artikel CSR & Penempatan Banner ESG",
    description:
      "Tingkatkan eksposur nilai keberlanjutan (ESG) dan CSR perusahaan Anda bersama Airish melalui publikasi artikel CSR terkurasi, penempatan banner kampanye, dan rotasi karya seni kantor.",
    canonicalPath: "/partnership",
    jsonLd: [
      buildBreadcrumbJsonLd([
        { name: "Beranda", path: "/" },
        { name: "Kemitraan Korporat & CSR", path: "/partnership" },
      ]),
      {
        "@type": "Service",
        name: "Kemitraan Strategis CSR & Publikasi ESG Airish",
        provider: {
          "@type": "Organization",
          name: "Airish — Galeri Seni Inklusif",
        },
        areaServed: "Indonesia",
        description:
          "Layanan publikasi artikel CSR kolaboratif, penempatan banner promosi berdampak sosial, dan konsultasi kurasi galeri kantor.",
      },
    ],
  },
  login: {
    title: "Masuk Akun",
    description: "Masuk ke akun Airish untuk mengelola sewa karya seni, favorit, dan laporan dampak sosial ESG Anda.",
    canonicalPath: "/login",
    noindex: true,
  },
  register: {
    title: "Daftar Akun Baru",
    description: "Buat akun Airish dan jadilah bagian dari ekosistem apresiasi seni inklusif di Indonesia.",
    canonicalPath: "/register",
    noindex: true,
  },
  "forgot-password": {
    title: "Lupa Password",
    canonicalPath: "/forgot-password",
    noindex: true,
  },
  "reset-password": {
    title: "Reset Password",
    canonicalPath: "/reset-password",
    noindex: true,
  },
  profile: {
    title: "Profil & Portofolio Dampak ESG Saya",
    canonicalPath: "/me",
    noindex: true,
  },
  "corporate-rent": {
    title: "Checkout Paket Rotasi Karya Korporat",
    noindex: true,
  },
};

const routes = [
  { path: "/", name: "home", component: () => import("../pages/HomePage.vue") },
  { path: "/artworks", name: "artworks", component: () => import("../pages/ArtworksPage.vue") },
  { path: "/artworks/:slug", name: "artwork-detail", component: () => import("../pages/ArtworkDetailPage.vue") },
  { path: "/rent/:artworkSlug", name: "rent", component: () => import("../pages/RentPage.vue") },
  { path: "/corporate/rent/:packageId", name: "corporate-rent", component: () => import("../pages/CorporateRentPage.vue"), meta: { requiresAuth: true } },
  { path: "/artists", name: "artists", component: () => import("../pages/ArtistsPage.vue") },
  { path: "/articles", name: "articles", component: () => import("../pages/ArticlesPage.vue") },
  { path: "/articles/:slug", name: "article-detail", component: () => import("../pages/ArticleDetailPage.vue") },
  { path: "/partnership", name: "partnership", component: () => import("../pages/PartnershipPage.vue") },
  { path: "/login", name: "login", component: () => import("../pages/LoginPage.vue"), meta: { guest: true } },
  { path: "/register", name: "register", component: () => import("../pages/RegisterPage.vue"), meta: { guest: true } },
  { path: "/forgot-password", name: "forgot-password", component: () => import("../pages/ForgotPasswordPage.vue"), meta: { guest: true } },
  { path: "/reset-password", name: "reset-password", component: () => import("../pages/ResetPasswordPage.vue"), meta: { guest: true } },
  { path: "/me", name: "profile", component: () => import("../pages/ProfilePage.vue"), meta: { requiresAuth: true } },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach(async (to, from) => {
  const auth = useAuthStore();

  // Saat pertama kali membuka website, jika browser membuka halaman login/register tanpa query redirect, arahkan ke home ("/")
  if (!from.name && ["login", "register"].includes(String(to.name)) && !to.query.redirect) {
    return { name: "home" };
  }

  if (to.meta.requiresAuth) {
    const sessionOk = await auth.ensureSession();
    if (!sessionOk) return { name: "login", query: { redirect: to.fullPath } };
  }
  if (to.meta.guest && auth.isLoggedIn && ["login", "register"].includes(String(to.name))) return { name: "home" };
  return true;
});

router.afterEach((to) => {
  document.body.style.overflow = "";
  useUiStore().setOverlayOpen(false);

  const routeName = String(to.name || "");
  if (routeSeoMap[routeName]) {
    applySeo(routeSeoMap[routeName]);
  }
});

export default router;
