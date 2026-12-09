# Fingerprint-Spoof-Tester

A **100% client-side**, privacy-focused browser fingerprinting and hardware diagnostics web application. Inspect what your browser exposes to websites, understand how fingerprinting works, and verify whether your privacy protections or spoofing tools behave consistently—without sending a single byte to any server.

## Screenshots

> _Placeholder: Add light/dark mode dashboard, Privacy Analysis, and Fingerprint Comparison screenshots here before public release._

## Features
- **Zero Telemetry & Local-Only Execution**: No backend, no databases, no analytics, and no external network transmission.
- **CPU, Device & Browser Detection**: `hardwareConcurrency`, `deviceMemory`, `userAgentData` (Client Hints), screen geometry, DPR, color depth, touch capability, timezone, languages, and Web API availability.
- **GPU, WebGL & WebGPU Diagnostics**: WebGL 1/2 context detection, vendor/renderer extraction (with masked/software renderer detection), shader precision, GPU limits, and graceful WebGPU adapter inspection with automatic WebGL context disposal.
- **Canvas & AudioContext Fingerprinting**: Deterministic Canvas 2D and silent `OfflineAudioContext` rendering hashed locally with Web Crypto `SHA-256` and canonical JSON serialization.
- **Privacy Analysis**: Separates directly detected protections (GPC, DNT, blocked Canvas), possible protections (UA reduction, WebGL masking), inferred restrictions, and non-detectable behaviors.
- **Local Snapshot Comparison & JSON Export/Import**: Save scan snapshots in `localStorage`, export schema `1.0.0` JSON reports, safely import & validate previous reports, and compare changes side-by-side.
- **Accessible Light & Dark Themes**: Persisted locally via `localStorage` with `prefers-reduced-motion` support and keyboard navigation.

## Technology Stack
- **Frontend**: React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Lucide Icons
- **Testing**: Vitest, Testing Library, jsdom, Playwright
- **Deployment**: Static SPA (`vercel.json` included)

## Architecture Overview
- `src/detection/` — Feature-detection modules (`cpuDevice.ts`, `gpu.ts`, `webgpu.ts`, `capabilities.ts`, `browserInfo.ts`)
- `src/fingerprinting/` — Fingerprinting & analysis engines (`canvas.ts`, `webgl.ts`, `audio.ts`, `combined.ts`, `privacyAnalysis.ts`, `comparison.ts`, `registry.ts`)
- `src/hooks/` — State management (`useTheme.ts`, `useDiagnostics.ts`)
- `src/utils/` — Canonical JSON + SHA-256 (`hash.ts`), snapshot export/import (`snapshotIO.ts`), `localStorage` helpers (`storage.ts`)
- `src/pages/` — Views (`HomePage.tsx`, `DiagnosticSectionPage.tsx`, `PrivacyAnalysisPage.tsx`, `ComparisonPage.tsx`, `ExportPage.tsx`)
- `src/components/` — Reusable UI primitives and responsive `DashboardLayout`

## Installation & Development

```bash
npm install
npm run dev
```

## Build & Deployment (Vercel Static SPA)

```bash
npm run build
npm run preview
```

Deploy directly to Vercel as a static frontend using the included `vercel.json` (no serverless functions or backend routes).

## Testing

```bash
npm test          # Run Vitest unit & component tests
npm run test:e2e  # Run Playwright end-to-end browser tests
```

## Browser Compatibility
- **Chrome / Edge / Brave / Chromium**: Full support for CPU, Client Hints, WebGL, WebGPU (where enabled), Canvas, and AudioContext.
- **Firefox**: Full support for WebGL, Canvas, AudioContext, and core browser info; `navigator.deviceMemory` and `navigator.userAgentData` are intentionally unsupported and reported as such.
- **Safari**: Supports WebGL, Canvas, AudioContext, and core browser info; `deviceMemory` and `userAgentData` are unsupported, and WebGPU depends on Safari version/flags.

## Privacy Policy
Fingerprint-Spoof-Tester executes 100% locally in your browser. It does not collect, store on servers, or transmit any fingerprint data, telemetry, or analytics. Local snapshots are stored only in your browser's `localStorage` and can be cleared at any time.

## Known Limitations
- Browsers intentionally withhold exact physical CPU model strings.
- Network-level tracking protection and cross-origin third-party cookie blocking cannot be verified without external requests, which this app never makes.
- A fingerprint hash is not proof of unique device identity.

## Contributing
See [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).

## License
MIT — see [LICENSE](./LICENSE).
