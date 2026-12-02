// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// GitHub Pages serves this repository from the /damex40/ sub-path, so every
// built asset URL has to be prefixed with it. Lovable hosting serves the same
// build from the root, so the prefix is applied only to the GitHub Pages build
// (the deploy workflow sets GITHUB_PAGES=true).
const GITHUB_PAGES_BASE = "/damex40/";
const isGitHubPagesBuild = process.env["GITHUB_PAGES"] === "true";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    // GitHub Pages only serves static files, so the Pages build has to write a
    // real index.html for "/" instead of rendering it on every request.
    ...(isGitHubPagesBuild ? { prerender: { enabled: true } } : {}),
  },
  vite: {
    base: isGitHubPagesBuild ? GITHUB_PAGES_BASE : "/",
  },
});
