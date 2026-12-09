import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectBrowserAndCapabilities } from '@/detection/capabilities';
import { detectCpuAndDevice } from '@/detection/cpuDevice';
import { detectGpuAndWebGL } from '@/detection/gpu';
import { detectWebGPU } from '@/detection/webgpu';

describe('Stage 2 Detection Modules', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('detectCpuAndDevice reports CPU limitation and screen/timezone metrics', async () => {
    const metrics = await detectCpuAndDevice();
    const cpuLimitation = metrics.find((m) => m.id === 'cpu-model-limitation');
    const timezone = metrics.find((m) => m.id === 'timezone');

    expect(cpuLimitation?.classification).toBe('unavailable');
    expect(timezone?.availability).toBe('detected');
  });

  it('detectWebGPU handles unsupported navigator.gpu gracefully', async () => {
    const metrics = await detectWebGPU();
    expect(metrics[0].id).toBe('webgpu-api');
    expect(metrics[0].availability).toBe('unsupported');
  });

  it('detectWebGPU handles null adapter without claiming GPU is absent', async () => {
    Object.defineProperty(navigator, 'gpu', {
      configurable: true,
      value: { requestAdapter: vi.fn().mockResolvedValue(null) },
    });

    const metrics = await detectWebGPU();
    expect(metrics[0].availability).toBe('unavailable');
    expect(metrics[0].explanation).toMatch(/physical GPU may still exist/i);

    delete (navigator as Navigator & { gpu?: unknown }).gpu;
  });

  it('detectWebGPU handles blocked/throwing requestAdapter gracefully', async () => {
    Object.defineProperty(navigator, 'gpu', {
      configurable: true,
      value: { requestAdapter: vi.fn().mockRejectedValue(new Error('Blocked by policy')) },
    });

    const metrics = await detectWebGPU();
    expect(metrics[0].availability).toBe('blocked');

    delete (navigator as Navigator & { gpu?: unknown }).gpu;
  });

  it('detectGpuAndWebGL releases WebGL context via WEBGL_lose_context', () => {
    const loseContext = vi.fn();
    const mockGl = {
      VENDOR: 0x1f00,
      RENDERER: 0x1f01,
      MAX_TEXTURE_SIZE: 0x0d33,
      MAX_VIEWPORT_DIMS: 0x0d3a,
      MAX_RENDERBUFFER_SIZE: 0x84e8,
      MAX_TEXTURE_IMAGE_UNITS: 0x8872,
      MAX_VERTEX_ATTRIBS: 0x8869,
      FRAGMENT_SHADER: 0x8b30,
      VERTEX_SHADER: 0x8b31,
      HIGH_FLOAT: 0x8df2,
      getExtension: vi.fn((name: string) =>
        name === 'WEBGL_lose_context' ? { loseContext } : null
      ),
      getParameter: vi.fn((param: number) => {
        if (param === 0x0d3a) return new Int32Array([4096, 4096]);
        if (typeof param === 'number' && param >= 0x1f00 && param <= 0x1f01) return 'Generic';
        return 4096;
      }),
      getSupportedExtensions: vi.fn(() => ['WEBGL_lose_context']),
      getShaderPrecisionFormat: vi.fn(() => ({ rangeMin: 127, rangeMax: 127, precision: 23 })),
    };

    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = origCreateElement(tag);
      if (tag === 'canvas') {
        (el as HTMLCanvasElement).getContext = vi.fn(() => mockGl) as unknown as HTMLCanvasElement['getContext'];
      }
      return el;
    });

    const metrics = detectGpuAndWebGL();
    expect(metrics.some((m) => m.id === 'webgl-availability')).toBe(true);
    expect(loseContext).toHaveBeenCalledTimes(1);
  });

  it('detectBrowserAndCapabilities reports browser, storage, and feature APIs', () => {
    const metrics = detectBrowserAndCapabilities();
    expect(metrics.find((m) => m.id === 'browser-identity')).toBeDefined();
    expect(metrics.find((m) => m.id === 'storage-apis')).toBeDefined();
    expect(metrics.find((m) => m.id === 'webrtc-support')).toBeDefined();
  });
});
