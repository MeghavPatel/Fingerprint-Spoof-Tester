# Memory — Fingerprint-Spoof-Tester

## Architecture & Technical Decisions
- **100% Client-Side**: No backend, no databases, no API servers, no telemetry or analytics. All detection and fingerprint calculations execute locally in the browser.
- **Stack**: React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite` with `@custom-variant dark (&:where(.dark, .dark *));`), Lucide icons, Vitest + Testing Library (unit), Playwright (E2E).
- **Path Alias**: `@/` maps to `./src/` in `tsconfig.app.json`, `vite.config.ts`, and `vitest.config.ts`.
- **Theme Persistence**: `useTheme` hook (`src/hooks/useTheme.ts`) reads/writes `fst_theme` in `localStorage` via `src/utils/storage.ts` and toggles the `.dark` class on `document.documentElement`.

## Folder Structure
- `src/components/ui/` — Reusable primitives (`Card`, `StatusBadge`, `Button`, `LoadingState`, `ErrorState`, `ThemeToggle`).
- `src/components/layout/` — Responsive shell (`Sidebar`, `Header`, `DashboardLayout`).
- `src/pages/` — Page views (`HomePage`, `DiagnosticSectionPage`, `PrivacyAnalysisPage`, `ComparisonPage`, `ExportPage`).
- `src/hooks/` — State hooks (`useTheme`, `useDiagnostics`).
- `src/detection/` — Modular browser/hardware detection (`browserInfo.ts`, `cpuDevice.ts`, `gpu.ts`, `webgpu.ts`, `capabilities.ts`).
- `src/fingerprinting/` — Section registry (`registry.ts`), fingerprinting modules (`canvas.ts`, `webgl.ts`, `audio.ts`, `combined.ts`), privacy analysis (`privacyAnalysis.ts`), and snapshot comparison (`comparison.ts`).
- `src/types/` — Shared TypeScript interfaces (`diagnostics.ts`, `theme.ts`, `privacy.ts`).
- `src/utils/` — Helpers (`storage.ts`, `hash.ts` with canonical JSON & Web Crypto SHA-256, `snapshotIO.ts` for schema v1.0.0 export/import/persistence).
- `src/tests/` — Vitest unit/component tests.
- `e2e/` — Playwright end-to-end tests (`smoke.spec.ts`).
- `.github/` — CI workflow (`ci.yml`), issue templates, and PR template.
- `vercel.json` — Static SPA deployment configuration with fallback rewrite to `/index.html`.

## Conventions
- Every diagnostic metric must be classified as `actual`, `estimate`, `unavailable`, or `unsupported`.
- Never transmit fingerprint data externally.
- Do not perform Git commits, pushes, or GitHub modifications.
