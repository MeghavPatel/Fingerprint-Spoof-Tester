import { afterEach, describe, expect, it, vi } from 'vitest';
import { runAudioFingerprint } from '@/fingerprinting/audio';
import { runCanvasFingerprint } from '@/fingerprinting/canvas';
import { runCombinedFingerprint } from '@/fingerprinting/combined';
import { canonicalSerialize, sha256Hex } from '@/utils/hash';

describe('Stage 3 Fingerprinting & Hashing', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('canonicalSerialize produces identical output regardless of key order', () => {
    const a = { z: 1, a: { d: 4, c: 3 }, u: undefined, n: NaN };
    const b = { a: { c: 3, d: 4 }, u: undefined, n: NaN, z: 1 };
    expect(canonicalSerialize(a)).toBe(canonicalSerialize(b));
  });

  it('sha256Hex produces deterministic 64-char hex digests', async () => {
    const h1 = await sha256Hex('fingerprint-spoof-tester');
    const h2 = await sha256Hex('fingerprint-spoof-tester');
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
  });

  it('runCanvasFingerprint handles unsupported 2D context gracefully', async () => {
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = origCreateElement(tag);
      if (tag === 'canvas') {
        (el as HTMLCanvasElement).getContext = vi.fn(() => null);
      }
      return el;
    });

    const metrics = await runCanvasFingerprint();
    expect(metrics[0].availability).toBe('unsupported');
  });

  it('runAudioFingerprint handles unsupported AudioContext gracefully', async () => {
    const metrics = await runAudioFingerprint();
    expect(metrics[0].id).toBe('audio-api');
    expect(metrics[0].availability).toBe('unsupported');
  });

  it('runCombinedFingerprint generates a combined SHA-256 hash', async () => {
    const metrics = await runCombinedFingerprint();
    const combined = metrics.find((m) => m.id === 'combined-fingerprint-hash');
    expect(combined).toBeDefined();
    expect(String(combined?.value)).toMatch(/^[0-9a-f]{64}$/);
  });
});
