import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",
      strategies: "generateSW",

      includeAssets: [
        "favicon.ico",
        "pwa-192x192.png",
        "pwa-512x512.png",
      ],

      manifest: {
        name: "Yolia",
        short_name: "Yolia",
        description:
          "Aplicación web progresiva para la consulta de plantas medicinales.",

        theme_color: "#183326",
        background_color: "#F4F0E6",

        display: "standalone",
        start_url: "/",
        scope: "/",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
globPatterns: [
  "**/*.{js,css,html,ico,svg}",
],

        globIgnores: [
          "**/assets/cicatrizantes-*.png",
          "**/assets/calmantes-*.png",
          "**/assets/digestivas-*.png",
        ],

        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,

        cleanupOutdatedCaches: true,

        navigateFallback: "/index.html",

        navigateFallbackDenylist: [
          /^\/api\//,
        ],

        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],

  server: {
    host: true,
  },

  preview: {
    host: true,
    allowedHosts: [
      "reliable-dream-production-a4d1.up.railway.app",
      "yolia.net",
      "www.yolia.net",
    ],
  },
});