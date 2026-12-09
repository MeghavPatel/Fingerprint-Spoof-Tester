# Fingerprint-Spoof-Tester

A 100% client-side, privacy-focused browser fingerprinting and hardware diagnostics tool.

## Features
- **Zero Telemetry**: All diagnostics run locally in your browser. Nothing is ever sent to a server.
- **Transparent Signal Classification**: Clearly distinguishes `actual`, `estimate`, `unavailable`, and `unsupported` APIs.
- **Modular Diagnostic Sections**: Overview, CPU & Hardware, GPU, WebGL, WebGPU, Canvas, AudioContext, Browser Information, Privacy Analysis, Fingerprint Comparison, and Export Results.
- **Light & Dark Themes**: Persisted locally via `localStorage`.

## Development

```bash
npm install
npm run dev
```

## Testing

```bash
npm test          # Vitest unit/component tests
npm run build     # TypeScript check + Vite production build
npm run test:e2e  # Playwright E2E tests
```

## License
MIT — see [LICENSE](./LICENSE).
