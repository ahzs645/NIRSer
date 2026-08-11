import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  // "/" in dev and for user/org Pages; the deploy workflow sets VITE_BASE to "/<repo>/"
  // for project Pages so assets resolve under the subpath.
  base: process.env.VITE_BASE || '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // "prompt" instead of "autoUpdate": the app can be mid-acquisition over Web Serial,
      // and silently swapping the service worker out from under a running recording would
      // reload the page and lose unsaved samples. PwaStatus asks first.
      registerType: 'prompt',
      // Manifest icon srcs are relative, so they resolve against the manifest URL and keep
      // working under the GitHub Pages project subpath. start_url/scope come from `base`.
      manifest: {
        name: 'NIRSer Web',
        short_name: 'NIRSer',
        description: 'Client-side NIRS workstation for acquisition, analysis, and visualization.',
        // Matches the app's white sticky header so the standalone title bar blends into it.
        theme_color: '#ffffff',
        // slate-100, the app background, so the launch splash matches the loaded app.
        background_color: '#f1f5f9',
        display: 'standalone',
        lang: 'en',
        dir: 'ltr',
        categories: ['medical', 'science', 'productivity'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icons/maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      // The glob below already picks the icons up out of dist; letting the plugin add them
      // a second time only duplicates precache entries.
      includeManifestIcons: false,
      // Precache everything an installed app needs offline: the shell, the visualizer
      // artwork, and the BRUNO example dataset, all of which are fetched at runtime.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,gif,woff2,mat}'],
        // The analysis/BCMD bundle is well over Workbox's 2 MiB default.
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
      // Flip `enabled` to true to exercise the service worker with `npm run dev`; it is off
      // by default so dev reloads always serve fresh modules.
      devOptions: { enabled: false, type: 'module' },
    }),
  ],
  test: {
    // Global env stays node (default) so existing logic tests are unchanged;
    // DOM tests opt in per-file via `// @vitest-environment jsdom`.
    setupFiles: './src/test/setup.ts',
  },
})
