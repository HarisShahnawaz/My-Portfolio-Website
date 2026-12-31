import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { compression } from "vite-plugin-compression2";
import fs from "fs";
import path from "path";

function loadDotEnvForDevApi() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith("'") && val.endsWith("'")) ||
      (val.startsWith('"') && val.endsWith('"'))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const localApiDevPlugin = () => ({
  name: "local-api-dev",
  configureServer(server) {
    loadDotEnvForDevApi();

    const routes = {
      "/api/auth": "/api/auth.js",
      "/api/admin": "/api/admin.js",
      "/api/track": "/api/track.js",
    };

    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url || "/", "http://localhost");
      const modulePath = routes[url.pathname];
      if (!modulePath) return next();

      try {
        req.query = Object.fromEntries(url.searchParams.entries());
        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (body) => {
          if (!res.getHeader("Content-Type")) {
            res.setHeader("Content-Type", "application/json; charset=utf-8");
          }
          res.end(JSON.stringify(body));
          return res;
        };
        res.send = (body) => {
          res.end(body);
          return res;
        };

        const mod = await server.ssrLoadModule(modulePath);
        await mod.default(req, res);
      } catch (err) {
        console.error("Local API dev error:", err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ ok: false, error: "Local API server error" }));
        }
      }
    });
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    localApiDevPlugin(),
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
