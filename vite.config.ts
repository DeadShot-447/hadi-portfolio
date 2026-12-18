import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Local ambient shape so this file compiles without @types/node installed.
declare const process: { cwd(): string; env: Record<string, string | undefined> };

/**
 * Replaces __SITE_URL__ in index.html.
 * Uses VITE_SITE_URL from the environment/.env, falling back to the Vercel
 * production URL when set, then localhost — never leaves the literal token.
 * (Custom placeholder, not %VITE_*%, so builds without a .env file such as a
 * clean Vercel deploy never emit Vite's undefined-env warning.)
 */
function siteUrlPlugin(): Plugin {
  return {
    name: "hadi-site-url",
    transformIndexHtml(html, ctx) {
      const mode = ctx.server ? "development" : "production";
      const env = loadEnv(mode, process.cwd(), "");
      const url = (
        env.VITE_SITE_URL ||
        process.env.VITE_SITE_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
          ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
          : "") ||
        "http://localhost:5173"
      ).replace(/\/$/, "");
      return html.replaceAll("__SITE_URL__", url);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), siteUrlPlugin()],
  server: {
    host: true,
    port: 5173,
    strictPort: false,
  },
  preview: {
    host: true,
    port: 4173,
    strictPort: false,
  },
  build: {
    target: "es2020",
    outDir: "dist",
    sourcemap: false,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Split the heavy 3D + animation engines out of the entry chunk
        // so first paint is not blocked by three.js / gsap.
        manualChunks: {
          react: ["react", "react-dom"],
          three: ["three", "three-stdlib"],
          gsap: ["gsap", "gsap-trial", "@gsap/react"],
        },
      },
    },
  },
});
