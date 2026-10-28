import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { configureApiClientAuth } from "./lib/api-client";
import { useAuthStore } from "./stores/auth.store";
import "./styles/tokens.css";
import "./styles/reset.css";
import "./style.css";
import "./styles/home/layout.css";
import "./styles/home/components.css";
import "./styles/home/stacked-slider.css";
import "./styles/home/home.css";
import "./styles/artwork/artwork.css";
import "./styles/artwork/artwork-detail.css";
import "./styles/artwork/ar-viewer.css";
import "./styles/rent/rent.css";
import "./styles/artist/artist.css";
import "./styles/article/articles.css";
import "./styles/article/article-detail.css";
import "./styles/auth/login.css";
import "./styles/user/user.css";
import "./styles/user/corporate.css";
import "./styles/base/feedback.css";
import { bootstrapA11ySettings } from "./composables/useA11ySettings";

import { useToastStore } from "./stores/toast.store";

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);
app.use(router);

// Global Vue error handler
app.config.errorHandler = (err, _instance, info) => {
  console.error("[Airish Portal Error]", err, info);
};

window.addEventListener("unhandledrejection", (event) => {
  console.error("[Unhandled Promise Rejection]", event.reason);
});

configureApiClientAuth({
  clearSession: () => useAuthStore(pinia).sessionExpired(),
  onSessionExpired: () => {
    const auth = useAuthStore(pinia);
    const wasLoggedIn = auth.isLoggedIn;
    auth.sessionExpired();

    if (wasLoggedIn) {
      useToastStore(pinia).warning("Sesi Anda telah berakhir. Silakan masuk kembali.", {
        title: "Sesi Berakhir",
        duration: 5000,
      });
    }

    const route = router.currentRoute.value;
    if (route.meta?.requiresAuth && route.name !== "login") {
      void router.push({ name: "login", query: { redirect: route.fullPath } });
    }
  },
});


bootstrapA11ySettings();
app.mount("#app");

