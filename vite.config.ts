import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "node:path";

// Mobile-constrained layout — dev server intentionally mirrors a phone
// viewport in spirit (actual width constraint is handled in App.vue's root
// container, not here) since this is a "mobile web" product, not native.
export default defineConfig(({ mode }) => {
  const repoRoot = path.resolve(__dirname, "../..");
  const rootEnv = loadEnv(mode, repoRoot, "");
  const portalEnv = loadEnv(mode, __dirname, "");
  const googleClientId =
    portalEnv.VITE_GOOGLE_CLIENT_ID ||
    rootEnv.VITE_GOOGLE_CLIENT_ID ||
    rootEnv.GOOGLE_CLIENT_ID ||
    "";

  return {
    plugins: [vue()],
    resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
    // Same-origin API: the browser only talks to :5174, so HttpOnly session
    // cookies need no CORS. Host/Origin headers are intentionally NOT rewritten
    // (changeOrigin: false) because the API's CSRF check compares them.
    server: {
      host: "localhost",
      port: 5174,
      proxy: {
        "/api": {
          target: process.env.API_PROXY_TARGET ?? "http://localhost:3000",
          changeOrigin: false,
        },
      },
    },
    envDir: __dirname,
    define: {
      "import.meta.env.VITE_GOOGLE_CLIENT_ID": JSON.stringify(googleClientId),
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules")) {
              if (id.includes("swiper")) return "vendor-swiper";
              if (id.includes("@vueuse")) return "vendor-vueuse";
              if (id.includes("vue") || id.includes("pinia")) return "vendor-vue";
            }
          },
        },
      },
    },
  };
});
