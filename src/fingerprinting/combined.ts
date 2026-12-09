import { detectBrowserAndCapabilities } from '@/detection/capabilities';
import { detectCpuAndDevice } from '@/detection/cpuDevice';
import type { DiagnosticMetric } from '@/types/diagnostics';
import { canonicalSerialize, sha256Hex } from '@/utils/hash';
import { runAudioFingerprint } from './audio';
import { runCanvasFingerprint } from './canvas';
import { runWebGLFingerprint } from './webgl';

export async function runCombinedFingerprint(): Promise<DiagnosticMetric[]> {
  const [cpu, browser, canvas, webgl, audio] = await Promise.all([
    detectCpuAndDevice(),
    Promise.resolve(detectBrowserAndCapabilities()),
    runCanvasFingerprint(),
    runWebGLFingerprint(),
    runAudioFingerprint(),
  ]);

  const payload = {
    cpu: cpu.map((m) => ({ id: m.id, value: m.value, classification: m.classification })),
    browser: browser.map((m) => ({ id: m.id, value: m.value, classification: m.classification })),
    canvasHash: canvas.find((m) => m.id === 'canvas-hash')?.value ?? null,
    webglHash: webgl.find((m) => m.id === 'webgl-render-hash')?.value ?? null,
    audioHash: audio.find((m) => m.id === 'audio-hash')?.value ?? null,
  };

  const canonical = canonicalSerialize(payload);
  const combinedHash = await sha256Hex(canonical);

  return [
    {
      id: 'combined-fingerprint-hash',
      label: 'Combined Browser Fingerprint (SHA-256)',
      value: combinedHash ?? 'Web Crypto unavailable',
      classification: combinedHash ? 'actual' : 'unavailable',
      availability: combinedHash ? 'detected' : 'unavailable',
      explanation:
        'SHA-256 digest of canonically serialized local signals. Note: A hash is not proof of a unique device identity—identical configurations or spoofed profiles can share the same hash.',
      rawDetails: payload,
    },
    ...cpu.slice(0, 3),
  ];
}
