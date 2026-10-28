import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth.store";
import { useUiStore } from "@/stores/ui.store";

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

router.afterEach(() => {
  document.body.style.overflow = "";
  useUiStore().setOverlayOpen(false);
});

export default router;
