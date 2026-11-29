import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { compression } from "vite-plugin-compression2";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Generate gzip compressed assets for the server to serve
    compression({
      algorithm: "gzip",
      exclude: [/\.(png|jpg|webp|gif|avif|woff2)$/],
      deleteOriginalAssets: false,
    }),
    // Generate brotli compressed assets (smaller than gzip)
    compression({
      algorithm: "brotliCompress",
      exclude: [/\.(png|jpg|webp|gif|avif|woff2)$/],
      deleteOriginalAssets: false,
    }),
  ],
  build: {
    // Target modern browsers for smaller output
    target: "es2020",
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Split framer-motion into its own chunk (largest dep)
          if (id.includes("framer-motion")) return "vendor-motion";
          // Split router
          if (id.includes("react-router")) return "vendor-router";
          // Split icons
          if (id.includes("react-icons")) return "vendor-icons";
          // React core (react + react-dom always co-bundled by Vite)
          if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/")) {
            return "vendor-react";
          }
        },
      },
    },
    cssMinify: true,
    sourcemap: false,
  },
  optimizeDeps: {
    include: ["react", "react-dom", "framer-motion"],
  },
});
