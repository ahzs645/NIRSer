# NIRSer Web

Acquisition, analysis, and visualization for NIRS data, running entirely in the browser —
React + TypeScript + Vite, no backend.

## Progressive web app

The production build emits a web app manifest and a Workbox service worker (via
`vite-plugin-pwa`), so NIRSer can be installed from the browser and launched in its own
window like the legacy JavaFX app.

- **Install** — Chromium browsers get an "Install app" pill in the bottom-right corner;
  dismissing it is remembered in `localStorage`. Safari installs through
  *Share → Add to Dock / Add to Home Screen*, which needs no prompt from the page.
- **Offline** — the app shell, the visualizer artwork in `public/nirs-assets/`, and the
  bundled BRUNO `example_data.mat` are precached, so an installed app opens and analyses
  data with no network at all. Connecting a device still needs Web Serial, which requires a
  secure context (`https://` or `localhost`).
- **Updates** — `registerType: 'prompt'`, not `autoUpdate`: a new deploy raises an
  "Update available" notice rather than reloading on its own, because a silent reload during
  a live recording would drop unsaved samples. GitHub Pages serves with
  `cache-control: max-age=600`, so an already-open tab can take several minutes to notice a
  new deploy.
- **Base path** — `start_url`, `scope`, the precache entries, and the service worker's own
  scope all follow Vite's `base`, so one build works both at a domain root and under
  `/<repo>/` on project Pages.

The service worker is disabled in `npm run dev` so reloads always serve fresh modules; flip
`devOptions.enabled` in `vite.config.ts` to exercise it there. Otherwise use
`npm run build && npm run preview`.

### Icons

`public/icons/icon.svg` (rounded, `purpose: any`) and `public/icons/maskable.svg`
(full-bleed, glyph kept inside the maskable safe zone) are the sources for the mark. The
PNGs next to them — `icon-192.png`, `icon-512.png`, `maskable-512.png`, and the 180px
`apple-touch-icon.png` — are rasterized from those two files, so regenerate them with any
SVG rasterizer if the mark changes.

## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
